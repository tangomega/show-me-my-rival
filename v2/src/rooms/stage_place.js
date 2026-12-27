// SHOW ME MY RIVAL 2.0 - the Stage: its name, words and options, and its place.
// Options (S.o), kept in line with the rule (stage.rule.js) by start / hit / turn below. Every value that ends in T is where its partner is going; the place eases it in p.back by p.t.
//   set    '' 'S' 'G' 'F'  which painted set hangs now: storm sea, city gate, night wood ('' the bare black stage of the beginning).  setT the next one, setK 0..1 its fall from the flies
//          (set setT and setK = 0 and it falls by itself in 0.45 s, lands with a bang, dust and a wobble, and is then the set)
//   acts   how many kinds have been played by either (0..5): the scenery gets fuller of what was.     was  'SGF': the kinds that hung before; one cut-out of each still leans in the wings
//   bare   0..1  the sets fall flat (0..0.6 their boards go down) and are gone: brick wall, ladder, work light. Move it over about 0.6 s
//   house  0..1  the lights of the hall: seats before the stage come out of the dark, everything on the stage goes flat and grey
//   turned 0 | 1 the picture looks the other way: behind the two of them the hall, stalls and balconies, every seat empty, and the lamp of the spotlight high at the back
//   curtain 0..1 how far the curtain is down (1: its hem lies on their feet, before the bodies)      curtainB 0..1 the same behind the bodies
//   clap   0..1  a clap goes out over the seats: small strokes that run away from spotX. Set it to 1, it runs out by itself
// Light
//   spotX  world x, null: between the two; the lamp follows with a lag (if the light was out it is there at once).  spotR its radius, 0 = off.  spotFast how quickly it follows (7; 99 at once)
//   foot   0..1  the footlights along the edge.  footOut [world x, ...] lamps that are gone (kicked)      dark 0 | 1 nothing at all is lit
// The giant shadow on the scenery (it is him, larger and late)
//   shadow 0 | 1 there or not. One black, in the light and out of it.  shWho 'r' 'p' whose.  shZ how large (2.1).  shLag seconds late (0.16).  shX world x (null: at his back, away from you, so that the light between you stays clean).  shFlip true / false (null: as he is)
//   shPale 1: still a grey one, in strokes (before it wakes)
//   shPose the name of a clip: the shadow plays that by itself, whatever he does ('' = it copies him).  shF hold this frame of it (null: it runs).  shWhoP: the body of that clip ('actor')
// What scenery does
//   wob    0..1  it was hit: the flats shake from the top; runs out by itself
//   rip    [x, up, r, ...] holes torn through the painted canvas (x world, up from the boards). They go when a new set lands
//   tip    0..1  one large flat (tipKind 'S' a wave, 'G' the gate with an open doorway 34 wide and 62 high, 'F' a tree; '' = the set) at tipX stands before the backcloth, tips and falls to the front,
//          OVER the bodies; past 0.8 it lies on its face and you see laths. Whoever stands at tipX in the gate's doorway is spared. tipUp 0..1 shows it standing (behind the bodies) before it falls
//   trap   0..1  the trapdoor, at trapX (null: 180), 30 wide.  Let a body sink through it with a.sink = true and y > 0
(function (R) {
  'use strict';
  var M = Math, F = R.Fort, H = F.H, W = 440, UP = 230, OFF = 40, G = R.Rig7, ST = null;
  var sin = M.sin, abs = M.abs, DIM = [0, 0, 0, 1, 1, 2, 2];

  // ---------------------------------------------------------------- drawing with a pen: a shape on a canvas, read back as yes and no
  function mask(w, h, f) { var c = document.createElement('canvas'), g, d, a = new Uint8Array(w * h), i; c.width = w; c.height = h; g = c.getContext('2d'); g.fillStyle = g.strokeStyle = '#fff'; g.lineCap = g.lineJoin = 'round'; f(g); d = g.getImageData(0, 0, w, h).data; for (i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] > 120 ? 1 : 0; return a; }
  // three drawings, each lit and in the dark: q.lit[v], q.dim[v]
  function pair(K, w, h, f, dim) { var q = { lit: [], dim: [], w: w, h: h }, v, a; dim = dim || DIM; for (v = 0; v < 3; v++) { a = new Int8Array(w * h); (function (a, v) { q.lit.push(K.sheet(w, h, function (x, y) { return (a[y * w + x] = f(x, y, v)); })); q.dim.push(K.sheet(w, h, function (x, y) { var t = a[y * w + x]; return t < 0 ? t : dim[t]; })); })(a, v); } return q; }
  function im(q, p, lit) { return (lit ? q.lit : q.dim)[p.v].get(p.hue); }

  // ---------------------------------------------------------------- the sets
  function sky(K) {                                                    // the backcloth of the sea: a storm, laid on with a wide brush, and a bolt that somebody cut out of white card
    var bolt = mask(W, UP, function (g) { g.beginPath(); [[262, 0], [276, 0], [258, 44], [270, 46], [236, 104], [246, 66], [234, 64]].forEach(function (a, i) { g[i ? 'lineTo' : 'moveTo'](a[0], a[1]); }); g.fill(); });
    return pair(K, W, UP, function (x, y, v) {
      var s = K.st(x + v * 17, y + v * 29), c = K.big(x + y * 0.7, y * 2.4, 46) + (K.fl(x + v * 40, y) - 0.5) * 0.2, i = y * W + x; if (x % 110 < 1 && s > 0.2) return 1;
      if (bolt[i]) return 6; if (bolt[i - 2] || bolt[i + 2] || bolt[i + 1] || bolt[i - 1]) return 0;
      if (c > 0.6) return s > 0.8 ? 5 : s < 0.1 ? 2 : 4; if (c > 0.56) return s > 0.4 ? 3 : 5; return s > 0.9 ? 5 : s < 0.1 ? 4 : 6;
    }, [0, 1, 1, 1, 0, 1, 2]);
  }
  function wavePath(g, x, y, w, h) { g.moveTo(x, y); g.bezierCurveTo(x + w * 0.2, y - h * 0.1, x + w * 0.24, y - h * 0.8, x + w * 0.56, y - h); g.bezierCurveTo(x + w * 0.8, y - h * 1.08, x + w * 1.02, y - h * 0.8, x + w * 0.92, y - h * 0.52); g.bezierCurveTo(x + w * 0.88, y - h * 0.72, x + w * 0.7, y - h * 0.76, x + w * 0.68, y - h * 0.5); g.bezierCurveTo(x + w * 0.66, y - h * 0.24, x + w * 0.9, y - h * 0.12, x + w * 1.14, y); }
  function waveLines(g, x, y, w, h) { var i, k; g.lineWidth = 1.6; for (i = 1; i < 4; i++) { k = i / 4; g.beginPath(); g.moveTo(x + w * (0.14 + k * 0.4), y); g.bezierCurveTo(x + w * (0.26 + k * 0.3), y - h * 0.2, x + w * (0.28 + k * 0.26), y - h * (0.74 - k * 0.12), x + w * (0.56 + k * 0.1), y - h * (0.94 - k * 0.16)); g.stroke(); } }
  function waves(K, h, pw, ph) {                                      // one long board, sawn into breakers
    var w = 540, i, n = M.ceil(w / pw) + 1, body = mask(w, h, function (g) { g.fillRect(0, h - ph * 0.24, w, h); for (i = -1; i < n; i++) { g.beginPath(); wavePath(g, i * pw, h - ph * 0.2, pw, ph * (i & 1 ? 0.7 : 0.8)); g.fill(); } }), ln = mask(w, h, function (g) { for (i = -1; i < n; i++) waveLines(g, i * pw, h - ph * 0.2, pw, ph * (i & 1 ? 0.7 : 0.8)); });
    return pair(K, w, h, function (x, y, v) { var i = y * w + x, s = K.st(x * 2 + v * 11, y + v * 7), e; if (!body[i]) return -1; e = !body[i - 1] || !body[i + 1] || y > 0 && !body[i - w] || y < h - 1 && !body[i + w]; if (e) return 0; e = y > 4 && (!body[i - w * 4] || !body[i + 3] && !body[i + 4]); if (e) return s < 0.1 ? 4 : 6; if (ln[i]) return s > 0.1 ? 0 : 3; if (y > h - 4) return 0; return s > 0.76 ? 5 : s < 0.2 ? 2 : 4; });
  }
  function gate(K) {                                                   // a city wall no thicker than a thumb: two towers, a gateway, and low roofs to both sides. One can look past it into the dark
    var a = mask(W, UP, function (g) {
      function box(x, y, w, h) { g.fillRect(x + OFF, UP + y, w, h); } function teeth(x, y, w) { for (var i = 0; i < w - 5; i += 12) box(x + i, y - 9, 7, 10); }
      box(128, -128, 104, 128); teeth(130, -128, 104); box(82, -172, 50, 172); box(78, -182, 58, 16); teeth(78, -182, 60); box(228, -172, 50, 172); box(224, -182, 58, 16); teeth(224, -182, 60);
      box(-40, -64, 124, 64); teeth(-40, -64, 124); box(276, -64, 124, 64); teeth(276, -64, 124); g.beginPath(); [[-12, -60], [-12, -92], [6, -118], [24, -92], [24, -60], [318, -60], [318, -98], [334, -126], [350, -98], [350, -60]].forEach(function (q, i) { g[i % 5 ? 'lineTo' : 'moveTo'](q[0] + OFF, UP + q[1]); }); g.fill();
      g.beginPath(); g.moveTo(104 + OFF, UP - 192); g.lineTo(104 + OFF, UP - 214); g.lineTo(126 + OFF, UP - 208); g.lineTo(106 + OFF, UP - 202); g.fill(); });
    return pair(K, W, UP, function (X, Y, v) {
      var i = Y * W + X, x = X - OFF, y = Y - UP, s = K.st(X + v * 17, Y + v * 29), f = K.fl(X + v * 40, Y), d = K.lancet(x - 180, y, 27, -62, 40) + (f - 0.5) * 1.5, r, t; if (!a[i]) return -1;
      if (d > 0) { if (y > -34) return -1; return (X + 2) % 9 < 2 || (Y + 3) % 10 < 2 ? (s > 0.4 ? 3 : 0) : -1; }      // the gate is up; its painted bars hang in the arch
      if (!a[i - 1] || !a[i + 1] || !a[i - W] || d > -2) return 0; if (d > -9) return M.floor(M.atan2(y + 62, x - 180) * 7 + 40) & 1 || y > -60 && (Y >> 3) & 1 ? 6 : 2;
      if ((abs(x - 107) < 3 || abs(x - 253) < 3) && (y > -150 && y < -128 || y > -104 && y < -84)) return 0; if (abs(x - 128) < 1 || abs(x - 232) < 1) return y > -128 || 1 ? 0 : 5;
      if (y > -4) return 0; r = M.floor(Y / 9); t = K.h(M.floor((X + (r & 1) * 8) / 16), r, 71); if ((Y % 9 === 0 || (X + (r & 1) * 8) % 16 === 0) && t > 0.42 && f > 0.2) return 2;      // stones, painted where the painter had the patience
      if (x > 122 && x < 132 || x > 268 && x < 278) return s > 0.5 ? 3 : 2; return s > 0.88 ? 6 : s < 0.2 ? 4 : 5;
    });
  }
  function night(K) { return pair(K, W, UP, function (x, y, v) { var s = K.st(x + v * 17, y + v * 29), h = y / UP + (K.big(x + v * 3, y, 30) - 0.5) * 0.5; if (x % 110 < 1 && s > 0.2) return 1; if (y > UP - 5) return s > 0.7 ? 2 : 1; return h > 0.44 ? (s > 0.8 ? 6 : s < 0.14 ? 4 : 5) : h > 0.3 ? (s > 0.6 ? 4 : s < 0.2 ? 2 : 3) : s > 0.7 ? 3 : 2; }, [0, 0, 1, 1, 1, 2, 2]); }
  function limb(g, x, y, a, l, w, n, sd, K) { var i, x1 = x + M.cos(a) * l, y1 = y - sin(a) * l, k; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); if (n < 1) return; k = K.h(n, sd, 81) > 0.45 ? 3 : 2; for (i = 0; i < k; i++) limb(g, x1, y1, a + (i - (k - 1) / 2) * 0.62 + (K.h(sd, i, 82 + n) - 0.5) * 0.4, l * (0.6 + K.h(i, sd, 83 + n) * 0.22), w * 0.6, n - 1, sd * 3 + i + 1, K); }
  function trees(K, list) {                                            // [x, width, seed]: bare flat trees, bark in three strokes, a brace and a foot of raw lath
    var tr = mask(W, UP, function (g) { list.forEach(function (q) { var x = q[0] + OFF; g.beginPath(); g.moveTo(x - q[1], UP); g.lineTo(x - q[1] * 0.5, UP - 14); g.lineTo(x - q[1] * 0.4, UP - 62); g.lineTo(x + q[1] * 0.4, UP - 62); g.lineTo(x + q[1] * 0.5, UP - 14); g.lineTo(x + q[1], UP); g.fill(); limb(g, x, UP - 58, M.PI / 2 + (K.h(q[2], 1, 80) - 0.5) * 0.3, 34, q[1] * 0.72, 4, q[2], K); }); });
    return pair(K, W, UP, function (x, y, v) { var i = y * W + x, s, e; if (!tr[i]) return -1; s = K.st(x * 3 + v * 11, (y >> 1) + v * 7); e = !tr[i - 1] || !tr[i + 1]; if (e) return y > UP - 66 && !tr[i - 1] ? (K.fl(x + v * 30, y) > 0.2 ? 6 : 0) : 0; if (y > UP - 74 && !tr[i - 2]) return 5; return s > 0.86 ? 4 : s < 0.1 ? 2 : 1; }, [0, 0, 0, 1, 2, 2, 3]);
  }
  function back(K) {                                                   // the bare stage: black boards to the back, ropes, a rail, flats that lean with their faces to the wall
    var ln = mask(W, UP, function (g) {
      g.lineWidth = 2; [[8, 96, 60], [296, 78, 74], [352, 120, 46]].forEach(function (q) { var x = q[0] + OFF, y = UP - q[1], w = q[2]; g.strokeRect(x, y, w, q[1] - 2); g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, UP - 2); g.moveTo(x, y + q[1] / 2); g.lineTo(x + w, y + q[1] / 2); g.stroke(); });
      g.lineWidth = 3; g.beginPath(); g.moveTo(84 + OFF, UP - 40); g.lineTo(284 + OFF, UP - 40); g.stroke(); });
    var fl = mask(W, UP, function (g) { [[8, 96, 60], [296, 78, 74], [352, 120, 46]].forEach(function (q) { g.fillRect(q[0] + OFF, UP - q[1], q[2], q[1]); }); });
    var bag = mask(W, UP, function (g) { [[104, 120], [122, 74], [206, 98], [252, 134], [276, 60]].forEach(function (q) { var x = q[0] + OFF, y = UP - q[1]; g.fillRect(x - 0.7, 0, 1.6, y); g.beginPath(); g.moveTo(x, y - 3); g.quadraticCurveTo(x + 8, y + 10, x + 6, y + 18); g.lineTo(x - 6, y + 18); g.quadraticCurveTo(x - 8, y + 10, x, y - 3); g.fill(); }); [90, 142, 164, 190, 232, 268].forEach(function (x) { g.fillRect(x + OFF - 0.5, 0, 1.2, UP - 38); g.beginPath(); g.ellipse(x + OFF, UP - 34, 4, 8, 0, 0, 7); g.lineWidth = 2; g.stroke(); }); });
    return pair(K, W, UP, function (x, y, v) { var i = y * W + x, s = K.st(x * 2 + v * 17, y + v * 29), f = K.fl(x + v * 40, y); if (bag[i]) return f < 0.12 ? 3 : !bag[i - 2] && bag[i + 2] ? 2 : 0; if (ln[i]) return s > 0.12 ? 5 : 1; if (fl[i]) return s > 0.8 ? 3 : 2; if (x % 15 < 1) return f > 0.15 ? 1 : 3; if (y > UP - 5) return 0; return s > 0.8 ? 5 : s < 0.22 ? 3 : 4; }, [0, 0, 0, 0, 1, 2, 2]);
  }
  function brick(K) {                                                  // what is behind it all: a brick wall that nobody was meant to see, a ladder, pipes, a lamp on a stand
    var ld = mask(W, UP, function (g) { var i; g.lineWidth = 3; g.beginPath(); g.moveTo(250 + OFF, UP); g.lineTo(262 + OFF, 0); g.moveTo(272 + OFF, UP); g.lineTo(284 + OFF, 0); g.stroke(); g.lineWidth = 2; for (i = 10; i < UP; i += 11) { g.beginPath(); g.moveTo(250 + OFF + i * 0.052, UP - i); g.lineTo(272 + OFF + i * 0.052, UP - i); g.stroke(); } });
    var st = mask(W, UP, function (g) { g.lineWidth = 2; g.beginPath(); [[84, 0, 92, -26], [100, 0, 92, -26], [92, 0, 92, -74]].forEach(function (q) { g.moveTo(q[0] + OFF, UP + q[1]); g.lineTo(q[2] + OFF, UP + q[3]); }); g.stroke(); g.beginPath(); g.arc(92 + OFF, UP - 80, 6, 0, 7); g.fill(); g.lineWidth = 5; g.beginPath(); g.moveTo(30 + OFF, 0); g.lineTo(30 + OFF, UP - 52); g.lineTo(-40 + OFF, UP - 52); g.stroke(); });
    return pair(K, W, UP, function (x, y, v) { var i = y * W + x, r = M.floor(y / 7), c = x + (r & 1) * 7, t = K.h(M.floor(c / 14), r, 91), s = K.st(x + v * 17, y + v * 29), f = K.fl(x + v * 40, y), d = M.sqrt((x - 92 - OFF) * (x - 92 - OFF) + (y - UP + 80) * (y - UP + 80)) + (f - 0.5) * 6;
      if (d < 5) return 6; if (ld[i] || st[i]) return 0; if (y > UP - 5) return 1; if (y % 7 === 0 || c % 14 === 0) return f > 0.3 ? 1 : 2; if (d < 30) return s > 0.3 ? 5 : 4;  return t > 0.8 ? 2 : t < 0.12 ? 4 : s > 0.85 ? 2 : 3; }, [0, 0, 1, 1, 2, 2, 4]);
  }
  function hall(K) {                                                   // the other way: everything they ever played for
    return pair(K, W, UP, function (X, Y, v) {
      var x = X - OFF - 180, y = UP - Y, s = K.st(X + v * 17, Y + v * 29), f = K.fl(X + v * 40, Y), r, h, w, u, t, d, b;
      d = M.sqrt(x * x + (y - 206) * (y - 206)) + (f - 0.5) * 4; if (d < 7) return 6; if (d < 40 && (M.floor(M.atan2(y - 206, x) * 5 + 20) & 1) && s > 0.4) return 4;
      b = y + x * x * 0.0009;                                          // the two balconies bend towards us at the sides
      if (b > 104 && b < 116 || b > 152 && b < 163) { t = b > 140 ? b - 152 : b - 104; u = K.md(x, 26); return t < 1.6 || t > 9.6 ? 0 : u < 2 ? 1 : abs(u - 14) + abs(t - 5.4) < 5 ? 5 : s > 0.7 ? 4 : 3; }
      if (b > 116 && b < 152 || b >= 163 && b < 196) { t = b > 160 ? b - 163 : b - 116; u = K.md(x + (t > 9 ? 5 : 0), 11); h = t % 9; return t < 18 && u > 1.6 && h < 6 && !(h > 4.4 && (u < 3 || u > 9.6)) ? (h > 4.6 ? 4 : s > 0.7 ? 3 : 2) : u < 0 ? 0 : s > 0.93 ? 1 : 0; }
      if (b >= 196) return s > 0.92 ? 2 : s < 0.2 ? 0 : 1; if (y > 98) return 0;
      for (r = 0, h = 15, t = 0; t + h < y; r++) { t += h; h *= 0.87; if (h < 4.2) h = 4.2; } u = y - t; w = h * 1.25; x += (r & 1) * w / 2; if (abs(x) < 7 - r * 0.3 && !(r & 1)) return 0; x = K.md(x, w);
      if (x < 1.2 || u > h * 0.86 || u < 1 || u > h * 0.62 && (x < w * 0.2 || x > w * 0.95)) return 0; return u > h * 0.66 ? (s > 0.2 ? 5 : 4) : u < h * 0.28 ? 1 : s > 0.8 ? 3 : 2;
    }, [0, 0, 0, 1, 1, 2, 5]);
  }
  // ---------------------------------------------------------------- cloth, boards, seats
  function drape(K, w, h, dim) { return pair(K, w, h, function (x, y, v) { var f = K.fl(x + v * 40, y), k = x + 5 * sin(y * 0.02 + 1) + (K.big(x, y, 40) - 0.5) * 10, u = K.md(k, 22), n = M.floor(k / 22), e = h - y, hem = 4 + 5 * K.h(n, 1, 61) + (K.h(M.floor(x / 3), 2, 61)) * 5; if (e < hem * 0.6) return -1; if (K.h(n, 5, 61) > 0.8 && abs(u - 11) < 4 * K.big(3, y, 9) - 0.6 && y > h * 0.35 && y < h * 0.9) return -1; if (e < hem + 8 && e > hem + 4) return f > 0.12 ? 5 : 1; u += (f - 0.5) * 3; return u < 3 ? 0 : u < 8 ? 2 : u < 12 ? (K.st(x * 3 + v * 9, y) > 0.24 ? 4 : 2) : u < 16 ? 2 : u < 19 ? 1 : 0; }, dim || [0, 0, 1, 1, 2, 2, 3]); }
  function boards(K) { return pair(K, W, 36, function (X, y, v) { var k = 1 + y / 54, x = (X - 220) / k + 400, u = K.md(x, 13), n = M.floor(x / 13), s = K.st(M.round(X * 0.6) + v * 31, y * 5 + v * 13); if (y < 2) return s > 0.4 ? 4 : 0; if (u < 1.3 / k) return 0; if (K.h(n, 4, 65) > 0.72 && y === 6 + (n * 7 % 20 + 20) % 20) return 1; if (y > 32) return y > 34 ? 0 : 6; return s > 0.86 ? 6 : s < 0.2 ? 3 : K.h(n, 2, 65) > 0.6 ? 4 : 5; }, [0, 0, 0, 1, 1, 2, 3]); }
  function seats(K) {                                                  // the first rows, from behind their backs, larger and larger
    return pair(K, W, 120, function (X, y, v) { var t = 0, h = 20, r = 0, u, w, x, s = K.st(X * 2 + v * 11, y + v * 7), d; while (t + h < y) { t += h; h *= 1.3; r++; } u = (y - t) / h; w = h * 1.02; x = K.md(X - 220 + (r & 1) * w / 2, w) / w - 0.5; d = abs(x); if (d > 0.44 || u < 0.12 + (d > 0.3 ? (d - 0.3) * 1.5 : 0)) return 0; if (u < 0.2 + (d > 0.3 ? (d - 0.3) * 1.5 : 0)) return 5; return d > 0.4 ? 0 : s > 0.86 ? 4 : s < 0.2 ? 1 : 2 + (r & 1); }, [0, 0, 0, 0, 0, 1, 1]);
  }
  // ---------------------------------------------------------------- one flat by itself, 120 x 128, its foot in the middle of the lower edge: face and back
  var FWD = 120, FHT = 128;
  function flat1(K, k) {
    var i, door = k === 'G', a = mask(FWD, FHT, function (g) {
      if (k === 'S') { g.beginPath(); wavePath(g, 2, 126, 104, 118); g.fill(); g.fillRect(2, 116, 112, 12); } else if (k === 'F') { g.beginPath(); g.moveTo(44, 128); g.lineTo(54, 110); g.lineTo(55, 60); g.lineTo(66, 60); g.lineTo(67, 110); g.lineTo(78, 128); g.fill(); limb(g, 60, 64, 1.62, 24, 9, 4, 5, K); }
      else { g.fillRect(6, 14, 108, 114); for (i = 6; i < 112; i += 16) g.fillRect(i, 4, 10, 12); } });
    var ln = mask(FWD, FHT, function (g) { if (k === 'S') waveLines(g, 2, 126, 104, 118); });
    var bk = mask(FWD, FHT, function (g) { g.lineWidth = 3; g.beginPath(); if (k === 'F') { g.moveTo(60, 126); g.lineTo(60, 30); g.moveTo(40, 122); g.lineTo(80, 122); } else { g.strokeRect(8, 18, 104, 106); g.moveTo(8, 18); g.lineTo(112, 124); g.moveTo(112, 18); g.lineTo(8, 124); g.moveTo(8, 50); g.lineTo(112, 50); } g.stroke(); });
    function hole(x, y) { return door && K.lancet(x - 60, y - FHT, 17, -44, 24) > 0; }
    function edge(i) { return !a[i - 1] || !a[i + 1] || !a[i - FWD]; }
    return { face: pair(K, FWD, FHT, function (x, y, v) { var i = y * FWD + x, s = K.st(x + v * 17, y + v * 29), f = K.fl(x + v * 40, y), r = y >> 3, d; if (!a[i] || hole(x, y)) return -1; if (edge(i) || hole(x - 1, y) || hole(x + 1, y) || hole(x, y + 1)) return 0; if (k === 'F') return !a[i - 3] ? 5 : s > 0.86 ? 4 : 1; if (k === 'S') return ln[i] ? 0 : y > 4 && !a[i - FWD * 5] ? 6 : s > 0.76 ? 6 : s < 0.2 ? 3 : 5; d = K.lancet(x - 60, y - FHT, 17, -44, 24); if (d > -7) return r & 1 ? 6 : 2; if ((y % 8 === 0 || (x + (r & 1) * 7) % 14 === 0) && f > 0.4) return 2; return s > 0.88 ? 6 : s < 0.2 ? 4 : 5; }),
      back: pair(K, FWD, FHT, function (x, y, v) { var i = y * FWD + x, s = K.st(x + v * 17, y + v * 29); if (!a[i] || hole(x, y)) return -1; if (bk[i]) return s > 0.1 ? 5 : 0; if (edge(i)) return 4; return s > 0.85 ? 3 : 2; }) };
  }

  // ---------------------------------------------------------------- the giant shadow: the body as it was a moment ago, two and a bit times as large, torn at the edge
  var SHW = 190, SHH = 200, sh = { ring: [], at: 0, own: { t: 0, x: 0, y: 0, flip: false, rate: 1, seg: 0, f0: 0, f1: 0, pre: 0, hurt: 0, alpha: 1, mask: '', clip: '', who: 'actor' }, cv: null, off: 0, x: 0, on: false, t: -9, lx: 0, ly: 0, w: 0, h: 0 };
  function keep(a, t) { var s = a.rig7, q, n; if (!s || s.who !== a.who || !(s.rx1 >= s.rx0)) return null; q = sh.ring[sh.at = (sh.at + 1) % 40] || (sh.ring[sh.at] = { d: null }); q.w = s.rx1 - s.rx0 + 1; q.h = s.ry1 - s.ry0 + 1; n = q.w * q.h; if (!q.d || q.d.length < n) q.d = new Uint8Array(M.max(n, 9000)); q.d.set(s.raw.subarray(0, n)); q.D = s.d; q.x0 = s.rx0 - G.X0; q.y0 = s.ry0 - G.Y0; q.dir = s.dir; q.x = a.x; q.y = a.y; q.t = t; return q; }
  function shade(p, S, dt) {
    var o = p.o, who = o.shWho === 'p' ? S.P : S.V, t = p.t, q = null, i, b, z = o.shZ || 2.1, x, y, u, w, k, c, g, X, Y, dir, ox, m, v, r0, r1, ink, thread, B, X0, Y0; sh.on = false; if (!o.shadow || o.bare > 0.5 && !o.shPose || o.turned) return;
    if (o.shPose) {
      k = sh.own; b = o.shWhoP || 'actor'; if (k.clip !== o.shPose || k.who !== b) { k.who = b; k.clip = o.shPose; k.t = 0; k.def = R.Art.anim(k.who, k.clip) || R.Art.anim(k.who, 'idle'); if (!k.def) return; } else k.t += dt * 1000; if (o.shF !== null && o.shF !== undefined) { for (k.t = 0, i = 0; i < o.shF && i < k.def.n; i++) k.t += k.def.dur[i]; k.t += k.def.dur[M.min(k.def.n - 1, o.shF)] * 0.5; }
      k.x = o.shX === null || o.shX === undefined ? who.x : o.shX; k.flip = o.shFlip === null || o.shFlip === undefined ? !!who.flip : !!o.shFlip; b = G.K; G.advance(k, t + 100); q = keep(k, t);
    } else {
      if (who.hidden || !who.rig7) return; keep(who, t); w = t - (o.shLag === undefined ? 0.16 : o.shLag); for (i = 0; i < sh.ring.length; i++) { b = sh.ring[i]; if (b && b.t <= t + 0.001 && b.t > t - 0.6 && (!q || abs(b.t - w) < abs(q.t - w))) q = b; } sh.own.clip = '';
    }
    if (!q) return; dir = o.shPose || o.shFlip === null || o.shFlip === undefined ? q.dir : o.shFlip ? -1 : 1; ox = o.shX === null || o.shX === undefined || o.shPose ? q.x : o.shX;
    x = dir > 0 ? q.x0 / q.D : -(q.x0 + q.w) / q.D; w = M.min(SHW, M.ceil(q.w / q.D * z) + 4); k = M.min(SHH, M.ceil(q.h / q.D * z) + 4); c = who === S.V ? S.P : S.V; sh.off += ((who.x < c.x ? -1 : 1) * (S.busy ? 27 : 15) - sh.off) * M.min(1, dt * 6); sh.x = o.shX === null || o.shX === undefined ? ox + sh.off : ox; sh.lx = M.round(x * z) - 2; sh.ly = M.round(q.y0 / q.D * z) - 2; sh.w = w; sh.h = k; r0 = (p.v * 41) & 127;
    if (!sh.cv) { c = sh.cv = document.createElement('canvas'); c.width = SHW; c.height = SHH; c.g = c.getContext('2d'); c.dat = c.g.createImageData(SHW, SHH); c.u = new Uint32Array(c.dat.data.buffer); }
    m = sh.cv.u; ink = abgr(p.m[o.shPale ? 2 : 0]); thread = abgr(p.m[3]); r1 = q.D / z; B = who.hidden || !who.rig7 || who.rig7.who !== who.who ? null : who.rig7; if (B) { X0 = B.rx0 - G.X0; Y0 = B.ry0 - G.Y0; }      // black, and a dry thread along its edge that keeps hat, arm and blade apart from a dark wall
    for (Y = 0; Y < k; Y++) for (X = 0; X < w; X++) {
      x = (X - 2) * r1; y = (Y - 2) * r1; if (dir < 0) x = q.w - 1 - x; u = M.floor(x); v = M.floor(y); b = 0;
      if (u >= -1 && v >= -1 && u < q.w && v < q.h) { x -= u; y -= v; b = (at(q, u, v) * (1 - x) + at(q, u + 1, v) * x) * (1 - y) + (at(q, u, v + 1) * (1 - x) + at(q, u + 1, v + 1) * x) * y; if (b > 0) b += (p.K.fl(X + r0, Y) - 0.5) * 0.4; }
      if (b > 0.42 && B && near(B, B.dir * (sh.x + sh.lx + X - who.x) * B.d - X0, (sh.ly + Y - who.y) * B.d - Y0, 2 * B.d)) b = 0.03;      // a seam of light round him, or he drowns in it
      m[Y * SHW + X] = b > 0.42 ? (o.shPale && p.K.st(X * 2 + r0, Y) > 0.72 ? thread : ink) : b > 0.02 && p.K.st(X * 2 + r0, Y) > 0.3 ? thread : 0;
    }
    sh.cv.g.putImageData(sh.cv.dat, 0, 0, 0, 0, w, k); sh.on = true;
  }
  function on(B, x, y) { x = M.round(x); y = M.round(y); var w = B.rx1 - B.rx0 + 1; return x >= 0 && y >= 0 && x < w && y <= B.ry1 - B.ry0 && B.raw[y * w + x] > 0; }
  function near(B, x, y, r) { return on(B, x, y) || on(B, x - r, y) || on(B, x + r, y) || on(B, x, y - r) || on(B, x, y + r); }
  function at(q, x, y) { return x >= 0 && y >= 0 && x < q.w && y < q.h && q.d[y * q.w + x] ? 1 : 0; }
  function abgr(c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }

  // ---------------------------------------------------------------- once for each picture: what runs by itself
  var sp = { x: 180, r: 0 }, lt = 0, land = -9, told = 0;
  function run(p) {
    var o = p.o, S = ST, dt = p.t - lt, x; if (dt === 0) return; if (!(dt > 0 && dt < 0.3)) dt = dt < 0 || dt > 0.3 ? 0.016 : dt; lt = p.t; if (land > p.t) land = -9;
    x = o.spotX === null || o.spotX === undefined ? (S ? (S.P.x + S.V.x) / 2 : 180) : o.spotX; if (sp.r < 6) sp.x = x; sp.x += (x - sp.x) * M.min(1, dt * (o.spotFast || 7)); sp.r = o.dark ? 0 : o.spotR;
    if (o.setK < 1) { if (o.setT === o.set && o.setK === 0 && !o.again) o.setK = 1; else { o.setK = M.min(1, o.setK + dt / 0.45); if (o.setK >= 1) { if (o.set && o.set !== o.setT && o.was.indexOf(o.set) < 0) o.was += o.set; o.set = o.setT; o.rip.length = 0; o.wob = 1; land = p.t; bang(S); } } }
    if (o.wob > 0) o.wob = M.max(0, o.wob - dt * 1.3); if (o.clap > 0) o.clap = M.max(0, o.clap - dt * 1.6); if (S) shade(p, S, dt); x = R.Scenes.nfight;
    if (x && x.line && /CURTAIN$/.test(x.line)) { if ((told += dt) > 1.1) x.line = null; } else told = 0;      // it has been read; the end belongs to the picture
  }
  function bang(S) { H.sfx('land', 0.6, 1); H.sfx('step', 0.7, 0.9); if (S) { S.kit.shake(3.4); } }

  // ---------------------------------------------------------------- putting it up
  // a drawing in slices, so that it can shake from the top (wob) and go down on its foot (k: its height, 1 whole)
  function put(p, cv, x, y, w, h, k, wob) {
    var g = p.g, n, i, a, b, s, t = p.t; x = M.round(x); if (k <= 0.02) return; if (k > 0.99 && !(wob > 0.03)) { g.drawImage(cv, x, y - h, w, h); return; }
    n = 14; for (i = 0; i < n; i++) { a = M.floor(i * h / n); b = M.floor((i + 1) * h / n); s = wob > 0.03 ? M.round(sin(t * 31 - i * 0.12) * wob * 5 * (1 - i / n)) : 0; if (M.round(b * k) > M.round(a * k)) g.drawImage(cv, 0, a, w, b - a, x + s, y - M.round((h - a) * k), w, M.max(1, M.round((h - a) * k) - M.round((h - b) * k))); }
  }
  function ropes(p, xs, y, c) { for (var i = 0; i < xs.length; i++) p.K.fill(p.g, c, xs[i] - p.cx, y - 260, 1, 260); }
  function scene(p, kind, lit, dy, k, dx) {                            // one set, dy above its place, dx beside it, k its height as it goes down or up
    var o = p.o, q = p.q, x = -OFF - p.cx + (dx || 0), y = p.fy + dy, w = o.wob, t = p.t, i, g = p.g, m = p.m, mx, my, a;
    if (kind === 'S') {
      put(p, im(q.sky, p, lit), x, y, W, UP, k, w * 0.6); a = t * 0.9;
      put(p, im(q.wv[0], p, lit), x - 50 + sin(a) * 16, y - 26 + sin(a * 1.7) * 3, 540, 96, k, w); put(p, im(q.wv[1], p, lit), x - 74 - sin(a + 0.6) * 20, y - 9 + sin(a * 1.6 + 2) * 3, 540, 78, k, w); put(p, im(q.wv[2], p, lit), x - 40 + sin(a + 1.4) * 14, y, 540, 40, k, w * 0.5);
    } else if (kind === 'G') { if (dy < -1) p.K.fill(g, m[lit ? 1 : 0], x + 120, y - 2, 190, 2); put(p, im(q.gate, p, lit), x, y, W, UP, k, w); }
    else if (kind === 'F') {
      put(p, im(q.night, p, lit), x, y, W, UP, k, w * 0.5); a = sin(t * 1.1) * 7 * (1 + w * 2); mx = 226 - p.cx + a; my = y - 150 * k; if (k > 0.6) { p.K.fill(g, m[lit ? 0 : 1], (226 - p.cx + mx) / 2, my - 100, 1, 78); g.drawImage(im(q.moon, p, lit || p.o.spotR > 0), M.round(mx) - 24, M.round(my) - 24); }
      put(p, im(q.tr[0], p, lit), x + sin(t * 0.7) * 2, y - 3, W, UP, k, w); put(p, im(q.tr[1], p, lit), x, y, W, UP, k, w);
    }
    if (kind && k > 0.9) for (i = 0; i < o.rip.length; i += 3) hole(p, o.rip[i] - p.cx, y - o.rip[i + 1], o.rip[i + 2], lit);
  }
  function hole(p, x, y, r, lit) { var g = p.g, i, a, q, n = 22, j; for (j = 0; j < 2; j++) { g.fillStyle = R.Pal.hex[p.m[j ? 0 : lit ? 6 : 2]]; g.beginPath(); for (i = 0; i < n; i++) { a = i / n * M.PI * 2; q = r * (j ? 0.86 : 1.06) * (0.72 + 0.5 * p.K.h(i, x + p.cx | 0, 33 + (j ? 0 : p.v))); g.lineTo(M.round(x + M.cos(a) * q * 0.8), M.round(y + sin(a) * q)); } g.fill(); } }
  function wings(p, lit) {                                             // what was played leans at the sides
    var o = p.o, i, k, X = [26, 338, 60]; for (i = 0; i < o.was.length; i++) { k = o.was[i]; if (k !== o.set || o.was.length > 2) p.g.drawImage(im(p.q.one[k].face, p, lit), M.round(X[i] - p.cx) - 60, p.fy - FHT); }
  }
  function world(p, lit) {
    var o = p.o, q = p.q, x = -OFF - p.cx, k, e;
    if (o.turned) { p.g.drawImage(im(q.hall, p, lit || o.house > 0.5), x, p.fy - UP); return; }
    if (o.bare > 0) p.g.drawImage(im(q.brick, p, lit || o.house > 0.5), x, p.fy - UP); else p.g.drawImage(im(q.back, p, lit), x, p.fy - UP);
    k = M.cos(M.min(1, o.bare / 0.6) * M.PI / 2); if (o.bare < 0.6) { wings(p, lit); if (o.set) scene(p, o.set, lit, 0, k); }
    if (o.setK < 1 && o.setT) { e = 1 - o.setK * o.setK; if (o.setT === 'S') scene(p, 'S', lit, 0, 1, M.round(e * 380)); else if (o.setT === 'F') scene(p, 'F', lit, 0, 1 - e); else scene(p, o.setT, lit, -M.round(e * 250), 1); }      // the sea is pushed on from the wings, the wood is pulled up from the boards, the city falls
    if (o.tipUp > 0 && !(o.tip > 0)) put(p, im(q.one[o.tipKind || o.set || 'G'].face, p, lit), (o.tipX === null ? 180 : o.tipX) - 60 - p.cx, p.fy, FWD, FHT, o.tipUp, o.wob);
  }
  function disc(p, x, y, r, ry) { var g = p.g, i, a, q; g.beginPath(); for (i = 0; i < 72; i++) { a = i / 72 * M.PI * 2; q = 1 + (p.K.h(i, p.v, 23) - 0.5) * 0.06; g.lineTo(M.round(x + M.cos(a) * r * q), M.round(y + sin(a) * (ry || r) * q)); } g.closePath(); }
  function spot(p) { return [sp.x - p.cx, p.fy - M.min(62, sp.r * 0.84), sp.r]; }

  function drawBack(p) {
    var o = p.o, g = p.g, m = p.m, K = p.K, c, i, a, y, x, w, lx, ex, ey, n, top; run(p); g.imageSmoothingEnabled = false; K.fill(g, m[0], 0, p.fy - 420, 180, 420); if (o.dark) return;
    world(p, false); c = spot(p); top = p.fy - UP;
    if (top > 0) { if (o.set !== '' && o.bare < 0.5) ropes(p, [40, 96, 150, 210, 264, 320], top + 2, m[1]); }
    if (c[2] > 4 && !o.turned && !(o.house > 0.5)) {                                       // the way of the light, high from the left: long dry strokes
      lx = c[0] - 110; y = c[1] - 330;
      for (i = 0; i < 90; i++) { a = i < 24 ? (i & 1 ? 1 : -1) * (0.985 - K.h(i, p.v, 24) * 0.05) : (K.h(i, 1, 24) * 2 - 1) * 0.94; n = 0.1 + K.h(i, 2 + p.v, 26) * 0.66; w = n + 0.1 + K.h(i, 5 + p.v, 26) * 0.24; ex = c[0] + a * c[2] * 0.96; ey = c[1] - c[2] * 0.3; for (; n < w; n += 0.012) K.fill(g, m[i < 24 ? 3 : i % 3 ? 2 : 1], lx + (ex - lx) * n, y + (ey - y) * n, 1, 4); }
    }
    if (c[2] > 2) { g.save(); disc(p, c[0], c[1], c[2]); g.clip(); world(p, true); g.restore(); }
    if (sh.on) g.drawImage(sh.cv, 0, 0, sh.w, sh.h, M.round(sh.x - p.cx) + sh.lx, p.fy + sh.ly, sh.w, sh.h);
    if (o.curtainB > 0) curtain(p, o.curtainB, -2);
    a = p.t - land; if (a >= 0 && a < 0.8) for (i = 0; i < 26; i++) { x = K.h(i, 3, 27) * 360 - p.cx; w = (3 + K.h(i, 4, 27) * 9) * (1 - a * 0.9); y = p.fy - a * (10 + K.h(i, 5, 27) * 50) * (1 - a * 0.5); K.fill(g, m[i % 3 ? 3 : 5], x + (x > c[0] ? 1 : -1) * a * 30, y - w * 0.5, w * 1.6, M.max(1, w * 0.6)); }
    if (top > -60) { x = -K.md(p.cx, 132); for (; x < 180; x += 132) g.drawImage(im(p.q.top, p, false), x, p.fy - 236 - 66); if (p.fy - 300 > 0) K.fill(g, m[0], 0, 0, 180, p.fy - 300); }
  }
  function drawFloor(p) {
    var o = p.o, g = p.g, m = p.m, K = p.K, fy = p.fy, x = -OFF - p.cx, i, a, c, w, h, y, n, out; K.fill(g, m[0], 0, fy, 180, 260); if (o.dark) return;
    g.drawImage(im(p.q.floor, p, o.house > 0.5), x, fy); c = spot(p);
    if (c[2] > 2) { g.save(); disc(p, c[0] + 4, fy + 13, c[2] * 0.96, 17); g.clip(); g.drawImage(im(p.q.floor, p, true), x, fy); g.restore(); }
    if (o.bare > 0.4 && !o.turned) for (i = 0; i < 16; i++) { w = 30 + K.h(i, 1, 28) * 60; K.fill(g, m[i % 4 ? 2 : 4], K.h(i, 2, 28) * 380 - 20 - p.cx, fy + 1 + K.h(i, 3, 28) * 5, w, 1 + (i & 1)); }
    if (o.trap > 0) { x = (o.trapX === null || o.trapX === undefined ? 180 : o.trapX) - p.cx; w = 15; h = M.round(15 * o.trap); for (i = 0; i < h; i++) K.fill(g, m[0], x - w - i * 0.3, fy + 4 + i, w * 2 + i * 0.6, 1); K.fill(g, m[6], x - w, fy + 3, w * 2, 1); K.fill(g, m[3], x - w - 5, fy + 4 + h, w * 2 + 10, 2); }
    // the footlights: shells along the edge, each with its small fan of light on the boards
    y = fy + 31; for (i = 0; i < 14; i++) { a = 9 + i * 27; x = a - p.cx; if (x < -14 || x > 194) continue; out = false; for (n = 0; n < o.footOut.length; n++) if (abs(o.footOut[n] - a) < 14) out = true; h = out ? 0 : o.foot * (o.house > 0.5 ? 0.4 : 1); K.fill(g, m[0], x - 7, y + 1, 15, 6); if (out) { K.fill(g, m[2], x - 4, y + 3, 5, 2); continue; } if (h > 0.05) { for (n = 0; n < 5; n++) { w = 9 - n * 1.6 + K.h(i, n + p.v * 7, 29) * 5; K.fill(g, m[n < 2 ? 5 : 4], x - w, y - 1 - n * 2, w * 2, 1); } K.fill(g, m[6], x - 5, y, 11, 2); } K.fill(g, m[h > 0.05 ? 4 : 2], x - 6, y + 2, 13, 1); K.fill(g, m[2], x - 5, y + 3, 11, 2); }
    // the hall before it
    x = -M.round((p.cx + 90 - 180) * 0.35) - 130; if (o.house > 0.05 || !o.turned) g.drawImage(im(p.q.seats, p, o.house > 0.5), x, fy + 48); if (o.house > 0.05 && o.house <= 0.5) { g.save(); g.beginPath(); for (i = 0; i < 40; i++) if (K.h(i, 3, 30) < o.house * 2) g.rect(0, fy + 48 + i * 3, 180, 3); g.clip(); g.drawImage(im(p.q.seats, p, true), x, fy + 48); g.restore(); }
    if (o.clap > 0) for (i = 0; i < 22; i++) { a = i / 21 * M.PI; w = (1 - o.clap) * 120 + 8; K.fill(g, m[5], sp.x - p.cx + M.cos(a) * w, fy + 46 + sin(a) * w * 0.7, 2 + 3 * o.clap, 1); }
  }
  function curtain(p, k, dy) {
    var g = p.g, y = p.fy + dy - M.round((1 - k) * 330) + (k < 1 ? 0 : 0), x = -OFF - p.cx, c = spot(p), q = p.q.cur, w = sin(p.t * 1.3) * 1.5; if (y < 0) return;
    if (y - 330 > 0) p.K.fill(g, p.m[0], 0, 0, 180, y - 329); g.drawImage(im(q, p, p.o.house > 0.7), M.round(x + w), y - 330, W, 330);
    if (c[2] > 2 && !p.o.dark) { g.save(); disc(p, c[0], c[1], c[2]); g.clip(); g.drawImage(im(q, p, true), M.round(x + w), y - 330, W, 330); g.restore(); }
  }
  function drawFront(p) {
    var o = p.o, k, g = p.g, x, h, q; g.imageSmoothingEnabled = false;
    if (o.tip > 0 && !o.dark) {                                        // it comes down on whoever stands there
      q = p.q.one[o.tipKind || o.set || 'G']; x = M.round((o.tipX === null ? 180 : o.tipX) - 60 - p.cx); k = o.tip * M.PI / 2; h = M.round(FHT * (M.cos(k) - 0.2 * sin(k)));
      if (h > 1) g.drawImage(im(q.face, p, true), x, p.fy + 3 - h, FWD, h); else g.drawImage(im(q.back, p, true), x, p.fy + 3, FWD, M.max(2, -h));
    }
    if (o.curtain > 0) curtain(p, o.curtain, 9);
  }

  var place = R.Grit.place({
    id: 'stage', bounds: [0, 360], flakes: 6, wind: 0,
    build: function (K) {
      return { back: back(K), sky: sky(K), wv: [waves(K, 96, 118, 92), waves(K, 78, 92, 72), waves(K, 40, 60, 38)], gate: gate(K), night: night(K), tr: [trees(K, [[-6, 6, 3], [44, 5, 8], [126, 5, 11], [164, 4, 21], [204, 5, 23], [270, 5, 5], [322, 6, 14]]), trees(K, [[14, 11, 2], [88, 10, 7], [180, 9, 13], [246, 12, 9], [306, 9, 17], [366, 10, 4]])],
        moon: pair(K, 48, 48, function (x, y, v) { var d = M.sqrt((x - 24) * (x - 24) + (y - 24) * (y - 24)), s = K.st(x + v * 9, y); return d > 23 ? -1 : d > 21.4 ? 0 : (x - 16) * (x - 16) + (y - 18) * (y - 18) < 12 || (x - 31) * (x - 31) + (y - 30) * (y - 30) < 20 || (x - 28) * (x - 28) + (y - 13) * (y - 13) < 5 ? 4 : s > 0.9 ? 5 : 6; }, [0, 1, 2, 3, 3, 4, 5]),
        brick: brick(K), hall: hall(K), cur: drape(K, W, 330), top: drape(K, 132, 72, [0, 0, 1, 1, 1, 2, 2]), floor: boards(K), seats: seats(K), one: { S: flat1(K, 'S'), G: flat1(K, 'G'), F: flat1(K, 'F') } };
    },
    back: drawBack, floor: drawFloor, front: drawFront
  });
  F.room('stage', { phrases: false, name: 'THE STAGE', arena: place, who: R.Rig7.BODY.actor ? 'actor' : 'r1', options: function () { return { set: '', setT: '', setK: 1, acts: 0, was: '', bare: 0, curtain: 0, curtainB: 0, spotX: null, spotR: 74, spotFast: 7, foot: 1, footOut: [], dark: 0, house: 0, clap: 0, turned: 0, shadow: 1, shWho: 'r', shPose: '', shPale: 0, shWhoP: 'actor', shF: null, shX: null, shFlip: null, shZ: 2.1, shLag: 0.16, wob: 0, rip: [], tip: 0, tipUp: 0, tipX: null, tipKind: '', trap: 0, trapX: null }; }, walk: 'ac_strut', walkSpeed: 44, music: 'room_stage', text: {
    says: '"WAS I GOOD?"',
    break: { act: 'YOU LET THE CURTAIN DOWN ON HIM.', after: ['IT DOES NOT GO UP AGAIN.', 'SOMEBODY SWEEPS THE STAGE.'] },
    letup: { act: 'YOU CLAP. ALONE, IN ALL THOSE SEATS.', after: ['HE TAKES OFF HIS HAT.', 'HE DOES NOT KNOW WHERE TO PUT IT.'] },
    betray: { act: 'YOU CLAP UNTIL HE BOWS. THEN THE BLADE.', after: ['HE HELD THE BOW FOR A LONG TIME.', 'THE SEATS ARE STILL EMPTY.'] } } });
  F.on('stage', {
    ready: function (S) { ST = S; sh.ring.length = 0; sh.own.clip = ''; sp.r = 0; land = -9; },
    start: function (S, F0) { var a = F0.acts, l = a.p.concat(a.r).filter(function (k, i, q) { return q.indexOf(k) === i; }); S.o.acts = a.p.length + a.r.length; S.o.set = S.o.setT = a.p[a.p.length - 1] || a.r[a.r.length - 1] || ''; S.o.setK = 1; S.o.was = l.filter(function (k) { return k !== S.o.set; }).join(''); },
    turn: function (S, F0, r) { S.o.acts = F0.acts.p.length + F0.acts.r.length; if (r.ev.indexOf('act') >= 0 && !F0.over) { S.o.setT = r.won === 'p' ? r.p : r.r; S.o.setK = 0; } }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
