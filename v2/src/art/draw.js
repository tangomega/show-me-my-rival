// SHOW ME MY RIVAL 2.0 - R.D: flat pixel drawing on the engine's canvas. Whole pixels only: no blur, no glow, no
// gradient, no smoothing. Colours are palette numbers of R.Pal (0 draws nothing).
(function (R) {
  'use strict';
  var xs = [];
  function col(g, c) { g.fillStyle = R.Pal.hex[c] || '#000'; }
  function rect(g, x, y, w, h, c) { if (!c || w <= 0 || h <= 0) return; col(g, c); g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  // Filled polygon, pts = [x0,y0,x1,y1,...]. Even-odd, sampled at pixel centres, drawn as one-pixel-high runs.
  function poly(g, pts, c) {
    if (!c) return;
    var n = pts.length >> 1, y0 = 1e9, y1 = -1e9, i, j, y;
    for (i = 0; i < n; i++) { if (pts[i * 2 + 1] < y0) y0 = pts[i * 2 + 1]; if (pts[i * 2 + 1] > y1) y1 = pts[i * 2 + 1]; }
    y0 = Math.floor(y0); y1 = Math.ceil(y1);
    col(g, c);
    for (y = y0; y < y1; y++) {
      var sy = y + 0.5, k = 0;
      for (i = 0, j = n - 1; i < n; j = i++) {
        var ay = pts[i * 2 + 1], by = pts[j * 2 + 1];
        if ((ay <= sy && by > sy) || (by <= sy && ay > sy)) xs[k++] = pts[i * 2] + (sy - ay) / (by - ay) * (pts[j * 2] - pts[i * 2]);
      }
      if (k < 2) continue;
      if (k === 2) { if (xs[0] > xs[1]) { var t = xs[0]; xs[0] = xs[1]; xs[1] = t; } }
      else { xs.length = k; xs.sort(function (a, b) { return a - b; }); }
      for (i = 0; i + 1 < k; i += 2) { var a = Math.round(xs[i]), b = Math.round(xs[i + 1]); if (b > a) g.fillRect(a, y, b - a, 1); }
    }
  }
  // A line `th` pixels thick, as a polygon (th 1 is stepped pixel by pixel).
  function line(g, x0, y0, x1, y1, c, th) {
    if (!c) return;
    th = th || 1;
    if (th <= 1) {
      col(g, c);
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      var dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1, e = dx + dy, guard = 0;
      while (guard++ < 2000) { g.fillRect(x0, y0, 1, 1); if (x0 === x1 && y0 === y1) break; var e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
      return;
    }
    var lx = x1 - x0, ly = y1 - y0, l = Math.sqrt(lx * lx + ly * ly) || 1, nx = -ly / l * th / 2, ny = lx / l * th / 2;
    poly(g, [x0 + nx, y0 + ny, x1 + nx, y1 + ny, x1 - nx, y1 - ny, x0 - nx, y0 - ny], c);
  }
  function disc(g, cx, cy, r, c) {
    if (!c || r <= 0) return; col(g, c);
    for (var y = -Math.ceil(r); y <= Math.ceil(r); y++) { var w = Math.sqrt(r * r - (y + 0.5) * (y + 0.5)); if (!(w > 0)) continue; var a = Math.round(cx - w), b = Math.round(cx + w); if (b > a) g.fillRect(a, Math.round(cy) + y, b - a, 1); }
  }
  function text(g, s, x, y, c, o) { R.Font.draw(g, s, Math.round(x), Math.round(y), c, o); }
  // Text wrapped to maxPx, centred on cx, first line at y. Returns the height used.
  function para(g, s, cx, y, maxPx, c, scale) {
    var lines = R.Font.wrap(s, maxPx, scale || 1), lh = (R.Font.lineH || 9) * (scale || 1);
    for (var i = 0; i < lines.length; i++) R.Font.draw(g, lines[i], Math.round(cx), Math.round(y + i * lh), c, { align: 'center', scale: scale || 1 });
    return lines.length * lh;
  }
  // The three blows as small flat marks, 7 x 7. Strike: a blade. Guard: a bar held across. Feint: a hook.
  var ICON = {
    S: ['......#', '.....##', '....##.', '...##..', '#.##...', '.##....', '#.#....'],
    G: ['.#####.', '#######', '#######', '#######', '.#####.', '..###..', '...#...'],
    F: ['..###..', '.#...#.', '.....#.', '....#..', '...#...', '..#....', '..####.']
  };
  function icon(g, k, x, y, c, s) {
    var rows = ICON[k]; if (!rows || !c) return; s = s || 1; col(g, c);
    for (var j = 0; j < 7; j++) for (var i = 0; i < 7; i++) if (rows[j][i] === '#') g.fillRect(x + i * s, y + j * s, s, s);
  }
  R.D = { rect: rect, poly: poly, line: line, disc: disc, text: text, para: para, icon: icon, col: col };
})(globalThis.RIVAL = globalThis.RIVAL || {});
