// SHOW ME MY RIVAL 2.0 - the Draught: its name, words and options, and its place. The one pale room: a broken wall high over mountains, black on white, and a wind that leans everything one way.
// Options (S.o), kept in line with the rule (draught.rule.js) by start / hit below. Every value that ends in T is where its partner is going; the place takes it there in back().
//   left, right  world x of the two broken ends of the wall (what lies outside is air).  leftT, rightT  where they will be. A stone is STONE wide.  R.Fort.edgeMid(o) is the place for the middle of the two
//                Change leftT / rightT and the stone tips and falls by itself, for a long time, and left / right follow at once
//   edge   'p' or 'r': whose heels are over the drop.  wind -1..1, eased: it always blows TOWARD the one at the edge (-1 to the left, where you are).  windT
//   stones 3..0  how many may still break     still 0..1  wind and snow stand in the air (the third stone); the stones of the wall go on falling, without a sound, unless hang 0..1 holds them too     shut 0..1  five planks fall into the frame over the gap at o.right (the frame itself: draught_deeds.js), one after the other     cape  his cloak, see draught_body.js     snow 0..1
//   tip    0..1  the end stone at o.edge leans outward (it does a little by itself; moves may push it)     gust 0..  more wind for a moment, falls back to 0 by itself     quiet 1  the place makes no sound of its own
//   R.Fort.draught.wind(o)  the wind as it blows now, -1..1 and more in a gust     .stone(x, y, d)  one loose block thrown from there (y up is negative), d -1 1 its way     .sky(g, ...) see below
(function (R) {
  'use strict';
  var M = Math, F = R.Fort, H = F.H, PR = R.Pal.R7, INK = PR.night[0];
  var STONE = 22, L0 = 96, R0 = 264, HEEL = 3, HEELR = 8, TW = 380, TH = 230, SW = 512, SH = 360, CO = 17, h = R.Grit.h;
  // where the middle of the two stands so that the one at the edge has his heels over it (they stand 66 apart)
  F.edgeMid = function (o) { return o.edge === 'p' ? o.leftT + HEEL + 33 : o.rightT - HEELR - 33; };
  function lean(S) { var o = S.o; o.windT = o.edge === 'p' ? -1 : 1; S.go(F.edgeMid(o)); }
  function sfx(o, n, p, v) { if (!o.quiet) H.sfx(n, p, v); }

  // ------------------------------------------------------------------ what moves by itself. One state, new for every fight
  var A = null, ST = null;                                            // ST: the stage, for the eye that looks over the edge while you choose
  function fresh() { A = { t: -1, sx: 0, sy: 0, age: 0, fall: [], puff: [], blow: 1, frame: -1, way: 0, crumbs: 0, off: 0 }; }
  fresh();
  function blows(o) { return ((o.wind || 0) + (o.wind < 0 ? -1 : 1) * (o.gust || 0)) * (1 - (o.still || 0)) * (1 - 0.94 * (o.shut || 0)); }
  function drop(x, y, w, hh, vx, vy, va, late, big) { A.fall.push({ x: x, y: y, w: w, h: hh, vx: vx, vy: vy, a: 0, va: va, t: -(late || 0), big: big, s: 1, n: 9 + (A.n = (A.n || 0) + 1) }); if (A.fall.length > 40) A.fall.shift(); }
  // the end of the wall goes: the stone that was stood on tips over its inner edge, what carried it runs out from under it
  function breaks(o, side, x0, x1) {
    var d = side === 'p' ? -1 : 1, i, x = (x0 + x1) / 2, n = Math.abs(x1 - x0);
    drop(x, 8, n, 16, d * 12, -10, d * 1.5, 0, 1); for (i = 1; i < 6; i++) drop(x - d * (2 + i * 4), 8 + i * CO, n * (0.7 + 0.45 * h(i, x0, 3)), CO - 5 + 8 * h(i, x0, 12), d * (16 + 62 * h(i, x0, 4)), 26 * i, (h(i, x0, 5) - 0.35) * 6, 0.02 + 0.055 * (6 - i), 0);
    for (i = 0; i < 7; i++) drop(x + (h(i, x0, 6) - 0.5) * n, 3 + h(i, x0, 7) * 20, 3 + h(i, x0, 8) * 4, 3 + h(i, x0, 9) * 2, d * 40 * h(i, x0, 10), -50 * h(i, x0, 11), 6, 0, 0);
    A.puff.push({ x: x, t: 0, s: x0 }); sfx(o, 'crack', 0.6, 0.9); sfx(o, 'stone', 0.55, 1);
  }
  function step(o, t) {
    var dt = t - A.t, w, i, q, k; if (dt === 0) return; if (dt < 0 || dt > 0.3) dt = 0.016; A.t = t; A.age += dt; k = 1 - (o.still || 0);
    if (o.leftT !== o.left) { if (o.leftT > o.left) breaks(o, 'p', o.left, o.leftT); o.left = o.leftT; }
    if (o.rightT !== o.right) { if (o.rightT < o.right) breaks(o, 'r', o.rightT, o.right); o.right = o.rightT; }
    w = o.windT - o.wind; if (w) o.wind = Math.abs(w) < dt * 12 ? o.windT : o.wind + (w < 0 ? -1 : 1) * dt * 12;
    if (o.wind * A.way < 0) { sfx(o, 'gust', o.wind < 0 ? 0.85 : 0.6, 1); sfx(o, 'curtain', 1.5, 0.6); } if (o.wind) A.way = o.wind;
    if (o.gust > 0) o.gust = Math.max(0, o.gust - dt * 2.2);
    w = blows(o); A.sx += w * dt * 330; A.sy += dt * k * (26 + 20 * (o.shut || 0)); A.off += w * dt * 26;
    if ((A.blow -= dt * Math.abs(w)) < 0) { A.blow = 1.6 + 2.2 * Math.random(); sfx(o, 'gust', (0.7 + Math.random() * 0.5), 0.22); }      // the wind breathes
    k = 1 - (o.still || 0) * (o.hang || 0);
    for (i = A.fall.length - 1; i >= 0; i--) {
      q = A.fall[i]; q.t += dt * k; if (q.t < 0) continue; if (q.big && q.t < 0.34) { q.a += q.va * dt * k * (0.3 + q.t * 4); q.y += dt * k * 10; continue; }      // it hangs on by one corner first
      q.vy += 270 * dt * k; q.vy *= 1 - 0.9 * dt * k; q.vx += w * 26 * dt; q.x += q.vx * dt * k * q.s; q.y += q.vy * dt * k * (0.25 + 0.75 * q.s); q.a += q.va * dt * k; if (q.y > 60) q.s *= 1 - 1.15 * dt * k;      // far down it grows small: it falls into the picture
      if (q.s < 0.07) { if (q.big) sfx(o, 'stone', 0.4, 0.13); A.fall.splice(i, 1); }
    }
    for (i = A.puff.length - 1; i >= 0; i--) if ((A.puff[i].t += dt * k) > 0.9) A.puff.splice(i, 1);
    k = 1 - (o.still || 0); if (!ST) return; k = ST.st.behind; if (!k || !k.airy) { i = airy(ST, k); i.airy = true; ST.st.behind = i; }
    if (ST.busy || ST.over) return; ST.st.cam.look = (o.edge === 'p' ? -1 : 1) * 15;      // while you choose the eye leans over the drop with the one who stands there
    stay(ST.P, o.left + HEEL, 1); stay(ST.V, o.right - HEELR, -1);
  }

  function stay(a, x, d) { if (a.mt < a.md && (a.mx1 - x) * d < 0) a.mx1 = x; if ((a.x - x) * d < 0) { a.x = a.px = x; if (a.mt < a.md) a.mt = a.md; } }      // pacing up and down, nobody steps off the wall

  // ------------------------------------------------------------------ drawing
  var fill = R.Grit.kit.fill;
  function poly(g, c, p) {                                            // a flat shape on whole pixels, no soft edge
    var n = p.length >> 1, a = 1e9, b = -1e9, y, i, j, xs; g.fillStyle = R.Pal.hex[c]; for (i = 0; i < n; i++) { a = Math.min(a, p[i * 2 + 1]); b = Math.max(b, p[i * 2 + 1]); }
    for (y = Math.max(0, Math.floor(a)); y <= Math.min(700, b); y++) { xs = []; for (i = 0, j = n - 1; i < n; j = i++) if ((p[i * 2 + 1] > y + 0.5) !== (p[j * 2 + 1] > y + 0.5)) xs.push(p[i * 2] + (y + 0.5 - p[i * 2 + 1]) / (p[j * 2 + 1] - p[i * 2 + 1]) * (p[j * 2] - p[i * 2])); xs.sort(function (u, v) { return u - v; }); for (i = 0; i + 1 < xs.length; i += 2) { a = Math.round(xs[i]); b = b; g.fillRect(a, y, Math.max(1, Math.round(xs[i + 1]) - a), 1); } }
  }
  function block(g, m, x, y, w, hh, a, seed) {                        // one stone, its middle at x, y: black, a rim of snow on what looks up, a cut corner
    var c = Math.cos(a), s = Math.sin(a), k = Math.min(w, hh) * 0.28, z = hh * (seed > 8 ? 0.34 : 0.1), e = function (j) { return (h(j, seed, 77) - 0.3) * z; }, q = [-w / 2, -hh / 2, w / 2 - k, -hh / 2, w / 2, -hh / 2 + k + e(1), w / 2 - e(2), hh / 2 - e(3), e(4) * 2, hh / 2 + e(5), -w / 2 + k * 0.6 + e(6), hh / 2 - e(7), -w / 2 - e(8), hh / 2 - k - e(9)], p = [], i, b, n = Math.max(1, Math.round(w / 5));
    for (i = 0; i < q.length; i += 2) p.push(x + q[i] * c - q[i + 1] * s, y + q[i] * s + q[i + 1] * c); poly(g, m[0], p); if (w < 5) return;
    b = c >= 0 ? -1 : 1; if (Math.abs(c) > 0.35) for (i = 0; i <= n; i++) { k = (i / n - 0.5) * (w - 4); if (h(i, seed, 71) > 0.22) fill(g, m[6], x + k * c - b * hh / 2 * s, y + k * s + b * hh / 2 * c, 3, 1); if (h(i, seed, 72) > 0.45) fill(g, m[4], x + k * c - b * (hh / 2 - 2) * s, y + k * s + b * (hh / 2 - 2) * c, 2, 1); }
  }
  // the ragged side of the wall: how far it stands back under its end, y rows down
  function under(y, side) { var i = Math.floor(y / CO), n = h(i, side, 41), f = h(y >> 1, side, 42) * 3; return y < 16 ? f * 0.5 : 5 + (y - 16) * 0.2 + n * 11 + f + (y % CO < 2 ? 2 : 0); }

  // dry strokes, la long and lb thick, that go down one row in four; they close after SW
  function brush(x, y, la, lb, seed) {
    var a = x / la, b = (y - x * 0.25) / lb, i = Math.floor(a), j = Math.floor(b), u = a - i, v = b - j, n = SW / la, q = SW / 4 / lb;
    function at(i, j) { var k = Math.floor(i / n); return h(i - k * n, j + k * q, seed + 80); } u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  }
  function mountain(K, W0, HH, amp, step_, seed, body, cap) {         // teeth that all lean one way
    function top(x) { var a = 1e9, i, c, d, k, n = Math.floor(W0 / step_), y; for (i = -2; i < n + 2; i++) { k = (i % n + n) % n; c = (i + 0.2 + 0.6 * h(k, seed, 1)) * step_; y = amp * (0.15 + 0.85 * (1 - h(k, seed, 2))); d = x - c; a = Math.min(a, y + (d < 0 ? -d * (1.0 + 0.5 * h(k, seed, 3)) : d * (0.62 + 0.4 * h(k, seed, 4)))); } return a; }
    var T = [], x; for (x = 0; x < W0; x++) T.push(top(x));
    return K.sheets(W0, HH, function (x, y, v) { var t = T[x] + (K.fl(x + v * 37, y) - 0.5) * 2, d = y - t, s = K.st(x * 2 + v * 19, y * 2 + x + v * 7), up = T[(x + 1) % W0] < T[x]; if (d < 0) return -1; if (cap && d < 4 + (T[x] < amp * 0.5 ? 9 * K.fl(x, 3) : 0) && !up && s > 0.25) return cap; return d < 60 && brush(x * 2 + v * 3, y * 3, 32, 8, seed) + (K.fl(x + v * 19, y) - 0.5) * 0.1 > (body ? 0.7 : 0.8) ? body + 1 : body; });
  }
  var place = R.Grit.place({
    id: 'draught', bounds: [-60, 420], flakes: 0, wind: 0,
    rush: function (p) { var m = p.m; return [m[5], m[4], m[6], m[3], m[5], m[0]]; },
    build: function (K) {
      return {
        // long strokes of a wide brush, a little downhill: they lie the way the wind blows (turned round with it)
        sky: K.sheets(SW, SH, function (x, y, v) {
          var j = (K.fl(x + v * 40, y) - 0.5) * 0.06, e = brush(x, y, 64, 16, 1) * 0.5 + brush(x, y, 32, 4, 2) * 0.5 + j, up = Math.max(0, 1 - y / 210), low = Math.max(0, (y - 290) / 200);
          e -= up * 0.17 + low * 0.1; if (e < 0.16) return 3; if (e < 0.3) return 4; return e > 0.6 ? 6 : 5;
        }),
        far: mountain(K, 260, 120, 34, 26, 5, 4, 6), mid: mountain(K, 300, 120, 40, 37, 7, 3, 6), near: mountain(K, 360, 160, 26, 40, 9, 0, 4),
        // snow that blows through the valley under the black teeth: torn rags of it, a last ridge comes out of them
        valley: K.sheets(256, 92, function (x, y, v) {
          var a = x / 256 * Math.PI * 2, w = Math.sin(y / 92 * Math.PI), j = (K.fl(x + v * 31, y) - 0.5) * 0.1, e = brush(x * 2, y * 4, 64, 16, 14) * 0.6 + brush(x * 2, y * 4, 32, 4, 15) * 0.4 + j, t = 46 + 9 * Math.sin(a * 3) + 6 * Math.sin(a * 7 + 1) + 5 * Math.abs(Math.sin(a * 11));
          if (y > t && y < t + 26) return e > 0.8 && y > t + 3 ? 2 : 0; if (y >= t - 2 && y <= t && K.st(x * 2, y + v * 9) > 0.45) return 4; e -= (1 - w) * 0.55; return e > 0.44 ? 3 : e > 0.3 ? 2 : e > 0.2 && K.st(x + v * 7, y * 2) > 0.6 ? 2 : -1;
        }),
        // the stone of the wall: courses, broken joints, dry strokes; the top is trodden snow
        wall: K.sheets(TW, TH, function (x, y, v) {
          var c = Math.floor((y + x * 0.06) / CO), yy = (y + x * 0.06) - c * CO, bw = 23, xx = K.md(x + c * 11 + 5 * h(c, 0, 12), bw), s = K.st(x + v * 31, y * 2 + v * 13), f = K.fl(x + v * 17, y), n = h(c, Math.floor((x + c * 11) / bw), 13);
          if (y < 2) return f < 0.12 ? 0 : s > 0.3 ? 6 : 5; if (y < 4 + 3 * K.big(x, 3, 7)) return f < 0.5 ? 0 : 5;
          if (yy < 1.4) return s > 0.42 + y / 420 && f > 0.25 ? (y < 60 ? 4 : 3) : 0; if (xx < 1.3) return s > 0.72 ? 2 : 0; if (n > 0.72 && xx < 9 && s > 0.62 && y < 150) return 3; return s > 0.95 ? 2 : s < 0.05 && y < 90 ? 1 : 0;
        }),
        // another end of the same fortress, far off in the snow: a broken tower with an empty window
        tower: K.sheets(110, 260, function (x, y, v) {
          var u = x - 50 + (y - 200) * 0.1, f = K.fl(x + v * 23, y), s = K.st(x + v * 11, y + v * 5), w = 21 + (f - 0.5) * 3 + Math.max(0, y - 150) * 0.12, t = 22 + 60 * K.big(x, 2, 13) + (u > 8 ? (u - 8) * 2.6 : 0), d;
          if (Math.abs(u) > w || y < t) return -1; d = K.lancet(u + 3, y - 150, 9, -48, 17); if (d > 0 && y < 150 && !(Math.abs(u + 3) < 1 && y > 118)) return -1; if (d > -3 && y < 152) return s > 0.3 ? 3 : 4;
          return u < -w + 4 ? 5 : u > w - 9 ? (s > 0.6 ? 4 : 3) : s < 0.14 ? 3 : s > 0.93 ? 5 : 4;
        })
      };
    },
    back: function (p) { LP = scale(p); behind(p); },
    floor: function (p) { floor(scale(p)); },
    front: function (p) { drift(p, 2, p.fy - 200, 330, 1); }
  });
  // Between once and twice its size the lens shows a place pixel for pixel, not enlarged (v2/show/gfx/lens7.js, place): only the bodies grow. Here they must stand on the very end of the wall,
  // so the wall and all that belongs to it is laid out for the size that is about to be shown: p.X(world x) is the column, p.Z how many pixels a unit has, always reckoned from the floor's row
  var LP = null, RAW = 0;
  function scale(p) { var q = R.Lens7.state(), z = p.Z = q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? 180 / q.sw : 1; p.X = function (x) { return Math.round(90 + (x - RAW - 90) * z); }; return p; }
  function arena(o) { var A = place(o), b = A.back; A.back = function (g, t, cam, op) { RAW = cam && cam.x || 0; b.call(A, g, t, cam, op); }; return A; }
  function behind(p) {
      var g = p.g, o = p.o, q = p.q, v = p.v, K = p.K, fy = p.fy, cx = p.cx, m = p.m, w, x, y, i, n, top = fy - 300, fl = R.Engine.frame, s;
      step(o, p.t); w = blows(o); if (fl !== A.frame) { A.frame = fl; R.Art.wind7 = (R.Art.wind7 || 0) + w * 250; }      // every piece of cloth in the picture hangs in this wind
      // the sky
      fill(g, m[5], 0, 0, 180, fy + 200); s = o.wind < 0; x = -K.md(cx * 0.05 - A.off * (s ? -1 : 1) * (s ? 1 : 1), SW); g.save(); if (s) { g.translate(180, 0); g.scale(-1, 1); x = -K.md(-cx * 0.05 + A.off, SW); }
      for (i = 0; i < 2; i++) { g.drawImage(q.sky[v].get(p.hue), Math.round(x) + i * SW, top); if (top > 0) g.drawImage(q.sky[(v + 1) % 3].get(p.hue), Math.round(x) + i * SW - 90, top - SH); } g.restore();
      // the mountains: small, and a long way down. They stand deeper the lower the wall's foot is seen
      function range(sh, k, dy) { var W0 = sh[0].w, a = -K.md(cx * k, W0); for (var j = 0; j < 2; j++) g.drawImage(sh[v].get(p.hue), Math.round(a) + j * W0, Math.round(fy + dy - p.cy * k)); }
      range(q.far, 0.06, 40); range(q.mid, 0.12, 56); drift(p, 0, fy + 66, 40, 0.3); range(q.near, 0.2, 90); fill(g, m[0], 0, fy + 246, 180, 200); x = -K.md(cx * 0.26 - A.off * 0.9, 256); for (i = 0; i < 2; i++) g.drawImage(q.valley[v].get(p.hue), Math.round(x) + i * 256, fy + 126); drift(p, 0, fy + 128, 60, 0.7);
      // the other tower
      g.drawImage(q.tower[v].get(p.hue), Math.round(150 - cx * 0.35), fy - 170);
      drift(p, 1, fy - 210, 300, 0.6);
      stones(p, false);
  }
  function floor(p) {
      var g = p.g, o = p.o, m = p.m, fy = p.fy, Z = p.Z, X = p.X, t = p.q.wall[p.v].get(p.hue), y, a, b, l = o.left, r = o.right, x, i, d, e, n, t0 = X(180) - TW / 2;
    for (y = 0; y < TH && fy + y < 700; y += 2) { a = X(l + under(y / Z, 1)); b = X(r - under(y / Z, 2)); if (b - a < 8) { a = Math.round((a + b) / 2 - 4); b = a + 8; } g.drawImage(t, a - t0, y, b - a, 2, a, fy + y, b - a, 2); if (y > 3) { if (h(y >> 2, 5, 43) > 0.42) fill(g, m[y < 90 ? 5 : 3], a, fy + y, 1, 2); if (h(y >> 2, 6, 43) > 0.6) fill(g, m[4], b - 1, fy + y, 1, 2); } }
    // the end stones: whole blocks that lie loose on the wall. The one that is stood on leans out over the drop
    for (i = 0; i < 2; i++) {
      d = i ? 1 : -1; e = o.edge === (i ? 'r' : 'p'); x = X(i ? r - STONE / 2 : l + STONE / 2); n = 3 - (o.stones === undefined ? 3 : o.stones); a = e ? 0.02 + n * 0.02 + (o.tip || 0) * 0.3 + (n > 1 ? 0.012 * Math.sin(p.t * 9) : 0) : 0;
      block(g, m, x, fy + (9 + a * 14) * Z, (STONE + 1) * Z, 17 * Z, d * a, i + 3); fill(g, m[3], x - d * STONE / 2 * Z, fy + 3, 1, 13 * Z);
      if (e && n) for (y = 0; y < (5 + n * 5) * Z; y++) fill(g, m[5], x - d * 3 * Z + (h(y >> 1, n, 47) - 0.5) * 5, fy + 2 + y, 1, 1);      // it is cracked
    }
      iron(p); crumbs(p); stones(p, true); if (o.shut > 0) shutter(p);
  }
  // snow: long dashes in the wind, single flakes when it stands still. near 0 far off, 1 behind the bodies, 2 before them
  function drift(p, near, y0, hh, k) {
    var g = p.g, m = p.m, K = p.K, o = p.o, w = blows(o), n = Math.round((near === 2 ? 20 : near ? 30 : 12) * (o.snow === undefined ? 1 : o.snow)), i, x, y, l, a = Math.abs(w), sp, c;
    for (i = 0; i < n; i++) {
      sp = k * (0.6 + 0.9 * h(i, near, 61)); x = K.md(h(i, near, 62) * 260 + A.sx * sp - p.cx * (0.3 + k * 0.8) + Math.sin(p.t * 1.7 + i) * 3 * (1 - (o.still || 0)), 260) - 40; y = y0 + K.md(h(i, near, 63) * hh + A.sy * (0.6 + sp) + x * 0.25 * (w < 0 ? -1 : 1) * Math.min(1, a), hh);
      l = 1 + Math.round(a * (near === 2 ? 5 + 16 * h(i, 3, 64) : 3 + 9 * h(i, 3, 64)) * sp); c = near === 2 ? (i % 5 ? m[6] : m[4]) : i % 3 ? m[6] : m[3]; fill(g, c, x, y, l, 1); if (near === 2 && i % 4 === 0) fill(g, c, x + l * 0.2, y + 1, l * 0.5, 1); else if (l > 7) fill(g, c, x + (w < 0 ? 1 : 2), y + (w < 0 ? -1 : 1), l * 0.4, 1);
    }
  }
  function crumbs(p) { var o = p.o, d = o.edge === 'p' ? -1 : 1, x = o.edge === 'p' ? o.left : o.right, i, u, n; for (i = 0; i < 5; i++) { n = Math.floor(A.age * 0.55 + i * 0.37); u = A.age * 0.55 + i * 0.37 - n; if (h(n, i, 65) < 0.35) continue; fill(p.g, p.m[0], p.X(x + d * (h(n, i, 66) * 3 + u * 9 - 1)), p.fy + (4 + u * u * 150) * p.Z, 1 + (i & 1), 1 + (n & 1)); } }
  function stones(p, near) {
    var i, q, u, j, r, x, y, n, b, Z = p.Z; for (i = 0; i < A.fall.length; i++) { q = A.fall[i]; if ((q.s > 0.42) !== near) continue; x = p.X(q.x); y = p.fy + q.y * Z; block(p.g, p.m, x, y, q.w * q.s * Z, q.h * q.s * Z, q.a, q.n); if (q.big && q.t > 0.3 && q.s > 0.3) for (j = 0; j < 3; j++) fill(p.g, p.m[6], x - 6 + j * 6, y - (14 * q.s + j * 7) * Z, 1, 5); }
    if (near) for (i = 0; i < A.puff.length; i++) { q = A.puff[i]; u = q.t / 0.9; for (j = 0; j < 9; j++) { r = (3 + 6 * h(j, q.s, 67)) * (u < 0.3 ? 0.5 + u * 2 : 1.2 - u) * Z; if (r < 1) continue; x = p.X(q.x + (h(j, q.s, 68) - 0.5) * 34 + blows(p.o) * u * 40); y = p.fy + (14 + h(j, q.s, 69) * 24 - u * 10) * Z; for (n = -Math.round(r * 0.6); n < r * 0.6; n++) { b = r * Math.sqrt(Math.max(0, 1 - n * n / r / r * 2.2)); if (h(n, j + p.v, 78) > 0.15 + u * 0.5) fill(p.g, p.m[j % 3 ? 4 : 6], x - b * (0.7 + 0.6 * h(n, j, 79)), y + n, b * (1 + 0.8 * h(n, j, 80)), 1); } } }
  }
  // an old iron hook in the middle of the wall, and what is left of its chain: it points where the wind goes
  function iron(p) {
    var g = p.g, m = p.m, Z = p.Z, x = p.X(181), fy = p.fy, i, j, w = blows(p.o), a, px, py, b, top = Math.round(47 * Z); if (x < -80 || x > 260) return;
    for (i = 0; i < top; i++) fill(g, m[0], x + i * 0.13, fy - i, i < 8 ? 4 : i < top * 0.6 ? 3 : 2, 1); px = x + top * 0.13; py = fy - top; for (i = 0; i < 9 * Z; i++) { a = i / Z; fill(g, m[0], px + i, py - (a < 3 ? a : a < 6 ? 3 : 8 - a) * Z, 2, 3); }
    px += 9 * Z; for (i = 0; i < 11; i++) { a = Math.PI / 2 - w * (1.25 + 0.16 * Math.sin(p.t * 9 - i * 0.7)) * Math.min(1, 0.7 + i * 0.05); fill(g, m[0], px, py + 1, i & 1 ? 2 : 4, i & 1 ? 2 : 1); px += Math.cos(a) * 3 * Z; py += Math.sin(a) * 3 * Z; }
    for (i = 0; i < 13; i++) { b = (2 + 6 * h(i, 1, 70) * h(i, 2, 70)) * Z; a = p.X(163 + (i > 6 ? 18 : 0) + 17 * h(i, 3, 70)); for (j = 0; j < b; j++) fill(g, m[0], a + w * j * j * 0.16 / Z + (j > 2 ? Math.sin(p.t * 11 + i) * 0.6 : 0), fy - j, 1, 1); }      // dry grass
  }
  // the hole in the sky is closed: five old planks fall into the frame that he set up (timber() in draught_deeds.js draws the frame), then two battens over them
  function shutter(p) {
    var g = p.g, m = p.m, K = p.K, Z = p.Z, fy = p.fy, u = p.o.shut * 5, i, x, y, j, a, k, e, W = 17 * Z, H1 = 107 * Z, v = p.v; for (i = 0; i < 5; i++) {
      k = K.cl(u - i); if (k <= 0) break; a = (1 - k) * (1 - k) * (i & 1 ? 0.5 : -0.5); x = p.X(p.o.right - 8 + i * 17); y = fy - H1 - (1 - k) * 60 * Z;
      for (j = 0; j < H1; j++) { e = h(j >> 3, i, 74) * 1.7 + (h(j, i, v + 90) > 0.8 ? 1 : 0); fill(g, m[h(j >> 1, i, 72 + v) > 0.93 ? 3 : h(j >> 3, i, 73) > 0.8 ? 0 : 1], x + a * (j - H1 / 2) + e, y + j, W - 1 - e - h(j >> 2, i, 76) * 1.5, 1); if (h(j >> 1, i, v + 78) > 0.5) fill(g, m[4], x + a * (j - H1 / 2) + e, y + j, 1, 1); if (h(j >> 3, i, 79) > 0.6 && h(j, i, v + 95) > 0.2) fill(g, m[2], x + a * (j - H1 / 2) + W * (0.3 + 0.4 * h(j >> 4, i, 77)), y + j, 1, 1); }
      if (k >= 1) { fill(g, m[6], x + W * 0.4, fy - 82 * Z, 2, 2); fill(g, m[6], x + W * 0.4, fy - 14 * Z, 2, 2); }
    }
    if (u >= 5) for (i = 0; i < 2; i++) { y = fy - (i ? 22 : 88) * Z; x = p.X(p.o.right - 10); for (j = 0; j < 90 * Z; j++) { e = h(j >> 3, i, 97 + v) * 1.4; fill(g, m[0], x + j, y + e - j * (i ? 0.02 : -0.02), 1, 7 * Z - e); if (h(j >> 1, i, v + 98) > 0.35) fill(g, m[5], x + j, y + e - j * (i ? 0.02 : -0.02), 1, 1); } for (j = 0; j < 5; j++) fill(g, m[6], x + 9 * Z + j * W, y + 3 * Z, 2, 2); }
  }

  F.draught = { wind: blows, stone: function (x, y, d, w) { drop(x, y, w || 12, (w || 12) * 0.8, (d || 1) * 60, -70, (d || 1) * 5, 0, 0); }, block: block, poly: poly, state: function () { return A; }, stage: function () { return ST; } };

  // bodies out in the air have no shadow at the height of the wall: the picture behind is painted over it again
  function airy(S, next) {
    return function (g, ox, fy, hh) {
      var i, a, b, x, o = S.o, q = []; function out(u, v) { u = Math.max(0, Math.round(u - ox)); v = Math.min(180, Math.round(v - ox)); if (v > u) q.push(u, v - u); }
      if (LP && LP.g === g) {
        if (o.left > L0) out(ox, o.left); if (o.right < R0) out(o.right, ox + 180);      // where a stone is gone: also no blood that still lies there
        for (i = 0; i < 4; i++) { a = i & 1 ? S.V : S.P; if (a.hidden || a.sink || a.alpha < 0.5 || (i < 2 ? o.left > L0 : o.right < R0)) continue; x = i < 2 ? a.x - 14 : Math.max(o.right, a.x - 14); b = i < 2 ? Math.min(o.left, a.x + 14) : a.x + 14; if (b > x) out(x, b); }
        if (q.length) { if (R.Grit.rush.k) for (i = 0; i < q.length; i += 2) fill(g, LP.m[5], q[i], fy, q[i + 1], 3); else { g.save(); g.beginPath(); for (i = 0; i < q.length; i += 2) g.rect(q[i], fy - 1, q[i + 1], 18); g.clip(); behind(LP); floor(LP); g.restore(); } }
      }
      if (next) next(g, ox, fy, hh);
    };
  }

  F.room('draught', { phrases: false, name: 'THE DRAUGHT', arena: arena, who: R.Rig7.BODY.draught ? 'draught' : 'r1', span: [90, 270], mid: 132, options: function () { return { left: L0, right: R0, leftT: L0, rightT: R0, edge: 'p', wind: -1, windT: -1, stones: 3, still: 0, shut: 0, snow: 1, tip: 0, gust: 0, quiet: 0 }; }, music: 'room_draught', text: {
    says: '"IT IS A LONG WAY."',
    break: { act: 'YOU LIFT HIS FINGERS, ONE BY ONE.', after: ['THE WIND TAKES HIM.', 'HIS SWORD STAYS IN THE WALL.'] },
    letup: { act: 'YOU PULL HIM BACK OVER THE EDGE.', after: ['HE NAILS A SHUTTER OVER THE GAP.', 'IT IS WARMER IN HERE NOW.'] },
    betray: { act: 'HE TAKES YOUR HAND. YOU OPEN IT.', after: ['HE NEVER LOOKED DOWN.', 'HE LOOKED AT YOUR HAND.'] } } });
  F.on('draught', {
    // the wall stands high in the picture: there must be depth under it, also behind the cards
    floors: function (L, HH) { return [Math.max(Math.min(L.y - 27, 142), L.y - 74), Math.min(HH - 52, Math.round(HH * 0.62))]; },
    start: function (S, F0) {
      var o = S.o; fresh(); ST = S; o.edge = F0.edge; o.stones = F0.stones; lean(S); o.wind = o.windT; A.way = o.wind; if (!S.st) return; R.NightSets.place(S, S.mid, 33); tones();
    },
    hit: function (S, F0, r) { var o = S.o; o.stones = F0.stones; if (r.ev.indexOf('stone') >= 0) { if (o.edge === 'p') o.leftT += STONE; else o.rightT -= STONE; } if (r.ev.indexOf('turn') >= 0) o.edge = F0.edge; lean(S); }
  });
  // strokes of steel must be seen against white: here they are ink with a bone heart. (R.Grit.use gives the tones back in the next room)
  function tones() { var B = R.Art.fx7 && R.Art.fx7.brush, T = B && B.TONE, k, i, m = [PR.bone[5], INK, PR.stone[1], PR.stone[2], PR.stone[3], PR.stone[4]]; if (T) for (k in T) if ('SGFXNE'.indexOf(k) >= 0) for (i = 0; i < T[k].length; i++) T[k][i] = B.pack(m[Math.min(5, i)]); }
})(globalThis.RIVAL = globalThis.RIVAL || {});
