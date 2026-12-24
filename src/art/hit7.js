// SHOW ME MY RIVAL - the weight of a blow in the seventh fight (ART7.md, "Blows"): short drawn sequences for the peaks,
// smears and stretch, broken ground, chips, dust that rolls, light that waits for a blow and answers it, a place that runs past.
//
// Paints with the brushes of fx7.js into the same buffer, so there is no canvas in here. An event keeps a seed and its birth;
// every frame works out where its pieces are. Two clocks, as in fx7: loose things hang in a hit stop, light and shapes go on.
//
//   bind(api) -> H          the calls a phrase may use (ART7.md)      peak(mode, bg)  the stage's impact(): true = taken over
//   blow / steel / land     what the stage and fx7 report             wind, begin, choose    before a blow, a new exchange, the player's turn
//   frame(g, h, ox, fy, n)  a drawing instead of the scene, or false  under / over / lights  from fx7's floor, front and lights
//   note / limb / form      from rig7: the path of an arm, and the stretch of a body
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
  // ink, paper, accent, deep: one palette for each of the three blows and one for steel on steel. No drawing is ever a full field of red.
  var PAL = { S: [N[0], O[5], K[4], K[0]], G: [N[0], S[5], N[4], N[1]], F: [V[0], O[5], V[3], V[1]], X: [G[0], G[5], G[3], K[0]], D: [N[0], S[4], R7.teal[2], R7.teal[0]] }, PK = {}, MID = { S: K[5], G: N[5], F: V[4], X: G[4], D: S[3] };
  var Q = { on: false, want: null, t0: 0, n: 0, i: -1, seed: 1, kind: ['', '', '', '', ''], pol: [0, 0, 0, 0, 0], ms: [0, 0, 0, 0, 0], tot: 0, x: 0, y: 0, d: 1, a: 0, m: 'S', win: null, lose: null, w: 1, dim: false, key: 1 };
  // [drawing, 1 = on light ground, milliseconds]: light ground at most once in a row of drawings
  var SEQ = {
    S0: ['cut0 34 ink0 50', 'burst0 40 cut0 40', 'ink0 40 burst0 40'], G0: ['blades0 45 lines0 36', 'pane0 45 blades0 36', 'lines0 36 pane0 45'], F0: ['hole0 45 ink0 40', 'lines0 36 hole0 50', 'ink0 36 lines0 40'], X0: ['blades0 50 burst0 36', 'burst0 40 pane0 40', 'lines0 36 blades0 50'],
    S1: ['blades0 40 cut1 55 ink0 55', 'cut0 34 burst1 55 ink0 60', 'ink0 40 cut1 50 burst0 50'], G1: ['blades0 45 pane1 55 pane0 50', 'lines0 34 lines1 45 blades0 60', 'pane0 40 burst1 50 blades0 55'], F1: ['hole0 45 lines1 50 ink0 55', 'ink0 36 hole1 55 burst0 50', 'lines0 36 burst1 50 hole0 55'], X1: ['blades0 45 burst1 55 lines0 45', 'burst0 36 lines1 45 blades0 60', 'pane0 40 pane1 50 blades0 55'],
    S2: ['blades0 45 cut1 60 cut0 40 close0 60 burst0 50', 'ink0 40 burst1 60 burst0 40 cut0 45 close0 60'], G2: ['blades0 45 pane1 60 pane0 45 close0 60 lines0 40', 'lines0 36 burst1 55 close0 60 pane0 45 blades0 50'], F2: ['hole0 45 lines1 55 lines0 36 close0 60 burst0 50', 'close0 50 hole1 60 hole0 40 burst0 45 ink0 50'], X2: ['blades0 45 burst1 60 burst0 40 close0 60 lines0 40', 'pane0 45 lines1 50 lines0 36 close0 60 blades0 50']
  }, LAST = {}, swaps = new Float64Array(4), swi = 0;
  (function () { var k; for (k in SEQ) SEQ[k] = SEQ[k].map(function (s) { var a = s.split(' '), r = [], j; for (j = 0; j < a.length; j += 2) r.push([a[j].slice(0, -1), +a[j].slice(-1), +a[j + 1] / 1000]); return r; }); for (k in PAL) PK[k] = null; LAST._ = 0; })();
  function swapped(t) { swaps[swi = (swi + 1) & 3] = t; }
  function mayFlash(t) { var k, n = 0; for (k = 0; k < 4; k++) if (swaps[k] > 0 && t - swaps[k] < 1.05 && t >= swaps[k]) n++; return n + 2 <= 3; }      // never more than three changes between dark and light in any second

  var dimAt = -9;
  function compose() {                       // what is wanted becomes a row of drawings, on the first frame it is seen
    var o = Q.want, fresh = now() - I.t < 0.05, W1, m, w, key, L, k, n, t = 0, lit = false;
    Q.want = null; Q.on = true; Q.t0 = now(); Q.i = -1; Q.seed = (Q.seed * 5 + 37) & 4095; Q.key = (Q.key + 8) & 0xffff;
    W1 = o.win || (fresh && I.win) || (st.top === 'r' ? X.V : X.P); Q.win = W1; Q.lose = W1 === X.P ? X.V : X.P;
    Q.d = o.d || (fresh ? I.d : Q.lose.x < W1.x ? -1 : 1);
    if (!fresh) { steelOf(W1); I.ang = Q.d > 0 ? -0.18 : PI + 0.18; I.both = false; I.m = moveOf(X.col()); I.fatal = false; I.pw = 1.3; }
    Q.x = o.x !== undefined ? o.x : fresh ? I.x : (X.P.x + X.V.x) / 2; Q.y = o.y !== undefined ? o.y : fresh ? I.y : (X.P.y + X.V.y) / 2 - 25; Q.a = o.ang !== undefined ? o.ang : I.ang;
    m = Q.m = o.m || (fresh && I.both ? 'X' : I.m); w = Q.w = o.w !== undefined ? o.w : I.fatal ? 2 : I.pw >= 1.25 ? 1 : 0; key = m + w;
    Q.dim = X.calm || st.act === 4;
    if (Q.dim) { if (Q.t0 - dimAt < 1.1) { Q.on = false; return; } dimAt = Q.t0; Q.m = 'D'; Q.n = 1; Q.kind[0] = o.kind || 'ink'; Q.pol[0] = 0; Q.ms[0] = t = 0.1 + 0.04 * w; }
    else {
      L = SEQ[key]; n = L.length; k = o.kind ? -1 : LAST[key] === undefined ? (Q.seed >> 3) % n : (LAST[key] + 1 + ((Q.seed >> 4) % M.max(1, n - 1))) % n; if (k >= 0) LAST[key] = k;
      if (k < 0) { Q.n = 2; Q.kind[0] = Q.kind[1] = o.kind; Q.pol[0] = 1; Q.pol[1] = 0; Q.ms[0] = Q.ms[1] = 0.05; } else for (L = L[k], Q.n = L.length, k = 0; k < Q.n; k++) { Q.kind[k] = L[k][0]; Q.pol[k] = L[k][1]; Q.ms[k] = L[k][2]; }
      lit = mayFlash(Q.t0 + 0.05); for (k = 0; k < Q.n; k++) { if (!lit) Q.pol[k] = 0; t += Q.ms[k]; }
      if (!lit) for (k = 1; k < Q.n; k++) if (Q.kind[k] === Q.kind[k - 1]) { Q.kind[k] = Q.kind[k] === 'ink' ? 'blades' : 'ink'; }
    }
    Q.tot = t; X.hold(M.min(0.3, t + 0.035));
  }
  // the scene's place for a few hundredths of a second. true: it is drawn
  function frame(g, h, ox, fy, frozenN, mid) {
    var t, k, i, pal, L, s2, ang;
    if (!X || !brush() || (!Q.want && !Q.on)) return false;
    if (Q.want) compose(); if (!Q.on) return false;
    t = now() - Q.t0; if (t < -0.01 || t >= Q.tot - 0.004) { Q.on = false; if (Q.i >= 0 && Q.pol[Q.i]) swapped(now()); return false; }
    for (i = 0; i < Q.n - 1 && t >= Q.ms[i] - 0.004; i++) t -= Q.ms[i];
    if (i !== Q.i) { if ((Q.i >= 0 ? Q.pol[Q.i] : 0) !== Q.pol[i]) swapped(now()); Q.i = i; }
    pal = PAL[Q.m]; L = Q.pol[i]; s2 = Q.seed * 7 + i * 131; ang = Q.a;
    if (!PK[Q.m]) PK[Q.m] = pal.map(function (c) { return B.pack(c); });
    mid -= ox; ox = (X.P.hidden || X.V.hidden || M.abs(X.P.x - X.V.x) > 130 ? Q.x : (X.P.x + X.V.x) * 0.45 + Q.x * 0.1) - mid;      // a composed picture: the blow stands in the middle of it, wherever the camera was
    B.tick(st, frozenN); FY = fy; OX = ox; GH = h; VC = mid; CX = (Q.x - ox) * 2; CY = (fy + Q.y) * 2;
    B.open(h); DRAW[Q.kind[i] === 'close' && M.abs(X.P.x - X.V.x) > 54 ? 'ink' : Q.kind[i]](g, L, pal, PK[Q.m], ang, s2, i); flat = 2; return true;
  }
  var FY = 0, OX = 0, GH = 0, VC = 90, CX = 0, CY = 0, flat = 0;
  // one body as ink: dark with a few shapes of light, lit from the contact
  function man(g, a, dark, light, mid, thr, dx, dy, solid) {
    var q = R.Art.ink7, x, y, l;
    if (!a || a.hidden) return;
    x = a.x - OX + (dx || 0); y = FY + a.y + (dy || 0);
    if (solid) { X.body(g, a, x, y, 1, solid, solid === N[0] ? 1 : 23); return; }
    if (q) { q.dark = dark; q.light = light; q.mid = mid; q.thr = thr; l = Q.x - a.x; q.lx = M.abs(l) < 5 ? -Q.d : l > 0 ? 1 : -1; q.ly = -0.5; }
    X.body(g, a, x, y, 4, Q.key + Q.i * 2 + (dx ? 1 : 0), dark === N[0] ? 1 : 23);
  }
  function halo(g, a, c, w) { if (a && !a.hidden) { man(g, a, 0, 0, 0, 0, w, 0, c); man(g, a, 0, 0, 0, 0, -w, 0, c); man(g, a, 0, 0, 0, 0, 0, w, c); man(g, a, 0, 0, 0, 0, 0, -w, c); } }
  function pair(g, L, pal, rim) {            // the one who is struck behind, the one who strikes in front with a thread of the ground's colour round him
    if (L) { man(g, Q.lose, pal[0], pal[2], pal[0], 0.62); halo(g, Q.win, pal[1], 0.5); man(g, Q.win, pal[0], pal[1], pal[2], 0.6); }
    else { if (rim !== 0) halo(g, Q.lose, pal[2], 0.5); man(g, Q.lose, pal[0], pal[1], pal[2], 0.5); halo(g, Q.win, rim || pal[0], 0.5); man(g, Q.win, pal[0], pal[1], pal[2], 0.42); }
  }
  // the hole a blow tears: long along it, short behind it, no two teeth alike
  function star(x, y, a, r, n, s, c, rough) {
    var k, t, u, v, ro, w;
    nn = 0;
    for (k = 0; k < n; k++) {
      t = a + (k + (B.rn(k, s) - 0.5) * 0.75) / n * 2 * PI; u = M.cos(t - a); w = 1 + 1.9 * M.pow(M.max(0, u), 5) + 0.9 * M.pow(M.max(0, -u), 9);
      ro = r * w * (0.62 + 0.75 * B.rn(k, s + 1) * B.rn(k, s + 1)); v = r * (0.4 + 0.2 * B.rn(k, s + 2)) * (0.8 + 0.4 * w * 0.5); pt(x + M.cos(t) * ro, y + M.sin(t) * ro * 0.86);
      t += PI / n * (0.7 + 0.6 * B.rn(k, s + 3)); pt(x + M.cos(t) * v, y + M.sin(t) * v * 0.86);
    }
    fill(c, rough, s);
  }
  function flecks(x, y, a, r0, r1, n, s, c) {        // what flies off the end of the brush: slivers, big ones few
    var k, t, r, l, w; for (k = 0; k < n; k++) { t = a + (B.rn(k, s) - 0.5) * 1.5 + (B.rn(k, s + 4) > 0.8 ? PI : 0); r = r0 + (r1 - r0) * B.rn(k, s + 1); w = M.pow(B.rn(k, s + 2), 3); l = 4 + 26 * w; box(x + M.cos(t) * r, y + M.sin(t) * r, x + M.cos(t) * (r + l), y + M.sin(t) * (r + l), 0.6 + 6 * w, 0, c); }
  }
  // lines that run to the contact: bundles with rests between them, heavy at the rim
  function rush(x, y, s, r0, c, c2, heavy) {
    var k, j, n = 15, t, u, r, w, o;
    for (k = 0; k < n; k++) {
      t = (k + 0.8 * B.rn(k, s)) / n * 2 * PI; if (B.rn(k, s + 9) < 0.16) continue; o = 2 + (3 * B.rn(k, s + 1) | 0);
      for (j = 0; j < o; j++) {
        u = t + (j - o / 2) * (0.045 + 0.05 * B.rn(k * 5 + j, s + 2)); r = r0 * (0.55 + 0.75 * B.rn(k * 5 + j, s + 3)) * (1 + 0.45 * M.abs(M.cos(u))); w = (j ? 0.012 + 0.024 * B.rn(k * 5 + j, s + 4) : 0.045 + 0.075 * B.rn(k, s + 5)) * heavy;
        nn = 0; pt(x + M.cos(u) * r, y + M.sin(u) * r); pt(x + M.cos(u - w) * 520, y + M.sin(u - w) * 520); pt(x + M.cos(u + w) * 520, y + M.sin(u + w) * 520); fill(j === 1 && k % 5 === 2 ? c2 : c, 0, 0);
      }
    }
  }
  function pull(x, y, a, L, b, s, c) {       // one pull of a loaded brush: every bristle starts, dries and lifts on its own
    var i, k, u, w, n, ca = M.cos(a), sa = M.sin(a), X1, Y1, bow;
    for (k = -b; k <= b; k += 0.75) {
      n = HN[(k * 4 + s) & 255];
      for (i = -L; i < L; i += 0.75) {
        u = (i + L) / (2 * L); if (u < 0.1 * n || u > 0.66 + 0.4 * n) continue; w = b * (0.3 + 0.7 * M.sin(PI * M.pow(u, 0.7))); if (k > w || k < -w) continue;
        if ((M.abs(k) > w * 0.6 || n > 0.7) && HN[(k * 4 + s + 57 * ((u * 13 + n * 5) | 0)) & 255] < (u - 0.25) * 0.9) continue; bow = 24 * M.sin((u - 0.5) * 2.4); X1 = x + ca * i - sa * (k + bow); Y1 = y + sa * i + ca * (k + bow); B.px(X1, Y1, c);
      }
    }
  }
  var SX = 0, SY = 0, SA = 0, SL = 0;
  function sword(a, c, back, w, turn) {            // the steel alone, near enough to fill the picture: point, edge, groove, guard
    var dx, dy, l, x0, y0, x1, y1, L; steelOf(a); dx = ex - bx; dy = ey - by; l = M.sqrt(dx * dx + dy * dy) || 1; dx /= l; dy /= l; L = 250; if (turn && M.abs(dx * SL - dy * SA) < 0.4) { l = dx; dx = l * 0.45 - dy * 0.9; dy = l * 0.9 + dy * 0.45; }      // true angles, but they always cross
    x0 = VC * 2 - dx * L * 0.52; y0 = GH - dy * L * 0.52; x1 = x0 + dx * L; y1 = y0 + dy * L; SX = x0; SY = y0; SA = dx; SL = dy;
    box(x1, y1, x1 + dx * 520, y1 + dy * 520, 2, 1, back);
    nn = 0; pt(x0 - dy * w, y0 + dx * w); pt(x1 - dx * w * 7 - dy * w * 0.75, y1 - dy * w * 7 + dx * w * 0.75); pt(x1, y1); pt(x1 - dx * w * 2.5 + dy * w * 0.6, y1 - dy * w * 2.5 - dx * w * 0.6); pt(x0 + dy * w, y0 - dx * w); fill(c, 0, 0);
    box(x0 + dx * w * 2 + dy * w * 0.4, y0 + dy * w * 2 - dx * w * 0.4, x1 - dx * w * 11, y1 - dy * w * 11, w * 0.55, 0.8, back);
    nn = 0; pt(x0 - dy * w * 3.3 + dx * w * 0.7, y0 + dx * w * 3.3 + dy * w * 0.9); pt(x0 + dx * w * 0.4, y0 + dy * w * 0.4); pt(x0 + dy * w * 3.3 + dx * w * 0.7, y0 - dx * w * 3.3 + dy * w * 0.9); pt(x0 + dy * w * 3 - dx * w * 0.1, y0 - dx * w * 3 - dy * w * 0.1); pt(x0 - dx * w * 0.7, y0 - dy * w * 0.7); pt(x0 - dy * w * 3 - dx * w * 0.1, y0 + dx * w * 3 - dy * w * 0.1); fill(c, 0, 0);
    box(x0 - dx * w * 1.2, y0 - dy * w * 1.2, x0 - dx * w * 9, y0 - dy * w * 9, w * 1.1, w * 0.8, back); B.disc(x0 - dx * w * 9.8, y0 - dy * w * 9.8, w * 0.75, w * 0.75, c);
  }
  function clipSide(g, a, side, slip) {      // one side of the line of the cut, in units
    var x = CX / 2, y = CY / 2, ca = M.cos(a), sa = M.sin(a), k = 400 * side;
    g.beginPath(); g.moveTo(x - ca * 400, y - sa * 400); g.lineTo(x + ca * 400, y + sa * 400); g.lineTo(x + ca * 400 - sa * k, y + sa * 400 + ca * k); g.lineTo(x - ca * 400 - sa * k, y - sa * 400 + ca * k); g.closePath(); g.clip(); g.translate(ca * slip, sa * slip);
  }
  function ground(c, y) { B.hs(0, BW, FY * 2 + (y || 0), c); }
  var DRAW = {
    ink: function (g, L, pal, k, a, s) {     // black, one stroke, two bodies made of three lights
      wash(k[0]); pull(CX - M.cos(a) * 26, CY - M.sin(a) * 26, a, 210, 15, s, k[2]); flecks(CX, CY, a, 60, 190, 9, s, k[2]); B.flush(g); pair(g, 0, pal);
    },
    close: function (g, L, pal, k, a, s) {   // the same two, twice as near
      wash(k[0]); rush(CX, CY, s, 150, k[2], k[3], 0.9); star(CX, CY, a, 88, 11, s, k[3], 3); B.flush(g);
      g.save(); g.translate(VC, FY - 46); g.scale(2, 2); g.translate(-(CX / 2 + Q.win.x - OX) / 2, -(FY + M.min(Q.win.y, Q.lose.y) * 0.6 - 27)); pair(g, 0, pal, 0); g.restore();
    },
    burst: function (g, L, pal, k, a, s) {
      if (L) { wash(k[1]); rush(CX, CY, s + 5, 190, k[0], k[2], 0.7); star(CX, CY, a, 96, 15, s, k[0], 4); star(CX + M.cos(a) * 14, CY + M.sin(a) * 14, a, 60, 12, s + 3, k[2], 3); star(CX + M.cos(a) * 26, CY + M.sin(a) * 26, a, 34, 9, s + 6, k[1], 2); }
      else { wash(k[0]); star(CX, CY, a, 88, 16, s, k[2], 4); star(CX + M.cos(a) * 12, CY + M.sin(a) * 12, a, 62, 13, s + 3, k[1], 3); flecks(CX, CY, a, 130, 230, 12, s, k[1]); }
      B.flush(g); if (L) pair(g, 1, pal); else { man(g, Q.lose, pal[0], pal[2], pal[0], 0.6); halo(g, Q.win, pal[1], 0.5); man(g, Q.win, pal[0], pal[1], pal[2], 0.62); }
    },
    lines: function (g, L, pal, k, a, s) {
      wash(k[L ? 1 : 0]); rush(CX, CY, s, L ? 84 : 96, k[L ? 0 : 2], k[L ? 2 : 1], L ? 1.15 : 0.8); B.flush(g); pair(g, L, pal);
    },
    // the picture itself is cut in two, slips, and is dark where it was light
    cut: function (g, L, pal, k, a, s, i) {
      var ca = M.cos(a), sa = M.sin(a), j, x, y, slip = L ? 3 : 7, up = L ? 1 : 3;
      wash(k[0]); nn = 0; pt(CX - ca * 700, CY - sa * 700); for (j = -9; j <= 9; j++) { x = j * 42; y = (B.rn(j, s) - 0.5) * 3; pt(CX + ca * x - sa * y, CY + sa * x + ca * y); } pt(CX + ca * 700, CY + sa * 700); x = Q.d > 0 ? -1 : 1; pt(CX + ca * 700 - sa * 700 * x, CY + sa * 700 + ca * 700 * x); pt(CX - ca * 700 - sa * 700 * x, CY - sa * 700 + ca * 700 * x); fill(k[up], 0, 0); B.flush(g);
      g.save(); clipSide(g, a, x, -Q.d * slip * 0.5); if (L) { halo(g, Q.win, pal[1], 0.5); man(g, Q.lose, 0, 0, 0, 0, 0, 0, pal[0]); man(g, Q.win, 0, 0, 0, 0, 0, 0, pal[0]); } else pair(g, 0, pal); g.restore();
      g.save(); clipSide(g, a, -x, Q.d * slip * 0.5); man(g, Q.lose, pal[2], pal[1], pal[2], 0.6, 0.01); halo(g, Q.win, pal[0], 0.5); man(g, Q.win, 0, 0, 0, 0, 0, 0, pal[1]); g.restore();
      B.open(GH); box(CX - ca * 460, CY - sa * 460, CX + ca * 30, CY + sa * 30, 1, 7, k[L ? 2 : 1]); box(CX + ca * 30, CY + sa * 30, CX + ca * 460, CY + sa * 460, 7, 0, k[L ? 2 : 1]); flecks(CX, CY, a, 40, 170, 7, s, k[2]); B.flush(g);
    },
    // glass between you and it: it breaks from the contact, and no two pieces agree
    pane: function (g, L, pal, k, a, s) {
      var n = 11, i, j, t, r, x, y, q, c, x2, y2, o;
      for (i = 0; i < n; i++) PT[i] = a + (i + (B.rn(i, s) - 0.5) * 0.7) / n * 2 * PI; PT[n] = PT[0] + 2 * PI;
      wash(k[L ? 1 : 0]);
      for (j = 0; j < 4; j++) for (i = 0; i < n; i++) {
        q = B.rn(i * 4 + j, s + 1); c = L ? (q < 0.3 ? 0 : q < 0.42 ? 2 : -1) : (q < 0.34 ? 3 : q < 0.48 ? 2 : q < 0.53 && j < 3 ? 1 : -1); if (c < 0) continue;
        nn = 0; pr(i, j, s, a); pr(i + 1, j, s, a); pr(i + 1, j + 1, s, a); pr(i, j + 1, s, a); fill(k[c], 0, 0);
      }
      B.flush(g);
      g.save(); clipSide(g, a, 1, 2.5); pair(g, L, pal); g.restore(); g.save(); clipSide(g, a, -1, -2.5); pair(g, L, pal); g.restore();
      B.open(GH); c = k[L ? 0 : 1];
      for (i = 0; i < n; i++) { x = CX; y = CY; o = 1 + 1.6 * B.rn(i, s + 7); for (j = 1; j < 5; j++) { pr(i, j, s, a); x2 = NX[--nn]; y2 = NY[nn]; if (o > 1.25 && (j > 1 || o > 1.6)) box(x, y, x2, y2, j === 1 ? 1 : 1.2 + o * 1.3 / j, j === 1 ? 2 + o : 1.2 + o / j, c); x = x2; y = y2; } }
      for (j = 1; j < 4; j++) for (i = 0; i < n; i++) if (B.rn(i * 3 + j, s + 8) > 0.6) { nn = 0; pr(i, j, s, a); pr(i + 1, j, s, a); nn = 0; box(NX[0], NY[0], NX[1], NY[1], 2.2, 1, c); }
      star(CX, CY, a, 9, 7, s, k[L ? 2 : 1], 0); B.flush(g);
    },
    blades: function (g, L, pal, k, a, s) {  // nothing in the world but the steel
      var x, y, u, v, q, i;
      wash(k[0]); rush(VC * 2, GH, s, 150, k[3], k[3], 1.5); steelOf(Q.win); q = M.sqrt((ex - bx) * (ex - bx) + (ey - by) * (ey - by)) || 1; SA = (ex - bx) / q; SL = (ey - by) / q; sword(Q.lose, k[2], k[3], 5, 1); x = SX; y = SY; u = SA; v = SL; sword(Q.win, k[1], k[2], 6);
      q = u * SL - v * SA; if (M.abs(q) > 0.15) { q = ((SX - x) * SL - (SY - y) * SA) / q; x += u * q; y += v * q; } if (!(M.abs(x - VC * 2) < 110 && M.abs(y - GH) < 90)) { x = VC * 2; y = GH; }       // where the two cross
      for (i = 0; i < 4; i++) B.spike(x, y, a + 0.6 + i * PI / 2 + (B.rn(i, s) - 0.5) * 0.4, 0, i & 1 ? 40 : 96, i & 1 ? 3 : 5, k[1]); star(x, y, a, 13, 7, s, k[1], 0); flecks(x, y, a, 40, 150, 9, s, k[2]); B.flush(g);
    },
    hole: function (g, L, pal, k, a, s) {    // a thrust: the dark is pierced from one side to the other, and they stand in what comes through
      var ca = M.cos(a), sa = M.sin(a), j, u, w, q, n = 7;
      wash(k[L ? 1 : 0]); for (u = 0; u < 2; u++) {
        w = u ? (L ? 34 : 46) : 62; nn = 0;
        for (j = 0; j < n; j++) { q = 0.75 + 0.6 * B.rn(j, s + u); pH((j + 0.15 * B.rn(j, s + 9)) / n, w * q, ca, sa); pH((j + 1.35) / n, w * q * 1.05, ca, sa); }
        for (j = n - 1; j >= 0; j--) { q = 0.75 + 0.6 * B.rn(j, s + 7 + u); pH((j + 1.35) / n, -w * q * 1.05, ca, sa); pH((j + 0.15 * B.rn(j, s + 10)) / n, -w * q, ca, sa); }
        fill(k[L ? (u ? 2 : 0) : (u ? 1 : 2)], 3, s);
      }
      for (j = 0; j < 9; j++) { u = (B.rn(j, s + 3) - 0.5) * 150; w = 90 + 200 * B.rn(j, s + 4); box(CX - ca * w - sa * u, CY - sa * w + ca * u, CX + ca * w * 0.4 - sa * u * 0.7, CY + sa * w * 0.4 + ca * u * 0.7, 0.6, 1 + 3 * B.rn(j, s + 5), k[L ? 0 : j & 1 ? 2 : 3]); }
      B.flush(g); if (L) pair(g, 0, pal, pal[1]); else { man(g, Q.lose, pal[0], pal[2], pal[0], 0.6); halo(g, Q.win, pal[1], 0.5); man(g, Q.win, pal[0], pal[1], pal[2], 0.62); }
    }
  }, PT = new Float32Array(16);
  function pH(u, w, ca, sa) { var x = -340 + 600 * u, y = w * (u >= 1 ? 0.12 : M.pow(M.sin(PI * M.pow(u, 1.5)), 1.2) + 0.12); pt(CX + ca * x - sa * y, CY + sa * x + ca * y); }
  function pr(i, j, s, a) { var n = 11, t = PT[i], r; i %= n; r = j === 0 ? 0 : (j === 1 ? 30 : j === 2 ? 78 : j === 3 ? 160 : 480) * (0.5 + 1 * B.rn(i * 5 + j, s + 2)) * (1 + 0.5 * M.abs(M.cos(t - a))); t += (B.rn(i * 5 + j, s + 3) - 0.5) * 0.22; pt(CX + M.cos(t) * r, CY + M.sin(t) * r); }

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
      u = e.lie - k * 0.028; if (u <= 0) continue; r = 0.55 + 0.95 * B.rn(k, s + 5); w = q.w * 2 * r * (1.15 - 0.09 * k); z = q.z * 2 * (1 + 0.9 * B.rn(k, s + 6)); lf = (B.rn(k, s + 11) > 0.3 ? 1 : -1) * d; x = (e.x + d * (5 + k * q.w * 1.72) - OX) * 2; y = fy * 2 + 9 + (B.rn(k, s + 7) - 0.5) * 18; if (x < -40 || x > BW + 40) continue;
      h = q.up * 3.4 * (B.rn(k, s + 13) < 0.25 ? 0.15 : 0.5 + 0.8 * B.rn(k, s + 8)) * (0.6 + 0.5 * e.pw) * (1 - 0.65 * k / n); u = u < 0.06 ? u / 0.06 : u < 0.46 ? 1 - M.pow((u - 0.06) / 0.4, 2) : 0; if (u === 0) { r = e.lie - k * 0.028 - 0.46; u = r < 0.1 ? 0.14 * M.sin(r / 0.1 * PI) : 0; }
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
    for (k = 0; k < EN; k++) { e = ev[k]; if (!e.on) continue; if (e.k === 'wall') { if (e.act === 4 || e.act === 2) wall(e, fy, true); } else if (e.k === 'chips') chips(e, fy, true); else if (e.k === 'rags') scraps(e, fy); else if (e.k === 'fall') falling(e, fy); else if (e.k === 'edge' && thin === 0) edge(e, fy); }
  }

  // ================================================================ light, and the place that runs past
  var dimT = 0, dimK = 0, dimW = 0, dragT = 0, drag = 0, dragA = 0, dragD = 0;
  var LAMP = { S: [1, 0.42, 0.3], G: [0.55, 0.78, 1], F: [0.8, 0.45, 1], X: [1, 0.78, 0.4] };
  function lights(ox, fy, frozenN) {
    var L = R.Lens7, q = L.look, k, e, u, a, v, b, j; if (!X || !B) return;
    if (flat === 2) { q.flat = 1; q.grain = 0; q.vig = 0; flat = 1; return; }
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

  // ================================================================ rig7: an arm that is too fast to see, a body that stretches
  function note(s, K2) {                     // elbow and hand of the sword arm, three frames of it
    var l = s.lim || (s.lim = new Float32Array(12)), i; for (i = 11; i > 3; i--) l[i] = l[i - 4]; l[0] = K2.el[0]; l[1] = K2.el[1]; l[2] = K2.hand[0]; l[3] = K2.hand[1];
  }
  function limb(s, Bd, glow, X0, Y0, D, near) {
    var l = s.lim, h = s.hist, dx, dy, v, n, i, j, u, m, ax, ay, hx, hy, r, q, c, c2, a0, da, p, L;
    if (!l || s.hn < 4 || s.bt === undefined) return; dx = l[2] - l[6]; dy = l[3] - l[7]; v = M.sqrt(dx * dx + dy * dy);
    m = Bd.mat && Bd.mat.arm; if (v > 5 && v < 40 && m && h[4] === 1) {                    // the sleeve, pulled out along its way, frayed at the end
      r = m.r; c = r[M.min(r.length - 1, 2)]; c2 = r[1]; n = M.min(60, v * D * 1.2 | 0);
      for (i = 1; i <= n; i++) { u = i / n; ax = l[0] + (l[4] - l[0]) * u; ay = l[1] + (l[5] - l[1]) * u; hx = l[2] - dx * u; hy = l[3] - dy * u; for (j = 0; j < 18; j++) { p = 0.25 + 0.75 * j / 18; if (HN[(j * 13 + (s.n & 7) * 31) & 255] < u * 1.15 - 0.1) continue; glow(X0 + (ax + (hx - ax) * p) * D, Y0 - (ay + (hy - ay) * p) * D, j > 11 ? c : c2, false); } }
    }
    // the steel leaves one solid shape behind it: whole at the edge, narrower towards the point, frayed where it ends
    da = near(h[2], h[7]); if (h[4] !== 1 || h[9] !== 1) return; if (M.abs(da) < 14) return; L = h[3]; da = M.max(-75, M.min(75, da * 0.8));
    n = M.ceil(M.abs(da) * PI / 180 * L * D * 1.1);
    for (i = 1; i <= n; i++) {
      u = i / n; a0 = (h[2] + da * u) * PI / 180; hx = h[0] + (h[5] - h[0]) * u * 0.8; hy = h[1] + (h[6] - h[1]) * u * 0.8; dx = M.cos(a0); dy = M.sin(a0);
      for (j = L * (0.34 + 0.52 * M.pow(u, 0.7)); j < L; j += 0.5) { if (u > 0.4 + 0.75 * HN[(j * 0.7 | 0) * 29 + s.n * 3 & 255]) continue; p = (L - j) / L; glow(X0 + (hx + dx * j) * D, Y0 - (hy + dy * j) * D, p < 0.07 ? O[5] : p < 0.2 - 0.1 * u ? S[5] : p < 0.42 - 0.25 * u ? S[4] : S[3], false); }
    }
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
  function lamp(x, y, pw, m) {
    var q = R.Engine.real - lampAt; lampK = q < 0 || q > 1.05 ? 1 : q < 0.02 ? lampK : 0.3; if (lampK === 1) lampAt = R.Engine.real; pw = M.min(1.6, pw) * (st.act === 4 ? 0.6 : 1) * (X.calm ? 0.5 : 1) * lampK; var e = add('lamp', x, y, 1, pw); e.dim = lampK * (st.act === 4 ? 0.5 : 1); e.m = m; return e;
  }
  function shock(x, d, pw) { gust = M.min(1.4, M.max(gust, pw * 0.8)); gustD = d; gx = x; }
  function doChips(x, y, d, pw, n) { var e = add('chips', x, y, d, pw); e.n = n || 3 + pw * 5 | 0; e.act = st.act; }
  function doSlabs(x, d, pw) { var e; if (st.act === 4) { doWall(x, d, pw); return; } e = add('slab', x, 0, d, pw); e.act = st.act; e.n = 3 + M.round(pw * 2.4); }
  function doWall(x, d, pw) { add('wall', x, 0, d, pw).act = st.act; }
  function doGash(x, d, n) { var e = add('gash', x, 0, d, 1); e.n = n; e.act = st.act; }
  function doAfter(x, y, d, pw) { var e = add('rags', x, y, d, pw); e.act = st.act; e.n = 2 + pw * 2 | 0; e = add('fall', x, 0, d, pw); e.act = st.act; e.n = 3 + pw * 3 | 0; }
  function blow(c, how, d, pw, y, col) {
    var m, L = c.L; if (!X || !brush()) return; m = moveOf(col); tell(L.x - d * 4, y, d, pw, m, c.W, c.fatal, false); dimW = 0; dimT = 0;
    lamp(L.x - d * 6, y, pw, m); if (how === 'slam') { doSlabs(L.x - d * 4, d, pw); doWall(L.x + 6, 1, pw * 0.9); doWall(L.x - 6, -1, pw * 0.6); doChips(L.x, -3, d, pw, 5 + pw * 7 | 0); shock(L.x, d, 0.5 + pw * 0.4); }
    else if (pw >= 1.05) { if (m === 'S') doGash(L.x - d * 20, d, 44 + 26 * pw | 0); else if (m === 'G') doSlabs(L.x + d * 4, d, pw * 0.75); else doWall(L.x + d * 4, d, pw); doChips(L.x, m === 'F' ? y : -3, d, pw, 4 + pw * 4 | 0); shock(L.x, d, pw * 0.75); } else if (pw > 0.6) doChips(L.x - d * 3, -4, d, pw * 0.8, 3);
    if (pw >= 1.05) doAfter(L.x, y, d, pw);
    if (pw >= 1.15 && !Q.want && !c.nopeak && st.act !== 4) Q.want = NONE;
  }
  function steel(x, y, big, d, parry) {      // fx7.clash
    if (!X || !brush()) return; if (big >= 0.5) { tell(x, y, d, big, 'G', st.top === 'r' ? X.V : X.P, false, !parry); } add('edge', x, y, d, big).act = st.act; if (big >= 0.5) lamp(x, y, big * 0.8, 'X'); if (big >= 1) { shock(x, d, big * 0.5); if (big >= 1.15 && !Q.want && st.act !== 4) Q.want = NONE; }
  }
  function land(a) { var h; if (!X || !brush()) return; h = (a.mh || 0) + M.max(0, -(a.my0 || 0)); if (h < 34) return; h = M.min(1.2, h / 62); doWall(a.x + 5, 1, h); doWall(a.x - 5, -1, h * 0.75); if (h > 0.8) doChips(a.x, -2, a.vx < 0 ? -1 : 1, 0.6, 4); }
  var dimL = -9;
  function wind(a, lead) { if (!X || !ctx || ctx.done || a !== ctx.W || ctx.clash || ctx.pow < 1.05 || !(lead > 0.055) || M.abs(R.Engine.real - dimL) < 1.4) return; dimL = R.Engine.real; dimW = (ctx.fatal ? 0.62 : 0.42) * (st.act === 4 || X.calm ? 0.4 : 1); dimT = lead + 0.05; }
  function begin(c) { var k; ctx = c; choosing = false; thin = 0; for (k = 0; k < EN; k++) if (ev[k].on && lying(ev[k]) && !ev[k].old) ev[k].old = 0.001; }
  function choose(on) { var k; if (!on && choosing) for (k = 0; k < EN; k++) if (ev[k].on && !lying(ev[k])) ev[k].on = false;      // what the pause swept away does not come back
    choosing = on; if (on) { gust = 0; dimT = dimK = dragT = 0; Q.on = false; Q.want = null; } }
  function peak(mode, bg) {
    if (!X || !brush()) return false; if (mode !== 1) return false; if (bg !== 1) { swapped(now()); swapped(now() + 0.001); return false; }
    if (!Q.want) Q.want = NONE; return true;
  }
  var NONE = {};
  function bind(api) {
    var o = api; X = o; st = o.st; clear(); LAST = {};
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
  R.Art.hit7 = { bind: bind, peak: peak, blow: blow, steel: steel, land: land, wind: wind, begin: begin, choose: choose, clear: clear, frame: frame, under: under, over: over, lights: lights, note: note, limb: limb, form: form,
    _q: Q, _ev: ev, _seq: SEQ, _swaps: swaps };
})(globalThis.RIVAL = globalThis.RIVAL || {});
