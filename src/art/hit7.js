// SHOW ME MY RIVAL - the weight of a blow in the seventh fight (ART7.md, "Blows"): short drawn sequences for the peaks,
// smears and stretch, broken ground, chips, dust that rolls, light that waits for a blow and answers it, a place that runs past.
//
// Paints with the pen of fx7.js on its two papers, so there is no canvas in here. An event keeps a seed and its birth;
// every frame works out which drawing it is at. Two clocks, as in fx7: loose things hang in a hit stop, light and shapes go on.
//
//   bind(api) -> H          the calls a phrase may use (ART7.md)      peak(mode, bg)  the stage's impact(): true = taken over
//   blow / steel / land     what the stage and fx7 report             wind, begin, choose    before a blow, a new exchange, the player's turn
//   frame(g, h, ox, fy, n)  a drawing instead of the scene, or false  under / over / lights  from fx7's floor, front and lights
//   form                    from rig7: the stretch of a body         owns, lone, shades   for fx7: whose steel it is; the two as cut shapes
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, P = R.Pal, R7 = P.R7, W = 180, B = null, T, X = null, E = null, st = null;
  var K = R7.cloth, G = R7.gold, O = R7.bone, S = R7.steel, N = R7.night, V = R7.violet;
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function eO(p) { p = 1 - cl(p); return 1 - p * p * p; }
  function now() { return R.Engine ? R.Engine.real : 0; }
  function brush() { if (!B && R.Art.fx7 && R.Art.fx7.brush) { B = R.Art.fx7.brush; T = B.TONE; } return B; }

  var HN = new Float32Array(256);
  (function () { var k, s = 77; for (k = 0; k < 256; k++) { s = M.imul(s ^ (s >>> 13), 1540483477) + 12345 | 0; HN[k] = ((s ^ (s >>> 15)) >>> 0) / 4294967296; } })();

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
  // Four of them, cut out of paper by hand: cut, thrust, flung, lock. Two whole bodies in ink, a page of one flat colour, one shape of light for the blow. Nothing is read off the live
  // bodies and nothing is computed: every outline below was set down corner by corner. On the same 180 pixels as everything else. Each has a second state (a breath later, the light broken).
  // the page's corners, the page, ink, light, and the blow. One palette for each of the three blows and one for steel on steel
  var PAL = { S: [K[0], K[3], N[0], O[5], O[5]], G: [N[1], N[3], N[0], S[5], S[5]], F: [V[0], V[2], N[0], O[5], O[5]], X: [R7.ember[0], R7.ember[1], N[0], O[5], O[5]], D: [N[0], R7.teal[1], N[0], S[3], S[2]] }, PK = {};
  // the last three have their own paper: ink on bone and one red | grey dusk | plaster, violet and steel. T: he strikes
  var OWN = { 8: { U: [R7.stone[3], O[4], N[0], O[4], R7.stone[3]], T: [R7.stone[3], O[4], N[0], O[4], K[4]] }, 9: { U: [N[0], S[1], N[0], O[4], O[3]] }, 10: { U: [N[2], S[3], V[0], O[5], O[5]], F: [V[1], V[3], V[0], O[5], O[5]] } };
  var Q = { on: false, want: null, t0: 0, n: 0, i: -1, seed: 1, kind: ['', '', '', '', ''], ms: [0, 0, 0, 0, 0], tot: 0, x: 0, y: 0, d: 1, a: 0, m: 'S', win: null, lose: null, w: 1, dim: false, state: -1 };
  // Two bags of compositions, one for steel on steel and one for a blow that lands. A bag is emptied before anything in it comes back.
  var SEQ = { X: ['lock'], H: ['cut', 'thrust', 'flung'] };
  var OLD = { close: 'cut', hands: 'cut', under: 'flung', burst: 'flung', lines: 'thrust', pane: 'thrust', blades: 'lock', hole: 'flung', ink: 'cut', sweep: 'cut', split: 'thrust' }, FOR = { S: 'cut', G: 'flung', F: 'thrust' };      // names that phrases may still use; the drawing that belongs to a move
  var BAG = { X: [], H: [] }, lastK = '', swaps = new Float64Array(4), swi = 0, dimAt = -9;
  function draw1(b, seed) {                  // next out of the bag; a fresh bag never opens with what closed the last
    var g = BAG[b], s = SEQ[b], k, j, t;
    if (!g.length) { for (k = 0; k < s.length; k++) g.push(s[k]); for (k = g.length - 1; k > 0; k--) { j = B.rn(k, seed) * (k + 1) | 0; t = g[k]; g[k] = g[j]; g[j] = t; } }
    if (g.length > 1 && g[g.length - 1] === lastK) { t = g[0]; g[0] = g[g.length - 1]; g[g.length - 1] = t; }
    return (lastK = g.pop());
  }
  function swapped(t) { swaps[swi = (swi + 1) & 3] = t; }
  function mayFlash(t) { var k, n = 0; for (k = 0; k < 4; k++) if (swaps[k] > 0 && t - swaps[k] < 1.05 && t - swaps[k] > 0.05) n++; return n + 2 <= 3; }      // a drawing is two changes, in and out: never more than three in any second

  function compose() {                       // what is wanted becomes one or two drawings, on the first frame it is seen
    var o = Q.want, fresh = now() - I.t < 0.05, W1, w, k, t = 0, b;
    Q.want = null; Q.on = true; Q.t0 = now(); Q.i = -1; Q.state = -1; Q.seed = (Q.seed * 5 + 37) & 4095;
    W1 = o.win || (fresh && I.win) || (st.top === 'r' ? X.V : X.P); Q.win = W1; Q.lose = W1 === X.P ? X.V : X.P;
    if (!there(Q.win) && !there(Q.lose)) { Q.on = false; return; }
    Q.d = o.d || (fresh ? I.d : Q.lose.x < W1.x ? -1 : 1);
    if (!fresh) { steelOf(W1); I.ang = Q.d > 0 ? -0.18 : PI + 0.18; I.both = !!(ctx && ctx.clash); I.m = moveOf(X.col()); I.fatal = false; I.pw = 1.3; }
    Q.x = o.x !== undefined ? o.x : fresh ? I.x : (X.P.x + X.V.x) / 2; Q.y = o.y !== undefined ? o.y : fresh ? I.y : (X.P.y + X.V.y) / 2 - 25; 
    Q.m = o.m || (I.both ? 'X' : I.m); w = Q.w = o.w !== undefined ? o.w : I.fatal ? 2 : I.pw >= 1.25 ? 1 : 0; b = Q.m === 'X' ? 'X' : 'H';
    Q.dim = X.calm || st.act === 4;
    if (Q.dim) { if (Q.t0 - dimAt < 1.1) { Q.on = false; return; } dimAt = Q.t0; Q.m = 'D'; } else if (w < 2 && !mayFlash(Q.t0)) { Q.on = false; return; }
    if (st.act === 9 && w < 2) { Q.on = false; return; }      // the quiet one keeps its picture: a drawing only for the last blow
    Q.n = w === 2 && !Q.dim && !o.kind ? 2 : 1; for (k = 0; k < Q.n; k++) { Q.kind[k] = o.kind ? OLD[o.kind] || o.kind : !k && FOR[Q.m] && FOR[Q.m] !== lastK ? (lastK = FOR[Q.m]) : draw1(b, Q.seed + k); if (!PLATE[Q.kind[k]]) Q.kind[k] = 'cut'; Q.ms[k] = w === 2 ? 0.12 : w ? 0.115 : 0.085; t += Q.ms[k]; }
    Q.tot = t; X.hold(M.min(0.3, t + 0.05)); swapped(Q.t0); swapped(Q.t0 + t);
  }
  function there(a) { return !!(a && !a.hidden && a.rig7 && a.rig7.ix); }
  // the scene's place for a few hundredths of a second. true: it is drawn
  function frame(g, h, ox, fy, frozenN) {
    var t, i, k, x, pk;
    if (!X || !brush() || (!Q.want && !Q.on)) return false;
    if (Q.want) compose(); if (!Q.on) return false;
    t = now() - Q.t0; if (t < -0.01 || t >= Q.tot - 0.004) { Q.on = false; return false; }
    for (i = 0; i < Q.n - 1 && t >= Q.ms[i] - 0.004; i++) t -= Q.ms[i]; Q.i = i; k = i * 2 + (t > 0.045 && !X.calm ? 1 : 0);
    x = st.act + Q.m + (Q.win === X.V); if (!PK[x]) { pk = OWN[st.act]; pk = pk && (pk[Q.m] || (Q.win === X.V ? pk.T : null) || pk.U) || PAL[Q.m]; PK[x] = pk.map(function (c) { return B.pack(c); }); }
    PH = M.min(420, h | 0); if (k !== Q.state) { Q.state = k; plate(Q.kind[i], face(Q.win), face(Q.lose), Q.d < 0 ? -1 : 1, k & 1); }
    B.tick(st, frozenN); LUT = PK[x]; R.Lens7.over.cover = true; R.Lens7.over.paint = plateOut; flat = 2; return true;
  }
  // A drawing is cut once and kept: it depends on nothing but who strikes whom, which way, and the height of the page. prime() cuts them beforehand, while somebody
  // thinks, one after the other in steps far below a frame (page, shape of light, one body, the other, crumbs by the strip), on a table of its own. -> true: nothing left to cut
  var DONE = {}, part = -1, nth = 0, JOB = { l: null, act: 0, h: 0, i: 0, p: 0, d: null };
  function nameOf(kind, w, l, d, s) { return kind + w + l + d + s + PH; }
  function plate(kind, w, l, d, s) {
    var n = nameOf(kind, w, l, d, s), q = DONE[n]; if (q) { PIC.set(q); return; }
    part = -1; PLATE[kind](w, l, d, s); crumbs(PH, 0, PH); DONE[n] = PIC.slice(0, W * PH);
  }
  function mine() { return part < 0 || nth++ === part; }
  function prime(act, h, ms) { var end = performance.now() + ms; while (!cutNext(act, h)) if (performance.now() >= end) return false; return true; }
  function cutNext(act, h) {
    var j = JOB, q, main = PIC, ph = PH, k, i, d, n, STRIP = 24; h = M.min(420, h | 0); if (act === 9) return true;
    if (!j.l || j.act !== act || j.h !== h) {
      j.act = act; j.h = h; j.i = j.p = 0; j.l = []; if (!j.d) j.d = new Uint8Array(W * 420);
      for (k = 0; k < 4; k++) for (i = 0; i < 2; i++) for (d = 1; d > -2; d -= 2) for (n = 0; n < 2; n++) { q = i ? 'him' : 'you'; j.l.push([['cut', 'flung', 'thrust', 'lock'][k], act === 4 ? 'you' : q, act === 4 ? 'you' : i ? 'you' : 'him', d, n]); }
    }
    PH = h; while (j.i < j.l.length && !j.p && (q = j.l[j.i], DONE[nameOf(q[0], q[1], q[2], q[3], q[4])])) j.i++;
    if (j.i >= j.l.length) { PH = ph; return true; }
    q = j.l[j.i]; PIC = j.d;
    if (j.p < 4) { part = j.p; nth = 0; PLATE[q[0]](q[1], q[2], q[3], q[4]); part = -1; } else crumbs(PH, (j.p - 4) * STRIP, (j.p - 3) * STRIP);
    if (j.p++ >= 4 && (j.p - 4) * STRIP >= PH) { DONE[nameOf(q[0], q[1], q[2], q[3], q[4])] = PIC.slice(0, W * PH); j.p = 0; j.i++; }
    PIC = main; PH = ph; return false;
  }
  var LUT = null; function plateOut(V, o) { var k, n = W * M.min(PH, o.h); for (k = 0; k < n; k++) o.px[k] = LUT[PIC[k]]; }
  function face(a) { return a === X.V ? st.act === 4 ? 'you' : 'him' : /^k[1-9]/.test(a.who) ? 'him' : 'you'; }      // over the still water both are you
  var flat = 0, PIC = new Uint8Array(W * 420), SHT = new Uint8Array(W * 420), PH = 180;      // the page, the sheet of one body (9 = nothing), how high they are

  // ---------------------------------------------------------------- the drawings: cut paper
  // Every pose is drawn by hand as a few outlines with straight cuts, on a page of 180 by 180, looking to the right. Four colours:
  // 0 the page, 1 the large shape behind them, 2 ink, 3 light. [colour, x, y, ...] an outline; 'you' / 'him' x y degrees: the head; 'steel' x y x y: from the fist to the point.
  // The one who strikes stands left, the one who is struck stands right and looks left (his own page is turned over). Both are whole, always.
  var POSE = {
    you: {
      cut: [                                 // a deep lunge, the blade already through
        [2, 58, 74, 38, 78, 20, 92, 2, 92, 14, 100, 0, 112, 20, 112, 14, 124, 40, 118, 60, 122, 72, 100],
        [2, 60, 108, 48, 122, 26, 142, 10, 154, 8, 164, 28, 164, 36, 152, 60, 138, 76, 120], [2, 62, 106, 90, 114, 100, 126, 96, 152, 108, 156, 110, 164, 84, 164, 84, 134, 64, 132],
        [2, 54, 118, 56, 92, 64, 74, 86, 70, 92, 84, 80, 120], [3, 62, 92, 68, 76, 84, 72, 76, 80, 70, 98, 64, 112], [3, 74, 112, 90, 116, 97, 126, 94, 134, 87, 124, 72, 120], [3, 86, 156, 104, 158, 106, 162, 86, 162], [1, 34, 84, 50, 80, 30, 96, 12, 98],
        [2, 80, 72, 98, 78, 112, 82, 112, 94, 94, 92, 78, 88], [3, 82, 75, 98, 81, 110, 85, 108, 88, 94, 86], ['you', 86, 56, 12], ['steel', 116, 88, 176, 68]],
      thrust: [                              // everything in one line behind the point
        [2, 50, 84, 32, 80, 16, 86, 0, 80, 8, 92, 0, 100, 18, 102, 12, 112, 36, 108, 54, 112], [2, 54, 104, 40, 122, 20, 140, 2, 152, 2, 162, 20, 160, 32, 150, 58, 132, 70, 118],
        [2, 56, 104, 88, 108, 100, 122, 98, 150, 110, 154, 112, 162, 86, 162, 86, 132, 60, 128], [2, 48, 112, 48, 90, 60, 76, 86, 76, 90, 90, 74, 116], [3, 54, 94, 62, 80, 80, 79, 70, 88, 62, 108], [3, 70, 108, 88, 111, 97, 122, 95, 131, 86, 120, 68, 116], [3, 88, 154, 106, 156, 108, 160, 88, 160],
        [2, 78, 78, 96, 82, 114, 82, 114, 93, 94, 94, 78, 92], [3, 82, 81, 96, 85, 111, 85, 111, 88, 94, 89], ['you', 82, 62, 20], ['steel', 116, 88, 178, 88]],
      struck: [                              // bent backwards off the ground, arms and sword left behind
        [2, 66, 84, 44, 92, 34, 108, 14, 116, 28, 122, 20, 136, 42, 132, 52, 122, 66, 116], [2, 74, 112, 88, 122, 104, 134, 108, 148, 118, 154, 116, 161, 98, 157, 92, 142, 70, 132], [2, 66, 112, 76, 124, 78, 142, 72, 154, 80, 162, 74, 166, 60, 158, 62, 142, 56, 122],
        [2, 58, 80, 78, 76, 92, 92, 88, 112, 78, 122, 58, 118], [3, 78, 80, 90, 93, 86, 110, 78, 98, 72, 84], [3, 90, 126, 102, 136, 105, 147, 98, 144, 94, 134, 84, 126], [3, 68, 128, 75, 126, 75, 142, 70, 150],
        [2, 70, 80, 84, 64, 94, 44, 104, 48, 98, 72, 82, 92], [3, 76, 80, 88, 66, 96, 49, 100, 50, 94, 68, 82, 84], ['you', 58, 64, -34], ['steel', 100, 44, 92, -14]],
      air: [                                 // thrown: nothing of him touches the ground
        [2, 54, 78, 32, 70, 22, 78, 2, 74, 14, 86, 4, 96, 26, 96, 40, 104, 58, 100], [2, 86, 80, 106, 68, 122, 56, 132, 44, 140, 48, 132, 64, 114, 82, 92, 98], [2, 84, 92, 104, 98, 116, 88, 130, 84, 134, 92, 120, 100, 108, 112, 82, 108],
        [2, 50, 78, 70, 72, 90, 80, 92, 100, 72, 108, 52, 100], [3, 60, 78, 72, 74, 88, 82, 80, 88, 66, 86], [3, 96, 80, 110, 70, 124, 58, 128, 60, 114, 76, 98, 88], [3, 92, 97, 104, 102, 114, 94, 116, 96, 106, 107, 92, 103],
        [2, 58, 80, 66, 60, 78, 44, 88, 46, 78, 64, 72, 86], [3, 64, 74, 70, 60, 79, 48, 82, 50, 73, 64, 69, 78], ['you', 38, 86, -72], ['steel', 84, 40, 118, 14]],
      lock: [                                // pressing
        [2, 40, 72, 22, 84, 8, 104, 0, 126, 14, 122, 12, 138, 30, 128, 46, 132, 58, 104], [2, 44, 112, 34, 130, 16, 146, 6, 156, 6, 164, 24, 164, 32, 154, 52, 140, 62, 124], [2, 48, 110, 72, 116, 82, 130, 78, 154, 90, 158, 90, 164, 68, 164, 68, 138, 50, 134],
        [2, 38, 120, 38, 92, 46, 74, 68, 70, 74, 84, 66, 122], [3, 46, 90, 52, 77, 66, 73, 60, 82, 54, 98, 48, 112], [3, 60, 114, 72, 119, 79, 130, 76, 138, 70, 128, 58, 122], [3, 70, 156, 87, 160, 87, 162, 70, 162],
        [2, 60, 74, 74, 84, 84, 84, 84, 95, 70, 98, 56, 88], [3, 63, 78, 74, 87, 82, 87, 81, 91, 71, 93], ['you', 66, 54, 14], ['steel', 85, 90, 116, 28]]
    },
    him: {
      cut: [
        [2, 62, 64, 46, 60, 28, 72, 8, 68, 18, 82, 0, 90, 18, 98, 6, 118, 30, 112, 22, 134, 6, 156, 24, 156, 32, 164, 52, 148, 66, 128, 78, 90], [2, 66, 100, 92, 110, 104, 124, 100, 152, 114, 157, 116, 164, 88, 164, 88, 132, 66, 130],
        [2, 56, 122, 56, 82, 66, 60, 88, 58, 96, 74, 82, 116], [3, 62, 88, 70, 64, 86, 61, 76, 74, 72, 96, 66, 112], [3, 76, 108, 93, 114, 101, 125, 98, 134, 91, 123, 76, 116], [3, 90, 156, 110, 159, 112, 162, 90, 162], [1, 46, 68, 58, 68, 44, 104, 30, 106], [1, 48, 114, 58, 110, 40, 142, 28, 150],
        [2, 80, 60, 100, 70, 114, 76, 114, 88, 94, 84, 78, 78], [3, 83, 64, 100, 73, 111, 79, 110, 82, 94, 78], ['him', 90, 42, 14], ['steel', 118, 82, 178, 96]],
      thrust: [
        [2, 54, 72, 36, 64, 18, 72, 0, 64, 8, 80, 0, 90, 14, 98, 2, 114, 26, 112, 14, 134, 2, 150, 24, 148, 48, 134, 66, 114], [2, 60, 100, 90, 104, 104, 118, 102, 150, 116, 155, 118, 162, 90, 162, 90, 128, 62, 126],
        [2, 50, 116, 48, 84, 60, 66, 88, 64, 94, 80, 78, 114], [3, 55, 88, 64, 70, 84, 67, 72, 78, 66, 104], [3, 72, 104, 90, 107, 101, 119, 99, 129, 90, 117, 70, 112], [3, 92, 154, 112, 157, 114, 160, 92, 160], [1, 36, 74, 50, 78, 34, 102, 22, 104],
        [2, 80, 66, 98, 74, 116, 77, 116, 88, 96, 88, 78, 82], [3, 84, 70, 98, 77, 113, 80, 113, 83, 96, 83], ['him', 88, 46, 20], ['steel', 118, 83, 180, 83]],
      struck: [
        [2, 60, 74, 40, 80, 32, 100, 10, 106, 22, 116, 6, 134, 26, 136, 20, 158, 40, 152, 48, 164, 60, 154, 74, 162, 78, 146, 92, 150, 88, 128, 82, 110], [2, 84, 124, 100, 136, 106, 150, 116, 155, 114, 162, 98, 158, 90, 144, 76, 136],
        [2, 54, 72, 76, 66, 94, 84, 90, 108, 78, 124, 56, 116], [3, 76, 71, 91, 86, 87, 106, 80, 92, 70, 77], [3, 80, 114, 84, 128, 86, 144, 78, 134, 72, 120], [1, 48, 92, 56, 100, 48, 130, 36, 134], [1, 60, 122, 68, 126, 66, 146, 58, 146],
        [2, 70, 70, 86, 54, 96, 32, 106, 36, 100, 62, 82, 82], [3, 76, 70, 90, 55, 98, 37, 102, 38, 96, 58, 82, 74], ['him', 52, 48, -32], ['steel', 102, 32, 92, -28]],
      air: [
        [2, 60, 70, 40, 62, 28, 70, 6, 64, 14, 80, 0, 90, 20, 96, 10, 112, 34, 108, 44, 122, 60, 112, 80, 120, 96, 108, 88, 78], [2, 88, 78, 108, 68, 124, 54, 134, 40, 144, 44, 136, 62, 118, 82, 94, 98], [2, 86, 90, 108, 96, 122, 86, 138, 82, 142, 90, 128, 98, 112, 112, 84, 108],
        [2, 50, 72, 72, 66, 94, 76, 94, 98, 72, 108, 52, 98], [3, 62, 72, 74, 69, 91, 78, 82, 85, 68, 81], [3, 98, 79, 112, 69, 126, 56, 131, 58, 116, 76, 100, 88], [3, 94, 95, 108, 100, 120, 92, 122, 94, 110, 107, 94, 102], [1, 24, 78, 44, 80, 50, 100, 32, 98],
        [2, 58, 74, 66, 54, 78, 38, 88, 40, 80, 58, 74, 80], [3, 64, 68, 70, 54, 79, 42, 82, 44, 74, 58, 70, 72], ['him', 36, 86, -70], ['steel', 84, 34, 120, 8]],
      lock: [
        [2, 48, 58, 30, 64, 16, 90, 2, 112, 12, 118, 0, 146, 14, 146, 6, 164, 30, 160, 44, 164, 56, 140, 64, 100], [2, 52, 104, 76, 112, 86, 126, 82, 154, 94, 158, 94, 164, 70, 164, 70, 132, 52, 130],
        [2, 42, 118, 42, 78, 50, 60, 72, 56, 80, 72, 68, 118], [3, 49, 82, 55, 63, 70, 59, 62, 72, 58, 94, 52, 110], [3, 62, 110, 76, 115, 83, 126, 80, 134, 74, 124, 60, 118], [3, 72, 156, 90, 160, 90, 162, 72, 162], [1, 32, 72, 42, 70, 30, 104, 20, 116], [1, 34, 120, 44, 116, 34, 148, 22, 152],
        [2, 64, 58, 78, 72, 88, 76, 88, 88, 74, 86, 60, 74], [3, 67, 63, 78, 75, 86, 79, 85, 83, 75, 81], ['him', 72, 40, 12], ['steel', 89, 82, 114, 20]]
    }
  };
  // a head, looking right, round its middle: hood with its dark opening and one eye | mask with two lids, a nose, a mouth
  var HEAD = {
    you: [[2, -30, 2, -20, -10, -8, -17, 5, -16, 13, -8, 14, 2, 9, 12, 2, 20, -16, 22, -22, 12], [3, -22, 0, -15, -8, -6, -13, 5, -12, -2, -8, -7, 0, -7, 9, -12, 15, -17, 10], [3, 5, -3, 11, -5, 11, -2, 5, 0]],
    him: [[2, -26, 24, -24, -6, -20, -20, -13, -15, -4, -21, 7, -19, 13, -12, 15, 3, 8, 21, -2, 28], [3, -8, -13, 1, -16, 9, -13, 12, -3, 10, 7, 4, 19, -4, 12, -8, 2], [1, -8, -13, -3, -15, -3, 6, 3, 19, -4, 12, -8, 2], [2, -3, -5, 4, -3, 4, 0, -2, -1], [2, 7, -3, 12, -5, 12, -2, 7, 0], [2, 3, -17, 6, -16, 4, -9, 6, -4, 3, -9]]
  };
  var FIST = [[2, -7, -6, 4, -7, 7, -3, 7, 5, 2, 8, -7, 6], [3, -4, -4, 3, -5, 5, -2, 4, 3, -4, 3]];
  // the scissors: an outline filled with one colour. PEN: which sheet, turned over or not, moved by, turned round a point
  var PEN = { d: null, f: 1, x: 0, y: 0, ox: 0, oy: 0, c: 1, s: 0, z: 1, w: 1 }, XS = new Float32Array(24), VX = new Float32Array(48), VY = new Float32Array(48);
  function snip(col, p, i0) {
    var n = 0, k, j, a, x, y, y0 = 999, y1 = -999, t, m, o, l, r;
    for (k = i0; k < p.length; k += 2) { x = PEN.ox + p[k] * PEN.c - p[k + 1] * PEN.s; y = PEN.oy + p[k] * PEN.s + p[k + 1] * PEN.c ; if (PEN.f < 0) x = -x; VX[n] = x = x * PEN.z + PEN.x; VY[n++] = y = y * PEN.w + PEN.y; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    y0 = M.max(0, M.floor(y0)); y1 = M.min(PH - 1, M.ceil(y1));
    for (y = y0; y <= y1; y++) {
      t = y + 0.5; m = 0;
      for (k = 0, j = n - 1; k < n; j = k++) if (VY[k] <= t !== VY[j] <= t && m < 24) { x = VX[k] + (VX[j] - VX[k]) * (t - VY[k]) / (VY[j] - VY[k]); for (a = m++; a > 0 && XS[a - 1] > x; a--) XS[a] = XS[a - 1]; XS[a] = x; }
      for (k = 0; k + 1 < m; k += 2) { l = M.max(0, M.round(XS[k])); r = M.min(W, M.round(XS[k + 1])); for (o = y * W + l; l < r; l++) PEN.d[o++] = col; }
    }
  }
  function at0(x, y, deg) { PEN.ox = x; PEN.oy = y; deg *= PI / 180; PEN.c = M.cos(deg); PEN.s = M.sin(deg); }
  var BLD = [2, 0, -5, 0, -4, 0, 0, 0, 4, 0, 5], BLC = [3, 0, -3, 0, -2, 0, 0, 0, 2, 0, 3], BLS = [1, 0, 1, 0, 3, 0, 2, 0, 0], GRD = [2, -3, -11, 4, -11, 4, 11, -3, 11], GRL = [3, -1, -9, 2, -9, 2, 9, -1, 9], POM = [2, -16, -3, 0, -3, 0, 3, -16, 3];
  function brand(x0, y0, x1, y1) {           // hilt, guard, blade: light above, a dark edge round it
    var dx = x1 - x0, dy = y1 - y0, l = M.sqrt(dx * dx + dy * dy); at0(x0, y0, M.atan2(dy, dx) * 180 / PI);
    snip(2, POM, 1); BLD[1] = BLD[9] = 6; BLD[3] = BLD[7] = l - 10; BLD[5] = l + 4; snip(2, BLD, 1); BLC[1] = BLC[9] = 6; BLC[3] = BLC[7] = l - 10; BLC[5] = l; snip(3, BLC, 1); BLS[1] = BLS[3] = 8; BLS[5] = l - 10; BLS[7] = l - 6; snip(1, BLS, 1);
    PEN.ox += PEN.c * 6; PEN.oy += PEN.s * 6; snip(2, GRD, 1); snip(3, GRL, 1);
  }
  var RIM = [-2, -1, 1, 2, 0, 0, 0, 0, -1, 1, -1, 1, 0, 0, 0, 0, -2, -1, 1, 2, -1, -1, 1, 1];
  // one body: cut on a sheet of its own and laid down with a rim of the paper behind it, so that ink never runs into ink
  function figure(who, pose, flip, mx, my, rim) {
    var p = POSE[who][pose], k, q, n = W * PH, o, x, y; SHT.fill(9); PEN.d = SHT; PEN.f = flip; PEN.x = mx; PEN.y = my;
    for (k = 0; k < p.length; k++) { q = p[k]; if (typeof q[0] === 'number') { at0(0, 0, 0); snip(q[0], q, 1); } else if (q[0] === 'steel') { brand(q[1], q[2], q[3], q[4]); at0(q[1], q[2], 0); snip(2, FIST[0], 1); snip(3, FIST[1], 1); } else for (x = 0; x < HEAD[q[0]].length; x++) { at0(q[1], q[2], q[3]); snip(HEAD[q[0]][x][0], HEAD[q[0]][x], 1); } }
    if (rim < 9) for (y = 2; y < PH - 2; y++) for (x = 2, o = y * W + 2; x < W - 2; x++, o++) if (SHT[o] !== 9) for (k = 0; k < 12; k++) { q = o + RIM[k] + RIM[k + 12] * W; if (SHT[q] === 9 && PIC[q] === 2) PIC[q] = rim; }
    for (o = 0; o < n; o++) if (SHT[o] !== 9) PIC[o] = SHT[o];
  }
  function shape(col, p, flip, mx, my) { PEN.d = PIC; PEN.f = flip; PEN.x = mx; PEN.y = my; at0(0, 0, 0); snip(col, p, 0); }
  // and no crumbs: a patch of fewer than five pixels takes the colour it lies on
  var QU = new Int32Array(8), SEEN = new Uint8Array(W * 420);
  function crumbs(h, from, to) {             // rows from .. to, in order, beginning with 0. A patch is followed only until it is five pixels large
    var n = W * h, o, k, a, b, c, q, e, j, i, end = M.min(n - W, to * W), I = PIC, S = SEEN, Q = QU; if (!from) S.fill(0, 0, n);
    for (o = M.max(W, from * W); o < end; o++) {
      if (S[o]) continue; c = I[o]; if (I[o + 1] === c && I[o + 2] === c && I[o + 3] === c && I[o + 4] === c && !(S[o + 1] | S[o + 2] | S[o + 3] | S[o + 4])) continue;
      Q[0] = o; e = 1; b = c;
      for (q = 0; q < e && e < 5; q++) for (a = Q[q], j = 0; j < 4 && e < 5; j++) { k = j === 0 ? a - 1 : j === 1 ? a + 1 : j === 2 ? a - W : a + W; if (k < 0 || k >= n) continue; if (I[k] !== c) b = I[k]; else if (!S[k]) { for (i = 0; i < e && Q[i] !== k; i++); if (i === e) Q[e++] = k; } }
      if (e < 5) for (q = 0; q < e; q++) { S[Q[q]] = 1; if (b !== c) I[Q[q]] = b; }
    }
  }

  // four compositions. s: 0 the instant, 1 a breath later. d: which way the blow goes
  var PLATE = {
    cut: function (w, l, d, s) {
      page(d, [0, 0, 74, 0, 0, 62], [180, 108, 180, 180, 96, 180], null);
      put(4, s ? CRES1 : CRES0, d); body2(l, 'struck', -d, d, 184 + s * 4, 34, 0.78, 9); body2(w, 'cut', d, d, -8 + s * 2, 38, 0.78, 1);
    },
    thrust: function (w, l, d, s) {
      page(d, [0, 0, 180, 0, 180, 60, 0, 24], [0, 150, 180, 126, 180, 180, 0, 180], null);
      put(4, s ? [30, 101, 176, 92, 180, 101, 176, 106] : [0, 101, 120, 84, 180, 90, 180, 112, 120, 116], d); body2(l, 'struck', -d, d, 186 + s * 5, 32, 0.78, 9); body2(w, 'thrust', d, d, -8 + s * 3, 38, 0.78, 1);
    },
    flung: function (w, l, d, s) {
      page(d, [0, 0, 60, 0, 0, 96], [180, 120, 180, 180, 60, 180], null);
      put(4, s ? [96, 60, 168, 2, 178, 0, 128, 70, 104, 92] : [70, 116, 104, 52, 160, 0, 180, 0, 180, 20, 128, 78], d); body2(l, 'air', -d, d, 176 + s * 2, (l === 'you' ? -12 : 2) - s * 4, 0.84, 9); body2(w, 'cut', d, d, -4 + s * 2, 40, 0.84, 1);
    },
    lock: function (w, l, d, s) {
      page(d, [0, 0, 180, 0, 180, 10, 90, 44, 0, 18], [0, 180, 0, 160, 180, 160, 180, 180], null);
      put(4, s ? [90, 24, 94, 52, 118, 56, 94, 60, 90, 88, 86, 60, 62, 56, 86, 52] : [90, 0, 98, 42, 150, 30, 106, 56, 158, 86, 98, 68, 90, 116, 82, 68, 22, 86, 74, 56, 30, 30, 82, 42], 1); body2(l, 'lock', -d, d, 176 + s * 2, 26, 0.86, 9); body2(w, 'lock', d, d, 4 - s * 2, 26, 0.86, 1);
    }
  };
  var CRES0 = [16, 92, 26, 48, 60, 14, 104, 6, 146, 22, 172, 56, 180, 96, 156, 70, 122, 50, 86, 44, 48, 60], CRES1 = [92, 14, 132, 20, 164, 44, 180, 84, 154, 58, 120, 38];
  function page(d, a, b) { if (!mine()) return; PIC.fill(1); lay(0, a, d); lay(0, b, d); }
  function put(c, p, d) { if (mine()) lay(c, p, d); }
  function lay(c, p, d) { PEN.z = 1; PEN.w = PH / 180; shape(c, p, d, d > 0 ? 0 : W, 0); }      // corners and light reach from edge to edge at any height of the page
  function body2(who, pose, f, d, x, y, z, rim) { if (!mine()) return; var q = M.min(1, PH / 170); PEN.z = PEN.w = z * q; x = 90 + (x - 90) * q; figure(who, pose, f, d > 0 ? x : W - x, PH / 2 + (y - 90) * q, rim); }

  // ================================================================ what is thrown, broken and pushed
  // stone, slate, page, water, plank, plank, glass: half width and depth of a plate, how high it jumps, what lies under it
  var MAT = {
    1: { w: 9, z: 5, up: 8, tone: [R7.stone[4], R7.stone[3], R7.stone[1]], hot: 0 }, 2: { w: 7, z: 4, up: 10, tone: [S[3], S[2], S[0]], hot: 0 }, 3: { w: 8, z: 4, up: 12, tone: [O[3], O[1], R7.wood[0]], hot: 0 }, 4: { w: 0, z: 0, up: 0, tone: [R7.teal[3], R7.teal[2], R7.teal[0]], hot: 0 },
    5: { w: 13, z: 3, up: 9, tone: [R7.bronze[3], R7.bronze[2], R7.bronze[0]], hot: 1 }, 6: { w: 14, z: 3, up: 8, tone: [R7.wood[4], R7.wood[3], R7.wood[1]], hot: 0 }, 7: { w: 8, z: 5, up: 11, tone: [S[2], R7.teal[2], R7.teal[0]], hot: 0 },
    8: { w: 5, z: 2, up: 0, tone: [R7.ember[4], R7.ember[4], R7.ember[4]], hot: 0 }, 9: { w: 5, z: 2, up: 0, tone: [S[3], S[1], S[1]], hot: 0 }, 10: { w: 5, z: 2, up: 0, tone: [O[5], S[4], V[2]], hot: 0 }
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
  function quietOf(e, i) { return thin > 0 && B.rn(i, e.seed + 77) < thin; }      // the player's turn: what flies is gone within a fifth of a second

  function slabs(e) {                        // plates jump one after the other along the line of the cut, fall, and never lie quite true again. Two faces and one lit edge each
    var q = MAT[e.act] || MAT[1], k, n = e.n, u, h, x, y, w, z, tl, s = e.seed, sink = e.old > 0 ? 1 - e.old / 0.4 : 1, c0 = B.pack(q.tone[0]), c1 = B.pack(q.tone[1]), c2 = B.pack(q.tone[2]), ink = B.pack(N[0]), d = e.d, o, l, t = B.on2(e.lie), a, b;
    x = B.X(e.x); B.seg(x, B.Y(4), x + d * n * q.w * M.min(1, t * 9) * sink, B.Y(6), 2, 1, ink);
    for (k = n - 1; k >= 0; k--) {
      u = t - k * 0.034; if (u <= 0) continue; w = q.w * (0.45 + 0.4 * B.rn(k, s + 5)); z = 1.5 + q.z * 0.4 * B.rn(k, s + 6); x = B.X(e.x + d * (5 + k * q.w * 1.25)); y = B.Y(5 + (k & 1) * 3); if (x < -20 || x > W + 20) continue;
      u = u < 0.06 ? u / 0.06 : u < 0.46 ? 1 - M.pow((u - 0.06) / 0.4, 2) : 0; h = q.up * (0.7 + 0.8 * B.rn(k, s + 8)) * (0.6 + 0.5 * e.pw) * (1 - 0.6 * k / n) * u * sink; tl = (2 + 2 * B.rn(k, s + 9) + h * 0.5) * sink; l = d * (B.rn(k, s + 11) > 0.3 ? 1 : -1) > 0; o = 2 - 4 * B.rn(k, s + 10);
      a = l ? tl : 0; b = l ? 0 : tl;        // the edge near the blow stands higher than the far one
      B.pt(x - w, y - z); B.pt(x + w + o, y - z); B.pt(x + w, y + z + 1); B.pt(x - w + o, y + z + 1); B.fill(q.hot && t < 1.2 ? T.E[t < 0.4 ? 2 : 3] : ink);
      B.pt(x - w + o, y + z - h - a); B.pt(x + w, y + z - h - b); B.pt(x + w, y + z - h - b + 4); B.pt(x - w + o + 1, y + z - h - a + 4); B.fill(c2);
      B.pt(x - w, y - z - h - a); B.pt(x + w + o, y - z - h - b); B.pt(x + w, y + z - h - b); B.pt(x - w + o, y + z - h - a); B.fill(k & 1 ? c1 : c0);
      if (tl > 1) B.seg(x - w + o, y + z - h - a, x + w, y + z - h - b, 1, 1, B.act(e.act).dust[2]);
    }
  }
  function chips(e, front) {                 // splinters: they have weight. Out along the blow, a bounce, and there they lie
    var A = B.act(e.act), q = MAT[e.act] || MAT[1], k, s = e.seed + 40, a, v, f, x, y, t = B.on2(e.lie), z = e.old > 0.2 ? 0.6 : 1, c0 = B.pack(q.tone[0]), c1 = B.pack(q.tone[2]), n = M.min(A.bare ? 3 : 5, e.n), S; if (t < 0.05) return;
    for (k = 0; k < n; k++) {
      f = 1 + 15 * B.rn(k, s); if (f > 9 !== front) continue;
      a = (e.d > 0 ? -0.62 : PI + 0.62) + (B.rn(k, s + 2) - 0.5) * 1.25; v = (90 + 170 * B.rn(k, s + 3)) * (0.7 + 0.35 * e.pw); B.ball(e.x + e.d * 10 * B.rn(k, s + 4), e.y, M.cos(a) * v, M.sin(a) * v, 620, t, f, 0.36);
      if (A.bare && (B.at.down > 0.12 || thin > 0)) continue; if (!B.at.down && quietOf(e, k)) continue; x = B.X(B.at.x); y = B.Y(B.at.y); if (x < -5 || x > W + 5) continue; S = B.C.sc;
      if (q.w === 0) { if (!B.at.down) B.seg(x - B.at.vx * 0.014 * S, y - B.at.vy * 0.014 * S, x, y, S, 2 * S, A.dust[2]); else if (B.at.down < 0.3) B.arcs(x, y, (2 + 14 * B.at.down) * S, (1 + 4 * B.at.down) * S, S, A.dust[B.at.down < 0.15 ? 2 : 3], B.at.down < 0.15 ? 4095 : 0xdb7); continue; }
      v = (0.7 + 1.1 * B.rn(k, s + 1) * B.rn(k, s + 7)) * z; if (e.act === 3) { v = M.round((1 + 2 * v) * S); B.box(x - v / 2, y - v + 1, v, v, c0); if (v > 2) B.box(x - v / 2, y, v, 1, c1); } else B.chip(x, y, B.at.down ? 3 : k + (t * 15 | 0), v, c0, c1);      // his world breaks into squares
    }
  }
  var LATE = 0.12;                           // seconds of moving time: first the shape of the blow, then the bodies part, then what lay on the floor gets up
  function wall(e) {                         // dust with a front: the newest cloud leads, the older ones behind it come apart
    var A = B.act(e.act), k, n = A.bare ? 2 : e.pw > 0.9 ? 4 : 3, t = B.on2(e.lie) - LATE, x = e.x + e.d * (4 + (38 + 26 * e.pw) * (1 - M.exp(-4 * t))), d, z = M.min(1.5, 0.75 + 0.5 * e.pw); if (t < 0) return; if (thin > 0) t += thin * 0.4;
    for (k = 0; k < n; k++) { d = (t + (n - 1 - (n - 1 - k)) * 0.05) / (0.085 + 0.02 * e.pw) | 0; if (d > 4) continue; if (A.water || A.wet) B.crown(B.X(x - e.d * k * 13 * M.min(1, t * 9)), B.Y(2), d, z * (1 - 0.14 * k), k & 1 ? -1 : 1, A.dust); else B.puff(B.X(x - e.d * k * 13 * M.min(1, t * 9)), B.Y(2 - (A.up ? d * 3 : 0)), d, z * (1 - 0.14 * k), k & 1 ? -1 : 1, A.dust); }
  }
  function scraps(e) {                       // a piece or two of his mantle: they fall like cloth, one fold after another, long after the blow
    var A = B.act(e.act), k, s = e.seed + 60, t, x, y, a, w, f, l, S = B.C.sc, n = M.min(2, e.n);
    for (k = 0; k < n; k++) {
      if (quietOf(e, k)) continue; t = B.on2(e.lie) - 0.034 * k; l = 1.3 + 0.6 * B.rn(k, s); if (t < 0 || t > l) continue; f = (1 - M.exp(-3 * t)) / 3; a = t * (2.6 + 2 * B.rn(k, s + 1)) + k * 2;
      x = B.X(e.x + e.d * (70 + 90 * B.rn(k, s + 2)) * f + M.sin(a) * 6 * cl(t * 2)); y = B.Y(M.min(4, e.y - (110 + 90 * B.rn(k, s + 3)) * f + 20 * t * t + 16 * t)); w = (t > l - 0.15 ? 2 : 4) * S; f = M.round(M.sin(a * 1.3 + k) * 2) * S; l = M.round(M.cos(a) * 1.4) * S;
      B.pt(x - w, y - l); B.pt(x, y - f - S); B.pt(x, y - f + 2 * S); B.pt(x - w, y - l + 2 * S); B.fill(B.pack(A.thread[0])); B.pt(x, y - f - S); B.pt(x + w, y + l); B.pt(x + w * 0.8, y + l + 2 * S); B.pt(x, y - f + 2 * S); B.fill(B.pack(A.thread[1]));
    }
  }
  function bare() { return !!B.act(st.act).bare; }
  function falling(e) {                      // the place lets go of a little of itself: three crumbs, from above (ash: from below)
    var A = B.act(e.act), k, s = e.seed + 80, t = B.on2(e.lie) - 0.12, v, S = B.C.sc;
    for (k = 0; k < 3; k++) { v = t - 0.2 * k; if (v < 0 || v > 0.9 || quietOf(e, k)) continue; B.box(B.X(e.x + (B.rn(k, s) - 0.5) * 130), B.Y(A.up ? -20 * v - 60 * v * v : M.min(3, -110 + 25 * B.rn(k, s + 2) + 165 * v * v)), M.round((k ? 2 : 3) * S), M.round((v > 0.3 && !A.up ? 3 : 2) * S), A.dust[k ? 3 : 2]); }
  }
  function veinY(e, k) { return k * 1.3 + (B.rn(k, e.seed + 30) - 0.5) * 5; }
  function vein(e, x, y, w, a, b, th, c) {   // a crack: seven short lines, thickest a third of the way along
    var k; for (k = 0; k < 7; k++) if (k >= a && k <= b) B.seg(x + e.d * w * k / 7, y + veinY(e, k), x + e.d * w * (k + 1) / 7, y + veinY(e, k + 1), k === 0 || k > 4 ? M.min(th, 1) : th, k > 3 ? 1 : th, c);
  }
  function gash(e) {                         // the line of the cut goes on in the floor. It glows, and cools from its ends
    var t = B.on2(e.lie), w = e.n * M.min(1, t * 16 + 0.2), x = B.X(e.x), y = B.Y(4), A = B.act(e.act), k, r, d; if (e.old > 0.25) return;
    if (A.water) { d = t / 0.1 | 0; if (d < 4) for (k = 0; k < 2; k++) B.seg(x + e.d * w * d * 0.18, y + k * 3, x + e.d * w * (1 - 0.2 * k), y + k * 3 + 2, d < 2 ? 2 : 1, 1, A.dust[k ? 3 : d < 2 ? 1 : 2]); return; }
    if (st.act > 7) { if (e.old > 0) w *= 0.6; B.pt(x, y); B.pt(x + e.d * w * 0.3, y - 1.4); B.pt(x + e.d * w, y + 3); B.pt(x + e.d * w * 0.3, y + 1.4); B.fill(st.act === 8 ? B.INV : B.pack(N[1])); return; }      // on paper, on parquet: one clean cut
    vein(e, x, y, w, 0, 6, e.old > 0 ? 1 : 3, B.pack(N[0])); for (k = 1; k < 6; k += 2) { r = B.rn(k, e.seed); B.seg(x + e.d * w * k / 7, y + veinY(e, k), x + e.d * (w * k / 7 + 5 + 6 * r), y + veinY(e, k) + (k & 2 ? -3 : 4), 1, 1, B.pack(N[0])); }
    if (t < LATE) return; d = t < 0.35 ? 1 : t < 0.7 ? 2 : t < 1.1 ? 3 : 4; if (d < 4 && thin < 1 && !bare()) vein(e, x, y, w, d > 2 ? 2 : d > 1 ? 1 : 0, d > 2 ? 3 : d > 1 ? 4 : 6, d < 2 ? 2 : 1, T.E[d < 2 ? 1 : d]);
  }
  function edge(e) {                         // steel that has met steel stays hot where it was touched: two drawings
    var u = e.run / 0.2, k, a, l, x0, y0, x1, y1, m, dx, dy, w = 0.2 + 0.1 * e.pw, S = B.C.sc;
    if (u >= 1) return; if (u > 0.5) w *= 0.5;
    for (k = 0; k < 2; k++) { a = k ? X.V : X.P; if (a.hidden || !a.def || !a.def.hd) continue; steelOf(a); dx = ex - bx; dy = ey - by; l = dx * dx + dy * dy || 1; if (e.c < 2) { m = cl(((e.x - bx) * dx + (e.y - by) * dy) / l); if (k) e.a = M.max(0.25, m); else e.m = M.max(0.25, m); e.c++; } m = k ? e.a : e.m;
      x0 = M.max(0.12, m - w); x1 = M.min(0.98, m + w); y0 = B.Y(by + dy * x0); y1 = B.Y(by + dy * x1); x0 = B.X(bx + dx * x0); x1 = B.X(bx + dx * x1); B.seg(x0, y0, x1, y1, S, u < 0.5 ? 2 * S : S, T.E[u < 0.5 ? 1 : 2]); }
  }
  // Speed on a page that must stay a page: a few strokes along the way, blunt in front and drawn out behind, under the two of them. Three drawings in turn, 13 a second
  var goX = 1, goY = 0;
  function strokes() {
    var l = M.floor(st.clock * 13) % 3, k, u, v, n = st.act === 9 ? 3 : 6, L, w, up = M.abs(goX) < 0.5, d = (up ? goY : goX) < 0 ? -1 : 1, f = B.Y(-14), c = st.act === 8 ? B.INV : B.pack(st.act === 9 ? O[2] : S[3]), x, s;
    for (k = 0; k < n; k++) {
      s = l * 40 + k * 7; u = B.rn(k, s) * 200 - 10; L = 34 + 70 * B.rn(k, s + 1); w = B.rn(k, s + 2) > 0.6 ? 3 : 2;
      if (up) { v = (k + 0.2 + 0.6 * B.rn(k, s + 3)) * 180 / n | 0; x = u * 0.6; B.pt(v, x); B.pt(v + w, x); B.pt(v + 1, x - d * L); B.pt(v, x - d * L); } else { v = ((k + 0.2 + 0.6 * B.rn(k, s + 3)) * (f - 6) / n | 0) + 4; B.pt(u, v); B.pt(u, v + w); B.pt(u - d * L, v + 1); B.pt(u - d * L, v); } B.fill(c);
    }
  }
  function under() {
    var k, e; if (!X || !brush()) return; age(); if (drag > 0 && bare()) strokes();
    for (k = 0; k < EN; k++) { e = ev[(ei + 1 + k) % EN]; if (!e.on) continue; if (e.k === 'gash') gash(e); else if (e.k === 'slab') slabs(e); }
    for (k = 0; k < EN; k++) { e = ev[k]; if (!e.on) continue; if (e.k === 'wall') wall(e); else if (e.k === 'chips') chips(e, false); }
  }
  function over(met) {
    var k, e; if (!X || !B) return;
    if (!met && !choosing && !X.off()) { trail(X.P, TRK[0]); trail(X.V, TRK[1]); }
    for (k = 0; k < EN; k++) { e = ev[k]; if (!e.on) continue; if (e.k === 'chips') chips(e, true); else if (e.k === 'rags') scraps(e); else if (e.k === 'fall') falling(e); else if (e.k === 'edge' && thin === 0) edge(e); }
  }

  // ================================================================ light, and the place that runs past
  var dimT = 0, dimK = 0, dimW = 0, dragT = 0, drag = 0, dragN = 0, dragA = 0, dragD = 0;
  var LAMP = { S: [1, 0.42, 0.3], G: [0.55, 0.78, 1], F: [0.8, 0.45, 1], X: [1, 0.78, 0.4] };
  function lights(ox, fy, frozenN) {
    var L = R.Lens7, q = L.look, k, e, u, a, v, b, j; if (!X || !B) return;
    if (!choosing && !X.off()) { follow(X.P, TRK[0]); follow(X.V, TRK[1]); }
    if (flat === 2) { q.flat = 1; q.whole = 1; flat = 1; return; }
    if (dimK > 0 && L.hush && !bare()) L.hush(dimK);
    for (k = 0; k < EN && !bare(); k++) { e = ev[k]; if (!e.on || thin > 0) continue;
      if (e.k === 'lamp') { u = e.run / (0.1 + 0.08 * e.pw); if (u < 1) { u = u < 0.5 ? 1 : 0.45; L.light(e.x - ox, fy + e.y, 54 + 52 * e.pw, (0.55 + 0.75 * e.pw) * e.dim * u, LAMP[e.m] || LAMP.S, e.pw > 0.7, 0); if (u === 1 && e.dim > 0.4 && e.pw > 0.6) { q.pop = 0.75; q.popX = e.x - ox; q.popY = fy + 5; q.popR = 34 + 26 * e.pw; } } }
      else if (e.k === 'edge' && e.run < 0.1) L.light(e.x - ox, fy + e.y, 34, 0.7, LAMP.X, false, 0);
    }
    // the place smears behind a dash, a chase or a fall. It holds through a stop as one drawing; the end of it brings the place back
    v = 0; if (dragT > 0) { v = 1; dragT -= frozenN ? 0 : 0.0167; } else for (k = 0; k < 2; k++) { a = k ? X.V : X.P; if (a.hidden || !(a.md > 0)) continue; b = M.abs(a.vx); if (b > 300 && a.mt < a.md && M.abs(a.mx1 - a.mx0) > 52) { u = cl((b - 260) / 420); if (u > v) { v = u; dragD = a.vx > 0 ? 0 : PI; } } else if (a.yt < a.yd && !a.sink && a.my0 - a.my1 < -44 && a.yt > a.yd * 0.35) { v = M.max(v, 0.7); dragD = PI / 2; } }
    if (frozenN > 1 && drag === 0 || choosing) v = 0; if (v > 0.3) { if (!drag) dragN = 4; drag = 1; } else if (drag && --dragN <= 0) drag = 0;      // the whole place is lines, or none of it: never a bar across a hand or a face
    if (drag > 0 && bare()) { goX = M.cos(dragD); goY = M.sin(dragD); return; }
    if (drag > 0) { q.dragX = M.cos(dragD); q.dragY = M.sin(dragD); q.drag = drag; }
  }

  // ================================================================ the path of the point: one crescent, a white edge and the colour of the move
  // The point is noted in the world, frame by frame (rig7: s.hist). While the steel is fast the first drawing grows with it; then the band stays where it was cut, and three more drawings take it away (fx7, crescent).
  var TN = 8, TRK = [track(), track()];
  function track() { return { p: new Float32Array(TN * 5), n: 0, clk: -1, fast: -9, who: null, fl: false, at: -1, m: 0, w: 0, col: null, x: new Float32Array(44), y: new Float32Array(44), u: new Float32Array(44), v: new Float32Array(44) }; }
  function follow(a, q) {
    var s = a.rig7, h, p = q.p, i, d = a.flip ? -1 : 1, r, dx, dy;
    if (!s || a.hidden || !(s.hn > 0) || !a.def || !a.def.hd) { q.n = 0; return; } if (st.clock === q.clk) return; if (st.clock < q.clk || q.who !== a.who || q.fl !== a.flip) q.n = 0;
    q.clk = st.clock; q.who = a.who; q.fl = a.flip; h = s.hist; for (i = TN * 5 - 1; i > 4; i--) p[i] = p[i - 5]; r = h[2] * PI / 180;
    p[0] = a.x + d * h[0]; p[1] = a.y - h[1]; p[2] = M.atan2(-M.sin(r), d * M.cos(r)); p[3] = h[3]; p[4] = h[4] === 1 && s.fi >= a.def.contact - 1 ? 1 : 0; if (q.n < TN) q.n++;
    if (q.n > 1 && M.abs(p[0] - p[5]) + M.abs(p[1] - p[6]) > 40) q.n = 1;
    if (q.n > 1 && p[4]) { dx = p[0] + M.cos(p[2]) * p[3] - p[5] - M.cos(p[7]) * p[8]; dy = p[1] + M.sin(p[2]) * p[3] - p[6] - M.sin(p[7]) * p[8]; if (dx * dx + dy * dy > 60) { q.fast = now(); q.at = -1; } }
  }
  function trail(a, q) {
    var d = M.floor((now() - q.fast) * 30 + 0.2), p = q.p, k, i, m, n = 0, da, u, o, x, y, c, s, len = 0, turn = 0, way = 0, big = !!(ctx && ctx.W === a && ctx.pow >= 1.05), lim = big ? 2.3 : 1.75;
    if (d < 0 || d > 3 || a.hidden) return;
    if (q.at < 0 && q.n > 1) {
      q.m = 0;
      for (k = 0; k < q.n - 1 && turn < lim; k++) {
        o = k * 5; if (!p[o + 4] && !p[o + 9]) break; da = (p[o + 7] - p[o + 2]) % (2 * PI); if (da > PI) da -= 2 * PI; else if (da < -PI) da += 2 * PI; if (way && da * way < -0.04) break; if (M.abs(da) > 0.1) way = da; m = M.max(1, M.ceil(M.abs(da) / 0.16));
        for (i = k ? 1 : 0; i <= m && n < 44 && turn < lim; i++) {
          u = i / m; c = M.cos(p[o + 2] + da * u); s = M.sin(p[o + 2] + da * u); y = p[o + 3] + (p[o + 8] - p[o + 3]) * u; x = p[o] + (p[o + 5] - p[o]) * u + c * y; y = p[o + 1] + (p[o + 6] - p[o + 1]) * u + s * y;
          if (n) { len += M.sqrt((x - q.x[n - 1]) * (x - q.x[n - 1]) + (y - q.y[n - 1]) * (y - q.y[n - 1])); turn += M.abs(da) / m; } q.x[n] = x; q.y[n] = y; q.u[n] = -c; q.v[n++] = -s;
        }
      }
      for (i = 0; i < 3; i++) for (k = 1; k < n - 1; k++) { q.x[k] = (q.x[k - 1] + 2 * q.x[k] + q.x[k + 1]) / 4; q.y[k] = (q.y[k - 1] + 2 * q.y[k] + q.y[k + 1]) / 4; }
      if (n > 3 && len > 20 && turn > 0.5) { q.m = n; q.w = (big ? 12 : 6.5) * M.min(1, len / 60); q.col = st.act === 8 ? B.mover(a.x, st) : T[moveOf(ctx ? a === X.P ? ctx.cp : ctx.cr : 0)]; } if (d > 0) { q.at = d; q.n = 1; }
    }
    if (q.m < 4) return; for (k = 0; k < q.m; k++) { B.TX[k] = B.X(q.x[k]); B.TY[k] = B.Y(q.y[k]); B.UX[k] = q.u[k]; B.UY[k] = q.v[k]; } B.crescent(q.m, d, q.w * B.C.sc, q.col);
  }
  function owns(x) { var k, a; if (!X) return false; for (k = 0; k < 2; k++) { a = k ? X.V : X.P; if (a.rig7 && !a.hidden && M.abs(a.x - x) < 12) return true; } return false; }

  // ================================================================ both gone out of the picture: there are always two shapes. They run at each other and through, cut out of the light with one lit
  // edge: over the ground, or up to the waist in the water or in the boards they went into. Where their steel meets they stand lit for a moment
  var shT = -9, shC = 0, sxP = 0, sxV = 0, wasOut = false;
  function away(a) { return a.hidden || a.sink && a.y > 50; }
  function lone() { return now() - shT < 0.3 && now() >= shT; }
  function shades(g, ox, fy) {
    var t, k, a, x, u, r, q = R.Art.ink7, low, d, lit; if (!X || X.off() || choosing || st.empty || !away(X.P) || !away(X.V) || !brush() || !R.Art.live7) { wasOut = false; return false; }
    if (!wasOut || st.clock < shC) shC = st.clock; else if (M.abs(X.P.x - sxP) > 5 && M.abs(X.V.x - sxV) > 5) { shC = st.clock; if (X.P.hidden) { shT = now(); R.Art.fx7.clash((X.P.x + X.V.x) / 2, X.P.y * 0.7 - 24, 0.5, X.P.x < X.V.x ? 1 : -1, false, 22, st); } }
    wasOut = true; sxP = X.P.x; sxV = X.V.x; low = !X.P.hidden; lit = now() - shT < 0.075; t = cl((st.clock - shC) / (st.act === 4 ? 0.42 : low ? 0.3 : 0.26)); u = t * t * (3 - 2 * t);
    for (k = 0; k < 2; k++) {
      a = k ? X.V : X.P; if (!a.def || !a.def.hd) continue; r = k ? K : R7.wood; d = k === (sxP < sxV ? 1 : 0) ? -1 : 1; x = a.x + ((k ? sxP : sxV) - a.x) * u - ox; g.save();
      if (low || st.act === 4) { g.beginPath(); g.rect(0, 0, 180, fy + 2); g.clip(); g.translate(x, fy + (low ? 17 : 11)); } else g.translate(x, fy + M.min(0, a.y));
      g.transform(1.1, 0, -0.34 * d * M.sin(PI * t), 1, 0, 0);
      if (lit) { q.dark = r[k ? 1 : 2]; q.light = O[5]; q.mid = r[3]; q.thr = 0.8; q.lx = -d; q.ly = -0.5; }
      R.Art.live7(g, a, 0, 0, st.clock, lit ? 4 : 2, lit ? 70000 + (shT * 50 & 0xffff) : r[5]); g.restore();
    }
    return true;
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
  function doSlabs(x, d, pw) { var e; if (st.act === 4 || st.act > 7) { doWall(x, d, pw); if (st.act === 8) doGash(x, d, 40 + 20 * pw | 0); return; } e = add('slab', x, 0, d, pw); e.act = st.act; e.n = 3 + M.round(pw * 1.2); }
  function doWall(x, d, pw) { add('wall', x, 0, d, pw).act = st.act; }
  function doGash(x, d, n) { if (st.act === 9) return; var e = add('gash', x, 0, d, 1); e.n = n; e.act = st.act; }
  function doAfter(x, y, d, pw) { var e = add('rags', x, y, d, pw); e.act = st.act; e.n = 2 + pw * 2 | 0; if (st.act > 7) return; e = add('fall', x, 0, d, pw); e.act = st.act; e.n = 3 + pw * 3 | 0; }
  function blow(c, how, d, pw, y, col) {
    var m, L = c.L; if (!X || !brush()) return; m = moveOf(col); tell(L.x - d * 4, y, d, pw, m, c.W, c.fatal, false); TRK[0].fast = TRK[1].fast = -9; TRK[0].n = TRK[1].n = 0; dimW = 0; dimT = 0;
    lamp(L.x - d * 6, y, pw, m); if (how === 'slam') { doSlabs(L.x - d * 4, d, pw); doWall(L.x + 6, 1, pw * 0.9); doWall(L.x - 6, -1, pw * 0.6); doChips(L.x, -3, d, pw, 5 + pw * 7 | 0); shock(L.x, d, 0.5 + pw * 0.4); }
    else if (pw >= 1.05) { if (m === 'S') doGash(L.x - d * 20, d, 44 + 26 * pw | 0); else if (m === 'G') doSlabs(L.x + d * 4, d, pw * 0.75); else doWall(L.x + d * 4, d, pw); doChips(L.x, m === 'F' ? y : -3, d, pw, 4 + pw * 4 | 0); shock(L.x, d, pw * 0.75); } else if (pw > 0.6) doChips(L.x - d * 3, -4, d, pw * 0.8, 3);
    if (pw >= 1.05) doAfter(L.x, y, d, pw);
    if (pw >= 1.15 && !Q.want && !c.nopeak && st.act !== 4) Q.want = NONE;
  }
  function steel(x, y, big, d, parry) {      // fx7.clash
    if (!X || !brush()) return; if (big >= 0.5) { tell(x, y, d, big, 'G', st.top === 'r' ? X.V : X.P, false, !parry); } if (big >= 0.5) lamp(x, y, big * 0.8, 'X', big >= 1.15); if (big >= 1) { shock(x, d, big * 0.5); if (big >= 1.15 && !Q.want && st.act !== 4) Q.want = NONE; }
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
  R.Art.hit7 = { bind: bind, peak: peak, blow: blow, steel: steel, land: land, wind: wind, begin: begin, choose: choose, clear: clear, frame: frame, prime: prime, under: under, over: over, lights: lights, form: form, owns: owns, lone: lone, shades: shades,
    _q: Q, _ev: ev, _seq: SEQ, _swaps: swaps, _plates: PLATE };
})(globalThis.RIVAL = globalThis.RIVAL || {});
