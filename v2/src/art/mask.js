// SHOW ME MY RIVAL 2.0 - Mask: the one drawing of the Rival's mask, for the title, the fire, every fight and every ending.
// A blank shield: a flat brow, cheeks, a chin. No eyes, no mouth, no nose: nothing under it is human, and nothing on it pretends to be.
// What it has gone through is told by cracks, never by an expression.
//   R.Mask.shape            the outline in a square of -1..1 (x right, y up), seen from the front
//   R.Mask.cracks           three broken lines in the same square: 0 from the brow, 1 from the left cheek, 2 across
//   R.Mask.draw(g, cx, cy, h, { col, edge, crack: 0..3, turn: -1..1, tilt: degrees })   whole pixels on a canvas, h = height in pixels
//   R.Mask.points(cx, cy, h, turn, tilt) -> [x0, y0, x1, y1, ...]    the outline in pixels, for anyone who fills shapes himself
(function (R) {
  'use strict';
  var M = Math;
  var SHAPE = [[-0.55, 1], [0.55, 1], [0.72, 0.35], [0.5, -0.55], [0, -1], [-0.5, -0.55], [-0.72, 0.35]];
  var CRACKS = [[[0.1, 1], [0.02, 0.6], [0.18, 0.35], [0.06, 0.05]], [[-0.7, 0.3], [-0.4, 0.2], [-0.3, -0.1], [-0.05, -0.2]], [[0.06, 0.05], [0.2, -0.25], [0.1, -0.5], [0.3, -0.7]]];
  // turn: the mask seen from the side is the same outline, narrower and pushed towards where it looks
  function at(p, cx, cy, h, turn, tilt) { var k = 1 - 0.45 * M.abs(turn || 0), x = (p[0] * k + (turn || 0) * 0.25) * h / 2, y = p[1] * h / 2, a = (tilt || 0) * M.PI / 180, c = M.cos(a), s = M.sin(a); return [cx + x * c - y * s, cy - (x * s + y * c)]; }
  function points(cx, cy, h, turn, tilt) { for (var o = [], i = 0, q; i < SHAPE.length; i++) { q = at(SHAPE[i], cx, cy, h, turn, tilt); o.push(q[0], q[1]); } return o; }
  function fill(g, p, col) {
    var n = p.length >> 1, y0 = 1e9, y1 = -1e9, i, j, y, a, b, xs, yc;
    for (i = 0; i < n; i++) { y0 = M.min(y0, p[i * 2 + 1]); y1 = M.max(y1, p[i * 2 + 1]); }
    g.fillStyle = col;
    for (y = M.floor(y0); y <= M.ceil(y1); y++) { yc = y + 0.5; xs = []; for (i = 0, j = n - 1; i < n; j = i++) { a = p[i * 2 + 1]; b = p[j * 2 + 1]; if ((a <= yc) !== (b <= yc)) xs.push(p[i * 2] + (yc - a) / (b - a) * (p[j * 2] - p[i * 2])); } if (xs.length >= 2) { a = M.round(M.min.apply(null, xs)); b = M.round(M.max.apply(null, xs)); if (b > a) g.fillRect(a, y, b - a, 1); } }
  }
  function stroke(g, x0, y0, x1, y1, th, col) { var n = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0))), i, u; g.fillStyle = col; for (i = 0; i <= n; i++) { u = n ? i / n : 0; g.fillRect(M.round(x0 + (x1 - x0) * u - th / 2), M.round(y0 + (y1 - y0) * u - th / 2), th, th); } }
  function draw(g, cx, cy, h, o) {
    o = o || {}; var p = points(cx, cy, h, o.turn, o.tilt), i, j, c, a, b, th = M.max(1, M.round(h / 28)), n = M.min(3, o.crack || 0);
    if (o.edge) for (i = 0; i < p.length; i += 2) stroke(g, p[i], p[i + 1], p[(i + 2) % p.length], p[(i + 3) % p.length], th * 2 + 1, o.edge);
    fill(g, p, o.col || '#ffffff');
    for (i = 0; i < n; i++) { c = CRACKS[i]; for (j = 0; j + 1 < c.length; j++) { if (i + (j + 1) / (c.length - 1) > n + 1e-6 && i + 1 > n) { if ((j + 1) / (c.length - 1) > n - i) break; } a = at(c[j], cx, cy, h, o.turn, o.tilt); b = at(c[j + 1], cx, cy, h, o.turn, o.tilt); stroke(g, a[0], a[1], b[0], b[1], th, o.ink || '#141112'); } }
  }
  R.Mask = { shape: SHAPE, cracks: CRACKS, draw: draw, points: points };
})(globalThis.RIVAL = globalThis.RIVAL || {});
