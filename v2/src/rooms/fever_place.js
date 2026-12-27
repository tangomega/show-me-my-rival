// SHOW ME MY RIVAL 2.0 - the Fever Ward: its name, words and options, and its place. A long ward, seen down its length: ten wet sheets on lines one behind the other, and behind the last a door that is a slit of white.
// The cloth is worked out pixel by pixel for every picture (paint() below), so it sways, bulges, tears and falls as cloth; nothing of it is a finished drawing. Whoever would leave now has the light of the door on his side.
//
// ---- S.o, WHAT MOVES MAY CHANGE
//   sheets 10..0      what the rule says still hangs; hit() sets it in the moment of the blow. If the move has torn one, that is the one; if not, the place lets one come down itself a moment later. If a move has torn more than one, the lines bring the others back when it is over
//   lean -1..1        eased to leanT: -1 the light is on the left (you), 1 on the right (he), 0 it stands between you
//   veil 0..1         eased to veilT: how far the two sheets BEFORE the bodies are drawn across the picture. Rest 0.15: a hand's breadth at each edge. 1: closed (only when you have lost)     veilV  how fast (default 7)     lift  how much higher their hems hang
//   rip { x, how, dx } the same as tear() below; it is null again at once
//   wrap { who: 'p' | 'r', k 0..1 }     strips wound round that body from the shins to the shoulders; head and feet stay out
//   swing 0..         more sway for a moment, falls back by itself     door 0..1  how far it is open     dusk 0..1  the light of the door goes (betray)     bare 1  nobody hangs or tears by itself
//   bed { x, v, front, white }   the iron bed: it rolls by itself with v (units a second) and stops; white 0..1 a sheet lies on it     null: none
//   end null | 'door' | 'dead', leaver 'p' | 'r'  (before the move)     lost, lostP 0..1  what he and you have lost     quiet 1  the place makes no sound
// ---- R.Fort.fever
//   .tear(S, x, how, dx)   the sheet nearest to x comes down. how 'fall' peg by peg | 'pull' dragged off to dx | 'cut' slantwise, a rag stays on the line | 'run' the body that is nearest takes it along.  -> the sheet { x, t }
//   .hang(S, n)   n of them hang again: they come along the lines     .heap(S, x, w)  a white heap on the floor     .up()  how many hang     .bed(g, x, y, white)  the bed as a thing for S.fx lists (x, y on the screen)
//   .cloth(g, x0, y0, x1, y1, w, sag)   a strip of wet cloth between two points on the screen, w thick, for S.fx lists: what is pulled, wrung, thrown, wound round an arm
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, cl = H.cl, h = R.Grit.h, W = 180, EYE = 45, LINE = 168, REST = 0.15, CLEAR = 255;
  var A = null, ST = null, T = null, FT = null, BH = 0, CV = null, CG = null, DAT = null, U32 = null, KEY = '', TONES = {}, FC = null, FCG = null, FD = null, FU = null, PH = null;
  function sfx(o, n, p, v) { if (!o.quiet) H.sfx(n, p, v); }

  // ------------------------------------------------------------------ the ten. s depth (1 is where you stand), x and w in units of that depth, hem how high it ends, pri: the higher the later it falls by itself. The last two hang before the bodies, one at each edge of the picture
  var LIST = [[0.32, -2, 50, 4, 900], [0.4, -92, 46, 8, 70], [0.44, 88, 44, 14, 75], [0.54, 34, 44, 8, 12], [0.6, -62, 42, 16, 30], [0.7, 96, 40, 12, 0], [0.76, -98, 38, 20, 4], [0.86, 22, 36, 30, 20], [1.2, -1, 52, 16, 140], [1.2, 1, 52, 20, 150]], NB = 8;
  function fresh() {
    A = { t: -1, age: 0, sh: LIST.map(function (q, i) { return { i: i, s: q[0], x: q[1], w: q[2], hem: q[3], pri: q[4], front: i >= NB ? i - NB + 1 : 0, up: true, f: -1, how: '', dx: 0, off: 0, slide: 0, rag: 0, seed: i * 37 + 11, tilt: [2, -7, 6, 5, -8, 9, -4, 7, -6, 5][i] }; }), heap: [], due: 0, hist: [], fx: 0, breath: 3, drops: [], way: 180 };
  }
  fresh();
  function up() { for (var i = 0, n = 0; i < 10; i++) if (A.sh[i].up) n++; return n; }
  function wx(q) { return q.front ? (ST ? ST.st.cam.foc : 180) + (q.front === 1 ? -80 : 80) : 180 + q.x * q.s; }
  function pick(x) { var b = null, c = 1e9, i, q, d; for (i = 0; i < 10; i++) { q = A.sh[i]; if (!q.up) continue; d = x === undefined || q.front ? q.pri : M.max(0, M.abs(x - wx(q)) - q.w * q.s * 0.6) + q.pri; if (d < c) { c = d; b = q; } } return b; }
  function tear(S, x, how, dx) {
    var q = pick(x), o = S.o, d, a; if (!q) return null; if (q.front) { how = 'fall'; dx = q.front === 1 ? -30 : 30; } q.up = false; q.f = 0; q.how = how || 'fall'; q.dx = dx === undefined ? (h(q.i, A.age * 9 | 0, 6) - 0.5) * 24 : dx; q.dir = q.dx < 0 ? -1 : 1; q.off = 0; q.cut = how === 'cut' ? 46 + h(q.i, 2, 7) * 20 : 0; q.rag = how === 'cut' ? 2 : 1; A.due = 0; q.x1 = x;
    if (how === 'run') { d = S.P.hidden ? 1e9 : M.abs(S.P.x - x); a = S.V.hidden ? 1e9 : M.abs(S.V.x - x); q.who = d < a ? S.P : S.V; }
    sfx(o, 'curtain', how === 'pull' ? 1.25 : 0.8, 0.8); sfx(o, how === 'cut' ? 'cut_big' : 'yank', how === 'cut' ? 1.3 : 0.55, 0.5); o.swing = M.max(o.swing || 0, 0.7); return q;
  }
  function hang(S, n) { var i, q, k = up(), l = A.sh.slice().sort(function (a, b) { return b.pri - a.pri; }); for (i = 0; i < 10 && k < n; i++) { q = l[i]; if (q.up) continue; q.up = true; q.f = -1; q.slide = 1 + k * 0.08; q.rag = 0; k++; } if (S && n) sfx(S.o, 'curtain', 0.6, 0.6); }
  function heap(S, x, w, s, front) { A.heap.push({ x: x, w: w || 24, s: s || 0.9, t: 0, n: A.heap.length * 13 + 3 + (A.age * 7 | 0), front: front }); if (A.heap.length > 14) A.heap.shift(); }

  // ------------------------------------------------------------------ what moves by itself
  function ease(o, k, v, dt) { var d = o[k + 'T'] - o[k]; if (d) o[k] = M.abs(d) < 0.004 ? o[k + 'T'] : o[k] + d * M.min(1, dt * v); }
  function step(o, t) {
    var dt = t - A.t, i, q, x, g, b = o.bed, a, S = ST; if (dt === 0) return; if (dt < 0 || dt > 0.3) dt = 0.016; A.t = t; A.age += dt;
    ease(o, 'lean', 2.6, dt); ease(o, 'veil', o.veilV || 7, dt); if (o.swing > 0) o.swing = M.max(0, o.swing - dt * (0.35 + o.swing * 0.5));
    if (S) { a = o.way || (S.P.x + S.V.x) / 2; if (!o.way && M.abs(o.lean) > 0.2) a = (o.lean < 0 ? S.P : S.V).x; a = cl(a, S.mid - 70, S.mid + 70); A.way += (a - A.way) * M.min(1, dt * 5); }
    if (o.rip && S) { q = o.rip; o.rip = null; tear(S, q.x, q.how, q.dx); }
    if (A.due > 0 && (A.due -= dt) <= 0 && S && !o.bare && up() > o.sheets) { tear(S, A.dueX, 'fall'); if (up() > o.sheets) A.due = 0.12; }
    for (i = 0; i < 10; i++) {
      q = A.sh[i]; if (q.slide > 0) q.slide = M.max(0, q.slide - dt * 1.7); if (q.f < 0) continue; q.f += dt;
      if (q.how === 'run' && q.f < 0.75) { x = (q.who.x - q.x1) / q.s; q.off += (x - q.off) * M.min(1, dt * 16); q.dir = q.who.x < q.x1 ? -1 : 1; } else if (q.how === 'pull') q.off = q.dx * (1 - M.pow(1 - M.min(1, q.f / 0.5), 2));
      if (q.f > (q.how === 'run' ? 1.35 : 1.05)) { q.f = -1; if (!q.front) heap(S, 180 + q.x * q.s * 1.12 + q.off * 0.98, 21 + 8 * h(q.i, 1, 4), 0.84 + 0.02 * q.i); sfx(o, 'splash', 0.55, 0.35); }
    }
    for (i = A.heap.length - 1; i >= 0; i--) A.heap[i].t += dt;
    if (b && b.v) { b.x += b.v * dt; g = 60 * dt; b.v = M.abs(b.v) <= g ? 0 : b.v - (b.v < 0 ? -g : g); A.roll = (A.roll || 0) + M.abs(b.v) * dt; if (A.roll > 11) { A.roll = 0; sfx(o, 'tick_low', 0.7 + M.abs(b.v) / 400, 0.4); sfx(o, 'clank', 1.5, 0.08); } }
    if ((A.breath -= dt) < 0) { A.breath = 2.6 + 3 * M.random(); sfx(o, M.random() < 0.6 ? 'curtain' : 'gust', 0.42 + M.random() * 0.15, 0.12); }      // the ward breathes
    if (A.drops.length < 9 && M.random() < dt * 7) { q = A.sh[M.random() * NB | 0]; if (q.up && !q.slide) A.drops.push({ q: q, u: M.random() * 1.8 - 0.9, t: 0 }); }
    for (i = A.drops.length - 1; i >= 0; i--) if ((A.drops[i].t += dt) > 0.34) A.drops.splice(i, 1);
  }

  // ------------------------------------------------------------------ painting. A buffer of tones 0..6; FT the same for what hangs before the bodies
  function buffers(n) { if (BH === n) return; BH = n; T = new Uint8Array(W * n); FT = new Uint8Array(W * n); CV = document.createElement('canvas'); CV.width = W; CV.height = n; CG = CV.getContext('2d', { willReadFrequently: true }); DAT = CG.createImageData(W, n); U32 = new Uint32Array(DAT.data.buffer); FC = document.createElement('canvas'); FC.width = W; FC.height = n; FCG = FC.getContext('2d', { willReadFrequently: true }); FD = FCG.createImageData(W, n); FU = new Uint32Array(FD.data.buffer); KEY = ''; }
  function tones(hue) { var m = TONES[hue]; if (!m) m = TONES[hue] = R.Grit.stain.HUES[hue].map(function (c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }); return m; }
  function box(B, c, x, y, w, hh) { var x0 = M.max(0, M.round(x)), x1 = M.min(W, M.round(x + w)), y0 = M.max(0, M.round(y)), y1 = M.min(BH, M.round(y + hh)), i; if (x1 === x0 && w > 0 && x0 < W) x1 = x0 + 1; if (y1 === y0 && y0 < BH) y1 = y0 + 1; for (; y0 < y1; y0++) { i = y0 * W; if (x1 > x0) B.fill(c, i + x0, i + x1); } }
  function line(B, c, x0, y0, x1, y1, th) { var n = M.max(M.abs(x1 - x0), M.abs(y1 - y0)) | 0, i, u = M.abs(x1 - x0) > M.abs(y1 - y0); for (i = 0; i <= n; i++) box(B, c, x0 + (x1 - x0) * i / (n || 1), y0 + (y1 - y0) * i / (n || 1), u ? 1 : th, u ? th : 1); }
  var SIN = new Float32Array(256), TOP = new Float32Array(W), BOT = new Float32Array(W), x0; for (x0 = 0; x0 < 256; x0++) SIN[x0] = M.sin(x0 / 256 * PI * 2);
  function sn(a) { return SIN[(a * 40.7437) & 255]; }      // good enough for cloth

  var B0 = 0, B1 = 0;      // the light's two borders at the height of the floor
  function borders(o, Z) { var a = M.abs(o.lean), s = o.lean < 0 ? -1 : 1, near = 58 - 50 * M.min(1, a * 1.5), far = 58 + 140 * M.min(1, a * 1.7); if (s < 0) { B0 = 90 - far * Z; B1 = 90 + near * Z; } else { B0 = 90 - near * Z; B1 = 90 + far * Z; } }

  // One sheet into the buffer. fy the row of the floor, cx where its middle is, z its size. It hangs from its pegs: a few folds begin there and fan out, between them is quiet cloth; the hem is heavy, its corners hang lowest.
  // In the light it is bone with grey folds; out of it, black: only the hem, an edge and the folds catch a stroke
  function sheet(B, q, o, fy, cx, z, v, t, front) {
    var line_ = fy + (front ? -LINE * z : (-EYE + (EYE - LINE) * q.s) * z / q.s), gr = front ? fy + 8 : fy + (-EYE + EYE * q.s) * z / q.s, hem = gr - (q.hem + (front ? o.lift || 0 : 0)) * z, hw = q.w * z, L = hem - line_, f = q.f, fall = f >= 0, sw = o.swing || 0, sway = (1.3 + 4.5 * sw) * M.min(1.3, z), st = R.Grit.stroke, fl = R.Grit.flake;
    var X = R.FeverY.fold(q.i), P = X.t, x, y, u, a, b, c, i, e, g, r, vv, cc, lo, hi, val, qa, X9, sl0, sl1, s0, lit, ov = v * 41, seed = q.seed, ls = seed * 1.7, lean = 0.018 * M.sin(t * 0.7) + 0.012 * M.sin(t * 0.43 + 1), xa, xb, y0 = 1e9, y1 = 0, cr = 0, dim = q.i & 1, off = fall ? q.off * z : 0, sm = M.max(2, 4.5 * z), wob, hs = M.max(1, z * 1.6);
    if (q.slide > 0) { e = M.min(1, q.slide); e = e * e; cx += (q.front === 1 || !q.front && q.x < 0 ? -1 : 1) * e * 200; sway *= 1 + 3 * e; }
    xa = M.max(0, M.floor(cx + M.min(0, off) - hw * 1.1 - 24)); xb = M.min(W - 1, M.ceil(cx + M.max(0, off) + hw * 1.1 + 24)); if (xb < xa) return;
    for (x = xa; x <= xb; x++) {
      u = cl((x - cx - off * 0.6) / hw, -1.1, 1.1); i = cl((u * 0.5 + 0.5) * 127 | 0, 0, 127); g = 0; if (fall) { e = M.max(0, f - (q.how === 'run' ? 0.1 + 0.2 * M.abs(u) : q.how === 'pull' ? 0.08 + 0.16 * (0.5 - 0.5 * u * q.dir) : 0.3 * (0.5 + 0.5 * u * q.dir))); g = 330 * e * e * z; }
      a = line_ + X.sag[i] * 13 * z + q.tilt * z * 0.3 * u + g; if (fall) { a += 3 * z * h(i >> 3, q.i, 3); if (q.cut) a = M.max(a, line_ + q.cut * z * (1 + 0.5 * u) + g); }
      b = hem + (2.6 * M.sin(u * 4.4 + seed) + 1.1 * M.sin(u * 11 + seed * 2)) * z + 9 * z * u * u + q.tilt * z * u + g * 0.9 + (fl[(x & 127) + ((seed * 7 + ov) & 127) * 128] - 128) / 90; if (fall && b > gr) b = gr + 2; if (a > gr - 5 * z) a = gr - 5 * z * (1 - 0.6 * u * u); TOP[x] = a; BOT[x] = b; if (a < y0) y0 = a; if (b > y1) y1 = b;
    }
    if (fall) cr = M.min(1, f * 3) * 70; y0 = M.max(0, M.floor(y0)); y1 = M.min(BH - 1, M.ceil(y1));
    for (y = y0; y <= y1; y++) {
      r = cl((y - (fall ? y0 : line_)) / (fall ? y1 - y0 + 1 : L), 0, 1.1); cc = cx + sway * r * M.sqrt(r) * (sn(t * 1.15 - r * 1.7 + ls) + 0.45 * sn(t * 2.3 - r * 3.4 + ls * 2)) + lean * (y - fy); if (fall) cc += off * (q.how === 'pull' ? cl(0.25 + r * 0.75 + f * 0.8, 0, 1) : q.how === 'run' ? cl(1.1 - M.abs(r - 0.5) * 0.9 + f, 0, 1) : 0.2);
      e = hw * (1 + 0.04 * sn(r * 5 + seed)); qa = ((y + ov + seed * 3) & 127) * 128; g = (fl[(qa + 9) & 16383] - 128) / 100; lo = M.max(xa, M.ceil(cc - e + (g > 0.5 ? 1 : 0))); hi = M.min(xb, M.floor(cc + e - (g < -0.5 ? 1 : 0))); X9 = seed * 5 - M.round(cc - cx); s0 = M.min(0.42, (fy - y) * 0.0016); sl0 = B0 + (90 - B0) * s0; sl1 = B1 + (90 - B1) * s0; wob = (0.05 + 0.07 * sw) * sn(r * 5 - t * 1.3 + seed) * r; i = y * W; a = 0.5 / e;
      for (x = lo; x <= hi; x++) {
        if (y < TOP[x] || y > BOT[x]) continue; b = BOT[x] - y; u = (x - cc) * a + 0.5; vv = fall ? (y - TOP[x]) / (BOT[x] - TOP[x] + 1) : r > 1 ? 1 : r; g = st[qa + ((x + X9) & 127)] - 128;
        val = P[((vv * 127) | 0) * 128 + (cl(u + wob * (1 - M.abs(u - 0.5) * 2), 0, 0.999) * 128 | 0)] + g * 0.36; if (cr) val += cr * sn(vv * 13 + u * 7 + seed); s0 = x + g * 0.03; lit = s0 > sl0 && s0 < sl1;
        if (lit) c = x === lo || x === hi || b < hs ? 0 : b > sm && b < sm + 1 ? 3 : val < 104 ? 6 : val < 150 ? 5 : val < 196 ? 4 : val < 236 ? 3 : 2;
        else c = b < hs ? 0 : b < hs + 1.4 ? (g > -70 ? 4 : 2) : b < sm + 2 ? (g > 30 ? 3 : 1) : x < lo + 1.4 || x > hi - 1.4 ? (g > -20 ? 3 : 0) : val > 178 ? (g > -30 ? 3 : 2) : val > 156 ? 2 : g > 112 ? 2 : g > 62 ? 1 : 0;
        if (lit && c > 4 && (dim || front)) c--; if (o.dusk > 0 && c > 1) c = M.max(1, c - (o.dusk * 4.4 + g * 0.004 + 0.3 | 0)); B[i + x] = c;
      }
    }
    if (!fall && !q.slide) for (e = 0; e < X.pegs.length; e++) { u = X.pegs[e] * 2 - 1; x = cx + u * hw; y = line_ + q.tilt * z * 0.3 * u; box(B, 0, x - 1.4 * z, y - 3 * z, 2.8 * z, 7 * z); box(B, x > B0 && x < B1 ? 6 : 3, x - 0.5 * z, y - 2 * z, z, 4 * z); }
  }
  // what is left on the line: a row of scraps, or a slanted rag
  function rag(B, q, fy, cx, z, v, t, front) {
    var line_ = fy + (front ? -LINE * z : (-EYE + (EYE - LINE) * q.s) * z / q.s), hw = q.w * z, x, y, n, u, i, c; if (!q.rag) return;
    for (x = M.max(0, M.ceil(cx - hw)); x < M.min(W, cx + hw); x++) { u = (x - cx) / hw; i = M.floor(u * 7 + 8); n = q.rag === 2 ? q.cut * z * (1 + 0.5 * u) + 9 * h(x >> 1, q.i, 8) : h(i, q.i, 9) > 0.6 ? (5 + 26 * h(i, q.i, 10)) * z * (1 - 0.9 * M.abs(((u * 7 + 8) % 1) * 2 - 0.5 - h(i, q.i, 13))) * (0.8 + 0.3 * h(x, q.i, 11)) : 0; for (y = 0; y < n; y++) { i = M.round(line_ + y); if (i < 0 || i >= BH) continue; c = M.round(x + M.sin(t * 1.4 + u * 4 - y * 0.05) * y * 0.05); if (c < 0 || c >= W) continue; B[i * W + c] = y > n - 2 ? 0 : h(x >> 2, q.i, 12) > 0.6 ? 2 : c > B0 && c < B1 ? (y < n * 0.4 ? 4 : 5) : (c + y) % 5 ? 2 : 1; } }
  }
  function lump(B, q, fy, X, z, v) {      // a wet heap: a few thick folds that sink together
    var w = q.w * z * (0.85 + 0.2 * M.min(1, q.t * 0.3)), hh = z * (6 + 7 / (1 + q.t * 0.35) * M.min(1, 0.4 + q.t * 4)), gr = fy + (-EYE + EYE * q.s) * z / q.s, x, y, u, n, c, k, i;
    for (x = M.max(0, M.floor(X - w)); x < M.min(W, X + w); x++) { u = (x - X) / w; n = hh * M.sqrt(M.max(0, 1 - u * u)) * (0.55 + 0.55 * PH.big(x - X + 200, q.n, 9 * z)); for (y = -1; y < n; y++) { k = (u + y / hh * 0.35 * (u < 0 ? -1 : 1)) * 2.6 + q.n; k -= M.floor(k); i = x > B0 - 6 && x < B1 + 6; c = y < 0 ? 0 : y > n - 1.2 ? 6 : k < 0.1 ? 2 : k < 0.32 ? 4 : PH.st(x + v * 41, y * 2 + q.n) > 0.8 ? 4 : k > 0.75 ? 6 : 5; if (!i) c = c === 6 ? 3 : c === 2 ? 2 : c === 4 ? 1 : 0; k = M.round(gr - y - 2.5 * u * u * z); if (k >= 0 && k < BH) B[k * W + x] = c; } }
  }

  // ------------------------------------------------------------------ iron: the bed from its side, black, on four small wheels; white: a sheet over it that hangs down
  function bedOn(put, x, y, z, wh, m, t) {
    var i, a; function b(c, X, Y, w, hh) { put(c, x + X * z, y + Y * z, w * z, hh * z); }
    for (i = -1; i < 2; i += 2) { b(m[0], i * 27 - 1, i < 0 ? -31 : -24, 2.4, i < 0 ? 28 : 21); b(m[0], i * 27 - 2, i < 0 ? -33 : -26, 4.4, 2.6); b(m[0], i * 27 - 1.6, -4, 3.6, 3.6); b(m[4], i * 27 - 0.4, -2.8, 1, 1); b(m[3], i * 27 - 1, i < 0 ? -30 : -23, 0.8, 15); }
    b(m[0], -27, -14, 54, 2.8); b(m[0], -26, -16.5, 52, 2); for (i = 0; i < 9; i++) if (h(i, 1, 31) > 0.25) b(m[2], -25 + i * 6, -14, 3.4, 0.8); b(m[0], -27, -7, 54, 1); for (i = -20; i < 24; i += 9) b(m[0], i, -13, 0.8, 5);
    if (wh > 0) { b(m[6], -26, -20, 52, 4); b(m[4], -26, -16.6, 52, 1.2); for (i = 0; i < 26; i++) { a = (4 + 5 * h(i, 2, 31) + M.sin((t || 0) * 1.3 + i * 0.6)) * wh; b(m[h(i, 3, 31) > 0.7 ? 3 : 5], -26 + i * 2, -16, 2, a); b(m[0], -26 + i * 2, -16 + a, 2, 0.8); } }
  }

  // ------------------------------------------------------------------ the picture
  var P0 = null, RAW = 0;
  function scale(p) { var q = R.Lens7.state(), z = p.Z = q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? 180 / q.sw : 1; p.half = q.sw / 2 || 90; p.X = function (x) { return M.round(90 + (x - RAW - 90) * z); }; return p; }      // see draught_place.js: the lens shows the place pixel for pixel, so it grows here
  function far(p, x, s) { return 90 + ((x - 180) * s + (180 - RAW - 90) * (0.35 + 0.65 * s) * s) * p.Z; }      // units of depth s -> column
  function ground(p, s) { return p.fy + (-EYE + EYE * s) * p.Z; }

  function hall(p) {
    var K = p.K, o = p.o, Z = p.Z, fy = p.fy, v = p.v, gone = 10 - up(), dx = far(p, 180, 0.22), st = R.Grit.stroke, x, y, i, j, k, c, s, d = o.door || 0, dk = o.dusk || 0, hw = (1.2 + gone * 0.42 + d * 9) * Z * (1 - 0.86 * dk), top = fy - 132 * Z, base = ground(p, 0.22), lx, w, u, a, b, pw = 0.25 + gone * 0.05 + d * 0.2, X0, X1, row, side, wd, n, q, q1, hz = fy - EYE * Z, fx = 90 + (A.way - RAW - 90) * Z, pool = (17 + d * 34) * Z, sh = o.lean < -0.2 ? ST && ST.P : o.lean > 0.2 ? ST && ST.V : null;
    T.fill(0); X0 = cl(B0, -40, 220); X1 = cl(B1, -40, 220);
    // the light in the air: a leaning sail of dry strokes from the slit to the one who may go
    for (y = 0; y < fy; y++) {
      u = cl((y - top) / (fy - top), 0, 1); a = dx - hw + (X0 - dx + hw) * u * (0.5 + 0.5 * u); b = dx + hw + (X1 - dx - hw) * u * (0.5 + 0.5 * u); row = y * W; if (y < top) { a = dx - hw - (top - y) * 0.2; b = dx + hw + (top - y) * 0.2; }
      for (x = 0; x < W; x++) { s = st[((y + v * 41) & 127) * 128 + ((x + v * 17) & 127)] / 256; side = x + (s - 0.5) * 26; k = side > a && side < b; w = y < top ? 0.35 : 1; c = k ? (s < pw * 0.6 * w ? 3 : s < pw * 0.8 * w ? 2 : s < pw * 1.4 * w ? 1 : 0) : s > 0.95 ? 1 : 0; if (dk && c > 1) c = s < 0.3 ? 1 : 0; T[row + x] = c; }
    }
    // the walls of the ward: a row of black pillars that goes away to both sides, seen only against the light
    for (i = 0; i < 5; i++) for (j = -1; j < 2; j += 2) { s = [0.28, 0.36, 0.48, 0.66, 0.92][i]; lx = far(p, 180 + j * 128, s); w = 13 * s * Z; box(T, 0, lx - w / 2, 0, w, ground(p, s)); for (y = M.max(0, fy - 200 | 0); y < ground(p, s); y++) if (h(y >> 1, i + v * 7, 21) > 0.6) box(T, 3, lx - j * w / 2 - (j > 0 ? 0 : 1), y, 1, 1); }
    // the slit
    for (y = M.max(0, M.round(top)); y < base; y++) { a = hw + (K.fl(3 + v * 31, y) - 0.5) * 1.6; box(T, 0, dx - a - 3 * Z, y, a * 2 + 6 * Z, 1); if (a > 0.4) { box(T, 6, dx - a, y, a * 2, 1); if (a > 3) { box(T, 5, dx - a, y, 1, 1); if (K.st(y * 3, v * 9) > 0.8) box(T, 4, dx + a - 2, y, 2, 1); } } }
    box(T, 0, dx - hw - 4 * Z, top - 3 * Z, hw * 2 + 8 * Z, 3 * Z); if (d > 0.05) { a = 10 * d * Z; for (y = M.round(top); y < base + 3; y++) { box(T, 1, dx + hw, y, a, 1); if (h(y >> 1, v, 22) > 0.3) box(T, 5, dx + hw, y, 1, 1); } }      // its leaf
    // the floor: black boards that run to the door. Its light lies on them as one torn way, and the way ends at the feet of whoever would leave now; his shadow falls out of it towards you
    q = M.min(BH, fy + 96); for (y = M.max(0, M.round(base)); y < q; y++) {
      u = (y - base) / (fy - base); k = y > fy ? (y - fy) / 96 : 0; s = (y - hz) / (EYE * Z); wd = 1 / s; lx = 90 + RAW; row = y * W; b = hw + (pool - hw) * M.min(1, u); a = dx + (fx - dx) * u; if (u > 1) { a = fx + (fx - dx) * (u - 1); b = pool * u; } q1 = u > 1 ? (u - 1) * (d > 0.2 ? 1.5 : 3.4) : 0; n = 3.1 * wd * wd / (EYE * Z);
      for (x = 0; x < W; x++) {
        w = (x - 90) * wd / Z + lx; i = M.floor(w / 26); c = w - i * 26; j = wd * 3.1 + h(i, 4, 41); j -= M.floor(j); side = c * s * Z < 1.15 || j < n * 1.1 ? 1 : 0; c = st[((w * 2.4 + v * 9) & 127) + ((wd * 34 + i * 23 + v * 13) & 127) * 128] / 256;
        if (dk < 0.7 && c > q1 && M.abs(x - a + (c - 0.5) * 5) < b * (1 - dk)) c = side ? 3 : c > 0.8 ? 4 : c > 0.62 || h(i, 1, 42) > 0.72 ? 5 : 6;
        else c = side ? (c > 0.3 + k * 0.7 ? (x > X0 && x < X1 ? 3 : 2) : c > 0.2 + k * 0.5 ? 1 : 0) : c > 0.9 + k * 0.1 ? 2 : c > 0.78 + k * 0.2 ? 1 : 0; T[row + x] = c;
      }
      if (sh && !sh.hidden && y > fy && y < fy + 30) { c = 90 + (sh.x - RAW - 90) * Z + (y - fy) * (fx - dx) / (fy - base) * 0.4; w = (y - fy) * 0.12; for (i = -1; i < 2; i += 2) box(T, 0, c + (i * (2.5 + w) - 1.5 - w * 0.5) * Z - h(y, v, 43), y, (3 + w) * Z, 1); }
    }
    for (i = 0; i < 16; i++) { s = 0.45 + 1.1 * h(i, 1, 44); x = far(p, 40 + 280 * h(i, 2, 44), s); y = ground(p, s); w = (5 + 9 * h(i, 3, 44)) * s * Z; if (h(i, p.t * 1.5 | 0, 45) > 0.4) { box(T, x > X0 && x < X1 ? 5 : 2, x, y, w, 1); box(T, 3, x + w * 0.3, y + 1, w * 0.4, 1); } }      // and it is wet, here and there
    // the lines
    for (i = 0; i < NB; i++) { k = A.sh[i]; s = k.s; y = fy + (-EYE + (EYE - LINE) * s) * Z; for (x = 0; x < W; x++) { a = (x - 90) / 90; j = M.round(y + (3.5 - 3.5 * a * a) * s * Z * (k.up ? 1 : -0.6)); if (j >= 0) T[j * W + x] = h(x >> 2, i, 46) > 0.25 ? 3 : 1; } }
    // empty beds at both sides, small, all the same
    for (i = 0; i < 4; i++) for (j = -1; j < 2; j += 2) { s = [0.33, 0.43, 0.56, 0.74][i]; bedOn(function (c, X, Y, w, hh) { box(T, c, X, Y, w, hh); }, far(p, 180 + j * 88, s), ground(p, s) + 1, s * 0.86 * Z, 0, [0, 1, 2, 3, 3, 4, 5], 0); }
  }
  function paint(p) {
    var o = p.o, fy = p.fy, Z = p.Z, i, q, v = p.v, s, x, y, k, a; borders(o, Z); hall(p);
    for (i = 0; i < NB; i++) {
      q = A.sh[i]; x = far(p, 180 + q.x, q.s); rag(T, q, fy, x, q.s * Z, v, p.t, false);
      for (k = 0; k < A.heap.length; k++) { a = A.heap[k]; if (a.s <= q.s && a.s > (i ? LIST[i - 1][0] : 0)) lump(T, a, fy, 90 + (a.x - RAW - 90) * Z, a.s * Z, v); }
      if (q.up) sheet(T, q, o, fy, x, q.s * Z, v, p.t, false);
    }
    // what comes down comes toward you, and it is the brightest thing in the ward
    for (i = 0; i < NB; i++) { q = A.sh[i]; if (q.up || q.f < 0) continue; k = q.s; a = M.min(1, q.f / 0.45); a = a * (2 - a); s = k + (0.98 - k) * a; x = far(p, 180 + q.x, k); x += (90 + (x - 90) * 1.12 - x) * a; q.s = s; sheet(T, q, o, fy, x, s * Z, v, p.t, false); q.s = k; }
    for (k = 0; k < A.heap.length; k++) { a = A.heap[k]; if (a.s > LIST[NB - 1][0]) lump(T, a, fy, 90 + (a.x - RAW - 90) * Z, a.s * Z, v); }
    for (i = 0; i < A.drops.length; i++) { a = A.drops[i]; q = a.q; if (!q.up) continue; s = q.s * Z; x = far(p, 180 + q.x, q.s) + a.u * q.w * s; y = fy + (-EYE + (EYE - q.hem) * q.s) * Z + 160 * a.t * a.t * s; if (y < ground(p, q.s)) box(T, 6, x, y, 1, 2); else box(T, 5, x - 2, ground(p, q.s), 5, 1); }
    if (o.bed && !o.bed.front) bedOn(function (c, X, Y, w, hh) { box(T, c, X, Y, w, hh); }, 90 + (o.bed.x - RAW - 90) * Z, fy - 3 * Z, Z, o.bed.white || 0, [0, 1, 2, 3, 4, 5, 6], p.t);
  }

  // what hangs before the two of you, a hand's breadth at each edge. It is drawn in the size of the world and the lens enlarges it with the bodies
  function paintFront(p) {
    var o = p.o, S = ST, i, q, half = p.half, a, w; FT.fill(CLEAR); borders(o, 1); a = cl((o.veil - REST) / (1 - REST), 0, 1); a = 4 + 6 * cl((half - 50) / 40, 0, 1) + a * (half - 2);
    for (i = 9; i >= NB; i--) { q = A.sh[i]; if (!q.up && q.f < 0) continue; w = q.w * q.s; sheet(FT, q, o, p.fy, i === NB ? 90 - half + a - w : 90 + half - a + w, q.s, p.v, p.t, true); }
    if (o.bed && o.bed.front) bedOn(function (c, X, Y, w, hh) { box(FT, c, X, Y, w, hh); }, o.bed.x - p.cx, p.fy + 3, 1, o.bed.white || 0, [0, 1, 2, 3, 4, 5, 6], p.t);
    if (!S || S.fv0) return; if (!S.P.hidden && o.lostP > 0.15) worn(p, S.P, o.lostP); if (o.wrap) wound(p, o.wrap.who === 'r' ? S.V : S.P, o.wrap.k);
  }
  function tape(xa, ya, xb, yb, w, c) { line(FT, 0, xa, ya - 1, xb, yb - 1, w + 2); line(FT, c || 6, xa, ya, xb, yb, w); }
  // whoever is low is a patient, too: the more you have lost, the more strips you wear, and the longer the end that trails behind you
  function worn(p, a, k) {
    var Y = R.FeverY, s = a.flip ? -1 : 1, n = Y.pt(a, 2), b = Y.pt(a, 0), e = Y.pt(a, 16), dx = b.x - n.x, dy = b.y - n.y, l = M.hypot(dx, dy) || 1, i, u, x, y, X, Y0, m, ox = p.cx, fy = p.fy; dx /= l; dy /= l;
    for (i = 0; i < (k > 0.62 ? 3 : k > 0.35 ? 2 : 1); i++) { u = 3 + i * 3.4; x = n.x - ox + dx * u; y = fy + n.y + dy * u; line(FT, 0, x - dy * 4 + dx * 2, y + dx * 4 + dy * 2 + 1, x + dy * 4, y - dx * 4 + 1, 1); line(FT, i === 1 ? 5 : 6, x - dy * 4 + dx * 1.6, y + dx * 4 + dy * 1.6, x + dy * 4, y - dx * 4, 1.4); }
    if (k > 0.5) { x = e.x - ox; y = fy + e.y; box(FT, 6, x - s * 2 - 1, y - 1, 3, 1); box(FT, 5, x - s * 3 - 1, y + 1, 3, 1); }
    m = 6 + 20 * k; X = n.x - ox + dx * 4 - s * 4; Y0 = fy + n.y + dy * 4; for (i = 0; i < m; i++) { u = i / m; x = X - s * i * (0.55 + cl(M.abs(a.vx || 0) / 260, 0, 0.45)); y = Y0 + i * (0.75 - cl(M.abs(a.vx || 0) / 200, 0, 0.7)) + M.sin(p.t * 5 - i * 0.35) * 2.4 * u; if (y > fy + 1) y = fy + 1; box(FT, 0, x, y - 1, 1, 4); box(FT, i % 7 > 4 ? 5 : 6, x, y, 1, 2); }
  }
  // strips round a whole body, from the shins to the shoulders, never two at the same angle; torn ends fly from it
  function wound(p, a, k) {
    var Y = R.FeverY, n, f1, f2, x0, y0, dx, dy, l, i, m, u, w, s, x, y, e, c; if (a.hidden) return; n = Y.pt(a, 2); f1 = Y.pt(a, 5); f2 = Y.pt(a, 7); x0 = (f1.x + f2.x) / 2 - p.cx; y0 = p.fy + (f1.y + f2.y) / 2; dx = n.x - p.cx - x0; dy = p.fy + n.y - y0; l = M.hypot(dx, dy) || 1; dx /= l; dy /= l; m = M.round(8 * cl(k, 0, 1));
    for (i = 0; i < m; i++) { u = (i * 3 % 8 + 1.7) / 9.4 * l; w = 4.6 + 2.6 * M.sin(u / l * 2.6) + h(i, 1, 51); s = (2 + 4 * h(i, 2, 51)) * (i % 3 ? 1 : -0.7); x = x0 + dx * u; y = y0 + dy * u; c = i % 4 === 3 ? 4 : i % 3 ? 6 : 5; tape(x - dy * w - dx * s, y + dx * w - dy * s, x + dy * w + dx * s, y - dx * w + dy * s, i & 1 ? 2 : 3, c);
      if (i % 3 === 1) { e = 6 + 8 * h(i, 3, 51); x += (i & 1 ? 1 : -1) * dy * w; y += (i & 1 ? -1 : 1) * dx * w; for (u = 0; u < e; u++) box(FT, u > e - 2 ? 4 : 6, x + (i & 1 ? 1 : -1) * u * 0.8, y + u * 0.6 + M.sin(p.t * 8 + i - u * 0.5) * u * 0.2, 1, 2); } }
  }

  var place = R.Grit.place({
    id: 'fever', bounds: [0, 360], flakes: 0, wind: 0,
    rush: function (p) { var m = p.m; return [m[4], m[5], m[6], m[3], m[5], m[0]]; },      // where the place smears it is white cloth that runs past
    build: function (K) { PH = K; return {}; },
    back: function (p) {
      var i, m, key; PH = p.K; P0 = scale(p); buffers(M.min(460, M.round(p.g.canvas.height / R.Lens7.D))); step(p.o, p.t); key = p.t + '|' + p.cx + '|' + p.fy + '|' + p.Z; if (key !== KEY) { KEY = key; paint(p); }
      m = tones(p.hue); for (i = 0; i < T.length; i++) U32[i] = m[T[i]]; CG.putImageData(DAT, 0, 0); p.g.drawImage(CV, 0, 0);
    },
    floor: function () { /* it is in the same picture */ },
    front: function (p) { var i, m = tones(p.hue), c; if (!T) return; P0 = scale(p); paintFront(p); for (i = 0; i < FT.length; i++) { c = FT[i]; FU[i] = c === CLEAR ? 0 : m[c]; } FCG.putImageData(FD, 0, 0); p.g.drawImage(FC, 0, 0); }
  });
  function arena(o) { var a = place(o), b = a.back; a.back = function (g, t, cam, op) { R.Grit.rush.k = 0; RAW = cam && cam.x || 0; b.call(a, g, t, cam, op); }; return a; }

  // a strip of wet cloth between two points
  function cloth(g, x0, y0, x1, y1, w, sag) {
    var m = R.Grit.stain.HUES[R.Grit.stain.k >= 0.6 ? R.Grit.stain.hue : 0], f = R.Grit.kit.fill, n = M.max(2, M.round(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i, j, u, x, y, b = R.Grit.beat() % 3, up_ = M.abs(y1 - y0) > M.abs(x1 - x0), ww, c; w = w || 8;
    for (i = 0; i <= n; i++) { u = i / n; x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u + (sag || 0) * M.sin(u * PI); ww = w * (0.72 + 0.28 * M.sin(u * 9 + 1) + 0.16 * M.sin(u * 31)) * (0.75 + 0.5 * M.abs(u - 0.5)) ; for (j = 0; j < ww; j++) { c = j < 1 || j > ww - 1.2 ? 0 : (j + i * 0.16 + 40) % 9 < 1 ? 3 : R.Grit.kit.st(i + b * 41, j * 5) > 0.86 ? 4 : j < ww * 0.62 ? 6 : 5; f(g, m[c], up_ ? x - ww / 2 + j : x, up_ ? y : y - ww / 2 + j, 1, 1); } }
  }
  F.fever = {
    tear: tear, hang: hang, heap: function (S, x, w) { heap(S, x, w); }, up: up, cloth: cloth, state: function () { return A; },
    bed: function (g, x, y, white) { var m = R.Grit.stain.HUES[R.Grit.stain.k >= 0.6 ? R.Grit.stain.hue : 0], f = R.Grit.kit.fill; bedOn(function (c, X, Y, w, hh) { f(g, c, X, Y, w, hh); }, x, y, 1, white || 0, m, A.t); }
  };

  F.room('fever', { phrases: false, name: 'THE FEVER WARD', arena: arena, who: R.Rig7.BODY.fever ? 'fever' : 'r1', span: [130, 230], mid: 180, options: options, music: 'wake', text: {
    says: '"TAKE ME WITH YOU."',
    break: { act: 'YOU BAR THE DOOR WITH HIS CRUTCH.', after: ['HE KNOCKED UNTIL MORNING.', 'THEN HE ONLY LEANED ON IT.'] },
    letup: { act: 'YOU TAKE HIS HIGH SHOULDER ON YOURS.', after: ['FOUR LEGS WENT OUT OF THE DOOR.', 'NOT ONE OF THEM LIMPED.'] },
    betray: { act: '"WAIT HERE. I WILL BE BACK."', after: ['HE LIES VERY STILL.', 'HE IS LISTENING FOR YOU.'] } } });
  function options() { return { sheets: 10, lean: 0, leanT: 0, veil: REST, veilT: REST, veilV: 7, lift: 0, way: 0, rip: null, wrap: null, swing: 0, door: 0, dusk: 0, bare: 0, bed: { x: 252, v: 0 }, end: null, leaver: null, lost: 0, lostP: 0, quiet: 0 }; }
  function read(S, F0) { var o = S.o, d = F0.r.hp - F0.p.hp; o.sheets = M.max(0, F0.bell); o.leanT = d ? (d > 0 ? -1 : 1) * M.min(1, 0.45 + M.abs(d) * 0.08) : 0; o.lost = 1 - M.max(0, F0.r.hp) / F0.r.max; o.lostP = 1 - M.max(0, F0.p.hp) / F0.p.max; }
  function end(S, F0) { var o = S.o, v = F0.over; o.end = v ? (v.by === 'door' ? 'door' : 'dead') : null; o.leaver = v ? v.winner : null; }
  F.on('fever', {
    floors: function (L, HH) { return [L.y - 27, M.min(HH - 52, M.max(L.y + 30, M.round(HH * 0.72)))]; },
    start: function (S, F0) { var i, q; fresh(); ST = S; S.V.swath = S.V.noprop = false; S.fyLast = ''; read(S, F0); S.o.lean = S.o.leanT; end(S, F0); for (i = 10; i > S.o.sheets; i--) { q = pick(); q.up = false; q.f = -1; q.rag = 1; if (q.front) continue; heap(S, wx(q), 22, 0.84 + 0.02 * q.i); A.heap[A.heap.length - 1].t = 20; } },
    before: function (S, F0) { end(S, F0); },
    hit: function (S, F0, r) { read(S, F0); A.due = 0.2; A.dueX = (r.won === 'p' ? S.V : S.P).x; },
    turn: function (S) { var o = S.o; o.veilT = REST; o.veilV = 7; o.wrap = null; if (up() < o.sheets) hang(S, o.sheets); }
  });
  // the upper row: ten sheets on a line, those that are down leave a peg; under them the light of the door falls to the one who would leave now
  if (R.NightRooms && R.NightRooms.add) R.NightRooms.add('fever', { top: function (g, F0, y, sc, U) {
    var S = R.Soot, D = R.D, i, x, d = F0.r.hp - F0.p.hp, n = M.max(0, F0.bell), l = d ? 6 + M.min(18, M.abs(d) * 3) : 0, s = d > 0 ? -1 : 1; R.NightRooms.row(g, F0, y, sc, U); y += 2;      // off the edge of the screen
    D.rect(g, 66, y, 50, 1, S.DUST); for (i = 0; i < 10; i++) { x = 67 + i * 5; if (i < n) { D.rect(g, x, y + 1, 4, 6 - (i % 3 === 1 ? 1 : 0), S.WHITE); D.rect(g, x + 1 + (i & 1), y + 3, 1, 4, S.ASH); } else D.rect(g, x + 1, y + 1, 1, 1, S.ASH); }
    D.rect(g, 90, y + 8, 2, 6, S.WHITE); if (d) D.poly(g, [91, y + 9, 91 + s * l, y + 9 + 2, 91 + s * l, y + 14, 91, y + 14], S.WHITE); else { D.rect(g, 86, y + 12, 10, 2, S.WHITE); }
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
