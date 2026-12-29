// SHOW ME MY RIVAL - the brushes for the seven places of the seventh fight (ART7.md), at twice the game's pixel density.
//
// A place is one file, src/art/place7_<id>.js, which registers R.Art.PLACE7[id] = {
//   build(Z),                         paints every layer once (indexed pixels, baked to canvases): a generator that yields
//                                     between layers, or a function with `steps`, the same work as a list of functions.
//                                     No single step over 25 ms on a desk machine: a slow phone takes six times as long
//   back(g, t, cx, fy, o), front(g, t, cx, fy, o)      draws them; g is in game units, cx = world x at the picture's left edge
// } and its light as R.Art.LOOK7[id].  o = { floorY, k, souls, held, flash, swing, hand, strings, tilt, reflect, bottom }.
//
// Layers are painted in fine pixels: X = 2 * world x, Y = 2 * (y - floor), so Y < 0 is above the floor line.
// Z.lay(p, y0, y1) -> layer with parallax p from unit row y0 to y1; Z.done(l, blur) bakes it (blur in fine px, for depth);
// Z.put(g, l, cx, fy) draws it at half-unit steps; Z.shear draws a floor in true perspective.
(function (R) {
  'use strict';
  var M = Math, Pix = R.Pix, D = 2, W = 180, PLACE = {}, BUILT = {};

  function h32(x, y, s) { var n = (M.imul(x | 0, 374761393) + M.imul(y | 0, 668265263) + M.imul(s | 0, 1442695041)) | 0; n = M.imul(n ^ (n >>> 13), 1274126177); return (n ^ (n >>> 16)) >>> 0; }
  function rnd(x, y, s) { return h32(x, y, s) / 4294967296; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function smooth(a, b, v) { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function vn(x, y, s) { var i = M.floor(x), j = M.floor(y), u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return mix(mix(rnd(i, j, s), rnd(i + 1, j, s), u), mix(rnd(i, j + 1, s), rnd(i + 1, j + 1, s), u), v); }
  function fbm(x, y, s, n) { var v = 0, a = 0.5, t = 0, k; for (k = 0; k < (n || 4); k++) { v += a * vn(x, y, s + k); t += a; a *= 0.5; x = x * 2 + 17.3; y = y * 2 + 9.1; } return v / t; }
  // v 0..1 over a ramp of palette indices. The step between two tones is broken by a little noise, never by a checkerboard.
  function tone(r, v, x, y, rough) { var f = cl(v) * r.length - 0.5 + (rnd(x, y, 7) - 0.5) * (rough === undefined ? 0.35 : rough), i = M.round(f); return r[i < 0 ? 0 : i >= r.length ? r.length - 1 : i]; }

  function lay(p, y0, y1, x0, x1) {            // x0..x1 in world units; by default all a camera at -150..150 can see
    var m = 14 + M.ceil(152 * M.abs(p)), a = x0 === undefined ? -m : x0, b = x1 === undefined ? W + m : x1;
    return { p: p, ox: a * D, oy: y0 * D, w: (b - a) * D, h: (y1 - y0) * D, img: Pix.make((b - a) * D, (y1 - y0) * D), cv: null };
  }
  function set(l, X, Y, c) { X = M.round(X) - l.ox; Y = M.round(Y) - l.oy; if (X >= 0 && Y >= 0 && X < l.w && Y < l.h) l.img.d[Y * l.w + X] = c; }
  function get(l, X, Y) { X = M.round(X) - l.ox; Y = M.round(Y) - l.oy; return X >= 0 && Y >= 0 && X < l.w && Y < l.h ? l.img.d[Y * l.w + X] : 0; }
  function box(l, X, Y, w, h, c) { Pix.fill(l.img, M.round(X) - l.ox, M.round(Y) - l.oy, w, h, c); }
  // f(X, Y, colour) -> colour, or undefined to leave it; within an optional box
  function each(l, f, X0, Y0, X1, Y1) {
    var x, y, r, a = X0 === undefined ? 0 : M.max(0, M.floor(X0) - l.ox), b = X1 === undefined ? l.w : M.min(l.w, M.ceil(X1) - l.ox), c = Y0 === undefined ? 0 : M.max(0, M.floor(Y0) - l.oy), d = Y1 === undefined ? l.h : M.min(l.h, M.ceil(Y1) - l.oy);
    for (y = c; y < d; y++) for (x = a; x < b; x++) { r = f(x + l.ox, y + l.oy, l.img.d[y * l.w + x]); if (r !== undefined) l.img.d[y * l.w + x] = r; }
  }
  // the same in bands, with a rest after each: for a place that is painted while somebody thinks (yield* Z.run(l, f))
  function* run(l, f) { var y, n = M.max(1, M.floor(1500 / l.w)); for (y = 0; y < l.h; y += n) { each(l, f, l.ox, l.oy + y, l.ox + l.w, l.oy + y + n); yield; } }
  // polygon [X, Y, X, Y, ...] filled with a colour or a function (X, Y) -> colour
  function poly(l, q, c) {
    var n = q.length, y, i, j, a = 1e9, b = -1e9, xs, x, r;
    for (i = 1; i < n; i += 2) { a = M.min(a, q[i]); b = M.max(b, q[i]); }
    for (y = M.floor(a); y <= b; y++) {
      xs = []; for (i = 0, j = n - 2; i < n; j = i, i += 2) if ((q[i + 1] > y) !== (q[j + 1] > y)) xs.push(q[i] + (y - q[i + 1]) / (q[j + 1] - q[i + 1]) * (q[j] - q[i]));
      xs.sort(function (u, v) { return u - v; });
      for (i = 0; i + 1 < xs.length; i += 2) for (x = M.round(xs[i]); x <= M.round(xs[i + 1]); x++) { r = typeof c === 'function' ? c(x, y) : c; if (r) set(l, x, y, r); }
    }
  }
  function disc(l, X, Y, r, c, ry) { var x, y, q, e = ry || r; for (y = M.floor(-e); y <= e; y++) for (x = M.floor(-r); x <= r; x++) if (x * x / (r * r) + y * y / (e * e) <= 1) { q = typeof c === 'function' ? c(X + x, Y + y, x / r, y / e) : c; if (q) set(l, X + x, Y + y, q); } }
  // a thick line with round ends, widths w0 -> w1; c may be a function (t, side -1..1, X, Y)
  function line(l, x0, y0, x1, y1, w0, w1, c) {
    var dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1, m = M.max(w0, w1) / 2 + 1, X, Y, t, r, d, k, L = M.sqrt(q);
    for (Y = M.floor(M.min(y0, y1) - m); Y <= M.max(y0, y1) + m; Y++) for (X = M.floor(M.min(x0, x1) - m); X <= M.max(x0, x1) + m; X++) {
      t = cl(((X - x0) * dx + (Y - y0) * dy) / q); r = mix(w0, w1, t) / 2; d = M.hypot(X - x0 - dx * t, Y - y0 - dy * t); if (d > M.max(r, 0.5)) continue;
      k = typeof c === 'function' ? c(t, ((X - x0) * dy - (Y - y0) * dx) / L / M.max(r, 0.5), X, Y) : c; if (k) set(l, X, Y, k);
    }
  }
  // Edge light: pixels whose neighbour towards (dx, dy) is empty take f(colour, X, Y) or a colour.
  function rim(l, dx, dy, c, X0, Y0, X1, Y1) { var s = l.img.d.slice(), w = l.w, h = l.h; each(l, function (X, Y, v) { var x = X - l.ox + dx, y = Y - l.oy + dy; if (v && (x < 0 || y < 0 || x >= w || y >= h || !s[y * w + x])) return typeof c === 'function' ? c(v, X, Y) : c; }, X0, Y0, X1, Y1); }
  // Bake. blur > 0 softens the whole layer (far things and near things are out of focus; what the fighters stand on is sharp).
  function done(l, blur) {
    var cv = Pix.toCanvas(l.img), g, id, d, n, pass, k, r = blur | 0, a, b, w = l.w, h = l.h, x, y, c, s, i, j, A;
    if (r > 0) {
      g = cv.getContext('2d'); id = g.getImageData(0, 0, w, h); n = w * h; a = new Float32Array(n * 4);
      for (k = 0; k < n; k++) { A = id.data[k * 4 + 3] / 255; a[k * 4] = id.data[k * 4] * A; a[k * 4 + 1] = id.data[k * 4 + 1] * A; a[k * 4 + 2] = id.data[k * 4 + 2] * A; a[k * 4 + 3] = A; }
      for (pass = 0; pass < 4; pass++) {
        b = new Float32Array(n * 4);
        for (i = 0; i < (pass & 1 ? w : h); i++) for (c = 0; c < 4; c++) {
          s = 0; x = pass & 1 ? w : 1; y = pass & 1 ? i : i * w; d = pass & 1 ? h : w;
          for (j = -r; j <= r; j++) s += a[(y + x * M.min(d - 1, M.max(0, j))) * 4 + c];
          for (j = 0; j < d; j++) { b[(y + x * j) * 4 + c] = s / (2 * r + 1); s += a[(y + x * M.min(d - 1, j + r + 1)) * 4 + c] - a[(y + x * M.max(0, j - r)) * 4 + c]; }
        }
        a = b;
      }
      for (k = 0; k < n; k++) { A = a[k * 4 + 3]; if (A > 0.003) { id.data[k * 4] = a[k * 4] / A; id.data[k * 4 + 1] = a[k * 4 + 1] / A; id.data[k * 4 + 2] = a[k * 4 + 2] / A; } id.data[k * 4 + 3] = A * 255; }
      g.putImageData(id, 0, 0);
    }
    l.cv = cv; l.img = null; return l;
  }
  function half(v) { return M.round(v * 2) / 2; }
  function put(g, l, cx, fy, dx, dy) { g.drawImage(l.cv, half(l.ox / D - cx * l.p + (dx || 0)), half(fy + l.oy / D + (dy || 0)), l.w / D, l.h / D); }
  // A floor: fine row Y has parallax 1 + (Y / 2) / depth. Paint it with Z.plane so that its lines run to one point.
  function floorLay(depth, y0, y1) { var l = lay(1 + y1 / depth, y0, y1); l.depth = depth; return l; }
  function shear(g, l, cx, fy) { for (var i = 0; i < l.h; i++) g.drawImage(l.cv, 0, i, l.w, 1, half(l.ox / D - cx * (1 + (i + l.oy) / D / l.depth)), fy + (i + l.oy) / D, l.w / D, 0.5); }
  // world point of a floor pixel: { u: across, v: into the depth }, for tiles and boards (vanishing point above world x = 90)
  function plane(l, X, Y) { var s = 1 + Y / D / l.depth; PT.u = (X / D - 90) / s + 90; PT.v = l.depth / s; return PT; }
  var PT = { u: 0, v: 0 };
  function dot(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(half(x), half(y), w || 0.5, h || 0.5); }

  var Z = { D: D, h32: h32, rnd: rnd, cl: cl, smooth: smooth, mix: mix, vn: vn, fbm: fbm, tone: tone, lay: lay, set: set, get: get, box: box, each: each, run: run, all: all, poly: poly, disc: disc, line: line, rim: rim, done: done, half: half, put: put, floorLay: floorLay, shear: shear, plane: plane, dot: dot, R: R.Pal.R7 };
  R.Art.PLACE7 = PLACE; R.Art.paint7 = Z;
  // A place is painted once: all at once by prep(), or by warm(), whole steps for about `ms` at a time while something else
  // is on the screen. warm() -> true when nothing is left to paint. What warm() has begun, prep() finishes.
  function* listed(q) { for (var i = 0, j; i < q.steps.length; i++) { j = q.steps[i](Z); if (j && j.next) yield* j; yield; } }      // a step may have steps of its own
  function all(steps) { for (var i = 0, j; i < steps.length; i++) { j = steps[i](Z); if (j && j.next) while (!j.next().done); } }
  function warm(id, ms) {
    var q = PLACE[id], end, j;
    if (!q || BUILT[id] === true || typeof document === 'undefined') return true;
    if (!BUILT[id]) { j = q.steps ? listed(q) : q.build(Z); BUILT[id] = j && j.next ? j : true; }
    end = performance.now() + ms; Z.hurry = ms > 1e5;                 // hurry: somebody is waiting for the picture
    while (BUILT[id] !== true) { if (BUILT[id].next().done) BUILT[id] = true; else if (performance.now() >= end) return false; }
    return true;
  }
  function prep(id) { warm(id, 1e9); return PLACE[id]; }
  // Two milliseconds of steps now and then, each paid for with four times as long a rest, so that a slow machine is not kept busy by it.
  var rest = 0;
  function idle(id) {
    var t = performance.now(), done;
    if (t < rest) return false;
    done = warm(id, 2); rest = performance.now(); rest += (rest - t) * 4;
    return done;
  }
  R.Art.place7prep = prep; R.Art.place7warm = warm; R.Art.place7idle = idle;
  R.Art.place7 = function (g, id, t, cx, fy, o, front) {
    var q = prep(id); if (!q) return false;
    g.save(); g.beginPath(); g.rect(0, 0, W, o.bottom || fy + 44); g.clip();
    if (front) { if (q.front) q.front(g, t, cx, fy, o); } else { g.fillStyle = R.Pal.hex[1]; g.fillRect(0, 0, W, o.bottom || fy + 44); q.back(g, t, cx, fy, o); }
    g.restore(); return true;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
