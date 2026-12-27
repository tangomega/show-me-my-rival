// SHOW ME MY RIVAL 2.0 - the Quarry: its name, words and options, and its place. The one bright page: pale stone cut in giant steps, and over both heads a leaning wall. What is loosened hangs there, stone by stone, and comes down in one piece.
// World: x as the bodies have it, y NEGATIVE is up (as in S.fx). They stand around x 180. The underside of the wall is at y -62, a hanging stone may come down to -54. Twelve stones: three rows, 106 .. 254 wide, -62 .. -136 high.
// OPTIONS (S.o). start / before / hit below keep them in line with quarry.rule.js:
//   heap 0..12    stones that hang. A higher number makes that many jump out of the wall by itself; a lower one (without fall) puts them back unseen
//   heapWas       set in before(): the heap that this blow brings down (Guard) or finds (Strike, Feint)
//   fell          what the last fall brought down
//   shiver 0..1   all that hangs trembles; falls back by itself in about a second         dust 0..1  white stone dust over the picture (1: nothing else to be seen); settles by itself, half of it a second
//   rubble 0..3   what lies on the ground; every fall adds to it, stays for the fight       press 0..1 the shadow under the wall, eased to heap / 12.  pressT: a number holds it somewhere else, undefined lets it go again
//   look 0..1     the eye looks up from below: the ground goes 34 rows down, more wall above. Tween it, put it back to 0.
//   hole 0..1     his outline, a black square hole in the wall behind, at holeX (middle; 40 wide, 52 high). 1 for the whole fight; the entrance starts it at 0
//   tilt -1..1, tiltX   a slab of the ground, 44 wide, middle at tiltX, tips: 1 its right end is up, -1 its left end (12 units). Put it back to 0
//   face          number of the wall that is seen (a new one after a big fall)               quiet 1  the place makes no sound of its own
// FUNCTIONS, all in R.Fort.quarry:
//   loose(S, n, x)       n stones jump out of the wall, those near x first, and catch. Returns how many (o.heap counts them; hit() then does only what is left)
//   fall(S, x, opts)     all that hangs comes down around x. Returns how many. opts: delay (0) seconds before, secs (0.4) of the way down, wide (1) how far the pile spreads, dry: x a dry square 30 wide where nothing lands, on: S.P or S.V: it comes down where that body is by then,
//                        how: 'all' (default) / 'rows' one course after the other, gap seconds apart / 'curtain' from one side to the other, from: 1 or -1 / 'slab' / 'ripple'
//                        From the call on o.heap is 0. At the ground: noise, shake and dust by themselves (not your k.hold). Not called in a Guard? then hit() does it at the loser
//   crash(S, who, dry, fire)   7 stones and more, yield* it when lands() is 0: a black picture, a line picture, then fire() (the blow) and the dust. who is under it, dry is not
//   pile(z)              how high the pile is. z 2: all of it before the bodies, 1: only its lowest row, 0: behind them.   sink() it goes into the ground.   take(x, r) the stones round x are gone
//   eye(v, x)            0 .. 1: seen from right below, straight up, over x; 0 the common view.   o.still 1: no brush stroke over the picture between two views
//                        The pile lies until the next choice begins; then it sinks, and the next course of the wall slides down over the holes
//   lands(o)             seconds until it is on the ground (0: it is), to time the blow
//   hang(S, i)           {x, y, w, h, on} stone i (0..11; 0..3 the lowest row, left to right): its middle, its size, on: it hangs. .y + .h / 2 is its underside: a hand there needs a.y = that + 50 or so
//   near(S, x)           number of the stone that hangs nearest to x in the lowest row that has one, or -1
//   nudge(S, i, dx, dy)  stone i is hit and swings (it stays)          drop(S, i, x)  only this one comes down (it goes out of the heap: only for show in a tie, give it back with loose)
//   crumbs(S, x, n)      n crumbs run out of the wall at x
//   block(g, m, x, y, w, h, a, seed, hue, heavy)   one cut stone on the screen, middle at x y, turned by a (heavy: true it falls, 2 black, 3 a line, 4 it lies): for S.fx.front / back (x minus ox, fy + y). m: R.Grit.stain.HUES[hue]
(function (R) {
  'use strict';
  var M = Math, F = R.Fort, H = F.H, h = R.Grit.h, K0 = R.Grit.kit, fill = K0.fill, HUES = R.Grit.stain.HUES, PR = R.Pal.R7, INK = PR.night[0], TONE = R.Grit.ink ? R.Grit.ink('rust') : [INK, PR.stone[1], PR.stone[2], PR.bone[1], PR.bone[3], PR.bone[4], PR.bone[5]], MID = 180, EDGE = -62, N = 12, FW = 384, FH = 256;
  function sfx(o, n, p, v) { if (!o.quiet) H.sfx(n, p, v); }
  // the shared greys lean to blue; a bright page shows it, so this place has its own
  function own(l) { var a = HUES[0].slice(), i; for (i = 0; i < 7; i++) HUES[0][i] = TONE[i]; l.forEach(function (q) { q.get(0); }); for (i = 0; i < 7; i++) HUES[0][i] = a[i]; return l; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ------------------------------------------------------------------ the wall: rows of cut blocks. The twelve that can come out are the middle of the three lowest rows
  var ROWH = [24, 24, 26, 34, 44, 52, 60, 70], LAY = {};
  function lay(n) {                                                  // the same for a number: { c: twelve cells, more: the great slabs round them }
    var q = LAY[n], r, i, y = EDGE, x, w, z, a; if (q) return q; q = LAY[n] = { c: [], more: [] };
    function slab(x0, x1, r, z) { q.more.push({ x: x0, w: x1 - x0, y: y, h: z, t: h(M.round(x0), r + n, 20) < 0.4 ? 1 : 0, r: r }); }
    for (r = 0; r < ROWH.length; r++) {
      z = ROWH[r]; a = r % 2 ? 5 : -4; x = MID - 74 + a;
      if (r < 3) { w = [0, 1, 2, 3].map(function (i) { return 26 + 20 * h(i, r + n * 7, 21); }); x = w[0] + w[1] + w[2] + w[3]; w = w.map(function (v) { return v * 148 / x; }); x = MID - 74 + a; for (i = 0; i < 4; i++) { q.c.push({ x: x + w[i] / 2, y: y - z / 2 + (h(i, r + n, 19) - 0.5) * 3, w: w[i], h: z + 3 * h(i, r + n, 18), row: r }); x += w[i]; } }
      else { x = MID - 74 + 60 * h(r, n, 17); slab(MID - 74 + a - 40 * h(r, n, 16), x, r, z); }
      for (i = 0; x < 420; i++) { w = 58 + 60 * h(i, r + n * 7, 22); slab(x, x + w, r, z); x += w; } x = r < 3 ? MID - 74 + a : q.more[q.more.length - i - 1].x; for (i = 0; x > -60; i++) { w = 58 + 60 * h(i, r + n * 7, 23); slab(x - w, x, r, z); x -= w; } y -= z;
    }
    return q;
  }
  // how low the wall comes: over the two of them it is EDGE, to the left and right of them it comes down like a jaw
  function edge(x) { var i = M.floor(x / 26); return (x < 84 ? -22 : x < 100 ? -46 : x < 276 ? EDGE : x < 292 ? -48 : -30) + (x < 100 || x > 276 ? 6 * h(i, 1, 15) : 2 * h(i, 2, 15) - 1); }

  // ------------------------------------------------------------------ what moves by itself. k: 0 in the wall, 1 hangs, 2 comes down, 3 lies on the pile, 4 is out: a dark place
  var A = null, ST = null;
  function fresh() { A = { t: -1, age: 0, s: [], bits: [], tick: 1, crumb: 0, pile: 0, land: -1, n: 0, big: 0, turn: 0, rub: [], mine: false, f: [], z: 2, sink: 0, re: 0, holes: 0, bw: 0, bwT: 0, eye: 0, rowOn: 0 }; for (var i = 0; i < N; i++) A.s.push({ k: 0, t: 0, dx: 0, dy: 0, vx: 0, vy: 0, a: 0, ta: 0, tx: 0, ty: 0 }); }
  fresh();
  function count() { var i, n = 0; for (i = 0; i < N; i++) if (A.s[i].k === 1) n++; return n; }
  function rest(i, o) {                                              // where a stone comes to hang: the fuller the wall, the further out and the more aslant
    var s = A.s[i], c = lay(o.face).c[i], u = o.heap / N; s.tx = (h(i, o.face, 24) - 0.5) * (4 + 5 * u); s.ty = (2.5 + 3 * h(i, o.face, 25)) * (0.8 + 0.9 * u) * (c.row ? 1 : 1.1); s.ta = (h(i, o.face, 26) < 0.5 ? -1 : 1) * (0.03 + 0.07 * h(i, o.face, 27)) * (0.8 + 1.1 * u);
  }
  function out(o, x, still) {                                        // one stone jumps out of the wall
    var c = lay(o.face).c, i, b = -1, z = 1e9, v; for (i = 0; i < N; i++) if (A.s[i].k === 0 || A.s[i].k === 4) { v = M.abs(c[i].x - x) / 30 + c[i].row * 0.55 + h(i, A.turn, 28) * 1.3 + (A.s[i].k ? 1.1 : 0); if (v < z) { z = v; b = i; } }
    if (b < 0) return false; v = A.s[b]; v.k = 1; v.t = 0; v.dx = v.dy = v.a = 0; rest(b, o); if (still) { v.t = 9; v.dx = v.tx; v.dy = v.ty; v.a = v.ta; v.vx = v.vy = 0; } else { v.vy = 95 + 40 * h(b, 1, 29); v.vx = (h(b, 2, 29) - 0.5) * 60; bits(c[b].x, c[b].y + c[b].h / 2, 7, 1); } return true;
  }
  function bits(x, y, n, k) { for (var i = 0; i < n; i++) { A.bits.push({ x: x + (M.random() - 0.5) * 24, y: y, vx: (M.random() - 0.5) * 50 * k, vy: M.random() * 20 * k, s: M.random() < 0.3 ? 2 : 1, w: M.random() < 0.4 }); if (A.bits.length > 90) A.bits.shift(); } }
  function loose(S, n, x) { var o = S.o, i, j = 0; if (A.holes) reface(o); for (i = 0; i < n && o.heap < N; i++) { o.heap++; if (out(o, x === undefined ? MID : x)) j++; } for (i = 0; i < N; i++) if (A.s[i].k === 1) rest(i, o); if (j) { sfx(o, 'crack', 0.7 + 0.1 * j, 0.8); sfx(o, 'stone', 1.1 - o.heap * 0.04, 0.7); if (o.heap > 7) sfx(o, 'tide', 0.45, 0.5); o.shiver = M.max(o.shiver, 0.35); } return j; }
  // where they come to lie: rows of a mound round x, none within the dry square, the lowest row first
  function mound(n, x, q) {
    var rows = n > 13 ? [5, 4, 3, 2] : n > 12 ? [5, 4, 3, 1] : n > 6 ? [5, 4, 3] : [[], [1], [2], [2, 1], [3, 1], [3, 2], [4, 2]][n], w = 26 * (q.wide || 1), l = [], r, i, v, k, g;
    for (r = 0; r < rows.length; r++) for (i = 0; i < rows[r]; i++) { v = (i - (rows[r] - 1) / 2 + (h(i, r, 30) - 0.5) * 0.3) * w; if (q.dry !== undefined) { k = q.dry < x ? -1 : 1; g = M.max(4, M.abs(q.dry - x) - 31 - r * 3); if (v * k > 0) v *= M.min(1, g / (w * 2)); else v *= 1.12; if (n > 6) v -= k * 8; } l.push({ x: x + v, y: -10 - r * 17 - 2 * h(i, r, 31), a: (h(i, r, 33) - 0.5) * (r ? 0.7 : 0.34), r: r }); } return l;
  }
  function fall(S, x, q) {
    var o = S.o, i, n = 0, s, c, L = lay(o.face).c, on = [], big, l, m, u, t, d, D = 0; q = q || {}; for (i = 0; i < N; i++) if (A.s[i].k === 1) { n++; c = L[i]; s = A.s[i]; on.push({ i: i, x0: c.x + s.dx, y0: c.y + s.dy, a0: s.a, w: c.w, h: c.h, row: c.row, f: o.face }); }
    o.fell = n; o.heap = 0; if (!n) return 0; big = n > 6; d = q.secs || 0.4; on.sort(function (a, b) { return a.row - b.row || a.x0 - b.x0; }); m = big ? M.max(n + 2, 13) - n : 0; for (i = 0; i < m; i++) on.push({ i: N + i, x0: MID - 60 + 120 * h(i, o.face, 34), y0: -118 - 10 * i, a0: 0.3, w: 25 + 9 * h(i, 1, 34), h: 20 + 4 * h(i, 2, 34), row: 3, f: 1, more: true }); l = mound(n + m, x, q); A.f = []; A.how = q.how || 'all';
    for (i = 0; i < on.length; i++) {
      s = on[i]; c = l[i]; s.x1 = c.x; s.y1 = c.y; s.a1 = c.a; s.r = c.r; s.k = 2; s.d = d; t = 0.016 * i; u = (s.x0 - MID) / 148 + 0.5;
      if (A.how === 'rows') t = c.r * (q.gap || 0.34) + 0.01 * i; else if (A.how === 'curtain') t = 0.55 * (q.from > 0 ? 1 - u : u) + 0.03 * s.row; else if (A.how === 'ripple') t = M.abs(s.x0 - x) / 74 * 0.4 + s.row * 0.05; else if (A.how === 'slab') { t = s.more ? 0.1 : 0; if (!s.more) { s.xm = s.x0 + x - MID; s.ym = s.y0 + 60 - 6; s.d2 = 0.16; } }
      s.d = d; s.t = -(q.delay || 0) - t; D = M.max(D, t); A.f.push(s); if (s.i < N) { A.s[s.i].k = 4; A.s[s.i].t = 0; }
    }
    A.rowOn = 0; A.land = (q.delay || 0) + D + d + (A.how === 'slab' ? 0.16 : 0); A.n = n; A.mid = x; A.on = q.on || null; A.onx = q.on ? q.on.x : 0; A.z = 2; A.sink = 0; A.re = 0; A.holes = 1; A.quiet = !!q.quiet; sfx(o, 'crack', 0.5, 1); if (big) sfx(o, 'tide', 0.4, 0.8); return n;
  }
  function pile(z) { if (z !== undefined) A.z = z; var y = 0; A.f.forEach(function (s) { y = M.min(y, s.y1); }); return -y + 9; }
  function take(x, r) { var l = []; A.f = A.f.filter(function (s) { if (s.k !== 3 || (r && (M.abs(s.x1 - x) > r || !s.r))) return true; l.push(s); return false; }); return l; }
  // the wall gives itself a new face: the next course slides down over the holes
  function reface(o) { var i, big = A.n > 6; A.holes = 0; A.re = 0; for (i = 0; i < N; i++) if (A.s[i].k === 4) A.s[i].k = 0; if (big) o.face++; }
  function lands(o) { return M.max(0, A.land); }
  function hang(S, i) { var c = lay(S.o.face).c[i], s = A.s[i], on = s.k === 1; return { x: c.x + (on ? s.dx : 0), y: c.y + (on ? s.dy : 0), w: c.w, h: c.h, on: on }; }
  function near(S, x) { var c = lay(S.o.face).c, i, b = -1, z = 1e9, v; for (i = 0; i < N; i++) if (A.s[i].k === 1) { v = c[i].row * 200 + M.abs(c[i].x - x); if (v < z) { z = v; b = i; } } return b; }
  function nudge(S, i, dx, dy) { var s = A.s[i], c = lay(S.o.face).c[i]; if (!s) return; if (s.k === 1) { s.vx += dx * 9; s.vy += dy * 9; } bits(c.x, c.y + c.h / 2, 5, 1); sfx(S.o, 'stone', 1.3, 0.6); }
  function drop(S, i, x) { var s = A.s[i], k = A.s.map(function (q) { return q.k; }), n = S.o.heap; if (!s || s.k !== 1) return 0; A.s.forEach(function (q, j) { if (j !== i && q.k === 1) q.k = 9; }); fall(S, x === undefined ? hang(S, i).x : x, { secs: 0.36, stay: 0.7 }); A.s.forEach(function (q, j) { if (q.k === 9) q.k = k[j]; }); S.o.heap = n - 1; S.o.fell = 1; return 1; }

  function step(o, t) {
    var dt = t - A.t, i, s, c, u, w, n, L, S = ST; if (dt === 0) return; if (dt < 0 || dt > 0.3) dt = 0.016; A.t = t; A.age += dt; L = lay(o.face).c;
    if ((n = count()) < o.heap) { for (i = n; i < o.heap; i++) out(o, MID); for (i = 0; i < N; i++) if (A.s[i].k === 1) rest(i, o); } else if (n > o.heap) for (i = N - 1; i >= 0 && n > o.heap; i--) if (A.s[i].k === 1) { A.s[i].k = 0; n--; }
    o.shiver = M.max(0, o.shiver - dt * 0.9); o.dust = M.max(0, o.dust - dt * (o.dust > 0.75 ? 0.4 : 0.7)); u = (typeof o.pressT === 'number' ? o.pressT : o.heap / N) - o.press; o.press += cl(u, -dt * 1.6, dt * 1.6);
    for (i = 0; i < N; i++) {
      s = A.s[i]; s.t += dt; if (s.k === 1) { for (w = 0; w < 2; w++) { u = dt / 2; s.vx += ((s.tx - s.dx) * 260 - s.vx * 11) * u; s.vy += ((s.ty - s.dy) * 300 - s.vy * 12) * u; s.dx += s.vx * u; s.dy += s.vy * u; } s.a += (s.ta + s.vx * 0.002 - s.a) * M.min(1, dt * 12); }
    }
    if (A.on) { u = A.on.x - A.onx; A.onx = A.on.x; if (A.land > 0) { A.mid += u; for (i = 0; i < A.f.length; i++) if (A.f[i]) A.f[i].x1 += u; } else A.on = null; }
    for (i = 0; i < A.f.length; i++) { s = A.f[i]; s.t += dt; if (s.k === 2 && s.d2 && !s.hit && s.t >= s.d) { s.hit = 1; if (!A.rowOn) { A.rowOn = 1; sfx(o, 'land', 0.4, 1); sfx(o, 'stone', 0.4, 1); if (S && S.kit) S.kit.shake(6); } } if (s.k === 2 && s.t >= s.d + (s.d2 || 0)) { s.k = 3; s.t = 0; s.wob = 1; if (A.how !== 'all' && !A.quiet && !s.more) { if (A.how === 'rows' ? s.r >= A.rowOn : true) { if (A.how === 'rows') A.rowOn = s.r + 1; sfx(o, 'stone', 0.9 - 0.1 * s.r - 0.02 * i, 0.8); if (A.how === 'rows') sfx(o, 'land', 0.7 - 0.1 * s.r, 0.9); if (S && S.kit) S.kit.shake(A.how === 'rows' ? 4 : 2); bits(s.x1, s.y1, 5, 3); } } } }
    if (A.f.length && !A.sink && S && !S.busy && !S.over && A.land < 0) { A.sink = 0.001; sfx(o, 'stone', 0.5, 0.35); }      // the next choice: it settles into the ground, and up there the next course comes down
    if (A.sink > 0) { A.sink += dt / 0.75; if (A.sink >= 1) { A.f = []; A.sink = 0; } }
    if (A.holes && S && !S.busy && !S.over && A.land < 0) { A.re += dt / 0.6; if (A.re >= 1) { reface(o); sfx(o, 'land', 0.5, 0.3); } }
    if (A.bwT > 0 && (A.bwT -= dt) <= 0) A.bw = 0;
    if (A.land > 0 && (A.land -= dt) <= 0) {                          // the ground
      A.land = -1; n = A.n; u = n / N; if (n > 6) { A.bw = 1; A.bwT = 0.12; } else o.dust = M.max(o.dust, 0.16 + 0.06 * n); o.rubble = M.min(3, o.rubble + 0.15 + n * 0.09); sfx(o, 'stone', 0.75 - 0.35 * u, 1); sfx(o, 'land', 0.6, 1); if (n > 2) sfx(o, 'door_burst', 0.6 - 0.2 * u, 0.9); if (n > 6) { sfx(o, 'big_bell', 0.3, 0.5); sfx(o, 'thunder', 0.5, 0.9); }
      while (A.rub.length < M.round(o.rubble * 15)) litter(A.mid + (h(A.rub.length, A.turn, 51) - 0.5) * (50 + n * 9)); if (S && S.kit) S.kit.shake(3 + n * 0.7); for (i = 0; i < 10 + n; i++) A.bits.push({ x: A.mid + (M.random() - 0.5) * 60, y: -6, vx: (M.random() - 0.5) * 260, vy: -60 - M.random() * 170, s: 1 + (M.random() * 2.6 | 0), w: M.random() < 0.5 }); A.turn++;
    }
    // it is never quite still up there
    if (o.heap && (A.tick -= dt * (0.4 + o.heap * 0.12)) < 0) { A.tick = 0.6 + M.random(); i = M.random() * N | 0; if (A.s[i].k === 1) { A.s[i].vy += 16 + o.heap; A.s[i].vx += (M.random() - 0.5) * 24; bits(L[i].x, L[i].y + L[i].h / 2, 2 + (o.heap > 7 ? 4 : 0), 0.4); sfx(o, 'tick_low', 0.7 + M.random() * 0.5, 0.25); if (o.heap > 7 && M.random() < 0.4) sfx(o, 'stone', 0.4, 0.2); } }
    if ((A.crumb -= dt * M.max(0, o.heap - 2)) < 0 && o.heap > 2) { A.crumb = 1.6; i = M.random() * N | 0; if (A.s[i].k === 1) bits(L[i].x + (M.random() - 0.5) * L[i].w * 0.8, L[i].y + L[i].h / 2, 1, 0.1); }
    for (i = A.bits.length - 1; i >= 0; i--) { c = A.bits[i]; c.vy += 330 * dt; c.x += c.vx * dt; c.y += c.vy * dt; if (c.y > 1) A.bits.splice(i, 1); }
    if (!S || !S.st) return; S.st.rise = M.round(o.look * 34); c = S.st.cam; if (!S.busy && !S.over && !S.kneeling) { c.zf = 1.06; c.hold = MID; A.mine = true; } else if (A.mine) { A.mine = false; if (c.zf === 1.06) c.zf = 0; if (c.hold === MID) c.hold = null; }      // while you choose the whole heap is in the picture
  }

  // ------------------------------------------------------------------ drawing. p.X(world x), p.Y(world y), p.Z: see scale()
  var TEX = null, DIM = null, RAW = 0, xs = [];
  function span(P, y) { var i, j, n = P.length >> 1, a = 1e9, b = -1e9, v, y0, y1; for (i = 0, j = n - 1; i < n; j = i++) { y0 = P[i * 2 + 1]; y1 = P[j * 2 + 1]; if ((y0 > y) !== (y1 > y)) { v = P[i * 2] + (y - y0) / (y1 - y0) * (P[j * 2] - P[i * 2]); if (v < a) a = v; if (v > b) b = v; } } xs[0] = a; xs[1] = b; return b > a; }
  var PT = new Array(12);
  // one cut stone: a pale face with strokes of the chisel, light on its upper edge; the side it is hung over you with is black (you see it from below)
  function block(g, m, x, y, w, hh, a, seed, hue, heavy) {      // heavy: it falls or lies before a pale ground: more black on it. heavy 2: only its black shape, 3: only its line
    if (m === HUES[0]) m = TONE; var lies = heavy === 4; if (heavy > 1 && !lies) return shape(g, heavy === 2 ? m[0] : m[6], heavy === 2 ? m[6] : m[0], x, y, w, hh, a);
    var c = M.cos(a), s = M.sin(a), k = M.min(w, hh), e = function (j) { return (h(j, seed, 33) - 0.5) * M.min(6, k * 0.24); }, q = [-w / 2 + e(1) + (h(1, seed, 32) > 0.6 ? k * 0.3 : 0), -hh / 2 + e(2) * 0.6, w / 2 - k * (h(2, seed, 32) > 0.5 ? 0.34 : 0.08), -hh / 2 + e(3) * 0.6, w / 2 + e(4), -hh / 2 + k * 0.2 + e(5), w / 2 + e(6), hh / 2 + e(7) * 0.7, -w / 2 + k * (h(3, seed, 32) > 0.5 ? 0.36 : 0.1), hh / 2 + e(8), -w / 2 + e(9), hh / 2 - k * 0.24], i, y0 = 1e9, y1 = -1e9, r, n, l, z = M.floor((A.age || 0) * 6) % 3, t = TEX && (heavy && DIM ? DIM : TEX)[(z + seed) % 3].get(hue || 0), u, und = M.max(1, hh * (heavy ? 0.3 : 0.2)), side = M.max(1, M.min(heavy && !lies ? 5 : 3, w * (heavy && !lies ? 0.12 : 0.06))), rim = heavy && !lies ? 2 : 1, b = hh > 9;
    for (i = 0; i < 6; i++) { PT[i * 2] = x + q[i * 2] * c - q[i * 2 + 1] * s; PT[i * 2 + 1] = y + q[i * 2] * s + q[i * 2 + 1] * c; y0 = M.min(y0, PT[i * 2 + 1]); y1 = M.max(y1, PT[i * 2 + 1]); } y0 = M.floor(y0); y1 = M.ceil(y1);
    for (r = y0; r < y1; r++) {
      if (!span(PT, r + 0.5)) continue; l = M.round(xs[0] - (h(r >> 1, seed, 34) > 0.7 ? 1 : 0)); n = M.round(xs[1] + (h(r >> 1, seed, 35) > 0.7 ? 1 : 0)) - l; if (n < 1) continue; u = r - y0; fill(g, m[0], l - rim, r, n + 2 * rim, 1); if (heavy && !u) fill(g, m[0], l, r - 1, n, 1);
      if (r < y1 - und && n > 3) { if (t) g.drawImage(t, (seed * 37) % 190, (u + seed * 29) % FH, n - 1, 1, l, r, n - 1, 1); if (u && u < (b ? 3 : 2) && h(r, seed, 36 + z) > 0.1) fill(g, m[6], l + 1, r, n - 3, 1); i = side + h(r >> 1, seed, 38) * 2 | 0; if (h(r >> 1, seed, 37) > 0.1) fill(g, m[r & 3 ? 0 : 2], l + n - i, r, i, 1); }
      else if (b && h(r, seed, 31 + z) > 0.45) fill(g, m[2], l + 2 + h(r, seed, 30) * n * 0.5, r, n * 0.35, 1);
    }
  }
  function shape(g, c, rim, x, y, w, hh, a) { for (var j = 1; j >= 0; j--) { var W = w / 2 + j, Q = hh / 2 + j, C = M.cos(a), s = M.sin(a), k = Q * 0.4, q = [-W + k, -Q, W, -Q + 1, W, Q - k, W - k, Q, -W, Q, -W, -Q + k], i, r, y0 = 1e9, y1 = -1e9; for (i = 0; i < 6; i++) { PT[i * 2] = x + q[i * 2] * C - q[i * 2 + 1] * s; PT[i * 2 + 1] = y + q[i * 2] * s + q[i * 2 + 1] * C; y0 = M.min(y0, PT[i * 2 + 1]); y1 = M.max(y1, PT[i * 2 + 1]); } for (r = M.floor(y0); r < y1; r++) if (span(PT, r + 0.5)) fill(g, j ? rim : c, xs[0], r, xs[1] - xs[0], 1); } }
  // the dark place it came out of: strokes in the black, light on the lower lip
  function hollow(g, m, x, y, w, hh, seed, z) { var i, r; fill(g, m[0], x - w / 2 - 1, y - hh / 2 - 1, w + 2, hh + 2); for (i = 0; i < 9; i++) { r = h(i, seed, 63); fill(g, m[i & 1 ? 1 : 2], x - w / 2 + 3 + r * w * 0.6, y - hh / 2 + 3 + (hh - 5) * i / 9, w * 0.34 * h(i, seed, 64 + z), 1); } for (i = 0; i < w; i += 4) if (h(i, seed, 65) > 0.65) fill(g, m[5], x - w / 2 + i, y + hh / 2, 3, 1); }

  // the next course slides down into the hole
  function shut(g, m, x, y, w, hh, seed, z, t, sx, sy, u) { x = M.round(x - w / 2); y = M.round(y - hh / 2); w = M.round(w); var n = M.round(hh * u * u), i; if (n < 2) return; g.drawImage(t, M.max(0, sx), M.max(0, sy), w, n, x, y, w, n); for (i = 0; i < w; i += 3) { fill(g, m[0], x + i, y + n - 1, 3, 3 + 3 * h(i, seed, 66 + z)); fill(g, m[6], x + i, y + n - 2, 3, 1); } }

  var place = R.Grit.place({
    id: 'quarry', bounds: [-40, 400], flakes: 0, wind: 0, rush: function (p) { var m = p.m; return [m[5], m[4], m[6], m[3], m[5], m[0]]; },
    build: function (K) {
      function face(base) { return own(K.sheets(FW, FH, function (x, y, v) {      // a face as the pick leaves it: bands of short strokes, one band to the left, the next to the right
        var yy = y + 5 * K.big(x, 3, 60), i = M.floor(yy / 17), b = yy - i * 17, X = i & 1 ? x : 700 - x, s = K.st(X * 2 + v * 31 + i * 23, y * 2 + v * 7), f = K.fl(x + v * 40, y), e = K.big(x + 300, y, 38), w = K.big(x, y + 90, 23), n = e * e * 0.42 + (w > 0.62 ? 0.1 : 0); if (b < 1 && f > 0.35 && w > 0.4) return base - 1; if (s < 0.04 && e > 0.4) return base - 2; if (s < n) return base - 1; return s > 0.95 - (1 - e) * (1 - e) * 0.5 ? base + 1 : base;
      })); }
      TEX = face(5); DIM = face(4); return { face: TEX, dim: DIM,
        back: own(K.sheets(FW, 90, function (x, y, v) {                   // behind them: a stair for giants goes up to the right. White treads, grey risers, drill holes along every edge
          var s = K.st(x * 2 + v * 19, y * 2 + v * 5), f = K.fl(x + v * 23, y), u = 89 - y, c = [[0, 14], [66, 30], [128, 47], [206, 63], [282, 25], [340, 8]], i = 5, d, w; while (x < c[i][0]) i--; d = c[i][1] - u; w = x - c[i][0];
          if (d < 0) { if (u < 30 && K.md(x + 30, 97) < 1.5 && f > 0.15) return 3; return s < 0.07 ? 4 : s < 0.24 ? 5 : 6; }      // the far face, nearly white
          if (d < 3) return f < 0.08 ? 3 : 6; if (d < 4.5) return f > 0.2 ? 0 : 3; if (w < 1.6 + f && c[i][1] > (i ? c[i - 1][1] : 0)) return 0; if (w < 7 && s > 0.4) return 6; if (K.md(x, 8) === 0 && d > 6 && d < 13 && h(M.floor(x / 8), i, 41) > 0.3) return 0; return s < 0.2 ? 3 : s < 0.62 ? 4 : 5;
        })),
        floor: own(K.sheets(FW, 190, function (x, y, v) {                 // the step they stand on, seen a little from above, then its cut front, then the next one down in the dark
          var s = K.st(x + v * 29, y * 3 + v * 11), f = K.fl(x + v * 13, y), k = K.md(x + y * 0.9 + 9 * K.big(x, y, 20), 74), e = 17 + 2 * K.big(x, 1, 9); if (y < 1.4) return f < 0.2 ? 0 : 3; if (y < e) return k < 1.3 && f > 0.2 ? 0 : s < 0.12 ? 4 : s < 0.3 ? 5 : 6; if (y < e + 1.5) return 6;
          k = K.md(x + 20, 66); if (y < 66) { if (y < e + 4) return 0; if (k < 1.6 + f) return 0; if (K.md(x, 7) === 0 && y < e + 15 && h(M.floor(x / 7), 5, 41) > 0.3) return 0; return s < 0.2 + (y - e) / 150 ? 2 : s < 0.62 ? 3 : 4; } if (y < 69) return f < 0.2 ? 2 : 5; if (y < 80) return s < 0.4 ? 2 : 3; if (y < 83) return 0; return s > 0.86 + (y - 83) / 700 ? 2 : s > 0.7 ? 1 : 0;
        }))
      };
    },
    back: function (p) { tone(p); scale(p); step(p.o, p.t); if (A.eye > 0) { eye(p); return; } if (A.bw) { page(p); return; } behind(p); over(p); },
    floor: function (p) { tone(p); scale(p); if (A.eye > 0) return; if (A.bw) { lie(p, 0, A.bw === 1 ? 2 : 3); return; } ground(p); if (A.f.length && p.o.dust > 0.02 && p.o.dust <= 0.93) dust(p); lie(p, 0); if (p.g.canvas) fill(p.g, INK, 0, p.g.canvas.height - 1, 180, 1); },
    front: function (p) { tone(p); if (A.bw || A.eye > 0) return; p.Z = 1; p.X = function (x) { return M.round(x - RAW); }; p.Y = function (y) { return M.round(p.fy + y); }; before(p); }
  });
  function tone(p) { if (p.m === HUES[0]) p.m = TONE; return p; }
  // the contact. 1: a white page, all of it black: the hole, the pile and who stands dry (the bodies are inked by crash()); 2: the same as a line
  function page(p) { var g = p.g, m = p.m, i, x, y = p.Y(EDGE), Z = p.Z; fill(g, m[6], 0, 0, 180, 700); if (A.bw === 1) { for (i = 0; i < 180; i += 3) { x = RAW + 90 + (i - 90) / Z; if (x > 100 && x < 276) fill(g, m[0], i, 0, 3, y + 5 * h(x >> 3, 1, 75) - 8 + 14 * h(i, A.turn, 76) * h(i, 2, 76)); else fill(g, m[0], i, 0, 3, p.Y(edge(x)) - 4 * h(i, 3, 76)); } } else for (i = 0; i < 180; i += 3) { fill(g, m[0], i, y - 4 + 5 * h(i >> 3, 1, 75), 3, 1); if (h(i, 4, 76) > 0.6) fill(g, m[0], i, y - 60 * h(i, 5, 76), 1, 20 * h(i, 6, 76)); }
    fill(g, m[0], 0, p.fy, 180, A.bw === 1 ? 700 : 2); if (A.bw === 1) for (i = 0; i < 9; i++) fill(g, m[6], i * 22 + 9 * h(i, 1, 77), p.fy + 5 + 9 * h(i, 2, 77), 8 + 14 * h(i, 3, 77), 1); }
  // from right below, straight up: they grow. A.eye 0 .. 1, A.ex: over whose head
  function eye(p) { var g = p.g, m = p.m, u = A.eye, z = 0.34 + 0.2 * u + 1.5 * u * u * u, x = p.X(A.ex), y = p.fy - 122 + 26 * u, i, c, k, a, r, q; fill(g, m[5], 0, 0, 180, 700); for (i = 0; i < 96; i++) { a = i / 96 * 6.283 + 0.04 * h(i, p.v, 78); c = M.cos(a); r = M.sin(a); k = 44 / M.max(M.abs(c), M.abs(r) * 1.3) + 9 * h(i, 1, 78); q = 210 * h(i, 2, 78) + 40; bar(g, m[i % 4 ? (i & 1 ? 2 : 0) : 4], x + c * k, y + r * k, x + c * (k + q), y + r * (k + q), 1 + 2.4 * h(i, 3, 78)); }
    for (i = -46; i < 46; i++) { a = 50 + 8 * h(i >> 2, 2, 79); fill(g, m[0], x - a, y + i * 0.86, a * 2 + 6 * h(i >> 2, 3, 79), 2); }
    for (i = 0; i < 12; i++) { c = (i * 5) % 12; k = 24 + 12 * h(c, 1, 80); a = ((c % 4) - 1.5 + (c >> 2 & 1) * 0.4) * 33; r = ((c >> 2) - 1) * 29; block(g, m, x + a * z, y + r * z, k * z * 1.15, 24 * z * 1.1, (h(c, 2, 80) - 0.5) * (0.5 + 2.2 * u), c + 7, p.hue, true); }
    fill(g, m[0], 0, p.fy + 1, 180, 700); for (i = 0; i < 180; i += 5) fill(g, m[0], i, p.fy - 2 * h(i, 1, 81), 5, 4); }
  // as in draught_place.js: up to twice its size the lens shows a place pixel for pixel, only the bodies grow; so the place is laid out for the size that is about to be shown
  function scale(p) { var q = R.Lens7.state(), z = p.Z = q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? 180 / q.sw : 1; p.X = function (x) { return M.round(90 + (x - RAW - 90) * z); }; p.Y = function (y) { return M.round(p.fy + y * z); }; return p; }
  function arena(o) { var B = place(o), b = B.back, f = B.front; B.back = function (g, t, cam, op) { if (A.bw || A.eye || o.still || (A.n > 6 && A.f.length)) R.Grit.rush.k = 0; RAW = cam && cam.x || 0; b.call(B, g, t, cam, op); }; B.front = function (g, t, cam, op) { RAW = cam && cam.x || 0; f.call(B, g, t, cam, op); }; return B; }

  function behind(p) {
    var g = p.g, m = p.m, q = p.q, o = p.o, x, y = p.fy - 90, i, w, hh, t, a; fill(g, m[6], 0, 0, 180, p.fy); t = q.back[p.v].get(p.hue); x = -K0.md(-p.X(0) + 20, FW); g.drawImage(t, x, y); g.drawImage(t, x + FW, y);
    if (o.hole > 0) {      // where he came out: a square room in the stone, black at its near edges, grey at its back so that he is still seen before it
      w = 42 * p.Z * o.hole; hh = 52 * p.Z * o.hole; x = p.X(o.holeX) - w / 2; for (i = 0; i < hh; i++) { a = h(i >> 2, 3, 42) * 2.4; t = h(i >> 2, 4, 42) * 2; fill(g, m[0], x + a, p.fy - i, w - a - t, 1); if (i > 2 && i < hh - 8 * p.Z) { fill(g, m[4], x + 8 * p.Z + a, p.fy - i, w - 10 * p.Z - a - t, 1); if (h(i, 6, 42 + p.v) > 0.45) fill(g, m[2], x + 8 * p.Z + h(i, 7, 42) * w * 0.5, p.fy - i, w * 0.25, 1); } if (h(i >> 1, 8, 42) > 0.3) fill(g, m[6], x + w - t, p.fy - i, 1, 1); }
    }
  }
  function over(p) {
    var g = p.g, m = p.m, o = p.o, L = lay(o.face), Z = p.Z, i, c, s, x, y, w, n, t = p.q.face[p.v].get(p.hue), t2 = p.q.dim[p.v].get(p.hue), sh, u, X, e;
    // the great slabs. Each course stands out over the one below it, so each has a black edge under it
    x = p.X(MID - 82); w = p.X(MID + 82) - x; e = p.Y(-138); g.drawImage(t, 60, 0, w, p.Y(EDGE) - e, x, e, w, p.Y(EDGE) - e);
    for (i = L.more.length - 1; i >= 0; i--) { c = L.more[i]; x = p.X(c.x); w = p.X(c.x + c.w) - x; y = p.Y(c.y); n = y - p.Y(c.y - c.h); if (x > 180 || x + w < 0 || y < 0) continue; g.drawImage(c.t ? t2 : t, i * 31 % 200, i * 47 % 150, w, n, x, y - n, w, n); }
    for (i = 0; i < L.more.length; i++) { c = L.more[i]; x = p.X(c.x); w = p.X(c.x + c.w) - x; y = p.Y(c.y); n = y - p.Y(c.y - c.h); if (x > 184 || x + w < -4 || y < -8) continue; if (c.r) under(g, m, x, y, w, (2 + c.r * 1.9 + 3 * o.press) * Z, i, p.v); for (s = 0; s < n; s += 5) { u = h(s, i, 48); fill(g, m[0], x - (u > 0.6 ? 1 : 0), y - s - 5, u > 0.7 ? 3 : u > 0.12 ? 1 : 0.1, 6); if (u > 0.4) fill(g, m[6], x + 2, y - s - 5, 1, 4); } }
    // a clean face over the two: only hair lines say where it can break
    for (i = 0; i < N; i++) { c = L.c[i]; x = p.X(c.x - c.w / 2); y = p.Y(c.y + c.h / 2); w = c.w * Z; n = c.h * Z; for (s = 2; s < w; s += 4) if (h(s, i, 47) > 0.45) fill(g, m[2], x + s, y, 3, 1); for (s = 2; s < n; s += 4) if (h(s, i, 49) > 0.45) fill(g, m[3], x, y - s, 1, 3); }
    // the jaw and the shadow under it: it grows down the wall with every stone
    for (x = 0; x < 180; x++) { X = RAW + 90 + (x - 90) / Z; e = p.Y(edge(X)); if (X < 100 || X > 276) { y = p.Y(EDGE); if (e > y) { g.drawImage(t2, x, 30, 1, e - y, x, y, 1, e - y); if (x % 3 === 0) fill(g, m[3], x, y + (e - y) * 0.6, 1, (e - y) * 0.4); } } sh = (9 + 17 * o.press + 4 * h(X >> 4, 1, 44) + 2 * h(X >> 2, 3, 44)) * Z; fill(g, m[0], x, e, 1, sh); if (h(X >> 2, 2, 43) > 0.35) fill(g, m[6], x, e - 1, 1, 1); }
    u = 5 + 20 * o.press; for (i = -4; i < 30; i++) { X = i * 7 - K0.md(RAW, 7) + h(i, p.v, 43) * 2; s = (u * 0.75 * (0.3 + h(i + M.floor(RAW / 7), 4, 43))) * Z; y = p.Y(EDGE) + 5 * Z + u * 0.8 * Z; for (n = 0; n < s; n += 2) fill(g, m[n > s * 0.7 ? 2 : 0], X + n * 0.7, y + n, 2, 2); }      // slanted strokes at its end
    crane(p);
    for (i = 0; i < N; i++) if (A.s[i].k) { c = L.c[i]; hollow(g, m, p.X(c.x), p.Y(c.y), c.w * Z, c.h * Z, i, p.v); if (A.re && A.s[i].k === 4) shut(g, m, p.X(c.x), p.Y(c.y), c.w * Z, c.h * Z, i, p.v, t, 60 + p.X(c.x - c.w / 2) - p.X(MID - 82), p.Y(c.y - c.h / 2) - p.Y(-138), M.min(1, A.re)); }
    for (i = N - 1; i >= 0; i--) if (A.s[i].k === 1) { s = A.s[i]; c = L.c[i]; u = o.shiver * 1.6; X = c.x + s.dx + (h(i, p.t * 30 | 0, 45) - 0.5) * 2 * u; e = c.y + s.dy + (h(i, p.t * 30 | 0, 46) - 0.5) * 2 * u; stoneAt(p, X, e, c.w * 0.98, c.h * 0.98, s.a, i, o.face); held(p, i, X, e, c, s); }
    rain(p);
  }
  function under(g, m, x, y, w, n, i, v) { for (var j = 0, u; j < w; j += 3) { u = h(j, i, 47); fill(g, m[0], x + j, y - (u > 0.7 ? 1 : 0), 3, n * (0.6 + 0.8 * u)); if (u > 0.25) fill(g, m[6], x + j, y - 2, 3, 1); if (h(j, i, 50 + v) > 0.7) fill(g, m[2], x + j, y + n + 1, 1, 2); } }
  // what keeps it up there: an iron wedge, or a chain round it, or only its neighbour
  function held(p, i, x, y, c, s) {
    var g = p.g, m = p.m, Z = p.Z, j, k = (i * 5 + p.o.face) % 4, X, Y; if (k === 0) { for (j = 0; j < c.h * 0.9 * Z; j += 4) { X = p.X(x - c.w * 0.18) + j * s.a * -1; Y = p.Y(y - c.h * 0.62) + j; fill(g, m[0], X - 1, Y, (j & 4) ? 5 : 3, 4); fill(g, m[5], X + ((j & 4) ? 1 : 0), Y + 1, 1, 2); } }
    else if (k === 2) { X = p.X(c.x + c.w * 0.24); Y = p.Y(c.y - c.h * 0.44 + s.dy); for (j = 0; j < 9 * Z; j++) fill(g, m[0], X - (9 * Z - j) * 0.32, Y - 5 * Z + j, (9 * Z - j) * 0.64, 1); fill(g, m[6], X - 1, Y - 5 * Z, 2, 1); }
  }
  // the crane: a black iron arm beside the wall, and its chain with a hook that is never still
  function bar(g, c, x0, y0, x1, y1, w) { var n = M.max(M.abs(x1 - x0), M.abs(y1 - y0)) | 0, i, u = M.abs(y1 - y0) > M.abs(x1 - x0); for (i = 0; i <= n; i++) fill(g, c, x0 + (x1 - x0) * i / n - (u ? w / 2 : 0), y0 + (y1 - y0) * i / n - (u ? 0 : w / 2), u ? w : 1, u ? 1 : w); }
  function crane(p) {
    var g = p.g, m = p.m, Z = p.Z, i, a, b, x = p.X(290), y = p.Y(-20), X = p.X(264), Y = p.Y(-330), k; if (p.o.nocrane) return;
    bar(g, m[0], x, y, X, Y, 3 * Z); bar(g, m[0], x + 13 * Z, y, X + 3, Y, 2 * Z); for (i = 0; i < 15; i++) { a = i / 15; b = (i + 1) / 15; k = 13 * Z; bar(g, m[0], x + (X - x) * a + (i & 1 ? k * (1 - a) : 0), y + (Y - y) * a, x + (X - x) * b + (i & 1 ? 0 : k * (1 - b)), y + (Y - y) * b, 1.4); }
    a = M.sin(A.age * 0.9) * 0.05 + o2(p) * 0.04 * M.sin(A.age * 21); X = p.X(114); Y = p.Y(-300); k = p.Y(-150 + 0) - Y; for (i = 0; i < k; i += 4) { fill(g, m[0], X + M.sin(a) * i - ((i & 4) ? 1 : 0), Y + i, (i & 4) ? 4 : 2, 4); if (i & 4) fill(g, m[5], X + M.sin(a) * i + 1, Y + i + 1, 1, 2); }
    X += M.sin(a) * k; Y += k; fill(g, m[0], X - 3, Y, 8, 6); for (i = 0; i < 12 * Z; i++) { b = i / (12 * Z) * 4.2 - 1; fill(g, m[0], X + 1 + M.sin(b + 0.6) * 5 * Z, Y + 10 * Z - M.cos(b + 0.6) * 5 * Z, 3, 3); }
  }
  function o2(p) { return p.o.shiver; }
  function stoneAt(p, x, y, w, hh, a, i, f, heavy) { block(p.g, p.m, p.X(x), p.Y(y), w * p.Z, hh * p.Z, a, i + 3 + f * 13, p.hue, heavy); }
  function ground(p) { var g = p.g, t = p.q.floor[p.v].get(p.hue), x = -K0.md(-p.X(0), FW); g.drawImage(t, x, p.fy); g.drawImage(t, x + FW, p.fy); if (p.o.tilt) tip(p); rubble(p, 0); }
  function tip(p) { var o = p.o, a = -o.tilt * 0.28, g = p.g, m = p.m, x = p.X(o.tiltX), w = 44 * p.Z; fill(g, m[0], x - w / 2, p.fy, w, 9 * p.Z); block(g, m, x, p.fy + (4 - M.abs(o.tilt) * 6) * p.Z, w, 12 * p.Z, a, 5, p.hue); }      // a slab of the ground that tips
  function rubble(p, near) {
    var o = p.o, n = M.round(o.rubble * 15), i, q; while (A.rub.length < n) { i = A.rub.length; litter(MID + (h(i, 1, 51) - 0.5) * 160); }
    for (i = 0; i < n; i++) { q = A.rub[i]; if (q.near === near) block(p.g, p.m, p.X(q.x), p.Y(q.y), q.s * 1.5 * p.Z, q.s * p.Z, q.a, i + 70, p.hue, true); }
  }
  function litter(x) { var i = A.rub.length, near = i % 4 === 3 ? 1 : 0, s = near ? 3 + 3 * h(i, 2, 50) : 5 + 7 * h(i, 2, 50) * h(i, 3, 50) * 1.4; A.rub.push({ x: x, near: near, s: s, y: near ? 7 + 7 * h(i, 2, 52) : -s * 0.3 + 2 * h(i, 3, 52), a: (h(i, 4, 53) - 0.5) * 0.9 }); }
  function rain(p) { for (var i = 0, b; i < A.bits.length; i++) { b = A.bits[i]; fill(p.g, p.m[b.w ? 5 : 0], p.X(b.x), p.Y(b.y), b.s, b.s + (b.vy > 90 ? 1 : 0)); } }
  function before(p) {
    rubble(p, 1);
    lie(p, 1);
    if (p.o.dust > 0.02 && (p.o.dust > 0.93 || !A.f.length)) dust(p);
  }
  // the stones that come down or lie there. front 1: before the bodies, 0: behind them (A.z: 2 all before, 1 only the lowest row, 0 none). how 2, 3: as in block()
  function lie(p, front, how) {
    var i, s, u, x, y, a, c0, g = p.g, k = A.sink, f; if (!A.f.length) return; if (k > 0) { g.save(); g.beginPath(); g.rect(-20, -400, 260, 400 + p.fy + 4); g.clip(); }
    for (i = A.f.length - 1; i >= 0; i--) {
      s = A.f[i]; f = s.k === 2 || A.z === 2 || (A.z === 1 && !s.r); if (!how && f !== !!front) continue; if (s.k === 2 && s.t < 0) { x = s.x0 + (h(i, p.t * 30 | 0, 45) - 0.5) * 2; y = s.y0; a = s.a0; if (s.more) continue; }
      else if (s.k === 2 && s.d2) { u = cl(s.t / s.d, 0, 1); x = s.xm + (s.x0 - s.xm) * (1 - u); y = s.y0 + (s.ym - s.y0) * u * u; a = s.a0 * (1 - u); if (s.t > s.d) { u = cl((s.t - s.d) / s.d2, 0, 1); x += (s.x1 - x) * u; y += (s.y1 - y) * u; a = s.a1 * u; } }
      else if (s.k === 2) { u = cl(s.t / s.d, 0, 1); x = s.x0 + (s.x1 - s.x0) * u; y = s.y0 + (s.y1 - s.y0) * u * u; a = s.a0 + (s.a1 - s.a0) * u * u; }
      else { x = s.x1; y = s.y1; a = s.a1; if (s.t < 0.3) y -= M.sin(M.min(1, s.t / 0.12) * 3.14) * 3 * (s.r ? 1 : 0.4); if (k > 0) { y += k * k * (30 + s.r * 17); a += (h(i, 3, 82) - 0.5) * 0.5 * k; } }
      if (s.k === 2 && s.t > 0.06 && !how) for (c0 = 0; c0 < 5; c0++) fill(g, p.m[c0 & 1 ? 0 : 3], p.X(x + (h(i, c0, 70) - 0.5) * s.w * 0.9), p.Y(y - s.h / 2 - 34 * u * h(i, c0, 71) - 4), 1, 6 + 34 * u * h(i, c0, 71));
      block(g, p.m, p.X(x), p.Y(y), s.w * p.Z, s.h * p.Z, a, s.i + 3 + s.f * 13, p.hue, how || (s.k === 3 ? 4 : true));
    }
    if (k > 0) g.restore();
  }
  // torn white clouds. They start where the stones hit and go outwards, and leave the middle free
  function dust(p) {
    var g = p.g, m = p.m, d = p.o.dust, i, r, x, y, j, b, e, u, k, c, n = 16, big = A.n > 6 && A.land < 0, X = big ? p.X(A.mid) : p.X(A.mid || MID), sd; if (d > 0.93) { fill(g, m[6], 0, 0, 180, 700); return; }
    for (i = 0; i < n; i++) {
      sd = i & 1 ? 1 : -1; e = h(i, A.turn, 59); r = (16 + 24 * h(i, A.turn, 57)) * M.min(1, 0.3 + d); x = X + sd * ((big ? 30 + 120 * (1 - d) : 24 + 26 * (1 - d)) + 66 * h(i, A.turn, 58)); y = p.fy + 5 - e * e * (big ? 170 : 40) * M.pow(d, 0.6) - (big ? 16 * (1 - d) : 0); if (x < -50 || x > 230) continue;
      // one torn stroke of the brush after another, each blown a little further out than the one below it
      for (j = -r * 0.55 | 0; j < r * 0.4; j++) { u = h(j >> 1, i + p.v * 7, 61); b = r * M.sqrt(M.max(0, 1 - j * j / r / r * 2.6)); if (b < 2 || u > 0.25 + d * 1.5) continue; k = x + sd * (j < 0 ? -j * 0.5 : 0) + (u - 0.5) * r * 0.5; c = b * (0.8 + 0.7 * h(j >> 1, i, 62)); fill(g, m[j > r * 0.12 ? 5 : 6], k - c, y + j, c * 2, 1); if (j > -r * 0.2 && u > 0.12) { fill(g, m[3], k - c * (0.5 - h(j, i + p.v, 73)), y + j, c * (0.2 + 0.5 * u), 1); } if (u > 0.2 && j & 1) fill(g, m[j > 0 ? 2 : 4], k + sd * c, y + j, 2 + 7 * u, 1); if (j > r * 0.24 && u < 0.4) fill(g, m[0], k - c * 0.7, y + j, c * (0.4 + u), 1); }
    }
  }
  // The moment of contact at 7 stones and more, from the instant they lie there (lands() 0): black for six frames, the line for three, then the blow counts and the dust opens. who: is under it, dry: is not
  function* crash(S, who, dry, fire) {
    var k = S.kit, t0 = who.tint, t1 = dry && dry.tint; A.bw = 1; A.bwT = 0.3; who.tint = BO[5]; who.alpha = 1; if (dry) dry.tint = INK; sfx(S.o, 'final_blow', 0.45, 0.8); k.kick(0, 14); k.shake(9); k.hold(0.1); yield 0.02; A.bw = 2; who.hidden = true; k.hold(0.05); yield 0.012; A.bw = 0; A.bwT = 0; S.o.dust = 0.9; who.tint = t0 || 0; if (dry) dry.tint = t1 || 0; if (fire) fire();
  }
  var BO = PR.bone;

  F.quarry = { loose: loose, fall: fall, lands: lands, hang: hang, near: near, nudge: nudge, drop: drop, pile: pile, sink: function () { A.sink = 0.001; }, take: take, crash: crash, eye: function (v, x) { A.eye = v; if (x !== undefined) A.ex = x; }, crumbs: function (S, x, n) { bits(x, EDGE, n || 4, 0.3); sfx(S.o, 'tick', 0.6, 0.4); }, block: block, state: function () { return A; }, EDGE: EDGE };

  F.room('quarry', { phrases: false, name: 'THE QUARRY', arena: arena, who: R.Rig7.BODY && R.Rig7.BODY.quarry ? 'quarry' : 'r1', near: 68, far: 84, span: [160, 200], mid: MID, music: 'room_kiln',
    options: function () { return { heap: 0, heapWas: 0, fell: 0, shiver: 0, dust: 0, rubble: 0, press: 0, look: 0, hole: 1, holeX: 250, tilt: 0, tiltX: MID, face: 0, quiet: 0 }; }, text: {
      says: '"IT IS HEAVY."',
      break: { act: 'YOU KNOCK THE WEDGE OUT FROM UNDER IT.', after: ['IT COMES DOWN LIKE A LID.', 'HIS HAND STILL HOLDS THE PICK.'] },
      letup: { act: 'YOU TAKE THE OTHER SIDE OF THE STONE.', after: ['IT IS THE FIRST ONE THAT STANDS.', 'YOU BOTH SIT AGAINST IT.'] },
      betray: { act: 'YOU TAKE THE WEIGHT. THEN YOU STEP OUT.', after: ['HE HAD ALREADY LET GO.', 'HE THANKED YOU FIRST.'] } } });
  F.on('quarry', {
    floors: function (L, HH) { return [L.y - 13, HH - 58]; },          // a deep ground: as much wall above as there can be, also over the cards
    start: function (S, F0) { var o = S.o, i; fresh(); ST = S; o.heap = o.heapWas = F0.heap || 0; for (i = 0; i < o.heap; i++) out(o, MID, true); o.press = o.heap / N; if (S.st) S.st.rise = 0; if (R.NightSets && S.st) R.NightSets.place(S, S.mid, 34); },
    before: function (S, F0, r) { S.o.heapWas = r.fell !== undefined && r.won && r[r.won === 'p' ? 'p' : 'r'] === 'G' ? r.fell : S.o.heap; S.o.fell = 0; },
    hit: function (S, F0, r) { var o = S.o, L = r.won === 'p' ? S.V : S.P, n = F0.heap - o.heap; if (n > 0) loose(S, n, L.x); else if (n < 0) { fall(S, L.x, { secs: 0.3, on: L }); o.heap = F0.heap; } }
  });
  if (R.NightRooms) R.NightRooms.add('quarry', { top: function (g, F0, y, sc, U) {      // the heap: twelve stones in two rows. Those that hang are white and have slipped
    var S = R.Soot, i, x, on, u = (R.Engine.real * 9 | 0) & 1; R.NightRooms.row(g, F0, y, sc, U); R.D.rect(g, 66, y, 50, 1, S.ASH);
    for (i = 0; i < N; i++) { on = i < F0.heap; x = 66 + (i % 6) * 8.6; R.D.rect(g, M.round(x), y + (i < 6 ? 2 : 8) + (on ? (i & 1) : 0), 7, 4, on ? S.WHITE : S.DEEP); if (on && F0.heap > 7) R.D.rect(g, M.round(x) + 2 + (i & 1), y + (i < 6 ? 2 : 8) + (i & 1) + u, 1, 3, S.INK); }
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
