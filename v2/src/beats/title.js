// SHOW ME MY RIVAL 2.0 - Beats: the title poster.
// One line cut across bare paper. You stand on it, small. Below it, where your reflection should be, he hangs by your feet: far larger,
// head down. He shifts when you shift: a beat late, and once in every round first.
//   R.Beats.title.draw(g, W, H, t, { fights: 0..7, endings: ['S' | 'G' | 'F', ...] })      t: seconds since the title opened; a large t is the finished poster
//   R.Beats.title.frame(W, H, t, o) -> { px, W, H, rgb, fresh }                              the same picture without a canvas
//   R.Beats.title.cues -> [{ t, name }]                                                      where the entrance wants a sound: 'cut', 'word', 'land'
// Everything below y = H - 118 is flat ink: the menu puts its buttons there.
(function (R) {
  'use strict';
  var M = Math, DEG = M.PI / 180;
  var COL = { paper: '#e9e2cf', mid: '#a9a089', ink: '#141112', white: '#ffffff', red: '#c8141c' }, KEYS = ['paper', 'mid', 'ink', 'white', 'red'], C = {}, RGB = [[0, 0, 0]];
  KEYS.forEach(function (k, i) { var s = COL[k]; C[k] = i + 1; RGB.push([parseInt(s.substr(1, 2), 16), parseInt(s.substr(3, 2), 16), parseInt(s.substr(5, 2), 16)]); });
  var MASK = R.Mask ? R.Mask.shape : [[-0.55, 1], [0.55, 1], [0.72, 0.35], [0.5, -0.55], [0, -1], [-0.5, -0.55], [-0.72, 0.35]];
  var CRACK = [[0.2, 1.04], [0.02, 0.62], [0.2, 0.3], [-0.06, -0.02], [0.1, -0.36], [-0.05, -0.64], [0.02, -1.04]];      // one crack, a piece longer for every fight behind you. One, down the middle: two would look like a face

  // ------------------------------------------------------------------ the letters: flat blocks with one slanted cut each. x right, y down, in a box w wide and 1 high;
  // every letter is a list of shapes, a leading 0 cuts a hole. s = the thickness of an upright, h = height
  var L = {
    R: function (w, h, s) { var c = s * 0.45; return [[0, 0, w - c, 0, w, c, w, h * 0.5, w - c, h * 0.62, w, h, w - s * 1.12, h, s * 1.25, h * 0.62, s, h * 0.62, s, h, 0, h], [0, s, h * 0.21, w - s, h * 0.21, w - s, h * 0.42, s, h * 0.42]]; },
    I: function (w, h) { return [[0, 0, w, 0, w, h, 0, h]]; },
    V: function (w, h, s) { return [[0, 0, s * 1.08, 0, w / 2, h * 0.62, w - s * 1.08, 0, w, 0, w / 2 + s * 0.62, h, w / 2 - s * 0.62, h]]; },
    A: function (w, h, s) { return [[0, h, w / 2 - s * 0.62, 0, w / 2 + s * 0.62, 0, w, h, w - s * 1.08, h, w - s * 1.42, h * 0.82, s * 1.42, h * 0.82, s * 1.08, h], [0, w / 2, h * 0.3, w / 2 + s * 0.42, h * 0.62, w / 2 - s * 0.42, h * 0.62]]; },
    L: function (w, h, s) { return [[0, 0, s, 0, s, h * 0.77, w, h * 0.77, w, h, 0, h]]; },
    S: function (w, h, s) { var a = h * 0.22; return [[0, 0, w, 0, w, a, s, a, s, h * 0.39, w, h * 0.39, w, h, 0, h, 0, h - a, w - s, h - a, w - s, h * 0.61, 0, h * 0.61]]; },
    H: function (w, h, s) { return [[0, 0, s, 0, s, h * 0.39, w - s, h * 0.39, w - s, 0, w, 0, w, h, w - s, h, w - s, h * 0.61, s, h * 0.61, s, h, 0, h]]; },
    O: function (w, h, s) { return [[0, 0, w, 0, w, h, 0, h], [0, s, h * 0.22, w - s, h * 0.22, w - s, h * 0.78, s, h * 0.78]]; },
    W: function (w, h, s) { return [[0, 0, 0, h, s, h, w / 2, h * 0.64, w - s, h, w, h, w, 0, w - s, 0, w - s, h * 0.62, w / 2, h * 0.28, s, h * 0.62, s, 0]]; },
    M: function (w, h, s) { return [[0, h, 0, 0, s, 0, w / 2, h * 0.36, w - s, 0, w, 0, w, h, w - s, h, w - s, h * 0.38, w / 2, h * 0.72, s, h * 0.38, s, h]]; },
    E: function (w, h, s) { return [[0, 0, w, 0, w, h * 0.22, s, h * 0.22, s, h * 0.39, w * 0.88, h * 0.39, w * 0.88, h * 0.61, s, h * 0.61, s, h * 0.78, w, h * 0.78, w, h, 0, h]]; },
    Y: function (w, h, s) { return [[0, 0, s, 0, w / 2, h * 0.36, w - s, 0, w, 0, w / 2 + s / 2, h * 0.62, w / 2 + s / 2, h, w / 2 - s / 2, h, w / 2 - s / 2, h * 0.62]]; }
  };
  function letter(P, ch, x, y, w, h, s, col, hole) {
    var sh = L[ch](w, h, s), i, j, p, q, c;
    for (i = 0; i < sh.length; i++) { p = sh[i]; c = col; j = 0; if (p.length % 2) { c = hole; j = 1; } for (q = []; j < p.length; j += 2) q.push(M.round(x + p[j]), M.round(y + p[j + 1])); P.poly(q, c); }
  }

  // ------------------------------------------------------------------ the drawing. All of it hangs on one line; he takes what is left between the word and the buttons
  function layout(W, H) {
    var end = H - 118, line = M.round(end * (end < 180 ? 0.35 : 0.36)), lh = M.round((end - line) * 0.31), y0 = line + 4 + lh, r = end - y0 - 3;
    return { W: W, H: H, end: end, line: line, lh: lh, y0: y0, r: r, w: M.min(r, 84), ux: 34, us: M.min(0.62, (line - 6) / 96), cx: 97, neck: M.round(end - r * 0.6) };
  }
  // you, seen from behind: a hood, a pale mantle, one blade. c: how far the scarf lifts, b: blade angle
  function you(P, G, a) {
    var z = G.us, X = G.ux, Y = G.line, c = a.c, d = a.b * DEG, hx, hy;
    function S(col, p) { for (var q = [], i = 0; i < p.length; i += 2) q.push(X + p[i] * z, Y - p[i + 1] * z); P.poly(q, C[col]); }
    S('ink', [-4, 74, -8, 62, -28, 55 + c, -48, 60 + c * 1.8, -30, 66 + c]); S('white', [-6, 71, -9, 66, -28, 59 + c, -39, 61.5 + c * 1.6, -29, 63 + c]);       // the scarf
    S('ink', [-11, 0, -4, 0, -2, 26, -10, 26]); S('ink', [4, 0, 12, 0, 9, 26, 1, 26]);
    S('ink', [-11, 60, 11, 60, 15, 30, 19, 12, 11, 15, 6, 8, 1, 15, -6, 7 + c * 0.3, -11, 14, -22 - c * 0.6, 9 + c, -15, 32]);                                  // a long coat, torn at the hem
    hx = 22; hy = a.b > 40 ? 62 : 38;
    S('ink', [7, 66, 14, 60, hx + 4, hy, hx - 3, hy + 3]);
    S('ink', [-21, 38, -12, 41, -6, 31, 1, 38, 8, 33, 13, 42, 20, 40, 13, 69, 7, 78, -7, 78, -13, 69]); S('white', [-17, 42, -10, 44.5, -5.5, 36, 1, 43, 7, 38, 12, 46, 16.5, 44, 10.5, 68, 5, 74, -5, 74, -10.5, 68]);   // the mantle, torn too
    S('ink', [-10, 72, -5, 66, 5, 66, 10, 72, 11, 82, 6, 91, -3, 100, -9, 90, -11, 82]);                                                                        // the hood from behind: you do not see him
    hx = X + hx * z; hy = Y - hy * z; P.line(hx - M.cos(d) * 3, hy + M.sin(d) * 3, hx + M.cos(d) * 46 * z, hy - M.sin(d) * 46 * z, 2, C.ink);
  }
  // what the endings of this run have grown out of his back: killed a long edge, spared a blunt one, betrayed a hooked one. [where on the shoulder, 0 at the cowl, 1 outside; length]
  var ROOT = [[0.62, 0.5], [0.12, 0.4], [-0.35, 0.3], [0.95, 0.34], [-0.8, 0.22], [0.36, 0.5], [-0.05, 0.38]];
  function spine(B, col, n, kind, c, e) {
    var u = ROOT[n][0], l = ROOT[n][1], s = u < 0 ? -1 : 1, a = e + 0.12 + M.abs(u) * (0.9 - e), b = 0.06 - (a - 0.4) * 0.24, tip = a + 0.05 + c * 0.003;
    if (kind === 'G') B(col, [s * (a - 0.11), b, s * (a + 0.08), b - 0.12, s * (tip + 0.07), b + l * 0.62, s * (tip - 0.04), b + l * 0.74]);
    else if (kind === 'F') B(col, [s * (a - 0.11), b, s * (a + 0.08), b - 0.12, s * (tip + 0.04), b + l * 0.55, s * (tip - 0.13), b + l * 0.95, s * (tip - 0.05), b + l * 0.5]);
    else B(col, [s * (a - 0.11), b, s * (a + 0.08), b - 0.12, s * tip, b + l]);
  }
  function him(P, G, a, o, body, field) {
    var w = G.w, r = G.r, cx = G.cx, ny = G.neck, F = G.ux, Y = G.line, c = a.c, tl = a.tilt * DEG, ct = M.cos(tl), st = M.sin(tl), q, i, n, e = o.endings || [];
    function B(col, p) { for (var q = [], i = 0; i < p.length; i += 2) q.push(cx + p[i] * w, ny + p[i + 1] * r); P.poly(q, col); }                       // the bust: 1 = its half width, its height; down the page is up for him
    function T(p) { for (var q = [], i = 0; i < p.length; i += 2) q.push(cx + (p[i] * ct - p[i + 1] * st) * r, ny + (p[i] * st + p[i + 1] * ct) * r); return q; }   // the head, turning about the neck
    // the cloak: from your feet to his shoulders, one widening shadow
    P.poly([F - 9, Y, F + 10, Y, cx + 1.0 * w, ny - 0.36 * r, cx + 0.96 * w, ny - 0.12 * r, cx - 0.96 * w, ny - 0.12 * r, cx - 1.0 * w, ny - 0.36 * r], body);
    B(body, [-0.96, -0.13, 0.96, -0.13, 0.62, 0.02, 0.26, 0.12, -0.26, 0.12, -0.62, 0.02]);
    for (n = M.min(7, M.max(2, e.length)), i = 0; i < n; i++) spine(B, body, i, e[i] || 'S', c, 0.45 * r / w);
    // the scarf he has from you: two torn ends
    B(body, [-0.2, 0.02, -0.3, 0.2, -0.66, 0.24 + c * 0.012, -1.08, 0.16 + c * 0.03, -0.7, 0.13 + c * 0.012]); B(body, [-0.2, 0.1, -0.24, 0.26, -0.5, 0.36 + c * 0.012, -0.86, 0.38 + c * 0.02, -0.5, 0.25 + c * 0.01]);
    // the cowl, cut out of the shoulders; the dark in it, the mask
    P.poly(T([-0.52, -0.2, 0.52, -0.2, 0.45, 0.14, 0.3, 0.42, 0.06, 0.62, -0.3, 0.42, -0.45, 0.14]), field);
    q = T([-0.49, -0.19, 0.49, -0.19]); P.line(q[0], q[1], cx - 0.42 * r, ny - 0.62 * r, 3, field); P.line(q[2], q[3], cx + 0.42 * r, ny - 0.62 * r, 3, field);      // its two edges run on into the cloak
    P.poly(T([-0.46, -0.2, 0, -0.27, 0.46, -0.2, 0.39, 0.12, 0.26, 0.4, 0.05, 0.6, -0.26, 0.4, -0.39, 0.12]), body);
    P.poly(T([-0.16, -0.12, 0.16, -0.12, 0.26, 0.12, 0.2, 0.36, 0.03, 0.49, -0.2, 0.36, -0.26, 0.12]), field);
    for (q = [], i = 0; i < MASK.length; i++) { if (M.abs(MASK[i][0]) > 0.7) q.push(MASK[i][0] * 0.245, 0.15 + (MASK[i][1] + (MASK[i][0] > 0 ? 0.12 : -0.12)) * 0.25, MASK[i][0] * 0.245, 0.15 + (MASK[i][1] - (MASK[i][0] > 0 ? 0.12 : -0.12)) * 0.25); else q.push(MASK[i][0] * 0.25, 0.15 + MASK[i][1] * 0.25); }
    P.poly(T(q), C.white);
    for (n = M.min(6, o.fights || 0), i = 0; i < n; i++) { q = T([CRACK[i][0] * 0.25, 0.15 + CRACK[i][1] * 0.25, CRACK[i + 1][0] * 0.25, 0.15 + CRACK[i + 1][1] * 0.25]); P.line(q[0], q[1], q[2], q[3], i < n - 2 ? 2 : 1, field); }
  }
  function blade(P, G, a, body, field) {
    var hx = 24, hy = G.y0 + 8, d = a.b * DEG, l = G.W - 36, cs = M.cos(d), sn = M.sin(d), tx, ty;
    if (a.up) { tx = 68; ty = G.line - 24; d = M.atan2(hy - ty, tx - hx); l = M.sqrt((hy - ty) * (hy - ty) + (tx - hx) * (tx - hx)); cs = M.cos(d); sn = M.sin(d); }
    tx = hx + cs * l; ty = hy - sn * l;
    function bl(e, col) { P.poly([hx - sn * e, hy - cs * e, tx - cs * 10 - sn * e, ty + sn * 10 - cs * e, tx + cs * (e - 2) + sn * e, ty - sn * (e - 2) + cs * e, hx + sn * e, hy + cs * e], col); }
    bl(4.5, C.ink); bl(2.5, C.white);
    P.poly([hx - cs * 15 - 7, hy + sn * 15 - 7, hx, hy - 9, hx, hy + 9, hx - 14, hy + 9], field);
    P.line(hx - cs * 17, hy + sn * 17, hx, hy, 4, C.white);
    P.poly([hx - cs * 9 - 6, hy + sn * 9 - 5, hx - cs * 9 + 5, hy + sn * 9 - 6, hx + 3, hy + 5, hx + 12, hy + 18, hx - 12, hy + 18, hx - cs * 9 - 7, hy + sn * 9 + 4], body);   // his fist, and the arm that comes to it
    P.line(hx - sn * 7, hy - cs * 7, hx + sn * 7, hy + cs * 7, 3, C.white);
  }
  var WORD = [['R', 7, 35], ['I', 46, 13], ['V', 62, 42], ['A', 96, 42], ['L', 143, 29]];
  function word(P, G, n, drop, field) {
    for (var i = 0; i < n; i++) letter(P, WORD[i][0], WORD[i][1], G.line + 4 + (i === n - 1 ? drop : 0), WORD[i][2], G.lh, 13, C.paper, field);
  }
  function small(P, G, n) {
    var u = M.min(30, M.floor((G.line - 20) / 2)), y1 = G.line - 8 - u, y0 = y1 - 4 - u;
    if (n > 0) [['S', 0, 18], ['H', 21, 18], ['O', 42, 18], ['W', 63, 27]].forEach(function (e) { letter(P, e[0], 82 + e[1], y0, e[2], u, 6, C.ink, C.paper); });
    if (n > 1) [['M', 0, 23], ['E', 26, 13]].forEach(function (e) { letter(P, e[0], 82 + e[1], y1, e[2], u, 6, C.ink, C.paper); });
    if (n > 2) [['M', 47, 23], ['Y', 72, 18]].forEach(function (e) { letter(P, e[0], 82 + e[1], y1, e[2], u, 6, C.ink, C.paper); });
  }
  // s: { line: 0..1 how far the cut has come, ink: the world below is there, word: 0..5 letters, drop, small: 0..3, he: 0 | 1 | 2 (2 = the one drawing with red and ink changed over), you: {..}, him: {..} }
  function paint(P, W, H, s, o) {
    var G = layout(W, H), field = s.he === 2 ? C.red : C.ink, body = s.he === 2 ? C.ink : C.red;
    P.px.fill(C.paper);
    if (s.ink) P.rect(0, G.line, W, H - G.line, field); else if (s.line) P.rect(0, G.line, M.round(W * s.line), 3, C.ink);
    if (s.he) him(P, G, s.him, o, body, field);
    word(P, G, s.word, s.drop, field);
    small(P, G, s.small);
    you(P, G, s.you);
    if (s.he) blade(P, G, s.him, body, field);
  }

  // ------------------------------------------------------------------ time. Every entry is a drawing that is held until the next one
  var IN = [[0, {}], [0.4, { line: 0.35 }], [0.47, { line: 1 }], [0.7, { ink: 1 }], [0.95, { word: 1, drop: 7 }], [1.02, { word: 2 }], [1.09, { word: 3 }], [1.16, { word: 4 }], [1.23, { word: 5 }], [1.3, { drop: 0 }],
    [1.5, { small: 1 }], [1.66, { small: 2 }], [1.82, { small: 3 }], [2.2, { he: 2 }], [2.3, { he: 1 }]];
  var LOOP = 15, FROM = 3, YOU = [[0, { c: 0, b: -28 }], [1.4, { c: 5 }], [1.55, { c: 9 }], [1.8, { c: 3 }], [2.1, { c: 0 }], [4.6, { b: -12 }], [4.72, { b: 14, c: 4 }], [4.95, { c: 0 }], [7.4, { b: -8 }], [7.52, { b: -28, c: -3 }], [7.8, { c: 0 }],
    [10.6, { b: 30, c: 5 }], [10.72, { b: 80, c: 8 }], [11, { c: 0 }], [12.9, { b: 20, c: 4 }], [13.02, { b: -28 }], [13.3, { c: 0 }]];
  var HIM = [[0, { c: 0, b: 0, tilt: 0, up: 0 }], [2.0, { c: 5 }], [2.15, { c: 9 }], [2.4, { c: 3 }], [2.7, { c: 0 }], [5.3, { b: -4 }], [5.42, { b: -8, c: 5 }], [5.7, { c: 0 }],          // a beat late
    [8.6, { tilt: -5 }], [8.75, { tilt: -13 }],                                                                                                                                         // you have lowered yours. He has not: he looks at you
    [9.6, { b: 24, c: -5 }], [9.68, { up: 1, b: 0, c: 8 }], [9.95, { c: 0 }], [12.0, { up: 0, b: 24 }], [12.08, { b: 0, c: 5 }], [12.4, { c: 0, tilt: -5 }], [12.55, { tilt: 0 }]];        // first: his blade comes up through the line, and it is you who follows
  function pick(L, t, into) { for (var i = 0; i < L.length && L[i][0] <= t + 1e-6; i++) for (var k in L[i][1]) into[k] = L[i][1][k]; return i; }
  function state(t) {
    var s = { line: 0, ink: 0, word: 0, drop: 0, small: 0, he: 0, you: {}, him: {} }, u = t < FROM ? 0 : (t - FROM) % LOOP;
    s.key = pick(IN, t, s) + ':' + pick(YOU, u, s.you) + ':' + pick(HIM, u, s.him); return s;
  }

  var ras = null, last = '', canvas = null, img = null;
  function frame(W, H, t, o) {
    var s = state(t || 0), k; o = o || {}; k = W + 'x' + H + ':' + s.key + ':' + (o.fights || 0) + ':' + (o.endings || []).join('');
    if (k === last) return { px: ras.px, W: W, H: H, rgb: RGB, fresh: false };
    if (!ras || ras.W !== W || ras.H !== H) { ras = R.Beats.raster(W, H); canvas = null; }
    paint(ras, W, H, s, o); last = k; return { px: ras.px, W: W, H: H, rgb: RGB, fresh: true };
  }
  function draw(g, W, H, t, o) {
    var f = frame(W, H, t, o), d, j, c, cg;
    if (!canvas) { canvas = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(W, H) : document.createElement('canvas'); canvas.width = W; canvas.height = H; img = canvas.getContext('2d').createImageData(W, H); f.fresh = true; }
    if (f.fresh) { cg = canvas.getContext('2d'); d = img.data; for (j = 0; j < f.px.length; j++) { c = RGB[f.px[j]]; d[j * 4] = c[0]; d[j * 4 + 1] = c[1]; d[j * 4 + 2] = c[2]; d[j * 4 + 3] = 255; } cg.putImageData(img, 0, 0); }
    g.drawImage(canvas, 0, 0);
  }
  R.Beats.title = { draw: draw, frame: frame, entrance: 2.4, loop: LOOP, cues: [{ t: 0.4, name: 'cut' }, { t: 0.95, name: 'word' }, { t: 2.2, name: 'land' }] };
})(globalThis.RIVAL = globalThis.RIVAL || {});
