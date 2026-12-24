// SHOW ME MY RIVAL - THE FIGURE (k12), the Rival on the Page: as a child draws a person. A round head, a coat that is one red triangle, coloured in too quickly, arms and
// legs of a single line, three fingers. You are the only one on the sheet who was drawn by somebody that knew how.
// What is wrong with him: the head is a disc, and the face is drawn on the paper's side of it. However he turns, it looks out at the one who holds the pencil.
// Drawn on the grid that is shown (px). See ART7.md, "Bodies".
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, N = P7.night, CL = P7.cloth, B = P7.bone, S = P7.steel, RAD = M.PI / 180;
  // Nine colours: night 0, 2, 4; cloth 2, 3, 4; bone 5, 3; steel 3
  var PAPER = B[5], INK = N[2], COAT = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0], HEM = [0, 0], D0 = 1;
  function crayon(x, y, X, Y) { var k = M.floor((X + Y) / D0), b = M.floor(k / 5); return k % 5 === 4 && (Y + b * 5) % 9 < 5 ? PAPER : b % 3 ? CL[3] : CL[4]; }      // broad slanting strokes with the paper between them; they do not move with him
  function coat(K) {
    var U = K.U, q = K.hemc, n = q.N * 2 - 2, hx = (q.x[n] + q.x[n + 1]) / 2, hy = (q.y[n] + q.y[n + 1]) / 2, w = 11, a = M.atan2(K.neck[1] - hy, K.neck[0] - hx), px = -M.sin(a) * w, py = M.cos(a) * w;
    COAT[0] = K.neck[0] - U[0] * 0.4 - 1.4; COAT[1] = K.neck[1] - U[1] * 0.4; COAT[2] = COAT[0] + 2.8; COAT[3] = COAT[1]; COAT[4] = hx - px; COAT[5] = M.max(1, hy - py); COAT[6] = hx; COAT[7] = M.max(0.4, hy - 1); COAT[8] = hx + px; COAT[9] = M.max(1, hy + py);
    if (COAT[4] < COAT[8]) { px = COAT[4]; py = COAT[5]; COAT[4] = COAT[8]; COAT[5] = COAT[9]; COAT[8] = px; COAT[9] = py; }
    D0 = C.D; C.next(); C.poly(COAT, crayon, 0, 0, 0); 
    C.line(K.mid[0], K.mid[1] + 2, K.mid[0], K.mid[1] + 1, INK, 2); C.line(K.mid[0], K.mid[1] - 5, K.mid[0], K.mid[1] - 6, INK, 2);      // two buttons
  }
  function limb(a, b, c, far) { var k = far ? N[4] : INK; C.next(); C.line(a[0], a[1], b[0], b[1], k, 2); C.line(b[0], b[1], c[0], c[1], k, 2); }
  function fingers(h, e, far) { var a = M.atan2(h[1] - e[1], h[0] - e[0]), i; for (i = -1; i < 2; i++) C.line(h[0], h[1], h[0] + M.cos(a + i * 0.7) * 3.6, h[1] + M.sin(a + i * 0.7) * 3.6, far ? N[4] : INK); }
  function arm(K, far) { limb(far ? K.shF : K.sh, far ? K.elF : K.el, far ? K.handF : K.hand, far); if (far || K.fg > 1.5) fingers(far ? K.handF : K.hand, far ? K.elF : K.el, far); }
  function leg(K, far) { var f = far ? K.ftF : K.ft; limb(far ? K.hipF : K.hipN, far ? K.knF : K.kn, f, far); C.line(f[0], M.max(0.4, f[1]), f[0] + 4.4, M.max(0.4, f[1]), far ? N[4] : INK, 2); }
  // ---------------------------------------------------------------- the head: a disc, two dots, one line for a mouth, and hair like a scribble. Set down by hand at two sizes
  var FW = 40, FB = new Uint8Array(FW * FW), fw = 0;
  function put(x, y, c) { x = M.round(x); y = M.round(y); if (x >= 0 && y >= 0 && x < fw && y < fw) FB[y * fw + x] = c; }
  function face(D, bare, wide) {
    var x, y, r = fw / 2, u, v, t = M.max(1, M.round(0.7 * D)), k; FB.fill(0);
    for (y = 0; y < fw; y++) for (x = 0; x < fw; x++) { u = x + 0.5 - r; v = y + 0.5 - r; k = u * u + v * v; if (k < (r - 0.2) * (r - 0.2)) FB[y * fw + x] = k > (r - t) * (r - t) ? INK : PAPER; }
    for (k = 0; k < 6; k++) for (u = 0; u < 5 * D; u++) put(r + (k - 2.6) * 2 * D + (k & 1 ? u * 0.4 : -u * 0.3), u * 0.8 + (k % 3) * 0.7 * D, INK);      // the hair: six quick lines
    for (y = 0; y < t * 2; y++) for (x = 0; x < t * 2; x++) { put(r - 3 * D + x - t, fw * 0.5 + y, N[0]); put(r + 2.6 * D + x - t, fw * 0.5 + y - (wide ? 0 : t * 0.5), N[0]); }
    if (!bare) for (x = 0; x < 7 * D; x++) { u = x / (7 * D); for (k = 0; k < t; k++) put(r - 3.2 * D + x, fw * 0.74 + M.sin(u * M.PI) * (wide ? -1.2 : 1.6) * D - u * 0.8 * D + k, CL[2]); }      // a mouth that goes up at the ends
  }
  function head(K) { var D = C.D, a = C.step(K.r, 12); fw = M.min(FW, M.round(14 * D)); face(D, false, K.clip === 'hit' || K.clip === 'stagger' || K.clip === 'death' || K.clip === 'tumble' || K.clip === 'launch'); C.next(); C.stamp(FB, fw, fw, K.head[0], K.head[1], a); }
  function guard(C, K) { var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1]; C.next(); C.line(x - c * 5, y - s * 5, x, y, INK, 2); C.line(x + c * 1.6 + s * 4, y + s * 1.6 - c * 4, x + c * 1.6 - s * 4, y + s * 1.6 + c * 4, INK, 2); }
  G.body('k12', {
    px: true, from: 'rival', poses: 'rival', scale: [1.45, 1.6], face: 30, shoulder: 4, hipw: 3, drop: 4, arm: [11, 11.4], leg: [13.8, 13.8], ankle: 1, blade: 35.4, head: [7.6, 0.6], bladeu: 1.6, guard: guard, cuff: false, solid: [3, 3, 2],
    over: { idle: [                                             // both arms straight out from the shoulders, as children draw them: a figure on paper has nowhere to put its hands
      { h: [0, 16.2], n: [0, 27.6], b: 0, f: [3.4, 0], g: [-3.4, 0], a: [12, 22], e: 1, s: 62, o: [-12, 23], oe: -1, fg: 1, r: 0, y: 0 },
      { h: [0, 16.2], n: [0, 27.6], b: 0, f: [3.4, 0], g: [-3.4, 0], a: [12, 22], e: 1, s: 62, o: [-12, 23], oe: -1, fg: 1, r: 0, y: 0 }] },
    cloth: [{ id: 'hemc', chain: true, N: 5, len: 33, w: 1, ph: 0, air: 1.6, damp: 5, weight: 340, flutter: 0, mem: 0.05, solid: false, sub: 1, at: function (K, o) { o[0] = K.neck[0]; o[1] = K.neck[1] - 1; o[2] = 0; } }],
    draw: function (C, K) {
      if (!K.swN || K.sb) { arm(K, false); C.blade(K, this); } if (!K.off) arm(K, true); leg(K, true); leg(K, false); coat(K); head(K);
      if (K.off) arm(K, true); if (K.swN && !K.sb) { C.blade(K, this); arm(K, false); }
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
