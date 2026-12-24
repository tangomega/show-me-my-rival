// SHOW ME MY RIVAL - the seventh fight, place 3: THE THIEF (ART7.md). There is a place cut out for you.
//
// A bare wood, a floor laid in it, two flat darks and nothing else. Things have been taken out of this world and the holes are
// still there: paper-sharp, a plain white in them and nothing behind. Their light lies on the floor in exactly their shape.
// A flight of stairs as big as a house (its rail still stands), one half of a chair, the moon. And one hole has the player's
// hood, cloak and sword. It is never seen to move; after each jump of k (six of them) it is nearer, in the stance the player
// took last, and more of the wood has been taken out.
//
// Everything is painted at one pixel to a unit, by hand: lists of corners, whole numbers, slopes of 1:1, 2:1, 3:1.
// The eye stands 50 units above the floor: a thing whose foot is on row y has the parallax 1 + y / 50, and a point of the floor
// at that row the same. So one canvas and one sheared drawImage put a light exactly where it lies, for every camera.
//   THING  { p parallax, x its foot in the picture at camera 0, y row of its foot (standing things: worked out), w, h, at / to: the steps
//            it is there, d(g) draws it black on nothing, 0 0 = the foot in the middle, up is minus, real(g): what was left of it }
// Once, at the third jump, something goes by behind the world, very slowly. It is seen only where there is a hole.
// o.k 0..1.  o.last 'S' 'G' 'F' or nothing: his stance.  o.held: the moon is gone, and that move was cut out in its place.
(function (R) {
  'use strict';
  var M = Math, min = M.min, max = M.max, floor = M.floor, abs = M.abs;
  var Z = R.Art.paint7, Q = R.Pal.R7, EYE = 50, A = null, hex = R.Pal.hex, rgb = R.Pal.rgb;
  var GROUND = Q.wood[0], AIR = Q.wood[1], BEAM = Q.wood[2], PAPER = Q.bone[5], EDGE = Q.wood[4], LIT = [Q.wood[2], Q.wood[3], Q.wood[4]];
  function foot(p) { return M.round(-EYE * (1 - p)); }
  function canvas(w, h) { var c = document.createElement('canvas'); c.width = M.ceil(w); c.height = M.ceil(h); return c; }

  // ---------------------------------------------------------------------------------------------- the shapes of things
  function form(g, q) { var i; g.beginPath(); g.moveTo(q[0], q[1]); for (i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); g.fill(); }
  function box(g, x, y, w, h) { g.fillRect(x, y, w, h); }
  function round(g, x, y, r, e) { g.beginPath(); g.ellipse(x, y, r, e || r, 0, 0, 7); g.fill(); }
  function cut(g, f) { g.save(); g.globalCompositeOperation = 'destination-out'; f(g); g.restore(); }      // paper that was left
  // a tree of the wood: a mast that goes up out of the picture, w wide, bent at two places, and a few boughs, each a list of corners
  function tree(w, b1, b2, boughs) {
    return function (g) {
      var i, a = w >> 1, b = w - a; form(g, [-a - 4, 0, -a - 1, -5, -a, -14, -a + b1, -62, -a + b1 + b2 + 1, -110, -a + b1 + 1, -150, b + b1 - 1, -150, b + b1 + b2 - 1, -110, b + b1, -62, b, -14, b + 1, -5, b + 5, 0]);
      for (i = 0; i < boughs.length; i++) form(g, boughs[i]);
    };
  }
  function chair(g) {                                                 // turned a little to the right
    box(g, -13, -48, 3, 50); box(g, 2, -48, 3, 48); box(g, -13, -48, 18, 5); box(g, -10, -37, 12, 3); form(g, [-13, -24, 5, -24, 12, -18, 12, -15, -6, -15, -13, -21]); box(g, -6, -16, 3, 21); box(g, 9, -16, 3, 21);
  }
  function form0(g, q) { var i; g.moveTo(q[0], q[1]); for (i = 2; i < q.length; i += 2) g.lineTo(q[i], q[i + 1]); g.closePath(); }
  function side(a) { return function (g) { g.beginPath(); if (a) form0(g, [40, -60, 1, -60, -4, 10, 40, 10]); else form0(g, [-40, -60, 1, -60, -4, 10, -40, 10]); g.clip(); chair(g); }; }
  var SA = 18, SB = 15, SN = 11;                                      // stairs as big as a house
  function stairs(g) {
    var i, q = []; g.translate(-SN * SA / 2, 0);
    for (i = 0; i < SN; i++) q.push(i * SA, -i * SB, i * SA, -(i + 1) * SB); q.push(SN * SA, -SN * SB, SN * SA, -SN * SB + 21, SA, 0); form(g, q);
  }
  function rail(g) {
    var i; g.translate(-SN * SA / 2, 0);
    for (i = 0; i < SN; i += 2) box(g, i * SA + 7, -(i + 1) * SB - 30, 2, 30); form(g, [4, -SB - 27, SN * SA, -SN * SB - 27 - 3, SN * SA, -SN * SB - 23 - 3, 4, -SB - 23]); box(g, 5, -SB - 34, 5, 34); box(g, 4, -SB - 36, 7, 3);
  }
  function moon(r) { return function (g) { round(g, 0, 0, r); }; }
  var SIGN = {                                                        // the same place in the sky, for a move he holds
    S: function (g) { g.rotate(M.PI / 4); form(g, [-2, 6, -2, -17, 0, -21, 2, -17, 2, 6]); box(g, -7, 6, 14, 3); box(g, -1, 9, 3, 7); round(g, 0.5, 17, 2.5); },
    G: function (g) { form(g, [-13, -15, 13, -15, 13, 0, 9, 8, 0, 17, -9, 8, -13, 0]); cut(g, function () { box(g, 0, -15, 1, 32); }); },
    F: function (g) { round(g, 0, 0, 15); cut(g, function () { round(g, 7, -2, 12); }); }
  };

  //  foot, width, two bends, boughs                                                                  the step from which it is a hole
  var WOOD = [
    [-34, 12, 2, -1, [[4, -70, 24, -90, 26, -90, 5, -62]], 4],
    [-4, 5, -2, 1, [], 9],
    [36, 5, 1, 2, [], 5],
    [72, 9, -2, 1, [[-5, -62, -19, -83, -21, -100, -19, -100, -16, -86, -5, -71], [1, -76, 13, -94, 15, -94, 3, -66]], 3],
    [110, 6, 2, -2, [[-1, -66, -9, -78, -10, -90, -8, -90, -7, -80, 0, -72], [4, -78, 12, -94, 12, -106, 14, -106, 14, -93, 5, -68], [1, -100, -10, -116, -8, -116, 2, -106]], 1],
    [168, 14, 2, -2, [[-3, -82, -22, -101, -40, -107, -40, -109, -21, -104, -14, -98, -20, -118, -18, -118, -10, -96, -3, -91], [7, -106, 24, -123, 26, -123, 8, -97]], 9],
    [200, 6, -2, 1, [[-3, -62, -13, -76, -15, -92, -13, -92, -11, -78, -3, -70], [0, -74, 10, -92, 12, -92, 2, -64]], 2],
    [226, 8, 1, 2, [[-3, -88, -15, -112, -13, -112, -2, -96]], 4]
  ];
  var THING = [
    { id: 'moon', p: 0.12, x: 136, y: -114, w: 34, h: 34, dy: 17, to: 3, d: moon(14) },
    { id: 'moon', p: 0.12, x: 136, y: -114, w: 48, h: 48, dy: 24, at: 4, to: 4, d: moon(22) },       // somebody went on cutting
    { id: 'moon', p: 0.12, x: 136, y: -114, w: 72, h: 72, dy: 36, at: 5, d: moon(34) },
    { id: 'stairs', p: 0.42, x: 22, w: SN * SA + 4, h: SN * SB + 3, d: stairs, reach: 34, lit: 1, real: rail, rh: 40 },
    { id: 'half', p: 0.66, x: 14, w: 30, h: 50, dy: 5, to: 2, d: side(1), reach: 30, lit: 1, real: side(0) }
  ];
  WOOD.forEach(function (w) { THING.push({ id: 'tree', p: 0.24, x: w[0], w: 84, h: 152, dy: 2, at: w[5], d: tree(w[1], w[2], w[3], w[4]), reach: 6, lit: 0 }); });
  var MOON = THING[0], CHAIR = THING[4];

  // ---------------------------------------------------------------------------------------------- cutting
  // a drawing -> a mask, one pixel to a unit, with a hard edge
  function mask(w, h, dy, d) {
    var c = canvas(w, h), g = c.getContext('2d', { willReadFrequently: true }), W = c.width, H = c.height, o = new Uint8Array(W * H), q, i, n;
    g.translate(w / 2, h - dy); g.fillStyle = '#000'; d(g); q = g.getImageData(0, 0, W, H).data;
    for (i = 0, n = o.length; i < n; i++) o[i] = q[i * 4 + 3] > 120 ? 1 : 0; return { d: o, w: W, h: H, ox: -w / 2, oy: dy - h };
  }
  function flat(m, f) {                                               // a mask -> a canvas; f(x, y, i) = the colour
    var c = canvas(m.w, m.h), g = c.getContext('2d'), id = g.createImageData(m.w, m.h), d = id.data, x, y, i = 0, n;
    for (y = 0; y < m.h; y++) for (x = 0; x < m.w; x++, i++) if (m.d[i]) { n = rgb[typeof f === 'function' ? f(x, y, i) : f]; d[i * 4] = n[0]; d[i * 4 + 1] = n[1]; d[i * 4 + 2] = n[2]; d[i * 4 + 3] = 255; }
    g.putImageData(id, 0, 0); return c;
  }
  // the hole: white, and one pixel of the thickness of the world, on the side that the eye can see (side -1 left, 1 right, 0 none)
  function hole(m, sd, white, edge) {
    var D = m.d, W = m.w;
    return flat(m, function (x, y, i) { return x + sd < 0 || x + sd >= W || !D[i + sd] || !y || !D[i - W] ? edge || EDGE : white; });
  }
  // two pixels of dark all round, so that a hole in front of a hole is still a hole
  function ring(m) {
    var W = m.w + 4, H = m.h + 4, o = new Uint8Array(W * H), x, y, a, b; for (y = 0; y < m.h; y++) for (x = 0; x < m.w; x++) if (m.d[y * m.w + x]) for (b = 0; b < 5; b++) for (a = 0; a < 5; a++) if ((a & 3 || b & 3) && y + b < H - 4) o[(y + b) * W + x + a] = 1;
    return flat({ d: o, w: W, h: H }, GROUND);
  }
  // its light on the floor. p: parallax of the hole, lift: how far its foot hangs over the floor, y1: the row where the top of it falls
  function* shed(m, p, lift, y1, col, out) {
    var y0 = foot(p), z0 = 1 / p, z1 = 1 / (1 + y1 / EYE), H = m.h + lift, wide = m.w / 2 + 3, y, x, z, t, pr, w = 0, k, v, l, id, d, g, sx, sy, n = rgb[col], i;
    for (y = y0; y <= y1; y++) w = max(w, wide / p * (1 + y / EYE)); w = M.ceil(w); l = canvas(w * 2, (y1 - y0) * 2); g = l.getContext('2d'); id = g.createImageData(l.width, l.height); d = id.data;
    for (k = 0; k < l.height; k++) {
      y = y0 + (k + 0.5) / 2; pr = 1 + y / EYE; z = 1 / pr; t = (z0 - z) / (z0 - z1); v = p / pr; if (k % 16 === 15) yield; sy = floor(-t * H + lift - m.oy); if (sy < 0 || sy >= m.h) continue;
      for (x = 0; x < l.width; x++) { sx = floor((x - w + 0.5) * v - m.ox); if (sx < 0 || sx >= m.w || !m.d[sy * m.w + sx]) continue; i = (k * l.width + x) * 4; d[i] = n[0]; d[i + 1] = n[1]; d[i + 2] = n[2]; d[i + 3] = 255; }
    }
    g.putImageData(id, 0, 0); out.s = { cv: l, x: -w, y: y0, w: w * 2, h: y1 - y0 };
  }

  // the player, cut out: his own body (body7_ash.js) in the four ways he stands, at the six sizes he has come to.
  // The dark inside his hood was not taken: that is how one knows him
  var NEAR = [0.5, 0.58, 0.66, 0.76, 0.88, 1], POSE = { '': ['idle', 0], S: ['tell_S', 3], G: ['tell_G', 3], F: ['tell_F', 3] };
  function body(s) { var q = POSE[s]; return R.Art.frameImg('ash7', q[0], q[1]); }
  // the pieces of value v: the largest stays, of the others those under `least` pixels become `to` (least 1: all of them)
  function piece(o, w, v, least, to) {
    var seen = new Uint8Array(o.length), all = [], best = 0, i, j, q, n, k; for (i = 0; i < o.length; i++) if (o[i] === v && !seen[i]) { q = [i]; seen[i] = 1; for (j = 0; j < q.length; j++) for (k = 0; k < 4; k++) { n = q[j] + [1, -1, w, -w][k]; if (n >= 0 && n < o.length && o[n] === v && !seen[n]) { seen[n] = 1; q.push(n); } } all.push(q); if (q.length > all[best].length) best = all.length - 1; }
    all.forEach(function (q, i) { if (i !== best && (least === 1 || q.length < least)) q.forEach(function (n) { o[n] = to; }); });
  }
  function* shrink(f, s, n0) {
    var x0 = floor(f.ox / 2 * s) - 1, y0 = floor(f.oy / 2 * s) - 1, w = M.ceil(f.w / 2 * s) + 3, h = M.ceil(f.h / 2 * s) + 3, o = new Uint8Array(w * h), x, y, a, b, n, X, Y, c, dk, st, a0 = Q.night[0], hy = -44 * s;
    for (y = 0; y < h; y++) { if (y % 6 === 5) yield; for (x = 0; x < w; x++) {
      n = dk = st = 0;
      for (b = 0; b < 4; b++) for (a = 0; a < 4; a++) { X = floor((x0 + x + (a + 0.5) / 4) / s * 2 - f.ox); Y = floor((y0 + y + (b + 0.5) / 4) / s * 2 - f.oy); if (X < 0 || Y < 0 || X >= f.w || Y >= f.h) continue; c = f.d[Y * f.w + X]; if (!c || c === Q.bone[5]) continue; n++; if (c === a0) dk++; if (c > Q.steel[1] && c <= Q.steel[5]) st++; }
      if (n > n0 || st > 3) o[y * w + x] = dk > 7 && y0 + y < -23 * s ? 2 : 1;
    } }
    yield;
    // only the one dark place under the hood: the largest, with a whole rim around it. Everything else is filled, or the hole has a face
    for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { a = y * w + x; if (o[a] === 2 && !(o[a - 1] && o[a + 1] && o[a - w] && o[a + w] && o[a + 1 - w] && o[a + 1 + w])) o[a] = 3; }
    piece(o, w, 2, 1, 1); yield;
    for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { a = y * w + x; if (o[a] !== 2 && (o[a - 1] === 2) + (o[a + 1] === 2) + (o[a - w] === 2) + (o[a + w] === 2) > 2) o[a] = 2; }      // no eye in it either
    piece(o, w, 0, 4, 1); yield; for (a = 0; a < w * h; a++) o[a] = o[a] === 2 || !o[a] ? 0 : 1; piece(o, w, 1, 8, 0); yield;
    return { d: o, w: w, h: h, ox: x0, oy: y0 };
  }

  // ---------------------------------------------------------------------------------------------- the floor
  // what lies on the floor is one canvas, straight from above the vanishing point, and sheared to the camera
  function laid(col) {
    var c = canvas(540, 196), g = c.getContext('2d'), y, k, p, x; g.fillStyle = hex[col];
    for (y = 60; y < 196; y++) { p = (y + 0.5) / 100; for (k = -5; k < 6; k++) { x = M.round(270 + (k + 0.5) * 52 * p); if (y > (k & 1 ? 76 : 100)) g.fillRect(x, y, max(1, M.round(abs(k + 0.5) * 0.8)), 1); } }
    for (k = -5; k < 5; k++) { p = [1.02, 1.34, 0.86, 1.46, 0.94, 1.22][(k + 6) % 6]; y = M.round(EYE * p); x = M.round(270 + (k + 0.5) * 52 * p); g.fillRect(x, y * 2, M.round(52 * p), 2); }
    return c;
  }

  // ---------------------------------------------------------------------------------------------- build
  function setup() { A = { fr: 0, seen: 0, step: -1, last: '', X: 90, dir: 1, h: {}, me: {}, st: null, look: null, floor: null, by: -1, t: 0 }; }
  THING.sort(function (a, b) { return a.p - b.p; });
  // Every step is one small piece of work: see warm() in paint7.js
  function* paint() {
    var i, q, m, s, f; setup(); A.floor = laid(AIR); yield;
    for (i = 0; i < THING.length; i++) {
      q = THING[i]; if (q.y === undefined) q.y = foot(q.p);
      if (q.real) { m = mask(q.w, q.h + (q.rh || 0), q.dy || 0, q.real); q.rs = flat(m, (function (m) { return function (x, y, i) { return !x || !m.d[i - 1] ? Q.wood[3] : Q.wood[2]; }; })(m)); yield; }
      m = mask(q.w, q.h, q.dy || 0, q.d); if (q.id === 'tree') q.rs = flat(m, GROUND);
      q.cv = q.id === 'tree' || q.id === 'moon' ? [flat(m, PAPER)] : [hole(m, -1, PAPER), hole(m, 1, PAPER)]; if (q.cv.length > 1) q.ring = ring(m);
      if (q.id !== 'tree') { q.tmp = canvas(m.w, m.h); q.tg = q.tmp.getContext('2d'); } yield;
      if (q.reach) yield* shed(m, q.p, 0, q.reach, LIT[q.lit], q); yield;
    }
    for (s in SIGN) { f = { S: Q.cloth[4], G: Q.steel[2], F: Q.violet[4] }[s]; m = mask(48, 48, 24, SIGN[s]); A.h[s] = { m: m, cv: flat(m, f) }; } yield;
    for (s in POSE) { q = POSE[s]; if (!Z.hurry && R.Art.soon7) while (!R.Art.soon7('ash7', q[0], q[1], '', 0.5, 1)) yield; f = body(s); A.me[s] = []; yield; for (i = 0; i < 6; i++) { m = yield* shrink(f, NEAR[i], 6); q = A.me[s][i] = { m: m, cv: i < 2 ? [flat(m, PAPER), flat(m, PAPER)] : [hole(m, -1, PAPER), hole(m, 1, PAPER)] }; yield; yield* shed(m, NEAR[i], 0, [2, 8, 14, 20, 28, 34][i], LIT[2], q); yield; } }
  }

  // ---------------------------------------------------------------------------------------------- draw
  function light(g, s, X, p, cx, fy, dir) {                           // one light, sheared to where the eye is
    var w = (X - 90) / p - cx; g.save(); g.transform(dir || 1, 0, w / EYE, 1, 90 + w, fy); g.drawImage(s.cv, s.x, s.y, s.w, s.h); g.restore();
  }
  function put(g, cv, x, y) { g.drawImage(cv, Z.half(x), Z.half(y), cv.width, cv.height); }
  function there(q, n) { return n >= (q.at || 0) && n <= (q.to === undefined ? 9 : q.to); }
  // where it stands now: first between the two, then at his back. Only ever called when it may change
  function stand(n, cx, l) {
    var s = A.st, px = s ? s.p.x - cx : 40, rx = s ? s.r.x - cx : 130, d = rx < px ? -1 : 1, p = NEAR[n], x, i;
    x = n < 3 ? M.round((px + rx) / 2 + (px + d * 30 - (px + rx) / 2) * n / 2) : px - d * [0, 0, 0, 25, 26, 27][n]; i = CHAIR.x - cx * CHAIR.p; if (n < 3 && abs(x - i) < 30) x = i + (x < i ? -30 : 30); A.step = n; A.last = l;      // not behind the chair
    A.dir = d; A.X = x + cx * p;
  }
  // Something goes by, behind the world. How large it is one learns from how long it takes: a shoulder, a hood, and long after it a straight line
  function passing(q, m, x, y) {
    var g = q.tg, s = 10 - (A.t - A.by) * 5; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'copy'; g.drawImage(m, 0, 0); g.globalCompositeOperation = 'source-atop';
    g.setTransform(1, 0, 0, 1, -M.round(x), -M.round(y)); g.translate(M.round(200 + s), 0); g.fillStyle = hex[Q.wood[4]]; form(g, [0, 140, 6, 92, 22, 70, 44, 58, 52, 34, 66, 14, 84, 4, 100, 8, 112, 26, 114, 46, 128, 62, 160, 78, 176, 140]); form(g, [186, 150, 262, -30, 266, -30, 190, 150]); return q.tmp;
  }
  function me(g, n, l, cx, fy) { var q = A.me[l][n], x = A.X - cx * NEAR[n]; g.save(); g.translate(Z.half(x), fy + foot(NEAR[n])); g.scale(A.dir, 1); g.drawImage(q.cv[x * A.dir < 90 * A.dir ? 0 : 1], q.m.ox, q.m.oy); g.restore(); }
  function things(g, n, l, cx, fy, held, p0, p1) {
    var i, q, x, y, c, done = !(NEAR[n] >= p0 && NEAR[n] < p1), h = A.h[held];
    for (i = 0; i < THING.length; i++) {
      q = THING[i]; if (q.p < p0 || q.p >= p1) continue; if (!done && q.p > NEAR[n]) { me(g, n, l, cx, fy); done = true; }
      if (q.id === 'moon' && h) { if (q === MOON) put(g, h.cv, q.x - cx * q.p + h.m.ox, fy + q.y + h.m.oy); continue; }
      x = q.x - cx * q.p - q.w / 2; if (x + q.w < 0 || x > 180) continue; y = fy + q.y + (q.dy || 0) - q.h;
      if (there(q, n)) { c = q.cv[q.cv.length > 1 && x + q.w / 2 > 90 ? 1 : 0]; if (q.tg && A.by >= 0) c = passing(q, c, x, y); if (q.ring) put(g, q.ring, x - 2, y - 2); put(g, c, x, y); if (q.rs && q.id !== 'tree') put(g, q.rs, x, y - (q.rh || 0)); }
      else if (q.id === 'tree') put(g, q.rs, x, y);
    }
    if (!done) me(g, n, l, cx, fy);
  }
  // The light of the moon always lies where he stands: one flat slanted shape with two straight edges, from the top of the picture to his feet. While blades move
  // the lens takes the place down two tones, so the shape is painted two tones up: he is never dark on dark
  function shaft(g, cx, fy, y0, y1) {
    var s = A.st, k = A.look ? A.look.dim : 0, x, y, m, b, e; if (!s) return; x = M.round((s.r.x - cx) / 2) * 2; m = MOON.x - cx * MOON.p; b = m - x; b = (b < 0 ? -1 : 1) / (abs(b) < 44 ? 6 : 4);
    g.fillStyle = hex[k > 0.5 ? Q.wood[4] : k > 0.17 ? Q.wood[3] : BEAM];
    for (y = y1; y > y0; y = e) { e = max(y0, fy + 5 - (floor((fy + 5 - y) * abs(b) + 0.001) + 1) / abs(b)); g.fillRect(x - 31 + (b < 0 ? -1 : 1) * floor((fy + 5 - y) * abs(b) + 0.001), e, 62, y - e); }
  }
  function cuts(g, n, cx, fy) { for (var i = 0, q, x; i < THING.length; i++) { q = THING[i]; x = q.x - cx * q.p - q.w / 2; if (q.id === 'tree' && there(q, n) && x + q.w > 0 && x < 180) put(g, q.cv[0], x, fy + q.y + (q.dy || 0) - q.h); } }      // a tree that was taken out stays white, light or no light
  function back(g, t, cx, fy, o) {
    var n = min(5, floor(Z.cl(o.k || 0) * 6 + 0.001)), l = POSE[o.last] ? o.last : '', i, q, x;
    if (n < A.step || t < A.t) A.by = -1; if (n > 1 && A.by === -1) A.by = -2 - t; if (A.by < -1 && t > 6 - A.by - 2) A.by = t; if (A.by >= 0 && t - A.by > 100) A.by = -1e9; A.t = t;
    if (n !== A.step || l !== A.last) stand(n, cx, l); x = A.X - cx * NEAR[n]; if (x < -30 || x > 210 || A.fr - A.seen > 1) stand(n, cx, l); A.seen = A.fr;      // out of the picture, or behind the drawing of a blow: nobody saw it go
    g.imageSmoothingEnabled = false; g.fillStyle = hex[AIR]; g.fillRect(0, 0, 180, fy - EYE);
    things(g, n, l, cx, fy, o.held, 0.13, 0.25); shaft(g, cx, fy, 0, fy - EYE); cuts(g, n, cx, fy); things(g, n, l, cx, fy, o.held, 0, 0.13);      // the moon was cut out last: no branch bites it
    g.fillStyle = hex[GROUND]; g.fillRect(0, fy - EYE, 180, 100);
    g.save(); g.transform(1, 0, -cx / EYE, 1, -cx, fy); g.drawImage(A.floor, -180, -EYE, 540, 98); g.restore();
    shaft(g, cx, fy, fy - EYE, fy + 5);
    for (i = 0; i < THING.length; i++) { q = THING[i]; if (q.s && there(q, n)) light(g, q.s, q.x, q.p, cx, fy, 1); }
    light(g, A.me[l][n].s, A.X, NEAR[n], cx, fy, A.dir);
    things(g, n, l, cx, fy, o.held, 0.25, 9);
  }
  R.Art.PLACE7[3] = { pals: [PAL], build: paint, back: back };

  // ---------------------------------------------------------------------------------------------- light
  // No lamps: here light is only what comes through a hole, and that is painted. The place at rest is dimmed a quarter, so it is lit a quarter over.
  var PAL = [].concat(
    Q.wood, Q.bone[1], Q.bone[2], Q.bone[3], Q.bone[5], Q.night[0], Q.night[3], Q.steel[1], Q.steel[2], Q.steel[3],
    Q.cloth[1], Q.cloth[2], Q.cloth[3], Q.cloth[4], Q.cloth[5], Q.gold[1], Q.gold[2], Q.gold[3], Q.gold[4], Q.violet[2], Q.violet[4]);
  R.Art.LOOK7[3] = function (q, t, cx, fy, o, st) {
    var f = o.flash || 0; if (A && st) { A.st = st; A.look = q; A.fr++; }
    q.pal = PAL; q.amb = [1.28 + f * 0.2, 1.26 + f * 0.2, 1.22 + f * 0.2]; q.body = [1.02, 0.98, 0.94]; q.sky = [0.7, 0.62, 0.5];
    q.con = 1;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
