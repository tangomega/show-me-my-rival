// SHOW ME MY RIVAL 2.0 - a place in soot and bone, for every room of the fortress. The Nave (place7_grit_nave.js) has its own; the other rooms are made with this.
// The rule of the look holds everywhere: the world has no colour. Colour is his scarf, blood, fire, and what you do to him (R.Grit.stain).
//
//   R.Grit.place({ id, build(K), back(p), floor(p), front(p), bounds: [x0, x1], flakes: 22, wind: 0, rush })   -> a function o => arena for R.Classic.set
//     build(K)   makes the sheets once: return an object of them (p.q)
//     back(p)    the wall and everything behind the bodies.   floor(p)  what is under p.fy.   front(p)  what stands before the bodies
//     p = { g, t, cx, cy, fy, o, m, hue, v, q, K, wind }      cx, cy camera; fy the floor's row on the screen; o the room's options; m seven tones, dark to light (m[0] ink .. m[6] white),
//         already in the colour of the deed; v 0..2 which of three drawings is shown (they change 6 times a second: draw everything three times)
//   R.Grit.kit = K   sheet(w, h, f)  f(x, y) -> tone 0..6 or -1; .get(hue) is its canvas.   sheets(f3) three of them.   st, fl (stroke and flake noise 0..1), big(x, y, size) soft noise, h(a, b, c) a fixed random number,
//                    lancet, fill(g, colour, x, y, w, h), flame(g, x, y, i, t, wind, tones), torn(g, x, y, r) a ragged path, md, cl, P (the palette), INK
(function (R) {
  'use strict';
  if (!R.Grit || !R.Grit.stain || !R.Lens7) return;
  var M = Math, G = R.Grit, ST = G.stain, P = R.Pal.R7, N = G.N, INK = P.night[0], HUES = ST.HUES, K = G.kit = { P: P, INK: INK, HUES: HUES, h: G.h };
  function abgr(c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }
  function md(v, p) { v %= p; return v < 0 ? v + p : v; }
  function num(v, d) { return typeof v === 'number' && v === v ? v : d; }
  K.md = md; K.num = num; K.cl = function (v, a, b) { a = a || 0; b = b === undefined ? 1 : b; return v < a ? a : v > b ? b : v; };
  K.fl = function (x, y) { return G.flake[(y & 127) * N + (x & 127)] / 256; };
  K.st = function (x, y) { return G.stroke[(y & 127) * N + (x & 127)] / 256; };
  K.big = function (x, y, s) { x /= s; y /= s; var a = M.floor(x), b = M.floor(y), u = x - a, v = y - b; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (G.h(a, b, 9) * (1 - u) + G.h(a + 1, b, 9) * u) * (1 - v) + (G.h(a, b + 1, 9) * (1 - u) + G.h(a + 1, b + 1, 9) * u) * v; };
  K.sheet = function (w, h, f) {
    var a = new Int8Array(w * h), x, y, q = { w: w, h: h, cv: {} }; for (y = 0; y < h; y++) for (x = 0; x < w; x++) a[y * w + x] = f(x, y);
    q.get = function (hue) { var n = !hue && q.own ? 'own' : G.inkKey ? G.inkKey(hue || 0) : hue, c = q.cv[n], g, d, u, i, m; if (c) return c; c = q.cv[n] = document.createElement('canvas'); c.width = w; c.height = h; g = c.getContext('2d'); d = g.createImageData(w, h); u = new Uint32Array(d.data.buffer); m = (!hue && q.own || HUES[hue]).map(abgr); for (i = 0; i < a.length; i++) if (a[i] >= 0) u[i] = m[a[i]]; g.putImageData(d, 0, 0); return c; };
    return q;
  };
  K.sheets = function (w, h, f) { return [0, 1, 2].map(function (v) { return K.sheet(w, h, function (x, y) { return f(x, y, v); }); }); };
  K.lancet = function (x, y, hw, spr, r) { x = M.abs(x); if (y > spr) return hw - x; return r - M.sqrt((x + r - hw) * (x + r - hw) + (y - spr) * (y - spr)); };
  K.fill = function (g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(h))); };
  K.flame = function (g, x, y, i, t, wind, m) { var n = M.floor(t * 12 + i * 5), h = 5 + G.h(n, i, 3) * 4, q, w; m = m || HUES[2]; for (q = 0; q < h; q++) { w = q < 2 ? 2 : q < h * 0.6 ? 3 : 1; K.fill(g, q < h * 0.5 ? m[6] : m[5], x - (w >> 1) + (wind || 0) * q * 0.5, y - q, w, 1); } };
  K.torn = function (g, x, y, r) { var i, a, q, b = G.beat(); g.beginPath(); for (i = 0; i <= 64; i++) { a = i / 64 * M.PI * 2; q = r * (0.8 + 0.34 * G.h(i % 64, 0, 21) + 0.05 * G.h(i % 64, b, 22)); g.lineTo(M.round(x + M.cos(a) * q), M.round(y + M.sin(a) * q)); } g.closePath(); };
  var ALL = [INK, P.night[1]].concat(P.steel, P.bone, P.stone, P.cloth, P.gold, P.wood, P.violet, P.ember, P.night);

  G.place = function (D) {
    var Q = null, lx = 0, lt = 0, vel = 0; function build() { if (!Q) { Q = D.build(K) || {}; if (G.sheetInks) G.sheetInks(D.id, Q); } return Q; }
    return function (o) {
      function lay(part) { if (G.lay) G.lay(part && D.id, part, o); }
      var A = { snug: D.snug !== false, id: D.id, style: 1, tag: D.id, bounds: D.bounds || [-20, 380], o: o, pal: G.palOf ? G.palOf(D.id, ALL, o) : ALL };
      function pack(g, t, cam, op, hue) { return { g: g, t: t, cx: M.round(num(cam && cam.x, 0)), cy: M.round(num(cam && cam.y, 0)), fy: M.round(op.floorY - num(cam && cam.y, 0)), o: o, hue: hue, m: HUES[hue], v: M.floor(t * 6) % 3, q: build(), K: K, wind: num(D.wind, 0) - vel * 3 }; }
      function flakes(p) { var n = D.flakes === undefined ? 22 : D.flakes, i, u, x; for (i = 0; i < n; i++) { u = md(G.h(i, 1, 2) - p.t * (0.03 + G.h(i, 2, 2) * 0.05), 1); x = md(G.h(i, 3, 2) * 230 + M.sin(p.t * 1.1 + i) * 9 - p.cx * (0.6 + G.h(i, 6, 2) * 0.7) + p.t * num(D.wind, 0) * (40 + i * 5), 220) - 20; K.fill(p.g, i % 3 ? INK : p.m[4], x, p.fy - 8 - u * 180, 1 + G.h(i, 4, 2) * 3 * M.abs(M.sin(p.t * 2 + i)), 1 + (i & 1)); } }
      A.prime = build; A.warm = function () { build(); return true; };
      A.back = function (g, t, cam, op) {
        lay('back'); var h = ST.k > 0 ? ST.hue : 0, p = pack(g, t, cam, op, h && ST.k >= 1 ? h : 0), dt = t - lt, m; if (dt > 0.004 && dt < 0.2) vel += (M.max(-1, M.min(1, (p.cx - lx) / dt / 260)) - vel) * M.min(1, dt * 9); else if (dt < 0 || dt > 0.2) vel = 0; lx = p.cx; lt = t;
        if (G.rush.k > 0) { m = p.m; G.smear(g, 180, p.fy, -p.cx * 3 - t * 900 * (G.rush.x || 0.2), D.rush ? D.rush(p) : [m[0], m[1], m[2], m[3], m[5]]); R.Lens7.place(true); return; }
        D.back(p); lay('floor'); D.floor(p); lay('back');
        if (h && ST.k < 1) { g.save(); K.torn(g, ST.x - p.cx, p.fy + ST.y, ST.k * 520); g.clip(); p = pack(g, t, cam, op, h); D.back(p); D.floor(p); g.restore(); }
        flakes(pack(g, t, cam, op, h)); if (num(o.flash, 0) > 0.5) K.fill(g, HUES[h][6], 0, 0, 180, p.fy); R.Lens7.place(true);
      };
      A.front = function (g, t, cam, op) { lay('front'); if (D.front && !G.rush.k) D.front(pack(g, t, cam, op, ST.k >= 0.6 ? ST.hue : 0)); lay(null); G.over(); };
      A.light = function (q) { q.flat = 1; q.pal = G.palOf ? G.palOf(D.id, ALL, o) : ALL; };
      return A;
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
