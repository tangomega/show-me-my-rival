// SHOW ME MY RIVAL 2.0 - R.Endless: the fortress as one concrete structure without an end, drawn to feel far too big.
// Fifteen views, baked as plates of tones (night_endless_plates.js, made by v2/tools/night/endless). The height you stand at decides which ones you see, and each night begins its row somewhere else:
//   up it opens: air, light, bridges too thin for the distance, at last no walls. Down it closes: a city over your head, water, at last something bigger than the building.
//   En.view(P)                              the name of the view for where you stand; no view twice in a night while there is another for that height
//   En.draw(g, name, top, h, t, o)          the plate, brushed anew at every beat, with a slow light going over it. o: { dy: rows it has slid by (falling, rising), k: tones lighter or darker }
//   En.at(name, h) -> { doors: [{ box, foot }, ..], way: [points], off }   the places on the screen, before top is added
//   En.door(g, room, box, k)                a room's window in its own ink, as small as it stands in the wall
//   En.well(top, h)                         the well: the whole of it, seen from above. .p(u, y) -> [x, y] a place on its wall; .y(r) the height of a floor; .u(s) the place of a step round it
(function (R) {
  'use strict';
  var En = R.Endless = {}, S = R.Soot, M = Math, H1 = R.Grit.h, INK = 'petrol', N = null, tones = {}, sheets = {}, W = 180;
  var ZONES = { top: ['top', 'hole'], high: ['high', 'ring', 'stilts'], mid: ['wall', 'hall', 'ball', 'steps'], low: ['low', 'hand', 'dam'], deep: ['deep', 'ribs'] };
  En.PALE = { high: 1, top: 1, stilts: 1, ring: 1, hole: 1 };
  En.zone = function (r) { return r <= -4 ? 'top' : r < -1 ? 'high' : r < 2 ? 'mid' : r < 4 ? 'low' : 'deep'; };
  En.view = function (P) {
    if (!P.nodes[P.at] && P.at) return 'wall'; var z = En.zone(P.at ? P.nodes[P.at].r : 0), l = ZONES[z], been = P.stood.slice(0, -1).filter(function (k) { return En.zone(P.nodes[k].r) === z; }).length + (z === 'mid' && P.at ? 1 : 0);
    return l[((P.seed % 97) + been) % l.length];
  };
  // the picture of tones, read once
  function load(n) {
    if (tones[n]) return tones[n]; var q = R.PLATES[n], t = tones[n] = { h: q.h, a: null, img: new Image() };
    t.img.onload = function () { var c = document.createElement('canvas'), d, i, v, b; c.width = W; c.height = q.h; c.getContext('2d').drawImage(t.img, 0, 0); d = c.getContext('2d').getImageData(0, 0, W, q.h).data; t.a = new Float32Array(W * q.h); b = n.charAt(1) === '_'; if (b) t.b = new Uint8Array(W * q.h); for (i = 0; i < t.a.length; i++) { v = d[i * 4]; if (b) { t.b[i] = v >> 4; v &= 15; } else v /= 17; t.a[i] = v / 15 * 7 - 0.6; } };
    t.img.src = 'data:image/png;base64,' + q.src; return t;
  }
  En.load = function (l) { (l || Object.keys(R.PLATES)).forEach(load); };
  // the entrance to a last fight: its own picture
  En.gate = function (who) { return R.PLATES['g_' + who] ? 'g_' + who : 'gate'; };
  En.ready = function (n) { return !!load(n).a; };
  // the brush: the same strokes as everywhere, three layings
  function noise() { var v, i, j; N = []; for (v = 0; v < 3; v++) { N[v] = new Float32Array(128 * 128); for (j = 0; j < 128; j++) for (i = 0; i < 128; i++) N[v][j * 128 + i] = (S.st(i + v * 41, j + v * 23) - 0.5) * 0.55 + (S.fl(i * 1.7 + v * 31, j) - 0.5) * 0.35; } }
  var LUT = null, RED = null; function lut() { LUT = new Uint32Array(8); R.Grit.ink(INK).forEach(function (k, i) { var c = R.Pal.rgb[k]; LUT[i] = 0xff000000 | c[2] << 16 | c[1] << 8 | c[0]; }); LUT[7] = LUT[6]; RED = new Uint32Array(7); R.Grit.ink('0a0610 2c0a14 5a121c 8e1c22 c43028 e4503c ffe2cc').forEach(function (k, i) { var c = R.Pal.rgb[k]; RED[i] = 0xff000000 | c[2] << 16 | c[1] << 8 | c[0]; }); }
  function sheet(id, h) { var s = sheets[id]; if (!s || s.h !== h) { s = sheets[id] = { h: h, key: null, c: document.createElement('canvas') }; s.c.width = W; s.c.height = h; s.g = s.c.getContext('2d'); s.d = s.g.createImageData(W, h); s.p = new Uint32Array(s.d.data.buffer); } return s; }
  function shift(n, h) {      // which row of the plate lies at the top: as it was composed, else both doors and as much of the way as there is room for
    var q = R.PLATES[n], a, b; if (q.low) return M.max(0, M.min(q.h - h, q.low - h)); if (q.h !== 340 || h >= 320) return M.round((q.h - h) / 2); a = M.min.apply(null, q.doors.map(function (d) { return d.box[1]; })) - 30; b = M.max.apply(null, q.doors.map(function (d) { return d.foot[1]; })) + 20; if (n === 'gate') { a = 60; b = 260; }
    return M.max(0, M.min(340 - h, M.round(h > b - a + 30 ? M.min((340 - h) / 2 + 6, a) : (a + b - h) / 2)));
  }
  En.at = function (n, h) { var q = R.PLATES[n], o = shift(n, q.low ? h + 4 : h); return { off: o, doors: q.doors.map(function (d) { return { box: [d.box[0], d.box[1] - o, d.box[2], d.box[3] - o], foot: [d.foot[0], d.foot[1] - o], mir: d.mir && [d.mir[0] - o, d.mir[1] - o] }; }), way: q.way.map(function (p) { return [p[0], p[1] - o]; }) }; };
  // t: seconds, for the light that goes slowly over it. squash: the whole plate in this height, not a part of it
  function paint(id, n, h, t, o, squash) {
    var T = load(n), v = S.beat(), s = sheet(id, h), key = n + v + (o.dy || 0) + '|' + (o.k || 0) + M.floor(t * 7), i, j, q, a, y, off, nz, c, L, u, l, k = o.k || 0, e, e1; if (!N) noise(); if (!LUT) lut(); if (!T.a) { s.p.fill(LUT[0]); s.g.putImageData(s.d, 0, 0); return s.c; } if (s.key === key) return s.c; s.key = key;
    off = shift(n, h) + M.round(o.dy || 0); nz = N[v]; c = ((t * 9) % 460) - 60; L = o.glow || [];
    for (j = 0; j < h; j++) {
      y = squash ? j * T.h / h : j + off; if (squash) { e = y - M.floor(y); y = M.floor(y); } else { if (o.dy) { y = ((y % T.h) + T.h) % T.h; } e = 0; } if (y >= T.h) y = T.h - 1; if (y < 0) y = 0; q = y * W;
      for (i = 0; i < W; i++) {
        a = T.a[q + i]; if (e && y + 1 < T.h) a += (T.a[q + W + i] - a) * e; l = i * 0.85 + (j + off) * 0.5 - c; if (l > -40 && l < 40) a += (a > 0.5 && a < 4.4 ? 0.75 : 0.2) * (1 - (l < 0 ? -l : l) / 40);
        a += k + nz[((j + (o.dy ? off : 0)) & 127) * 128 + (i & 127)]; u = a < 0 ? 0 : a > 6 ? 6 : (a + 0.5) | 0; s.p[j * W + i] = !T.b || !(e1 = T.b[q + i]) ? LUT[u] : e1 === 1 ? RED[u] : e1 === 2 ? 0xffffffff : 0xff0f0704;
      }
    }
    for (i = 0; i < L.length; i++) { /* the lit rooms of the well */ e = L[i]; for (j = M.max(0, M.floor(e[1] - e[2])); j < M.min(h, e[1] + e[2]); j++) for (u = M.max(0, M.floor(e[0] - e[2])); u < M.min(W, e[0] + e[2]); u++) { l = 1 - M.sqrt((u - e[0]) * (u - e[0]) + (j - e[1]) * (j - e[1])) / e[2]; if (l > 0 && l * 1.5 + nz[(j & 127) * 128 + (u & 127)] > 0.55) { a = s.p[j * W + u]; y = LUT.indexOf(a); if (y >= 0 && y < 3) s.p[j * W + u] = LUT[y + 1 + (l > 0.72 ? 1 : 0)]; } } }
    s.g.putImageData(s.d, 0, 0); return s.c;
  }
  // One or two plates laid over each other, each at its own size: for the way in. l: [{ n: plate, z: how much larger than baked, a: [x, y] the point in the plate, s: [x, y] where it stands on the screen }], the first one only where it reaches. mix: how much of the second. k: tones lighter. shut: nothing in it is lit any more
  En.film = function (g, l, mix, h, k, mir, shut) {
    var s = sheet('film', h), A = l[0], B = l[1] || A, Ta = load(A.n), Tb = load(B.n), nz, i, j, x, y, a, I, q; if (!N) noise(); if (!LUT) lut(); if (!Ta.a || !Tb.a) { s.p.fill(LUT[0]); s.g.putImageData(s.d, 0, 0); g.drawImage(s.c, 0, 0); return; } nz = N[S.beat()];
    for (j = 0; j < h; j++) for (i = 0; i < W; i++) {
      q = nz[(j & 127) * 128 + (i & 127)]; I = mir ? W - 1 - i : i; a = -9;
      if (mix < 1 && q + 0.45 > mix * 0.9) { x = M.floor(A.a[0] + (I - A.s[0]) / A.z); y = M.floor(A.a[1] + (j - A.s[1]) / A.z); if (x >= 0 && x < W && y >= 0 && y < Ta.h || B === A) a = Ta.a[M.max(0, M.min(Ta.h - 1, y)) * W + M.max(0, M.min(W - 1, x))]; }
      if (a === -9) { x = M.max(0, M.min(W - 1, M.floor(B.a[0] + (I - B.s[0]) / B.z))); y = M.max(0, M.min(Tb.h - 1, M.floor(B.a[1] + (j - B.s[1]) / B.z))); a = Tb.a[y * W + x]; }
      if (shut && a > 3.4) a = 0.7; a += q + k; s.p[j * W + i] = LUT[a < 0 ? 0 : a > 6 ? 6 : (a + 0.5) | 0];
    }
    s.g.putImageData(s.d, 0, 0); g.drawImage(s.c, 0, 0);
  };
  En.draw = function (g, n, top, h, t, o) { g.drawImage(paint('view', n, h, t, o || {}), 0, top); };

  // ------------------------------------------------------------------ a window in the wall: the room's own picture, looked at from far away
  var small = {};
  function mini(room, w, h) {
    var id = room + w + '.' + h, c = small[id], p, I, q, x, y, i, j, u, v, k, n, e, m; if (c) return c; c = small[id] = document.createElement('canvas'); c.width = w; c.height = h; q = c.getContext('2d'); p = S.plate(42, 40); (R.Path.ROOMS[room].window || R.NightMap.IN[room])(p, 5, 3); I = R.Grit.ink(R.Grit.doorInk(room) || INK);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { n = {}; k = 0; u = (x + 0.5) / w * 42; v = (y + 0.5) / h * 40; for (j = 0; j < 2; j++) for (i = 0; i < 2; i++) { e = p.a[M.min(39, M.floor(v) + j) * 42 + M.min(41, M.floor(u) + i)]; if (!(e > 0)) e = 0; n[e] = (n[e] || 0) + (e ? 1 : 1.2); if (n[e] > (n[k] || 0)) k = e; } m = R.Pal.hex[I[+k]]; q.fillStyle = m; q.fillRect(x, y, 1, 1); }
    return c;
  }
  En.door = function (g, room, b, top, hot, mir, t) {
    var x = M.round(b[0]), y = M.round(b[1]) + top, w = M.max(6, M.round(b[2] - b[0])), h = M.max(6, M.round(b[3] - b[1])), c = mini(room, w, h), j, k; if (hot) { R.D.rect(g, x - 2, y - 2, w + 4, h + 2, S.WHITE); R.D.rect(g, x - 1, y - 1, w + 2, h + 1, S.INK); } g.drawImage(c, x, y);
    if (mir) for (j = 0; j < h; j++) { k = M.round(mir[0]) + j + top; if (j % 3 === 1) continue; g.drawImage(c, 0, h - 1 - j, w, 1, x + M.round(M.sin(j * 1.3 + t * 2) * j * 0.1), k, w, 1); }
  };

  // ------------------------------------------------------------------ two people, a few pixels high: the measure of everything here
  En.you = function (g, x, y, step) { var c = R.Pal.hex, w = P7().wood; x = M.round(x); y = M.round(y); R.D.rect(g, x - 1, y - 6, 3, 5, w[4]); R.D.rect(g, x - 1, y - 7, 2, 2, w[5]); R.D.rect(g, x, y - 6, 1, 1, S.INK); if (step & 1) { R.D.rect(g, x - 1, y - 1, 1, 1, w[4]); R.D.rect(g, x + 1, y - 1, 1, 1, w[4]); } else R.D.rect(g, x, y - 1, 2, 1, w[4]); R.D.rect(g, x + 2, y - 4, 1, 1, S.WHITE); return c; };
  En.him = function (g, x, y, t) { var i, c = P7().cloth; x = M.round(x); y = M.round(y); R.D.rect(g, x - 1, y - 6, 3, 6, S.INK); R.D.rect(g, x, y - 7, 1, 2, S.WHITE); R.D.rect(g, x - 1, y - 5, 3, 1, c[4]); for (i = 0; i < 9; i++) R.D.rect(g, x + 2 + i, y - 5 + M.round(M.sin(t * 5 - i * 0.7) * i * 0.16), 1, 1, c[i % 4 === 3 ? 3 : 4]); };
  function P7() { return R.Pal.R7; }

  // ------------------------------------------------------------------ the well. Four walls of 300, 580, 300, 580; the camera hangs over it and looks down
  var RX = 150, RZ = 290, PER = 4 * (RX + RZ), CAM = [18, 330, -30], SP = M.sin(-1.5), CP = M.cos(-1.5);
  En.well = function (top, h) {
    var q = { u: function (s) { return 150 + s * 200; }, y: function (r) { return 330 - 400 * M.pow(1.2, r + 4); }, p: function (u, y, d) {
      var a; d = d === undefined ? 7 : d; u = ((u % PER) + PER) % PER; if (u < 2 * RX) a = [-RX + u, RZ - d]; else if ((u -= 2 * RX) < 2 * RZ) a = [RX - d, RZ - u]; else if ((u -= 2 * RZ) < 2 * RX) a = [RX - u, -RZ + d]; else a = [-RX + d, -RZ + (u - 2 * RX)];
      var x = a[0] - CAM[0], Y = y - CAM[1], z = a[1] - CAM[2], b = Y * CP - z * SP, c = z * CP + Y * SP; return [90 + x / c * 168, top + (195 - b / c * 168) * h / 390, c]; } };
    q.draw = function (g, t, glow) { g.drawImage(paint('well', 'well', h, t, { glow: glow }, true), 0, top); };
    // a room on its wall, k: how many tones it is lit; c: its colors from dark to light
    q.room = function (g, u, y, W2, c) { var co = [[-W2, -13], [W2, -13], [W2, 16], [-W2, 16]].map(function (e) { return q.p(u + e[0], y, e[1]); }), xs = co.map(function (a) { return a[0]; }), ys = co.map(function (a) { return a[1]; }), x0 = M.round(M.min.apply(null, xs)), x1 = M.round(M.max.apply(null, xs)), y0 = M.round(M.min.apply(null, ys)), y1 = M.round(M.max.apply(null, ys)), i, j; x1 = M.max(x1, x0 + 4); y1 = M.max(y1, y0 + 4); R.D.rect(g, x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2, S.INK); for (j = y0; j < y1; j++) for (i = x0; i < x1; i++) R.D.rect(g, i, j, 1, 1, c[S.st(i, j) > 0.78 ? 1 : 0]); return [(x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0]; };
    q.line = function (g, a, b, c, dash, wide, t) { var n = M.max(8, M.ceil(M.abs(b[0] - a[0]) / 3 + M.abs(b[1] - a[1]) / 14)), i, f, p, x = 1e9, y = 0; for (i = 0; i <= n * 3; i++) { f = i / n / 3; if (dash && (M.floor(f * M.abs(b[0] - a[0]) / 26 - (t || 0)) & 1)) continue; p = q.p(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); if (M.round(p[0]) === x && M.round(p[1]) === y) continue; x = M.round(p[0]); y = M.round(p[1]); R.D.rect(g, x, y, wide && p[2] < 620 ? 2 : 1, wide && p[2] < 620 ? 2 : 1, c); } };
    return q;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
