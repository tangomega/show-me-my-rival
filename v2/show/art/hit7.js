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
  var NONE = {};
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function eO(p) { p = 1 - cl(p); return 1 - p * p * p; }
  function now() { return R.Engine ? R.Engine.real : 0; }
  function brush() { if (!B && R.Art.fx7 && R.Art.fx7.brush) { B = R.Art.fx7.brush; T = B.TONE; } return B; }

  var HN = new Float32Array(256);
  (function () { var k, s = 77; for (k = 0; k < 256; k++) { s = M.imul(s ^ (s >>> 13), 1540483477) + 12345 | 0; HN[k] = ((s ^ (s >>> 15)) >>> 0) / 4294967296; } })();

  // ================================================================ where the steel is: fills bx by (grip) ex ey (point), world units
  var bx = 0, by = 0, ex = 0, ey = 0, mvx = 0, mvy = 0;
  function steelOf(a) {
    var s = a.rig7, h, d = a.flip ? -1 : 1, v, r, x, y;
    if (s && s.hn > 0 && a.def && a.def.hd) {
      h = s.hist; v = a.over ? -1 : 1; r = h[2] * PI / 180; bx = a.x + d * h[0]; by = a.y - v * h[1]; ex = bx + d * M.cos(r) * h[3]; ey = by - v * M.sin(r) * h[3];      // over: he hangs with his feet up (_stage7.js, hdBody)
      if (s.hn > 2) { r = h[12] * PI / 180; x = a.x + d * (h[10] + M.cos(r) * h[13]); y = a.y - v * (h[11] + M.sin(r) * h[13]); mvx = ex - x; mvy = ey - y; } else mvx = mvy = 0;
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
  // Six of them, cut out of paper by hand. Steel on steel: close, eyes, low. A blow that lands: cut, thrust, flung. Ink, a page of one flat colour, his cloth, one shape of light. Nothing is read off the live
  // bodies and nothing is computed: every outline below was set down corner by corner. On the same 180 pixels as everything else. Each has a second state (a breath later, the light broken).
  var PAL = { S: [K[1], K[3], N[0], O[5]], G: [N[2], N[4], N[0], S[5]], F: [V[1], V[3], N[0], O[5]] }, PK = {};      // a blow: the shade, the page, ink, light
  // the last three have their own paper: ink on bone and one red | grey dusk | plaster, violet and steel. T: he strikes
  var OWN = { 8: { U: [R7.stone[3], O[4], N[0], O[5], K[4]], T: [K[4], O[4], N[0], O[5], K[4]] }, 9: { U: [R7.wood[3], S[2], N[0], O[4], R7.wood[4]] }, 10: { U: [V[2], S[3], N[0], O[5], G[3]], F: [V[1], V[3], N[0], O[5], G[3]] } };
  var CLOTH = { 1: [K[2], N[3], O[4], G[3]], 2: [S[2], R7.teal[2], O[4], G[3]], 3: [K[2], R7.wood[3], O[5], G[3]], 4: [N[2], R7.teal[1], S[4], G[4]], 5: [R7.patina[1], K[1], O[5], G[3]], 6: [V[2], K[2], O[5], G[3]], 7: [S[2], R7.patina[0], S[5], G[3]], 8: [K[4], R7.stone[4], O[5], K[4]], 9: [R7.wood[3], S[2], O[4], R7.wood[4]], 10: [V[2], S[3], O[5], G[3]] };      // his cloth, the page, light, gold
  var Q = { on: false, want: null, t0: 0, n: 0, i: -1, kind: ['', '', '', '', ''], ms: [0, 0, 0, 0, 0], tot: 0, x: 0, y: 0, d: 1, a: 0, m: 'S', win: null, lose: null, w: 1, dim: false, state: -1 };
  // A drawing is worth something only while it is rare. What there is: steel on steel | any blow that lands | the kinds of one move only | the instant after a kill; and st1 .. st10, one for each place (hit7b.js).
  // At least FAR0 exchanges lie between two drawings, unless it is a kill; none comes back before AGAIN others were shown or the place has changed; the place's own comes once a visit.
  // What was seen is remembered as long as the page is open: no save, no rule, and none of the game's own chance (Math.random, as before).
  var SEQ = { X: ['close', 'eyes', 'low'], H: ['cut', 'thrust', 'flung'], S: ['sa', 'sb'], G: ['ga', 'gb'], F: ['fa', 'fb'], END: ['enda', 'endb', 'endc'] }, FAR0 = 4, AGAIN = 8;
  var MEM = { n: 0, exch: 0, last: -99, visit: 0, seen: {}, at: {}, own: -1 }, kill = null, actWas = -1, lastT = -9, swaps = new Float64Array(4), swi = 0, dimAt = -9;
  function visit() { if (st.act !== actWas) { actWas = st.act; MEM.visit++; } }
  function pick(list, hard) {                    // the one that was seen longest ago; those never seen in any order. '': none may be shown again yet
    var k, a, q, best = '', bv = 1e9; for (k = 0; k < list.length; k++) { q = list[k]; a = MEM.seen[q]; if (a !== undefined && MEM.n - a <= AGAIN && (hard || MEM.at[q] === MEM.visit)) continue; a = a === undefined ? -(TIE[q] || (TIE[q] = Math.random())) : a + 1; if (a < bv) { bv = a; best = q; } } return best;
  }
  function saw(k) { MEM.seen[k] = MEM.n++; MEM.at[k] = MEM.visit; }
  function choice(m, w, mine1) {             // which drawing this blow gets, or ''. mine1: the player struck it
    var p = 'st' + st.act, quiet = st.act === 9 || st.act === 4; visit();
    if (w < 2 && MEM.exch - MEM.last <= FAR0) return '';
    if (st.act === 9) return '';              // the quiet field keeps its picture, always: flat paper among those pixels is another game
    if (m !== 'X' && MORE[p] && MEM.own !== MEM.visit) { MEM.own = MEM.visit; return p; }
    return quiet && w < 2 ? '' : pick(m === 'X' ? SEQ.X : (SEQ[m] || NOTHING).concat(SEQ.H));
  }
  var NOTHING = [], TIE = {};
  function ahead() {                         // whatever choice() could answer next: that is all prime() has to cut
    var l = MORE['st' + st.act] && MEM.own !== MEM.visit ? ['st' + st.act] : [], k, q, i; if (st.act === 9) return []; for (i = 0; i < 5; i++) { k = 'SGFXE'.charAt(i); q = i === 4 ? pick(SEQ.END, true) : i === 3 ? pick(SEQ.X) : pick(SEQ[k].concat(SEQ.H)); if (q && l.indexOf(q) < 0) l.push(q); } return l;
  }
  function swapped(t) { swaps[swi = (swi + 1) & 3] = t; }
  function mayFlash(t, more) { var k, n = 0; for (k = 0; k < 4; k++) if (swaps[k] > 0 && M.abs(t - swaps[k]) < 1.05) n++; return n + more <= 3; }      // a drawing is two changes, in and out, two on end are three: never more than three in any second

  function compose(h) {                      // what is wanted becomes one drawing (two after a kill), on the first frame it is seen
    var o = Q.want, fresh = now() - I.t < 0.05, W1, w, k, t, m, one, two = '';
    Q.want = null; Q.on = false; Q.t0 = now(); Q.i = -1; Q.state = -1;
    W1 = o.win || (kill && X.P) || (fresh && I.win) || (st.top === 'r' ? X.V : X.P); Q.win = W1; Q.lose = W1 === X.P ? X.V : X.P;
    if (!there(Q.win) && !there(Q.lose)) return;
    Q.d = o.d || (fresh ? I.d : Q.lose.x < W1.x ? -1 : 1);
    if (!fresh) { steelOf(W1); I.ang = Q.d > 0 ? -0.18 : PI + 0.18; I.both = !!(ctx && ctx.clash); I.m = moveOf(X.col()); I.fatal = false; I.pw = 1.3; }
    Q.x = o.x !== undefined ? o.x : fresh ? I.x : (X.P.x + X.V.x) / 2; Q.y = o.y !== undefined ? o.y : fresh ? I.y : (X.P.y + X.V.y) / 2 - 25;
    m = o.m || (kill ? kill : o.kind === 'lock' || SEQ.X.indexOf(o.kind) >= 0 && I.both || I.both ? 'X' : I.m); w = Q.w = kill ? 2 : o.w !== undefined ? o.w : I.fatal ? 2 : I.pw >= 1.25 ? 1 : 0;
    Q.dim = X.calm || st.act === 4;
    if (Q.t0 >= dimAt && Q.t0 - dimAt < 1.1 && Q.dim || !mayFlash(Q.t0, 2)) return;
    if (h > 260 && Q.t0 > lastT && Q.t0 - lastT < (w === 2 ? 0.3 : 0.6)) return;      // the whole screen: one drawing for one moment
    one = choice(m, w, W1 === X.P); if (!one) return; if (MORE[one] || w === 2) kill = null; if (w === 2 && st.act !== 9 && !X.calm && mayFlash(Q.t0, 3)) two = pick(SEQ.END, true);
    Q.on = true; if (Q.dim) dimAt = Q.t0; lastT = Q.t0; MEM.last = MEM.exch; saw(one); if (two) saw(two); Q.m = Q.dim || /^st/.test(one) ? 'X' : m;
    Q.n = two ? 2 : 1; Q.kind[0] = one; Q.kind[1] = two; Q.ms[0] = two ? 0.13 : st.act === 9 ? 0.26 : w === 2 ? 0.19 : w ? 0.125 : 0.1; Q.ms[1] = two ? 0.2 : 0; t = Q.ms[0] + Q.ms[1];
    Q.tot = t; X.hold(M.min(0.3, t + 0.05)); for (k = 0; k < Q.n; k++) swapped(Q.t0 + (k ? Q.ms[0] : 0)); swapped(Q.t0 + t);
  }
  function inks(act, m, w, kind) {             // his cloth, the page, ink, light, gold. The clash has the colours of the place, a blow that lands has those of its move
    var c = CLOTH[act] || CLOTH[1], o = OWN[act], p = PAL[m]; if (act === 8 && kind === 'st8') return [K[4], K[4], N[0], O[5], K[4]]; if (m === 'X' || m === 'D') return [c[0], c[1], N[0], c[2], c[3]];
    if (o) o = o[m] || (w !== 'you' && o.T) || o.U; return o || [p[0], p[1], p[2], p[3], c[3]];
  }
  function there(a) { return !!(a && !a.hidden && a.rig7 && a.rig7.ix); }
  // the scene's place for a few hundredths of a second. true: it is drawn
  function frame(g, h, ox, fy, frozenN) {
    var t, i, k, x, w;
    if (!X || !brush() || (!Q.want && !Q.on)) return false;
    if (Q.want) compose(h); if (!Q.on) return false;
    t = now() - Q.t0; if (t < -0.01 || t >= Q.tot - 0.004) { Q.on = false; return false; }
    for (i = 0; i < Q.n - 1 && t >= Q.ms[i] - 0.004; i++) t -= Q.ms[i]; Q.i = i; k = i * 2 + (t > 0.045 && !X.calm && !still(Q.kind[i]) ? 1 : 0);
    w = face(Q.win); i = Q.kind[Q.i]; x = /^end/.test(i) ? 'X' : Q.m; t = x; x = st.act + x + w + (/^st/.test(i) ? 's' : ''); if (!PK[x]) PK[x] = inks(st.act, t, w, i).map(function (c) { return B.pack(c); });
    PH = M.min(420, h | 0); if (k !== Q.state) { Q.state = k; plate(i, w, face(Q.lose), Q.d < 0 ? -1 : 1, k & 1); }
    B.tick(st, frozenN); LUT = PK[x]; R.Lens7.over.cover = true; R.Lens7.over.paint = plateOut; flat = 2; return true;
  }
  // A drawing is cut once and kept: it depends on nothing but who strikes whom, which way, and the height of the page. prime() cuts them beforehand, while somebody
  // thinks, one after the other in steps far below a frame (page, shape of light, one body, the other, crumbs by the strip), on a table of its own. -> true: nothing left to cut
  var DONE = {}, part = -1, nth = 0, JOB = { l: null, act: 0, h: 0, i: 0, p: 0, c: 0, d: null };      // p: the part, c: the strip
  function nameOf(kind, w, l, d, s) { return kind + w + l + d + s + PH; }
  function still(kind) { return /^end|^st9/.test(kind); }
  function tall() { return PH > 260; }
  function comp(kind) { return MORE[kind] || (tall() ? HIGH[kind] : PLATE[kind]); }
  function plate(kind, w, l, d, s) {
    var n = nameOf(kind, w, l, d, s), q = DONE[n]; if (q) { PIC.set(q); return; }
    part = -1; comp(kind)(w, l, d, s); crumbs(PH, 0, PH); DONE[n] = PIC.slice(0, W * PH);
  }
  function mine() { return nth++, part < 0 || nth - 1 === part; }
  function prime(act, h, ms) { var end = performance.now() + ms; while (!cutNext(act, h)) if (performance.now() >= end) return false; return true; }
  function cutNext(act, h) {
    var j = JOB, q, main = PIC, ph = PH, k, i, d, n, L, STRIP = 24; h = M.min(420, h | 0);
    visit(); if (!j.l || j.act !== act || j.h !== h || j.n !== MEM.n || j.v !== MEM.visit) { d = j.act === act && j.h === h ? DONE : {}; DONE = {}; j.n = MEM.n; j.v = MEM.visit; PH = h;
      j.act = act; j.h = h; j.i = j.p = 0; j.l = []; if (!j.d) j.d = new Uint8Array(W * 420);
      q = BODY['k' + act] ? 'k' + act : 'k1'; L = ahead(); for (k in d) for (i = 0; i < L.length; i++) if (k.indexOf(L[i] + 'k') === 0 || k.indexOf(L[i] + 'you') === 0) DONE[k] = d[k];
      for (k = 0; k < L.length; k++) for (i = 0; i < 2; i++) for (d = 1; d > -2; d -= 2) for (n = 0; n < (still(L[k]) ? 1 : 2); n++) if (act !== 9 || !i) j.l.push([L[k], i ? q : 'you', i ? 'you' : q, d, n]);
      PH = ph; }
    PH = h; while (j.i < j.l.length && !j.p && (q = j.l[j.i], DONE[nameOf(q[0], q[1], q[2], q[3], q[4])])) j.i++;
    if (j.i >= j.l.length) { PH = ph; return true; }
    q = j.l[j.i]; PIC = j.d;
    if (j.p >= 0) { part = j.p; nth = 0; comp(q[0])(q[1], q[2], q[3], q[4]); part = -1; if (++j.p >= nth) { j.p = -1; j.c = 0; } }
    else { crumbs(PH, j.c * STRIP, (j.c + 1) * STRIP); if (++j.c * STRIP >= PH) { DONE[nameOf(q[0], q[1], q[2], q[3], q[4])] = PIC.slice(0, W * PH); j.p = 0; j.i++; } }
    PIC = main; PH = ph; return false;
  }
  var LUT = null; function plateOut(V, o) { var k, n = W * M.min(PH, o.h); for (k = 0; k < n; k++) o.px[k] = LUT[PIC[k]]; }
  function face(a) { var w = a === X.P && st.act !== 4 && !/^k\d/.test(a.who) || !BODY['k' + st.act] ? 'you' : 'k' + st.act, m = /^k\d+/.exec(a.who); return m && BODY[m[0]] ? m[0] : w; }      // whose head and cloth
  var flat = 0, PIC = new Uint8Array(W * 420), SHT = new Uint8Array(W * 420), PH = 180;      // the page, the sheet of one body (9 = nothing), how high they are

  // ---------------------------------------------------------------- the drawings: cut paper
  // Drawn by hand as outlines with straight cuts, on a page of 180 by 180, looking to the right. Colours: 0 his cloth, 1 the page, 2 ink, 3 light, 4 the gold he is mended with.
  // [colour, x, y, ...] an outline. The one who strikes stands left; the other is the same drawing turned over.
  // HEAD: round the middle of the face, which is sixty high: [what lies behind it, the head, what hangs from the shoulders up to it]. Every one of the ten has his own
  var FACE = [3,-14,-26,-4,-33,10,-32,20,-24,24,-9,23,-3,28,8,24,11,24,18,21,26,11,34,3,32,-9,18,-15,2], SIDE = [0,-14,-26,-7,-29,-9,-8,-4,12,7,33,3,32,-9,18,-15,2],
    LIDS = [[2,-4,-7,9,-6,9,-3,4,-1,-3,-3],[2,15,-6,23,-7,23,-4,16,-2]], NOSE = [2,14,-4,20,8,12,10,12,8,16,7], LIPS = [2,8,20,20,18,20,20,14,23,8,22];
  var HOOD = [[2,-48,-4,-41,-30,-24,-47,0,-54,20,-50,34,-37,39,-20,36,-6,37,12,29,32,14,44,10,130,-56,130],[0,-38,-22,-22,-41,-1,-49,17,-45,28,-34,12,-37,-8,-31,-22,-16,-29,6],[0,-42,8,-33,12,-24,36,-18,130,-48,130],[0,-20,14,-12,18,-2,42,2,130,-10,130],
    [3,13,-47,26,-41,35,-26,34,-17,28,-30,18,-39,6,-43]],
    WRAP = [[3,6,-27,20,-29,28,-18,29,-8,35,4,30,9,30,15,27,25,18,34,8,30,2,14,3,-12],[2,2,-18,16,-13,31,-10,31,-3,16,-3,2,-5],[3,17,-11,27,-9,25,-5,17,-6],[2,21,-10,24,-9,23,-5,20,-5],[0,3,4,11,7,12,31,8,30,2,14],[2,3,3,32,9,31,11,3,6],[2,5,20,29,18,28,20,6,23],[2,6,-22,27,-21,28,-19,5,-20]];
  var HEAD = {
    you: [[], HOOD.concat(WRAP), [[3,14,38,-6,42,-26,38,-52,48,-30,45,-8,49,12,44]]],
    k1: [[[2,-23,-36,-36,-42,-37,-52,-26,-58,-14,-53,-12,-40],[4,-48,-48,-6,-54,-6,-50,-48,-44],[2,-16,14,-28,0,-30,-22,-20,-37,-2,-44,14,-40,22,-27]],
      [FACE, SIDE, [2,-15,2,-22,-24,-4,-40,14,-38,22,-24,8,-31,-4,-27,-10,-10],[4,3,-32,7,-21,3,-14,7,-5,4,-5,0,-14,4,-21,0,-32],[4,5,0,8,9,4,18,2,18,5,9,2,0]].concat(LIDS, [NOSE, LIPS]),
      [[0,-40,130,-36,0,-27,-16,-20,6,-6,28,10,40,24,32,31,130],[2,-27,-10,-21,8,-7,31,10,44,12,130,6,130,3,46,-12,34,-25,12],[4,-40,130,-36,0,-27,-16,-27,-11,-33,3,-36,130]]],
    k2: [[[2,16,-34,2,-43,-18,-40,-36,-48,-62,-40,-96,-50,-72,-32,-104,-28,-70,-18,-48,-20,-76,0,-42,-6,-52,12,-26,6,-10,22,0,-20],[0,-22,-34,-38,-40,-60,-34,-40,-33,-24,-25]],
      [FACE, SIDE, [2,-16,10,-20,-22,-4,-40,12,-38,22,-26,8,-30,-5,-25,-10,-6],[4,12,-33,9,-22,13,-14,12,-8,9,-8,10,-14,6,-22,9,-33]].concat(LIDS, [NOSE, LIPS, [2,0,-34,-5,-14,-3,8,-8,30,-6,30,0,8,-2,-14,4,-33]]),
      [[3,-18,36,2,34,14,40,20,130,-34,130],[0,-17,40,15,45,16,52,-20,48],[0,-24,58,17,60,18,69,-28,68],[2,-17,48,16,52,16,54,-18,51],[2,-25,68,18,69,18,72,-26,71],[0,-20,44,-50,30,-80,40,-110,30,-84,50,-52,42,-26,58],[3,-50,30,-80,40,-110,30,-82,45,-52,37,-24,50,-22,46]]],
    k3: [[[0,-20,-40,0,-48,18,-43,30,-28,32,0,28,28,14,44,16,130,-50,130,-36,30,-30,-14],[2,-20,-32,-4,-41,-12,-20,-10,8,2,34,-8,130,-14,130,-14,40,-24,8]],
      [FACE, SIDE, [2,8,-46,18,-42,28,-28,30,0,26,26,14,42,7,38],[0,18,-43,30,-28,32,0,28,28,14,44,13,41,24,25,27,0,25,-26,16,-38], LIDS[0],[2,2,20,8,20,8,23,2,22]],[[2,4,42,30,44,36,130,-4,130],[0,10,48,26,50,30,130,6,130]]],
    k4: [[], HOOD.concat(WRAP, [[3,-48,-4,-41,-30,-24,-47,0,-54,20,-50,34,-37,39,-20,36,-20,31,-34,18,-46,0,-50,-22,-43,-37,-27,-44,-2],[4,14,-29,18,-20,14,-12,18,0,14,10,17,10,21,0,17,-12,21,-20,17,-29]]), [[4,-30,70,-34,52,-27,40,-33,20,-29,20,-23,40,-30,52,-25,70]]],
    k5: [[[0,-14,30,-44,34,-66,48,-84,130,60,130,50,50,30,36],[2,-58,130,-44,50,-22,40,-30,54,-36,130],[2,20,44,34,52,40,130,30,130,26,56],[4,-10,32,2,40,26,36,28,42,2,47,-14,38]],
      [[3,-20,-16,2,-30,22,-26,27,-8,27,0,31,9,27,13,26,26,14,36,-2,34,-16,22,-21,4],[0,-20,-16,-10,-22,-12,0,-4,22,6,35,-2,34,-16,22,-21,4],[2,-26,-6,-27,-26,-14,-43,6,-47,24,-38,31,-18,14,-22,-8,-18,-20,-4],[0,-23,-12,-23,-26,-12,-39,6,-43,22,-35,28,-22,12,-26,-10,-22],[3,2,-42,14,-39,22,-33,12,-35],
        [2,-8,-44,-9,-58,12,-58,12,-43],[4,-5,-46,-5,-55,8,-55,8,-45],[2,-8,-9,8,-7,8,-4,0,-2,-8,-5],[2,15,-7,25,-9,25,-5,16,-3], NOSE, [2,4,19,14,17,26,21,14,21,4,24],[4,27,-8,22,-2,25,6,21,13,24,13,28,6,26,-2]],[]],
    k6: [[[3,0,-46,-1,-200,1,-200,3,-46],[3,-52,40,-52,-200,-50,-200,-49,40]],
      [[2,-20,24,-30,4,-29,-26,-16,-42,2,-48,20,-42,30,-26,30,8,22,32,4,40],[0,-18,20,-26,2,-25,-24,-14,-38,2,-44,4,-33,-10,-26,-14,0],[0,6,-44,18,-39,27,-24,27,8,24,-8,18,-26,6,-35],[3,-15,-23,-2,-32,5,-32,5,36,0,34,-10,20,-16,2],[0,9,-28,19,-22,24,-8,23,0,28,11,24,15,23,24,9,38],
        [2,-9,-7,1,-7,1,-3,-9,-3],[2,14,-3,23,-5,23,-1,14,1],[4,5,-36,9,-36,9,40,5,40],[2,-9,12,4,19,4,23,-4,21],[2,9,23,24,15,20,24,9,28],[2,-3,-47,-4,-56,8,-56,7,-47],[1,0,-49,0,-53,4,-53,4,-49]],
      [[2,-52,52,-34,28,34,30,48,50,36,66,-36,68],[3,-48,52,-36,32,-30,48,-24,31,-14,49,-6,33,4,50,12,33,20,50,28,33,34,48,43,46,34,62,4,66,-32,63],[0,-30,48,-14,49,4,50,20,50,34,48,32,53,4,57,-28,54],[0,-46,130,-36,69,30,68,40,130]]],
    k7: [[[0,14,-78,-72,10,-30,130,50,130,64,6],[1,14,-78,-72,10,-12,4],[2,14,-78,17,-78,-10,6,-20,130,-25,130,-14,4],[3,14,-78,18,-74,-68,11,-28,130,-32,130,-74,10],[3,14,-82,67,5,54,130,50,130,62,6,13,-74]],
      [[2,-20,-26,4,-40,26,-26,30,8,12,40,-4,36,-20,6],[0,-16,-24,4,-36,8,-8,6,36,-2,33,-16,6],[3,4,-36,23,-24,27,6,11,37,6,36,12,8,8,-8],[1,-16,-24,8,-8,12,8,-16,6],[2,-9,-7,2,-6,2,-2,-9,-3],[2,14,-6,23,-7,23,-3,14,-2],[2,4,21,18,20,17,23,4,24]],
      [[2,-30,50,0,38,14,42,34,52,30,130,-32,130],[3,2,42,12,44,8,130,-6,130],[0,14,46,30,54,26,130,12,130],[0,-4,43,-26,53,-28,130,-10,130],[4,4,44,9,56,3,66,7,130,3,130,-1,66,5,56,1,44]]],
    k8: [[[2,-10,50,-8,-96,8,-96,8,50],[2,-20,50,-48,-82,-34,-87,0,40],[2,-20,50,-82,-62,-71,-73,0,40],[2,-20,50,-104,-30,-98,-44,0,40],[2,-20,52,-116,4,-114,-11,0,44],[2,-20,60,-116,40,-118,26,0,50],[3,-5,-30,-5,-62,-2,-62,-2,-30],[3,-21,-10,-36,-54,-32,-55,-17,-12],[3,-32,4,-62,-38,-59,-41,-28,1],[3,-40,16,-82,-18,-80,-22,-37,12],[3,-44,30,-92,5,-91,1,-42,26],[3,-46,44,-92,36,-91,32,-46,40]],
      [[2,-20,-20,-8,-38,10,-39,24,-28,28,-8,28,24,12,42,-12,34,-22,10],[3,-17,-20,-6,-34,10,-35,21,-25,24,-9,24,-2,28,8,24,12,24,20,20,28,11,35,2,32,-10,18,-17,2],[1,-17,-20,-10,-28,-12,-4,-5,14,6,34,2,32,-10,18,-17,2],[2,-3,-6,8,-6,8,-2,-3,-2],[2,15,-6,23,-6,23,-2,15,-2],[2,13,9,19,8,17,11,12,11],[2,5,20,19,20,19,23,5,23]],
      [[2,-10,32,14,38,34,50,40,130,-60,130,-42,52],[3,-34,54,-14,42,-22,56,-28,130,-36,130],[0,-20,62,-60,48,-90,60,-120,46,-96,72,-58,62,-26,76]]],
    k9: [[[2,18,-34,26,-42,10,-46,4,-52,-8,-46,-22,-48,-24,-38,-34,-30,-28,-20,-36,-4,-26,2,-28,18,-16,14,0,-20]],
      [FACE, SIDE, [0,7,-32,20,-24,24,-9,23,-3,28,8,24,11,24,18,21,26,11,34,7,34,10,20,6,6,10,-8],[2,5,-34,8,-34,12,-8,8,6,12,20,9,35,6,35,9,20,5,6,9,-8],[2,-4,-7,5,-6,5,-3,-3,-3],[2,13,-11,24,-9,24,-6,13,-8],[3,14,-5,23,-5,20,-1,15,-1],[2,18,-5,21,-5,20,-1,18,-1],[2,13,20,21,20,20,22,13,23],[2,12,29,21,26,12,35],
        [2,-14,6,-24,-20,-10,-40,14,-40,24,-26,16,-27,12,-20,8,-30,2,-22,-2,-29,-8,-18,-12,-2]],[[3,-24,26,-8,28,8,42,26,40,40,130,-52,130],[0,-22,30,-12,34,-20,130,-42,130],[0,8,46,16,48,14,130,0,130],[2,-24,26,-8,28,8,42,26,40,27,43,8,46,-10,32,-26,31]]],
    k10: [[[2,-16,12,-27,0,-28,-22,-16,-38,2,-44,18,-39,27,-24,26,-6]],
      [FACE, SIDE, [2,-15,6,-22,-4,-20,-26,-4,-40,14,-38,23,-26,24,-10,18,-20,8,-31,0,-18,-10,-10,-12,4],[0,-18,-22,-4,-35,6,-36,-4,-29,-14,-14],[2,-5,-3,0,-8,5,-8,10,-3,8,-2,3,-5,-3,-1],[2,15,-4,18,-8,22,-7,24,-3,22,-3,19,-5,16,-2],[0,14,-2,19,8,13,9],[2,4,16,8,21,14,23,20,20,23,14,24,17,20,24,13,26,6,23,2,17]],
      [[3,-22,22,-6,26,10,42,24,30,36,46,44,130,-56,130,-40,48],[0,-20,28,-8,32,8,48,6,130,-8,130,-14,52],[0,22,38,30,48,34,130,24,130],[4,9,48,13,48,12,130,8,130],[2,-22,22,-6,26,10,42,24,30,24,34,10,47,-8,31,-24,27]]]
  };
  // the Weigher: blindfolded, with the beam of his balance over the crown and a chain at either end. The Figure: a disc with two dots, a line that smiles, and hair like a scribble
  HEAD.k11 = [[[4,-92,-62,-88,-62,-74,-4,-78,-4],[4,-88,-62,-84,-62,-98,-4,-102,-4],[2,-108,-6,-68,-6,-76,8,-100,8],[4,-106,-4,-70,-4,-77,6,-99,6],[4,84,-62,88,-62,74,-4,70,-4],[4,88,-62,92,-62,104,-4,100,-4],[2,66,-6,108,-6,100,8,74,8],[4,68,-4,106,-4,99,6,75,6]],
    [[0,-20,-4,-22,-26,-10,-42,10,-44,24,-32,24,-14],[3,-14,-24,20,-30,24,-14,24,-9,28,8,24,11,24,18,20,28,11,38,2,36,-10,20,-15,2],[0,-14,-24,-6,-27,-8,-8,-4,14,8,37,2,36,-10,20,-15,2],[2,-22,-19,25,-22,26,-1,-20,2],[0,-20,-16,24,-19,25,-10,-20,-7],[2,-21,-6,-34,4,-40,18,-34,20,-24,8,-18,2],NOSE,[2,6,22,20,20,20,23,8,25],
      [2,-4,-42,12,-43,10,-62,-2,-62],[2,-94,-72,92,-72,94,-58,-94,-58],[4,-90,-69,89,-69,90,-62,-90,-62],[2,-4,-78,8,-78,10,-54,-6,-54],[4,-1,-75,5,-75,6,-58,-2,-58]],[[0,-26,48,-6,34,20,38,40,56,44,130,-46,130,-40,60],[2,4,40,10,40,12,130,2,130],[4,6,42,9,42,10,130,5,130],[3,-22,50,-8,38,-14,62,-34,70]]];
  HEAD.k12 = [[[2,-12,-40,-30,-58,-24,-60,-10,-46,-14,-66,-7,-66,0,-46,4,-68,11,-67,10,-45,26,-62,30,-57,18,-36]],[[2,-16,-38,14,-40,34,-22,40,4,28,28,8,38,-16,34,-34,16,-36,-10,-28,-28],[3,-14,-33,13,-35,29,-19,35,4,25,24,7,33,-14,30,-29,14,-31,-9,-24,-25],[1,-24,-25,-14,-33,-19,-8,-12,20,-2,32,-14,30,-29,14,-31,-9],
    [2,-12,-34,-5,-36,-9,-16,-13,-15],[2,0,-37,6,-37,2,-18,-1,-18],[2,12,-36,18,-32,16,-17,12,-18],[2,-8,-8,1,-8,1,2,-8,2],[2,14,-10,23,-10,23,0,14,0],[2,-12,12,-4,20,8,22,20,18,28,6,31,8,23,22,9,27,-6,24,-15,14]],[[2,-8,36,12,34,60,130,-56,130],[0,-3,40,8,39,51,130,-47,130],[1,-20,72,-15,64,30,92,34,100],[1,-38,108,-34,100,8,126,8,130,-2,130]]];
  // two fists on a hilt, the blade to the right, the guard at 0, the arms from below: knuckles, the back of the hand, a thumb
  function fist(x) {
    var k, a, r = [[2, x - 15,-10, x + 9,-14, x + 14,-9, x + 19,-4, x + 19,3, x + 13,9, x + 6,18, x - 13,19, x - 18,6],[3, x - 14,5, x + 7,2, x + 11,6, x + 4,16, x - 11,17],[0, x - 14,5, x - 8,5, x - 5,17, x - 11,17]];
    for (k = 0; k < 4; k++) { a = x - 13 + k * 5.7; r.push([3, a, -8 - k, a + 4.3,-9 - k, a + 5,1 - k * 0.6, a + 0.8,2.4 - k * 0.6],[0, a, -8 - k, a + 4.3,-9 - k, a + 4.6,-5.5 - k, a + 0.3,-4.5 - k]); }
    r.push([3, x + 10,-3, x + 15,-4, x + 17,1, x + 11,6, x + 8,3]); return r;
  }
  var FISTS = [[2,-58,-5,6,-6,6,6,-58,5],[4,-57,-4,-51,-4,-51,4,-57,4],[0,-50,-3,0,-3,0,3,-50,3]].concat(fist(-38), fist(-16), [[2,2,-17,10,-17,10,18,2,18],[4,4,-15,8,-15,8,16,4,16]]);
  // the arm that ends in them, from the wrist down: bandages | a sleeve | lacquer | glass | bare | a gauntlet of gold
  var BAND = [[2,-16,0,14,0,30,130,-40,130],[3,-13,2,11,2,26,130,-20,130],[0,-13,2,-6,2,-6,130,-30,130],[2,-14,14,13,8,13,11,-14,18],[2,-15,30,16,25,16,28,-15,34],[2,-17,46,18,38,18,41,-17,50],[2,-20,64,22,57,22,60,-20,68]],
    SLEEVE = [[3,-11,0,10,0,11,12,-12,12],[2,-17,8,17,6,34,130,-50,130],[0,-14,11,14,9,30,130,-45,130],[2,-6,22,-3,20,-8,130,-20,130],[4,-17,9,17,7,17,11,-17,14]],
    ARM = { you: BAND, k1: SLEEVE, k2: BAND, k4: BAND, k9: SLEEVE.slice(0,4), k5: [[2,-17,0,16,0,34,130,-46,130],[1,-13,4,12,4,16,34,-17,36],[3,4,5,10,5,14,33,8,34],[0,-20,40,18,38,30,130,-40,130]],
      k3: [[2,-19,0,18,0,34,130,-46,130],[4,-16,2,15,2,17,18,-18,20],[4,-18,24,18,22,21,44,-21,46],[0,-20,50,20,48,30,130,-40,130],[3,6,3,11,3,14,17,9,18],[3,8,24,13,23,16,43,11,44]],
      k6: [[2,-12,0,11,0,22,44,-22,46],[3,-9,2,9,2,17,40,-17,42],[0,-9,2,-2,2,-6,41,-17,42],[2,-12,44,12,42,18,54,10,66,-12,66,-18,56],[1,-8,48,8,47,13,55,7,62,-9,62,-13,56],[0,-14,68,14,66,30,130,-34,130]],
      k7: [[2,-12,0,12,0,30,130,-40,130],[3,2,0,10,0,26,130,-4,130],[0,-10,0,0,0,-6,130,-36,130]], k8: [[2,-14,0,13,0,34,130,-44,130],[3,6,4,9,4,20,60,24,130,18,130,14,60]],
      k10: [[3,-11,0,10,0,12,14,-13,14],[2,-16,11,16,9,34,130,-48,130],[3,-13,24,14,22,30,130,-44,130],[0,-13,13,14,11,15,20,-15,22],[0,-14,24,-4,24,-14,130,-44,130]] };
  // BODY from the ground: the whole of him seen from between his feet, on the page itself. The head comes off HEAD, the fists are at 80,72. What lies behind | the body | what he wears over it
  var LEGS = [[2,34,96,58,102,48,130,28,154,4,164,-16,178,22,180,46,164,62,134,68,100],[0,40,104,50,107,40,130,22,152,12,158,30,146,36,128],[2,48,94,78,92,90,118,86,144,62,150,54,122],[3,66,98,75,96,86,118,82,136,74,118],[0,54,100,62,99,70,122,68,144,63,144,58,122],
      [2,56,142,90,138,104,154,112,172,106,186,56,186,50,164],[3,63,148,87,144,99,158,105,172,62,174,57,163],[2,60,158,96,154,98,157,60,162],[0,57,176,107,174,103,182,59,182]],
    TRUNK = [[2,40,100,36,70,44,54,64,50,80,60,78,100],[0,44,96,42,72,50,60,56,60,52,80,56,96],[2,40,90,80,88,80,95,40,97]], ARMS = [[2,44,62,54,52,66,58,82,64,88,74,78,82,60,80,46,74],[3,58,58,66,62,78,67,82,72,72,72,58,66]],
    ROBE = [[2,40,64,26,104,6,150,-6,188,108,188,98,146,86,104,80,64],[0,43,66,30,106,12,150,4,188,102,188,93,146,82,104,76,66],[2,46,90,36,140,28,188,40,188,46,140,52,90],[2,66,96,66,140,70,188,86,188,76,140,70,94]],
    BODY = {
      you: [[[2,50,46,36,34,18,44,-6,30,6,54,-14,66,12,80,-12,104,12,106,-8,138,20,126,16,152,42,122,60,90],[0,46,50,34,40,20,50,4,42,16,62,32,66,14,74,34,84,48,74],[0,18,88,36,96,24,118,4,126,20,108,4,98]], LEGS.concat(TRUNK), [[2,74,104,90,101,90,104,76,109],[2,80,118,91,114,92,117,80,123]].concat(ARMS, [[2,64,58,68,59,66,72,62,72],[2,72,62,76,63,74,74,70,74]])],
      k1: [[[2,48,48,24,42,10,60,-10,96,-16,150,24,130,50,90],[0,44,52,26,48,14,64,-2,100,-6,134,20,116,40,80]], ROBE.concat([[4,2,178,103,176,104,183,0,185],[3,96,162,100,176,84,178,80,166]]), TRUNK.concat([[0,44,98,40,72,48,58,64,54,75,62,73,98],[2,56,60,62,60,60,98,53,98],[4,42,88,76,86,76,91,42,93]], ARMS)],
      k2: [[[2,44,90,18,84,-4,96,-30,80,-30,130,0,126,30,112,56,114],[3,46,94,18,89,-4,102,-30,88,-30,104,0,115,28,104,54,108],[0,-30,105,0,116,28,105,54,109,54,112,28,109,0,122,-30,124]],
        [[2,42,92,60,92,52,122,34,146,12,166,4,160,24,138,36,116],[0,46,96,54,98,46,122,28,144,12,160,28,138,40,116],[2,54,90,78,90,80,116,66,144,48,172,36,176,36,168,50,142,60,116],[3,62,96,74,94,75,114,62,142,46,168,40,170,54,142,64,116],[2,58,112,76,106,76,109,58,116],[2,54,130,72,126,70,130,52,135],[2,45,148,61,146,58,150,43,153]].concat(TRUNK), [[3,52,56,72,58,70,66,50,62],[3,48,74,74,72,74,79,48,82]].concat(ARMS)],
      k3: [[], ROBE.concat([[3,90,118,96,146,102,180,94,180,90,148,86,118]]), TRUNK.concat([[0,40,98,38,72,46,56,64,54,76,62,74,98],[4,48,74,54,68,62,68,68,74,68,84,62,90,54,90,48,84],[2,51,75,55,71,61,71,65,75,65,83,61,87,55,87,51,83],[1,53,76,56,73,60,73,63,76,63,82,60,85,56,85,53,82]], ARMS, [[4,66,60,80,65,84,74,74,76,64,70]])],
      k5: [[[2,50,40,28,50,14,80,2,116,-14,136,4,146,104,142,108,130,92,110,82,76,74,48],[0,50,44,31,53,18,82,7,116,-5,130,98,128,87,110,77,76,70,50]],
        LEGS, [[2,50,40,28,50,14,80,2,116,-14,136,4,146,104,142,108,130,92,110,82,76,74,48],[0,50,44,31,53,18,82,7,116,-6,128,98,126,87,110,77,76,70,50],[4,-10,130,101,127,103,136,4,141],[2,34,60,22,94,16,126,26,126,32,94,42,58],[2,50,84,58,72,70,74,76,88,78,112,50,114],[4,57,90,62,80,68,82,72,104,54,106]].concat(ARMS)],
      k6: [[[3,20,78,20,-9,22,-9,22,78],[3,78,98,78,-9,80,-9,80,98]],[[2,40,94,62,100,44,128,26,128],[0,44,98,56,102,42,124,32,124],[2,24,126,42,122,46,136,32,142,22,138],[1,27,129,39,126,42,134,32,138],[2,24,138,38,142,16,170,-8,178,-12,170,8,160],[3,26,143,32,146,14,166,-4,173,12,160],
        [2,56,94,84,90,98,116,80,126,64,118],[3,74,95,81,94,92,114,84,118],[2,74,118,94,112,102,126,92,138,76,134],[1,78,121,92,116,97,126,90,134,80,131],[2,74,134,96,134,100,158,110,176,104,186,66,186,66,170,76,156],[3,86,138,92,138,96,160,104,174,92,176,86,158],[0,70,172,106,176,102,183,70,183]].concat(TRUNK),
        [[0,48,60,72,60,72,92,80,104,44,108,50,90],[2,58,62,62,62,60,104,56,104],[2,48,88,74,86,74,90,48,92]].concat(ARMS, [[2,62,56,72,58,72,74,62,74],[1,64,60,70,62,70,71,64,71]])],
      k7: [[[2,60,-20,-26,70,6,188,50,188,98,80],[0,60,-14,-20,71,9,188,50,188,94,80],[1,60,-14,-20,71,50,84],[3,60,-18,63,-14,-18,72,12,188,7,188,-25,70],[2,50,84,-20,70,-18,74,48,88,28,188,32,188]], LEGS.concat([[3,46,104,54,106,42,132,22,154,34,134]], TRUNK), [[3,48,58,60,56,58,96,50,94],[0,62,56,76,62,74,96,60,96],[4,58,58,62,70,57,80,60,96,57,96,54,80,58,70,55,58]].concat(ARMS)],
      k8: [[[2,48,92,24,82,4,96,-30,78,-30,122,4,120,24,106,54,108],[0,48,95,24,86,4,100,-30,84,-30,114,4,115,24,101,52,103]],[LEGS[0], LEGS[2],[3,74,96,78,96,88,118,84,138,81,138,84,118], LEGS[5],[3,88,146,100,158,107,172,100,172,92,158,80,149],[3,46,126,50,127,32,152,8,163,28,148]].concat([TRUNK[0],[3,68,58,75,62,74,86,70,84,71,66]]), [[0,40,88,80,85,80,96,40,100],[0,48,98,58,96,62,130,46,142]].concat([ARMS[0],[3,62,59,80,66,79,69,60,63]])],
      k9: [[[2,48,48,28,44,12,62,-4,100,-12,150,14,132,18,158,44,120],[3,44,53,30,49,17,66,2,100,-4,134,16,118,24,134,38,104],[0,26,52,18,66,4,100,0,126,8,120,14,98,32,66]], LEGS, TRUNK.concat([[3,44,60,60,54,76,62,82,120,72,112,62,126,52,112,40,124],[0,44,60,54,57,52,110,40,122],[2,46,86,78,84,78,88,46,91],[2,62,60,66,60,65,116,61,122]], ARMS)],
      k10: [[[2,42,84,24,108,4,150,-8,186,40,170,62,100],[3,44,88,28,110,9,150,0,178,34,162,54,104],[0,48,96,40,120,28,164,38,160,54,106]], LEGS.concat([[3,58,100,74,97,84,118,80,142,64,146,60,122],[0,56,102,62,100,65,122,68,144,63,144,58,122]]), TRUNK.concat([[3,44,60,62,54,76,62,76,100,98,140,88,146,70,104,46,104],[0,48,60,54,58,52,102,46,102],[0,78,104,93,140,88,143,72,104],[4,62,58,65,58,65,98,62,98]], ARMS)]
    }; BODY.k4 = [BODY.you[0].concat([[3,48,45,36,33,18,43,-6,29,0,38,19,48,35,38,45,48],[3,-14,66,12,79,12,83,-8,68],[4,28,52,24,62,30,74,26,84,23,84,26,74,20,62,25,52]]), BODY.you[1], BODY.you[2]];
  ARM.k11 = [[2,-15,4,13,4,20,130,-26,130],[3,-12,6,10,6,15,130,-20,130],[2,-18,40,20,36,34,130,-46,130],[0,-15,44,17,40,30,130,-42,130],[4,-18,40,20,36,20,41,-17,45]]; ARM.k12 = [[2,-7,-2,6,-2,10,130,-10,130]];
  BODY.k11 = [[], ROBE.concat([[4,2,178,103,176,104,183,0,185],[2,60,94,65,94,62,186,56,186],[4,61,96,64,96,61,184,58,184]]), TRUNK.concat([[0,40,98,38,72,46,56,64,52,78,62,74,98],[4,58,54,62,54,64,98,59,98],[3,40,84,76,82,76,86,41,89]], ARMS)];
  BODY.k12 = [[], [[2,46,130,53,130,40,176,54,178,54,184,28,184],[2,76,130,83,130,90,176,106,178,106,184,82,184],[2,56,48,68,48,108,150,8,150],[0,58,52,66,52,101,146,16,146],[1,42,88,46,80,80,100,82,106],[1,26,124,30,114,88,142,76,145]], [[2,58,62,63,60,86,72,84,78],[2,62,60,66,56,84,64,82,70]]];
  // the scissors: an outline filled with one colour. PEN: which sheet, turned over or not, moved by, turned round a point; r: the whole thing turned round its middle, too
  var PEN = { d: null, f: 1, x: 0, y: 0, ox: 0, oy: 0, c: 1, s: 0, z: 1, w: 1, r: 0 }, XS = new Float32Array(24), VX = new Float32Array(48), VY = new Float32Array(48);
  function snip(col, p, i0) {
    var n = 0, k, j, a, x, y, y0 = 999, y1 = -999, t, m, o, l, r;
    for (k = i0; k < p.length; k += 2) { x = PEN.ox + p[k] * PEN.c - p[k + 1] * PEN.s; y = PEN.oy + p[k] * PEN.s + p[k + 1] * PEN.c ; if (PEN.f < 0) x = -x; VX[n] = x = x * PEN.z + PEN.x; VY[n++] = y = y * PEN.w + PEN.y; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    y0 = M.max(0, M.floor(y0)); y1 = M.min(PH - 1, M.ceil(y1)); if (y0 < SY0) SY0 = y0; if (y1 > SY1) SY1 = y1;
    for (y = y0; y <= y1; y++) {
      t = y + 0.5; m = 0;
      for (k = 0, j = n - 1; k < n; j = k++) if (VY[k] <= t !== VY[j] <= t && m < 24) { x = VX[k] + (VX[j] - VX[k]) * (t - VY[k]) / (VY[j] - VY[k]); for (a = m++; a > 0 && XS[a - 1] > x; a--) XS[a] = XS[a - 1]; XS[a] = x; }
      for (k = 0; k + 1 < m; k += 2) { l = M.max(0, M.round(XS[k])); r = M.min(W, M.round(XS[k + 1])); for (o = y * W + l; l < r; l++) PEN.d[o++] = col; }
    }
  }
  function at0(x, y, deg) { var r = PEN.r * PI / 180, c = M.cos(r), s = M.sin(r); PEN.ox = 50 + (x - 50) * c - (y - 90) * s; PEN.oy = 90 + (x - 50) * s + (y - 90) * c; if (!r) { PEN.ox = x; PEN.oy = y; } deg = deg * PI / 180 + r; PEN.c = M.cos(deg); PEN.s = M.sin(deg); }
  var RIM = [-1, 1, 0, 0, -2, 2, 0, 0, -1, 1, -1, 1, 0, 0, -1, 1, 0, 0, -2, 2, -1, -1, 1, 1];
  // One thing is cut on a sheet of its own (blank, then parts) and laid down with an edge of ink, and round that a rim of the page if something lies behind it: so ink never runs into ink.
  // inside(x, y): only there
  var SY0 = 0, SY1 = 0;                      // the rows of the sheet that have anything on them
  function blank(flip, mx, my, z) { SHT.fill(9); SY0 = 999; SY1 = -1; PEN.d = SHT; PEN.f = flip; PEN.x = mx; PEN.y = my; PEN.z = PEN.w = z; at0(0, 0, 0); }
  function parts(l) { for (var k = 0; k < l.length; k++) snip(l[k][0] || YOU, l[k], 1); }      // his cloth is a colour of its own, yours has the colour of the page
  var YOU = 0;
  function free(o, v) { return SHT[o] === 9 || SHT[o] === v; }
  function grow(v, n) { var x, y, o, k, q; for (y = M.max(2, SY0 - 4); y < M.min(PH - 2, SY1 + 5); y++) for (x = 2, o = y * W + 2; x < W - 2; x++, o++) if (SHT[o] !== 9 && SHT[o] < v && (free(o + 1, v) || free(o - 1, v) || free(o + W, v) || free(o - W, v))) for (k = 0; k < n; k++) { q = o + RIM[k] + RIM[k + 12] * W; if (SHT[q] === 9) SHT[q] = v; } }
  function laid(rim, inside, map) {          // map: other colours for the five
    var o, n = W * M.min(PH, SY1 + 6), c, i; grow(10, 4); if (rim) grow(11, 12);
    for (o = W * M.max(0, SY0 - 5); o < n; o++) if ((c = SHT[o]) !== 9 && (!inside || inside(o % W, o / W | 0))) { i = c === 11 ? 1 : c === 10 ? 2 : c; PIC[o] = map ? map[i] : i; }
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

  // The compositions. w, l: who strikes and who is struck; d: which way the blow goes; s: 0 the instant, 1 a breath later. The first three are steel on steel, the others a blow that lands
  function big(m) { return M.min(m, M.max(0.92, PH / 180)); }
  function head(who) { parts(HEAD[who][0]); parts(HEAD[who][2]); parts(HEAD[who][1]); }
  function bust(who, f, x, y, z, deg, rim, o) { if (!mine()) return; YOU = who === 'you' ? 1 : 0; blank(f, x, y, z); at0(0, 0, deg); head(who); o = o || NONE; laid(rim, o.on, o.map); }
  function iron(w, l) { snip(2, [2, -7 * w, l - 16, -7 * w, l + 2, 0, l - 10, 7 * w, 2, 7 * w], 0); snip(3, [4, -5 * w, l - 16, -5 * w, l - 2, 0, l - 14, 1, 4, 1], 0); snip(1, [4, 2, l - 16, 2, l - 11, 4.6 * w, 4, 4.6 * w], 0); }
  function sword(x0, y0, x1, y1, f, z, zb, who, rim, o) {      // the blade from the fists to its point; the fists and the arm are cut larger than the steel (z, zb)
    var a = M.atan2(y1 - y0, (x1 - x0) * f) * 180 / PI, l = M.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) / zb, w = who === 'k5' ? 1.7 : who === 'k10' ? 0.7 : 1; if (!mine()) return; YOU = who === 'you' ? 1 : 0;
    blank(f, x0, y0, zb); at0(0, 0, a); iron(w, l);
    PEN.z = PEN.w = z; at0(PEN.c * -26 - PEN.s * 14, PEN.s * -26 + PEN.c * 14, 24); parts(ARM[who]); at0(0, 0, a); parts(FISTS); o = o || NONE; laid(rim, o.on, o.map);
  }
  function wedge(who, f, x, y, z, c, k, up) {      // a face as far as two blades let us see it; up: above (-1) or below (1) their cross
    if (!mine()) return; YOU = who === 'you' ? 1 : 0; blank(f, x, y, z); snip(2, [-90, -90, 90, -90, 90, 90, -90, 90], 0); head(who); laid(0, up ? function (X, Y) { return (Y - c) * up > M.abs(X - 90) * k; } : function (X, Y) { return (90 - X) * f > M.abs(Y - c) * k; });
  }
  var PLATE = {
    close: function (w, l, d, s) {           // blades locked, close on both faces. Who presses is nearer and leans in
      var z = big(1.12), c = PH / 2, q = s * 2;
      page(d, [0, 0, 180, 0, 180, 22, 96, 60, 0, 34], [0, 150, 180, 160, 180, 180, 0, 180], null);
      bust(l, -d, 90 + d * (60 - q), c - 18 * z, z, 6, 0); bust(w, d, 90 - d * (54 - q), c - 14 * z, z * 1.12, 10, 1);
      sword(90 + d * 27 * z, c + 52 * z, 90 - d * 26 * z, c - 88 * z, -d, z, z * 0.72, l, 1); sword(90 - d * 30 * z, c + 60 * z, 90 + d * 30 * z, c - 84 * z, d, z * 1.12, z * 0.8, w, 1);
      put(3, s ? [90, 60, 93, 75, 104, 78, 93, 81, 90, 96, 87, 81, 76, 78, 87, 75] : [92, 40, 96, 68, 112, 62, 98, 76, 118, 84, 97, 85, 91, 118, 86, 84, 64, 90, 82, 76, 66, 66, 86, 68], 1);
    },
    eyes: function (w, l, d, s) {            // the page is parted by two blades: your eyes, his eyes, and the hands
      var z = big(1), c = PH / 2 - 10 * z, q = s * 2, k = 0.86;
      page(d, [0, 0, 180, 0, 180, 40, 90, 70, 0, 40], [0, 150, 180, 150, 180, 180, 0, 180], null);
      wedge(l, -d, 90 + d * (82 - q), c + 16 * z, 2.05 * z, c, k); wedge(w, d, 90 - d * (82 - q), c + 16 * z, 2.05 * z, c, k);
      sword(90 + d * 56 * z, c + 62 * z, 90 - d * 86 * z, c - 100 * z, -d, 1.3 * z, z, l, 1); sword(90 - d * 56 * z, c + 66 * z, 90 + d * 88 * z, c - 98 * z, d, 1.4 * z, 1.1 * z, w, 1);
      put(3, s ? [90, 66, 93, 77, 102, 80, 93, 83, 90, 94, 87, 83, 78, 80, 87, 77] : [90, 44, 95, 74, 120, 80, 95, 86, 90, 116, 85, 86, 60, 80, 85, 74], 1);
    },
    low: function (w, l, d, s) {             // from between their feet: two towers, the blades at the top of the page
      var z = big(1), q = s * 2, y = PH - 180 * z + 4;
      page(d, [0, 0, 180, 0, 180, 20, 90, 70, 0, 30], [0, 164, 180, 172, 180, 180, 0, 180], null);
      put(3, s ? [90, 0, 100, 20, 140, 6, 108, 34, 150, 60, 98, 50, 90, 100, 82, 50, 40, 60, 74, 34, 50, 8, 80, 20] : [60, 0, 78, 26, 0, 10, 0, 34, 72, 44, 20, 86, 80, 58, 90, 120, 100, 58, 160, 86, 108, 44, 180, 34, 180, 10, 102, 26, 120, 0], 1);
      tower(l, -d, 90 + d * (92 - q) * 1, y - 2, z * 0.98, 0); tower(w, d, 90 - d * (94 - q), y, z * 1.04, 1);
    },
    cut: function (w, l, d, s) {             // the stroke has gone through: his head is thrown back out of the picture, the steel is already low
      var z = big(1), c = PH / 2, q = s * 3;
      page(d, [0, 0, 84, 0, 0, 74], [180, 104, 180, 180, 70, 180], null);
      bust(l, -d, 90 + d * (42 + q), c - 24 * z - q, z * 1.1, -34, 0);
      put(3, s ? [96, 10, 128, 16, 158, 40, 172, 78, 166, 118, 158, 84, 138, 48, 114, 26] : [20, 14, 70, 0, 124, 6, 162, 36, 180, 84, 172, 142, 148, 170, 160, 128, 154, 88, 132, 54, 96, 32, 56, 26], d);
      bust(w, d, 90 - d * (52 - q), c - 4 * z, z * 1.05, 14, 1); sword(90 + d * 2 * z, c + 62 * z, 90 + d * 104 * z, c + 74 * z, d, z * 1.15, z * 0.9, w, 1);
    },
    thrust: function (w, l, d, s) {          // everything in one line behind the point
      var z = big(1), c = PH / 2, q = s * 3;
      page(d, [0, 0, 180, 0, 180, 50, 0, 20], [0, 146, 180, 132, 180, 180, 0, 180], null);
      put(3, s ? [96, 60, 132, 72, 180, 50, 180, 128, 140, 108, 104, 118] : [70, 40, 118, 66, 130, 14, 152, 56, 180, 20, 180, 160, 148, 124, 128, 164, 116, 112, 64, 134, 100, 90], d);
      bust(l, -d, 90 + d * (56 + q), c - 34 * z - q, z, -30, 0);
      bust(w, d, 90 - d * (58 - q), c - 26 * z, z, 16, 1); sword(90 - d * 34 * z, c + 32 * z, 90 + d * (82 + q) * z, c + 22 * z, d, z * 1.2, z * 0.85, w, 1);
    },
    flung: function (w, l, d, s) {           // thrown: nothing of him touches the ground
      var z = big(1), q = s * 3, y = PH - 184 * z;
      page(d, [0, 0, 70, 0, 0, 104], [180, 124, 180, 180, 50, 180], null);
      put(3, s ? [70, 96, 130, 40, 180, 0, 180, 30, 138, 70] : [30, 150, 74, 80, 120, 28, 150, 0, 180, 0, 180, 60, 140, 82, 96, 124], d);
      tower(l, -d, 90 + d * (76 + q), y + 30 * z - q * 2, z * 0.74, 1, -62); tower(w, d, 90 - d * (98 - q), y + 14 * z, z * 0.96, 1);
    }
  };

  // The same six for the tall picture (180 by 390, the phone's whole screen): one is low, one is high, and the steel goes through all of it
  var HIGH = {
    close: function (w, l, d, s) {           // he cuts down from above, the other holds from below: two faces, one over the other, in the arms of a cross
      var q = s * 2;
      page(d, [0, 0, 180, 0, 180, 96, 90, 195, 0, 120], [0, 390, 180, 390, 180, 340, 90, 372, 0, 330], null);
      bust(w, -d, 90 + d * 8, 88 + q, 1.6, 8, 0); bust(l, d, 90 - d * 16, 300 - q, 1.5, -10, 1);
      sword(90 + d * 56, 306, 90 - d * 78, 62, -d, 1.05, 1.1, l, 1); sword(90 + d * 58, 84, 90 - d * 80, 344, -d, 1.1, 1.15, w, 1);
      put(3, s ? [90, 178, 93, 191, 106, 195, 93, 199, 90, 214, 87, 199, 74, 195, 87, 191] : [91, 146, 97, 181, 124, 174, 101, 193, 146, 201, 100, 203, 90, 238, 85, 204, 40, 199, 83, 191, 60, 170, 87, 181], 1);
    },
    eyes: function (w, l, d, s) {            // nothing but his eyes above and yours below, and two blades between them from edge to edge
      var q = s * 2;
      page(d, null, null);
      wedge(w, -d, 90 - d * 2, 106 + q, 2.7, 195, 0.6, -1); wedge(l, d, 90 + d * 2, 316 - q, 2.7, 195, 0.6, 1);
      sword(90 - d * 190, 309, 90 + d * 84, 145, d, 1, 1.9, l, 1); sword(90 + d * 190, 309, 90 - d * 86, 143, -d, 1, 2, w, 1);
      put(3, s ? [90, 176, 95, 191, 112, 195, 95, 200, 90, 216, 85, 200, 68, 195, 85, 191] : [90, 146, 97, 184, 138, 178, 100, 197, 170, 202, 98, 206, 90, 244, 82, 206, 10, 200, 80, 196, 42, 178, 83, 184], 1);
    },
    low: function (w, l, d, s) {             // one stands, the other comes down on him out of the air
      var q = s * 2;
      page(d, [0, 0, 180, 0, 180, 60, 90, 150, 0, 90], [0, 352, 180, 368, 180, 390, 0, 390], null);
      put(3, s ? [122, 110, 132, 146, 180, 130, 144, 162, 180, 200, 132, 180, 122, 230, 112, 180, 40, 220, 100, 164, 20, 120, 110, 146] : [120, 40, 136, 140, 180, 100, 148, 160, 180, 260, 134, 186, 120, 300, 108, 188, 0, 270, 94, 166, 0, 90, 106, 142], d);
      tower(l, d, 90 - d * 70, 166 + q, 1.3, 0, -24); tower(w, -d, 90 + d * 168, -15 + q, 1.36, 1, 80);
    },
    cut: function (w, l, d, s) {             // the stroke has come down through the whole page
      var q = s * 3;
      page(d, [0, 0, 110, 0, 0, 190], [180, 270, 180, 390, 60, 390], null);
      bust(l, -d, 90 + d * (24 + q), 104 - q, 1.75, -30, 0);
      put(3, s ? [120, 30, 150, 70, 172, 150, 170, 240, 146, 316, 158, 236, 152, 150, 138, 84] : [10, 6, 90, 0, 140, 30, 172, 100, 180, 190, 170, 280, 132, 372, 146, 280, 150, 190, 138, 110, 108, 52, 60, 22], d);
      bust(w, d, 90 - d * (34 - q), 262, 1.8, 12, 1); sword(90 - d * 6, 346, 90 + d * 86, 372, d, 1.45, 1.3, w, 1);
    },
    thrust: function (w, l, d, s) {          // from the lower corner to the upper one: everything lies behind the point
      var q = s * 3;
      page(d, [0, 0, 100, 0, 0, 130], [180, 250, 180, 390, 40, 390], null);
      put(3, s ? [120, 110, 180, 60, 180, 150, 140, 160] : [60, 170, 116, 96, 96, 20, 134, 64, 180, 0, 180, 190, 140, 160, 110, 230, 108, 168], d);
      bust(l, -d, 90 + d * (22 + q), 92 - q, 1.6, -34, 0);
      bust(w, d, 90 - d * (46 - q), 262, 1.6, 6, 1); sword(90 + d * 8, 340, 90 + d * (76 + q), 76, d, 1.3, 1.25, w, 1);
    },
    flung: function (w, l, d, s) {           // he is thrown as high as the page is; the other has not moved
      var q = s * 3;
      page(d, [0, 0, 100, 0, 0, 230], [180, 300, 180, 390, 30, 390], null);
      put(3, s ? [90, 236, 134, 130, 180, 60, 180, 110, 146, 170] : [56, 300, 92, 190, 130, 90, 160, 0, 180, 0, 180, 100, 146, 176, 100, 262], d);
      tower(l, -d, 90 + d * (48 + q), 6 - q * 2, 1.2, 1, -62); tower(w, d, 90 - d * (92 - q), 150, 1.34, 1);
    }
  };

  function tower(who, f, x, y, z, rim, r, o) {
    var b = BODY[who], h = who === 'you' || who === 'k4' ? 1 : 0, k, n; if (!mine()) return; YOU = who === 'you' ? 1 : 0; blank(f, x, y, z); o = o || NONE; if (o.v) PEN.w = -z; PEN.r = r || 0; at0(0, 0, 0); parts(b[0]);
    for (k = 0; k < 2; k++) { at0(54, h ? 42 : 36, h ? -4 : -10); PEN.c *= 0.46; PEN.s *= 0.46; if (k) parts(HEAD[who][1]); else if (!h) parts(HEAD[who][0]); at0(0, 0, 0); if (h && k) parts(b[2]); if (!k) { parts(b[1]); if (!h) parts(b[2]); } }
    at0(84, 70, o.a === undefined ? -58 : o.a); PEN.c *= 0.55; PEN.s *= 0.55; n = who === 'k5' ? 1.7 : who === 'k10' ? 0.7 : 1; if (!o.bare) { iron(n, 136); parts(FISTS); } PEN.r = 0; laid(rim, o.on, o.map);
  }
  function page(d, a, b) { if (!mine()) return; PIC.fill(1); if (a) lay(0, a, d); if (b) lay(0, b, d); }
  function put(c, p, d) { if (mine()) lay(c, p, d); }
  function lay(c, p, d) { PEN.z = 1; PEN.w = PH / (tall() ? 390 : 180); shape(c, p, d, d > 0 ? 0 : W, 0); }      // corners and light reach from edge to edge at any height of the page

  // More drawings, in a file of their own (hit7b.js): one function for both formats, made with these tools
  var MORE = {}, KIT = { page: page, put: put, bust: bust, sword: sword, tower: tower, laid: laid, blank: blank, parts: parts, snip: snip, at: at0, iron: iron, mine: mine, big: big, tall: tall, pen: PEN, HEAD: HEAD, ARM: ARM, FISTS: FISTS,
    high: function () { return PH; }, you: function (w) { YOU = w === 'you' ? 1 : 0; }, more: MORE };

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
    var q = MAT[e.act] || MAT[1], k, n = e.n, u, h, x, y, w, z, tl, s = e.seed, sink = e.old > 0 ? 1 - e.old / 0.4 : 1, tn = X.st && X.st.tone || q.tone, c0 = B.pack(tn[0]), c1 = B.pack(tn[1]), c2 = B.pack(tn[2]), ink = B.pack(N[0]), d = e.d, o, l, t = B.on2(e.lie), a, b;
    x = B.X(e.x); B.seg(x, B.Y(4), x + d * n * q.w * M.min(1, t * 9) * sink, B.Y(6), 2, 1, ink);
    for (k = n - 1; k >= 0; k--) {
      u = t - k * 0.034; if (u <= 0) continue; w = q.w * (0.45 + 0.4 * B.rn(k, s + 5)); z = 1.5 + q.z * 0.4 * B.rn(k, s + 6); x = B.X(e.x + d * (5 + k * q.w * 1.25)); y = B.Y(5 + (k & 1) * 3); if (x < -20 || x > W + 20) continue;
      u = u < 0.06 ? u / 0.06 : u < 0.46 ? 1 - M.pow((u - 0.06) / 0.4, 2) : 0; h = q.up * (0.7 + 0.8 * B.rn(k, s + 8)) * (0.6 + 0.5 * e.pw) * (1 - 0.6 * k / n) * u * sink; tl = (2 + 2 * B.rn(k, s + 9) + h * 0.5) * sink; l = d * (B.rn(k, s + 11) > 0.3 ? 1 : -1) > 0; o = 2 - 4 * B.rn(k, s + 10);
      a = l ? tl : 0; b = l ? 0 : tl;        // the edge near the blow stands higher than the far one
      B.pt(x - w, y - z); B.pt(x + w + o, y - z); B.pt(x + w, y + z + 1); B.pt(x - w + o, y + z + 1); B.fill(q.hot && t < 1.2 ? T.E[t < 0.4 ? 2 : 3] : ink);
      B.pt(x - w + o, y + z - h - a); B.pt(x + w, y + z - h - b); B.pt(x + w, y + z - h - b + 4); B.pt(x - w + o + 1, y + z - h - a + 4); B.fill(c2);
      B.pt(x - w, y - z - h - a); B.pt(x + w + o, y - z - h - b); B.pt(x + w, y + z - h - b); B.pt(x - w + o, y + z - h - a); B.fill(k & 1 ? c1 : c0);
      if (tl > 1) B.seg(x - w + o, y + z - h - a, x + w, y + z - h - b, 1, 1, X.st && X.st.tone ? c1 : B.act(e.act).dust[2]);
    }
  }
  function chips(e, front) {                 // splinters: they have weight. Out along the blow, a bounce, and there they lie
    var A = B.act(e.act), q = MAT[e.act] || MAT[1], k, s = e.seed + 40, a, v, f, x, y, t = B.on2(e.lie), z = e.old > 0.2 ? 0.6 : 1, tn = X.st && X.st.tone || q.tone, c0 = B.pack(tn[0]), c1 = B.pack(tn[2]), n = M.min(A.bare ? 3 : 5, e.n), S; if (t < 0.05) return;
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
    var A = B.act(e.act), k, n = A.bare || e.pw <= 0.9 ? 2 : 3, t = B.on2(e.lie) - LATE, x = e.x + e.d * (4 + (38 + 26 * e.pw) * (1 - M.exp(-4 * t))), d, z = M.min(1.5, 0.75 + 0.5 * e.pw); if (t < 0) return; if (thin > 0) t += thin * 0.4;
    for (k = 0; k < n; k++) { d = (t + (n - 1 - (n - 1 - k)) * 0.05) / (0.085 + 0.02 * e.pw) | 0; if (d > 4) continue; if (A.water || A.wet) B.crown(B.X(x - e.d * k * 21 * M.min(1, t * 9)), B.Y(2), d, z * (1 - 0.14 * k), k & 1 ? -1 : 1, A.dust); else B.puff(B.X(x - e.d * k * 21 * M.min(1, t * 9)), B.Y(2 - (A.up ? d * 3 : 0)), d, z * (1 - 0.14 * k), k & 1 ? -1 : 1, A.dust); }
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
    if (dimK > 0 && L.hush && !bare() && !(X.st && X.st.lamp)) L.hush(dimK);
    for (k = 0; k < EN && !bare(); k++) { e = ev[k]; if (!e.on || thin > 0) continue;
      if (e.k === 'lamp') { u = e.run / (0.1 + 0.08 * e.pw); if (u < 1) { u = u < 0.5 ? 1 : 0.45; L.light(e.x - ox, fy + e.y, 54 + 52 * e.pw, (0.55 + 0.75 * e.pw) * e.dim * u, X.st && X.st.lamp || LAMP[e.m] || LAMP.S, e.pw > 0.7, 0); if (u === 1 && e.dim > 0.4 && e.pw > 0.6) { q.pop = 0.75; q.popX = e.x - ox; q.popY = fy + 5; q.popR = 34 + 26 * e.pw; } } }
      else if (e.k === 'edge' && e.run < 0.1) L.light(e.x - ox, fy + e.y, 34, 0.7, LAMP.X, false, 0);
    }
    // the place smears behind a dash, a chase or a fall. It holds through a stop as one drawing; the end of it brings the place back
    v = 0; if (dragT > 0) { v = 1; dragT -= frozenN ? 0 : 0.0167; } else for (k = 0; k < 2; k++) { a = k ? X.V : X.P; if (a.hidden || !(a.md > 0)) continue; b = M.abs(a.vx); if (b > 300 && a.mt < a.md && M.abs(a.mx1 - a.mx0) > 52) { u = cl((b - 260) / 420); if (u > v) { v = u; dragD = a.vx > 0 ? 0 : PI; } } else if (a.yt < a.yd && !a.sink && a.my0 - a.my1 < -44 && a.yt > a.yd * 0.35) { v = M.max(v, 0.7); dragD = PI / 2; } }
    if (frozenN > 1 && drag === 0 || choosing) v = 0; if (v > 0.3) { if (!drag) dragN = 4; drag = 1; } else if (drag && --dragN <= 0) drag = 0;      // the whole place is lines, or none of it: never a bar across a hand or a face
    if (drag > 0 && bare()) { goX = M.cos(dragD); goY = M.sin(dragD); return; }
    if (drag > 0) { q.dragX = M.cos(dragD); q.dragY = M.sin(dragD); q.drag = drag; }
  }

  // ================================================================ the path of the point: one stroke of the brush in the colour of the move (fx7, stroke)
  // The point is noted in the world, frame by frame (rig7: s.hist). While the steel is fast the first drawing grows with it; then the stroke stays where it was laid, and three more drawings take it away.
  var TN = 8, TRK = [track(), track()];
  function track() { return { hit: false, s: new Float32Array(44), p: new Float32Array(TN * 5), n: 0, clk: -1, fast: -9, who: null, fl: false, at: -1, m: 0, w: 0, col: null, x: new Float32Array(44), y: new Float32Array(44), u: new Float32Array(44), v: new Float32Array(44) }; }
  function follow(a, q) {
    var s = a.rig7, h, p = q.p, i, d = a.flip ? -1 : 1, v = a.over ? -1 : 1, r, dx, dy;
    if (!s || a.hidden || !(s.hn > 0) || !a.def || !a.def.hd) { q.n = 0; return; } if (st.clock === q.clk) return; if (st.clock < q.clk || q.who !== a.who || q.fl !== a.flip) q.n = 0;
    q.clk = st.clock; q.who = a.who; q.fl = a.flip; h = s.hist; for (i = TN * 5 - 1; i > 4; i--) p[i] = p[i - 5]; r = h[2] * PI / 180;
    p[0] = a.x + d * h[0]; p[1] = a.y - v * h[1]; p[2] = M.atan2(-v * M.sin(r), d * M.cos(r)); p[3] = h[3]; p[4] = h[4] === 1 && s.fi >= a.def.contact - 1 ? 1 : 0; if (q.n < TN) q.n++;
    if (q.n > 1 && M.abs(p[0] - p[5]) + M.abs(p[1] - p[6]) > 40) q.n = 1;
    if (q.n > 1 && p[4]) { dx = p[0] + M.cos(p[2]) * p[3] - p[5] - M.cos(p[7]) * p[8]; dy = p[1] + M.sin(p[2]) * p[3] - p[6] - M.sin(p[7]) * p[8]; if (dx * dx + dy * dy > 60) { q.fast = now(); q.at = -1; q.hit = false; } }
  }
  function trace(a, q) {                     // the path of the point, from now backwards; a blow that lands goes on a little past the body it has met
    var p = q.p, k, i, m, n = 0, da, u, o, x, y, c, s, len = 0, turn = 0, way = 0, big = !!(ctx && ctx.W === a && ctx.pow >= 1.05), lim = big ? 2.3 : 1.75, v, top = 0;
    q.m = 0; q.big = big;
    for (k = 0; k < q.n - 1 && turn < lim; k++) {
      o = k * 5; if (!p[o + 4] && !p[o + 9]) break; da = (p[o + 7] - p[o + 2]) % (2 * PI); if (da > PI) da -= 2 * PI; else if (da < -PI) da += 2 * PI; if (way && da * way < -0.04) break; if (M.abs(da) > 0.1) way = da; m = M.max(1, M.ceil(M.abs(da) / 0.16));
      if (!k && q.hit) for (i = 3; i > 0; i--) { u = p[2] - (da < 0 ? -1 : 1) * 0.11 * i; q.x[n] = p[0] + M.cos(u) * p[3]; q.y[n] = p[1] + M.sin(u) * p[3]; q.u[n] = -M.cos(u); q.v[n] = -M.sin(u); q.s[n++] = 1; }
      v = M.abs(da) * p[3] + M.abs(p[o + 5] - p[o]) + M.abs(p[o + 6] - p[o + 1]); top = M.max(top, v);      // how fast it was here: the whole of a frame's way
      for (i = k ? 1 : 0; i <= m && n < 44 && turn < lim; i++) {
        u = i / m; c = M.cos(p[o + 2] + da * u); s = M.sin(p[o + 2] + da * u); y = p[o + 3] + (p[o + 8] - p[o + 3]) * u; x = p[o] + (p[o + 5] - p[o]) * u + c * y; y = p[o + 1] + (p[o + 6] - p[o + 1]) * u + s * y;
        if (n) { len += M.sqrt((x - q.x[n - 1]) * (x - q.x[n - 1]) + (y - q.y[n - 1]) * (y - q.y[n - 1])); turn += M.abs(da) / m; } q.x[n] = x; q.y[n] = y; q.u[n] = -c; q.v[n] = -s; q.s[n++] = v;
      }
    }
    for (k = q.hit ? 3 : 0; k < n; k++) q.s[k] = 0.35 + 0.65 * q.s[k] / (top || 1);
    for (i = 0; i < 4; i++) for (k = 1; k < n - 1; k++) { q.x[k] = (q.x[k - 1] + 2 * q.x[k] + q.x[k + 1]) / 4; q.y[k] = (q.y[k - 1] + 2 * q.y[k] + q.y[k + 1]) / 4; q.s[k] = (q.s[k - 1] + 2 * q.s[k] + q.s[k + 1]) / 4; }
    if (n > 3 && len > 20 && turn > 0.5) { q.m = n; q.w = (big ? 13 : 5) * M.min(1, len / 60); q.col = st.act === 8 ? B.mover(a.x, st) : T[moveOf(ctx ? a === X.P ? ctx.cp : ctx.cr : 0)]; }
  }
  function trail(a, q) {
    var d = M.floor((now() - q.fast) * 30 + 0.2), k;
    if (d < 0 || d > 3 || a.hidden) return; if (q.at < 0) { if (q.n > 1) trace(a, q); else q.m = 0; if (d > 0) { q.at = d; q.n = 1; } }
    if (q.m < 4) return; for (k = 0; k < q.m; k++) { B.TX[k] = B.X(q.x[k]); B.TY[k] = B.Y(q.y[k]); B.UX[k] = q.u[k]; B.UY[k] = q.v[k]; B.SP[k] = q.s[k]; } B.stroke(q.big ? B.BROAD : B.FINE, q.m, d, q.w * B.C.sc, q.col);
  }
  function drew() { var k, q, a; if (!X || X.off() || choosing) return false; for (k = 0; k < 2; k++) { q = TRK[k]; a = k ? X.V : X.P; if (!q.hit || a.hidden || !(now() - q.fast < 0.15)) continue; if (q.at < 0) { if (q.n < 2) continue; trace(a, q); } if (q.m > 3) return true; } return false; }      // the winner's own steel has drawn this blow
  function owns(x) { var k, a; if (!X) return false; for (k = 0; k < 2; k++) { a = k ? X.V : X.P; if (a.rig7 && !a.hidden && M.abs(a.x - x) < 12) return true; } return false; }

  // ================================================================ both gone out of the picture: there are always two shapes. They run at each other and through, cut out of the light with one lit
  // edge: over the ground, or up to the waist in the water or in the boards they went into. Where their steel meets they stand lit for a moment
  var shT = -9, shC = 0, sxP = 0, sxV = 0, wasOut = false;
  function away(a) { return a.hidden || a.sink && a.y > 50; }
  function lone() { return now() - shT < 0.3 && now() >= shT; }
  function shades(g, ox, fy) {
    var t, k, a, x, u, r, q = R.Art.ink7, low, d, lit; if (!X || X.off() || choosing || st.empty || st.fort && !st.shades || !away(X.P) || !away(X.V) || !brush() || !R.Art.live7) { wasOut = false; return false; }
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
  function doChips(x, y, d, pw, n) { if (B.act(st.act).clean) return; var e = add('chips', x, y, d, pw); e.n = n || 3 + pw * 5 | 0; e.act = st.act; }
  function doSlabs(x, d, pw) { var e; if (st.act === 4 || st.act > 7) { doWall(x, d, pw); if (st.act === 8) doGash(x, d, 40 + 20 * pw | 0); return; } e = add('slab', x, 0, d, pw); e.act = st.act; e.n = 3 + M.round(pw * 1.2); }
  function doWall(x, d, pw) { add('wall', x, 0, d, pw).act = st.act; }
  function doGash(x, d, n) { if (st.act === 9) return; var e = add('gash', x, 0, d, 1); e.n = n; e.act = st.act; }
  function doAfter(x, y, d, pw) { if (B.act(st.act).clean) return; var e = add('rags', x, y, d, pw); e.act = st.act; e.n = 2 + pw * 2 | 0; if (st.act > 7) return; e = add('fall', x, 0, d, pw); e.act = st.act; e.n = 3 + pw * 3 | 0; }
  function blow(c, how, d, pw, y, col) {
    var m, L = c.L, k, q; if (!X || !brush()) return; m = moveOf(col); tell(L.x - d * 4, y, d, pw, m, c.W, c.fatal, false); for (k = 0; k < 2; k++) { q = TRK[k]; if ((k ? X.V : X.P) === c.W && m !== 'F' && q.n > 1) { q.fast = now(); q.at = -1; q.hit = true; } else { q.fast = -9; q.n = 0; } } dimW = 0; dimT = 0;
    if (st.act === 9 && c.broke && !c.fatal) { shock(L.x, d, 1.7); return; }      // the quiet field: no stone breaks, both cloaks feel it (the grass: fx7.js, ripple)
    lamp(L.x - d * 6, y, pw, m); if (how === 'slam') { doSlabs(L.x - d * 4, d, pw); doWall(L.x + 6, 1, pw * 0.9); doWall(L.x - 6, -1, pw * 0.6); doChips(L.x, -3, d, pw, 5 + pw * 7 | 0); shock(L.x, d, 0.5 + pw * 0.4); }
    else if (pw >= 1.05) { if (m === 'S') doGash(L.x - d * 20, d, 44 + 26 * pw | 0); else if (m === 'G') doSlabs(L.x + d * 4, d, pw * 0.75); else doWall(L.x + d * 4, d, pw); doChips(L.x, m === 'F' ? y : -3, d, pw, 4 + pw * 4 | 0); shock(L.x, d, pw * 0.75); } else if (pw > 0.6) doChips(L.x - d * 3, -4, d, pw * 0.8, 3);
    if (pw >= 1.05) doAfter(L.x, y, d, pw);
    if ((pw >= 1.2 || c.fatal) && !Q.want && !c.nopeak) Q.want = NONE;
  }
  function steel(x, y, big, d, parry) {      // fx7.clash
    if (!X || !brush()) return; if (big >= 0.5) { tell(x, y, d, big, 'G', st.top === 'r' ? X.V : X.P, false, !parry); } if (big >= 0.5) lamp(x, y, big * 0.8, 'X', big >= 1.15); if (big >= 1) { shock(x, d, big * 0.5); if (big >= 1.4 && !Q.want && st.act !== 4) Q.want = NONE; }
  }
  function land(a) { var h; if (!X || !brush()) return; h = (a.mh || 0) + M.max(0, -(a.my0 || 0)); if (h < 34) return; h = M.min(1.2, h / 62); doWall(a.x + 5, 1, h); doWall(a.x - 5, -1, h * 0.75); if (h > 0.8) doChips(a.x, -2, a.vx < 0 ? -1 : 1, 0.6, 4); }
  var dimL = -9;
  function wind(a, lead) { if (!X || !ctx || ctx.done || a !== ctx.W || ctx.clash || ctx.pow < 1.05 || !(lead > 0.055) || M.abs(R.Engine.real - dimL) < 1.4) return; dimL = R.Engine.real; dimW = (ctx.fatal ? 0.62 : 0.42) * (st.act === 4 || X.calm ? 0.4 : 1); dimT = lead + 0.05; }
  // the stage does not say so when a stroke is the last one: its two endings are listened to
  function hear(o, n, f) { var g = o && o[n]; if (!g || g.heard) return; o[n] = function () { f(arguments); return g.apply(o, arguments); }; o[n].heard = true; }
  function killing(m) { kill = m === 'G' || m === 'F' ? m : 'S'; }
  function ears() { hear(st, 'finisher', function (a) { killing(a[0]); }); hear(R.KarmaScene, 'finish', function (a) { killing(a[1]); }); }
  function begin(c) { var k; ctx = c; kill = null; if (c) { MEM.exch++; ears(); visit(); } R.Art.ink7.flash = st && st.act === 8 ? K[3] : 0; R.Art.ink7.still = st && st.act === 9 && !c.fatal; choosing = false; thin = 0; for (k = 0; k < EN; k++) if (ev[k].on && lying(ev[k]) && !ev[k].old) ev[k].old = 0.001; }
  function choose(on) { var k; if (!on && choosing) for (k = 0; k < EN; k++) if (ev[k].on && !lying(ev[k])) ev[k].on = false;      // what the pause swept away does not come back
    choosing = on; if (on) { kill = null; gust = 0; dimT = dimK = dragT = 0; Q.on = false; Q.want = null; } }
  function peak(mode, bg) {
    if (!X || !brush()) return false; if (mode === 2 && kill && st.act === 4 && /^(strike|parry|thrust|slash)/.test(X.P.clip)) mode = 1; if (mode !== 1) return false; if (bg !== 1) { swapped(now()); swapped(now() + 0.05); return false; }
    if (!Q.want) Q.want = NONE; return true;
  }
  function room(s, n) { var f = s[n]; if (f) s[n] = function (q) { s.room7 = n === 'setArena' && !!q; return f.apply(s, arguments); }; }      // fx7.js, floor: whether this is a place of the seventh fight
  function bind(api) {
    var o = api; X = o; st = o.st; clear(); actWas = -1; kill = null; TRK[0].n = TRK[1].n = 0;
    if (st.room7 === undefined) { st.room7 = false; room(st, 'setArena'); room(st, 'setAct'); }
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
  R.Art.hit7 = { kit: KIT, bind: bind, peak: peak, blow: blow, steel: steel, land: land, wind: wind, begin: begin, choose: choose, clear: clear, frame: frame, prime: prime, under: under, over: over, lights: lights, form: form, owns: owns, drew: drew, way: function () { return I.ang; }, lone: lone, shades: shades,
    _q: Q, _ev: ev, _mem: MEM, _seq: SEQ, _swaps: swaps, _plates: PLATE };
})(globalThis.RIVAL = globalThis.RIVAL || {});
