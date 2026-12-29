// SHOW ME MY RIVAL 2.0 - R.Opening: the opening, and the picture that is the sign of the game.
// We are close behind you on a bridge. You walk into a gate full of light, and as you go in we are pulled away, slowly, then faster and faster, through every room and every place of the fortress; then nothing; then the whole of it, and it is his face.
//   Op.SHOTS                         [[what, frames of 1/60 s, how much nearer it begins], ...]: the film tool (v2/tools/night/opening) and the sound (R.OpeningSound) use the same list
//   Op.walk(t), Op.at(D)             where you, the gate and our eye are t seconds after the first step; Op.walker: you, from behind
//   Op.film(g, h, t)                 the opening t seconds after it began; Op.CUT: the second at which the title falls
//   Op.title(g, h, t, o)             the title picture, alive: water, cloth, lights that go on and off. o: { safe: rows to keep free at the top, foot: the row where the buttons begin (else 0), light: false without the name }
//   Op.slab(g, text, x, y, h, stem)  the letters: concrete, cut once by a blade
//   Op.load(), Op.ready()            the pictures: night_opening_art.js and the plates of the endless structure
(function (R) {
  'use strict';
  var Op = R.Opening = {}, S = R.Soot, M = Math, H1 = R.Grit.h, W = 180, RED = '0a0610 2c0a14 5a121c 8e1c22 c43028 e4503c ffe2cc', INK = '#04070f', WHITE = '#fbfaf0', SHADE = '#a2c4c4';
  Op.SHOTS = [['walk', 400], ['r:nave', 54, 2], ['r:kiln', 50, 1.75], ['wall', 50, 2.1], ['r:oath', 46, 1.95], ['r:stage', 42, 1.9], ['steps', 40, 2], ['r:feast', 36, 1.8], ['ball', 34, 1.95], ['r:draught', 32, 1.75], ['g_cruel', 28, 1.8], ['r:garden', 28, 1.6], ['high', 24, 1.8], ['r:ice', 28, 1.6], ['dam', 22, 1.9], ['r:organ', 22, 1.6],
    ['hand', 22, 2], ['ribs', 18, 2.1], ['r:moon', 19, 1.6], ['low', 22, 2], ['hole', 20, 1.9], ['r:leak', 18, 1.65], ['g_duel', 16, 1.9], ['r:bell', 18, 1.5], ['g_liar', 17, 1.9], ['r:sleeper', 17, 1.7], ['r:wake', 14, 1.65], ['deep', 54, 2.6], ['well', 16, 2.1], ['in5', 14, 2.1], ['g_hunt', 33, 2.1],
    ['ribs', 8, 1.5], ['ball', 8, 1.5], ['r:kiln', 7, 1.5], ['g_cruel', 7, 1.5], ['g_duel', 7, 1.5], ['g_liar', 7, 1.5], ['hall', 6, 1.5], ['dam', 7, 1.5], ['hand', 6, 1.5], ['r:sleeper', 6, 1.5], ['wall', 6, 1.5], ['r:oath', 5, 1.5], ['r:nave', 5, 1.5], ['g_hunt', 6, 1.5], ['in5', 9, 1.8], ['black', 26], ['title', 420]];
  var AT = []; Op.CUT = 0; Op.SHOTS.forEach(function (s) { AT.push(Op.CUT / 60); if (s[0] !== 'title') Op.CUT += s[1]; }); Op.CUT /= 60;
  // the row that stays where it is while a room grows smaller: his mask and yours
  var MID = { garden: 200, feast: 260, bell: 240, oath: 250, stage: 250, kiln: 270, nave: 150, draught: 290, moon: 230, organ: 240, leak: 280, ice: 270, sleeper: 270, wake: 280 }, ALSO = { in5: 'i4', in6: 'i6' };

  // ------------------------------------------------------------------ the plates: tones 0 to 15, 16 more for every further ink
  var got = {};
  function load(n) {
    var q = R.OpeningArt[n] || R.PLATES[n], t = got[n]; if (t) return t; t = got[n] = { h: q.h, q: q, a: null, b: null, img: new Image() };
    t.img.onload = function () { if (n.slice(0, 2) === 'r_') { t.a = true; return; } var c = document.createElement('canvas'), d, i, v, deep = n === 'title' || n.charAt(1) === '_', a = new Float32Array(W * q.h); c.width = W; c.height = q.h; c.getContext('2d').drawImage(t.img, 0, 0); d = c.getContext('2d').getImageData(0, 0, W, q.h).data; if (deep) t.b = new Uint8Array(W * q.h); for (i = 0; i < a.length; i++) { v = d[i * 4]; if (deep) { t.b[i] = v >> 4; v &= 15; } else v /= 17; a[i] = v / 15 * 7 - 0.6; } t.a = a; };
    t.img.src = 'data:image/png;base64,' + q.src; return t;
  }
  function file(s) { return s.slice(0, 2) === 'r:' ? 'r_' + s.slice(2) : ALSO[s] || s; }
  var GATE = ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8', 'w9'], all = null;
  function list() { if (!all) { all = GATE.concat('title'); Op.SHOTS.forEach(function (s) { if (!/^(walk|black|title)$/.test(s[0]) && all.indexOf(file(s[0])) < 0) all.push(file(s[0])); }); } return all; }
  Op.load = function (l) { (l || list()).forEach(load); };
  Op.ready = function (l) { return (l || list()).every(function (n) { return !!load(n).a; }); };

  // ------------------------------------------------------------------ the brush, as everywhere: three layings of the same strokes
  var N = null, LUT, sheets = {};
  function lut(inks) { var a = new Uint32Array(inks.length * 8); inks.forEach(function (n, k) { R.Grit.ink(n).forEach(function (q, i) { var c = R.Pal.rgb[q]; a[k * 8 + i] = 0xff000000 | c[2] << 16 | c[1] << 8 | c[0]; }); }); return a; }
  function begin() { var v, i, j; if (N) return; N = []; for (v = 0; v < 3; v++) { N[v] = new Float32Array(128 * 128); for (j = 0; j < 128; j++) for (i = 0; i < 128; i++) N[v][j * 128 + i] = (S.st(i + v * 41, j + v * 23) - 0.5) * 0.55 + (S.fl(i * 1.7 + v * 31, j) - 0.5) * 0.35; } LUT = { red: lut(['petrol', RED]) }; LUT.last = new Uint32Array(32).fill(0xfff0fafb, 16, 24).fill(0xff0f0704, 24); LUT.last.set(LUT.red); }      // the last fights: ink, red, plain white, plain black
  function sheet(h) { var s = sheets[h]; if (!s) { s = sheets[h] = { c: document.createElement('canvas') }; s.c.width = W; s.c.height = h; s.g = s.c.getContext('2d'); s.d = s.g.createImageData(W, h); s.p = new Uint32Array(s.d.data.buffer); } return s; }
  // A plate z times as large, with its point a at the place s of the screen; a second one shines through by mix; dim: so many tones darker
  function plate(g, h, A, z, a, s, B, zb, mix, dim) {
    var q = sheet(h), p = q.p, nz = N[S.beat()], T = A, L = A.b ? LUT.last : LUT.red, i, j, k, v, X = new Int16Array(W), Y, Z = B ? new Int16Array(W) : null, y2 = 0; if (!A.a || B && !B.a) { g.fillStyle = INK; g.fillRect(0, 0, W, h); return; }
    for (i = 0; i < W; i++) { X[i] = M.max(0, M.min(W - 1, M.floor(a[0] + (i + 0.5 - s[0]) / z))); if (B) Z[i] = M.max(0, M.min(W - 1, M.floor(a[0] + (i + 0.5 - s[0]) / zb))); }
    for (j = 0; j < h; j++) { Y = M.max(0, M.min(T.h - 1, M.floor(a[1] + (j + 0.5 - s[1]) / z))) * W; if (B) y2 = M.max(0, M.min(B.h - 1, M.floor(a[1] + (j + 0.5 - s[1]) / zb))) * W;
      for (i = 0; i < W; i++) { v = nz[(j & 127) * 128 + (i & 127)]; k = Y + X[i]; v += B ? T.a[k] + (B.a[y2 + Z[i]] - T.a[k]) * mix : T.a[k]; if (dim) v -= dim; p[j * W + i] = L[(T.b ? T.b[k] << 3 : 0) + (v < 0 ? 0 : v > 6 ? 6 : (v + 0.5) | 0)]; } }
    q.g.putImageData(q.d, 0, 0); g.drawImage(q.c, 0, 0);
  }
  function dot(g, x, y, c, w, h) { g.fillStyle = c; g.fillRect(M.round(x), M.round(y), w || 1, h || 1); }
  function ease(a, b, x) { x = M.max(0, M.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }

  // ------------------------------------------------------------------ the first picture: a bridge, a gate full of light, and you
  // you, from behind, walking: shaggy hair, a torn coat, wrapped legs, the sword low in your right hand. h rows high, your feet at y, ph: steps taken (two are one round), all light comes from the front
  function seg(x, y, a, b, c, d) { var u = c - a, v = d - b, k = M.max(0, M.min(1, ((x - a) * u + (y - b) * v) / (u * u + v * v))); return [M.hypot(x - a - u * k, y - b - v * k), k]; }
  Op.walker = function (g, x, y, h, ph, dim) {
    var C = R.Pal.hex, dk = M.round(5 * (dim || 0)), W0 = R.Pal.R7.wood.map(function (c, k) { return k < dk ? INK : C[R.Pal.R7.wood[k - dk]]; }), WHITE = dk ? W0[6] || W0[5] : '#fbfaf0', SHADE = dk ? W0[4] : '#a2c4c4', P = ph * M.PI, sn = M.sin(P), cs = M.cos(P), bob = 0.012 * M.abs(cs) - 0.006, sw = 0.012 * sn, n = M.ceil(h * 0.42), i, j, a, v, c, d, q, e, w, run, col, b = S.beat(), x0 = M.round(x), y0 = M.round(y), legs, arms, tip, hand, f, hx = sw * 1.1;
    if (h < 7) { dot(g, x0 - (h > 4 ? 1 : 0), y0 - h, INK, h > 4 ? 2 : 1, M.max(1, h)); return; }
    // [hip x, hip y, knee x, knee y, foot x, foot y, how far the sole is turned to us]
    legs = [-1, 1].map(function (s) { var k = M.sin(P + (s > 0 ? M.PI : 0)), l = M.max(0, M.cos(P + (s > 0 ? M.PI : 0))), up = l * 0.085; return [s * 0.055 + sw, 0.42 + bob, s * 0.062 + sw * 0.5 + l * s * 0.008, 0.235 + up * 0.55 + bob * 0.5, s * 0.058, 0.03 + up + M.max(0, k) * 0.022, l]; });
    arms = [-1, 1].map(function (s) { var k = sn * s; return [s * 0.112 + sw, 0.735 + bob - s * 0.008 * sn, s * 0.178 + sw, 0.60 + bob + k * 0.012, s * 0.185 + sw * 0.6 - s * M.max(0, k) * 0.02, 0.455 + bob + k * 0.035]; });
    hand = arms[1]; tip = [hand[4] + 0.115 + 0.012 * M.sin(P - 0.7), 0.075 + 0.014 * M.sin(P * 2 + 0.5)];
    for (j = -1; j < h * 1.03; j++) { run = null; for (i = -n; i <= n + 1; i++) {
      a = (i + 0.5) / h; v = (j + 0.5) / h; c = null; e = 1.25 / h; f = S.fl(i * 1.4 + 9, j * 1.1 + b * 13);
      // the hair: a ball with locks that stand off and swing after the step
      q = a - hx; w = v - 0.905 - bob; d = M.atan2(q, w); d = M.hypot(q * 1.03, w * 0.93) - 0.068 - 0.017 * M.abs(M.sin(d * 3.5 + 0.6 + 0.12 * sn)) - (w < 0 ? 0.012 * M.abs(M.sin(d * 9)) : 0.004 * M.sin(d * 13));
      if (d < 0) c = d > -e * (w > -0.02 ? 1.5 : 0.8) ? W0[5] : M.sin(q * 95 + w * 26 * (q > 0 ? 1 : -1) + sn * 0.3) > 0.62 ? W0[0] : f > 0.60 ? W0[3] : W0[w > 0.03 ? 2 : 1];
      // the sword
      if (!c) { d = seg(a, v, hand[4], hand[5] - 0.015, tip[0], tip[1]); w = 0.0135 * (1 - d[1] * 0.4) + 0.3 / h; if (d[0] < w + 1.1 / h) c = d[0] > w ? INK : d[1] < 0.02 ? W0[4] : a - (hand[4] + (tip[0] - hand[4]) * d[1]) > 0.001 ? SHADE : WHITE; else { d = seg(a, v, hand[4] - 0.03, hand[5] - 0.028, hand[4] + 0.036, hand[5] - 0.008); if (d[0] < 0.0075) c = W0[4]; } }
      // the coat: shoulders, waist, a torn hem that swings behind the hips; under it the legs
      if (!c) { q = a - sw * (1 + (0.8 - v) * 0.4) - (v < 0.5 ? (0.5 - v) * 0.075 * M.sin(P - 0.9) : 0); w = v > 0.845 + bob ? -1 : v > 0.72 + bob ? 0.046 + M.pow((0.845 + bob - v) / 0.125, 1.5) * 0.098 : v > 0.5 ? 0.112 + M.abs(v - 0.55) * 0.14 : 0.114 + (0.5 - v) * 0.17 + 0.010 * M.abs(sn) * (0.5 - v) * 4; d = 0.215 + bob + 0.035 * M.abs(M.sin(q * 31 + 1)) + 0.022 * M.sin(q * 83) + 0.018 * M.sin(P * 2 + q * 9); if (v < d) w = -1; d = w - M.abs(q);
        if (d > 0) { c = d < e * 1.05 ? W0[v > 0.79 ? 0 : v > 0.70 ? 5 : 4] : M.abs(q - 0.004) < 0.6 / h && v < 0.5 ? W0[0] : M.abs(seg(q, v, -0.10, 0.76, 0.095, 0.50)[0]) < 0.011 ? W0[0] : v < 0.52 && v > 0.495 ? W0[0] : v < 0.5 && M.sin(q * 74 + M.sin(v * 11 + P) * 0.7) > 0.72 ? W0[0] : f > 0.62 ? W0[2] : d < 0.03 && f > 0.4 ? W0[2] : W0[1]; } }
      if (!c || (v < 0.77 && v > 0.42 && M.abs(a) > 0.085)) arms.forEach(function (r, s) { var A = seg(a, v, r[0], r[1], r[2], r[3]), B = seg(a, v, r[2], r[3], r[4], r[5]), D = M.min(A[0] - 0.040 + A[1] * 0.004, B[0] - 0.035 + B[1] * 0.012); if (D < 0) { if (B[1] > 0.93 && B[0] < A[0]) c = W0[5]; else if (B[1] > 0.55 && B[0] < A[0]) c = M.sin(v * 190 + s) > 0.1 ? SHADE : W0[3]; else c = D > -e && (a < 0 ? a < r[2] + 0.02 : a > r[2] - 0.02) ? W0[4] : D > -e ? W0[0] : f > 0.6 ? W0[2] : W0[1]; } });
      if (!c) legs.forEach(function (r) { var A, B, D; if (c) return; A = seg(a, v, r[0], r[1], r[2], r[3]); B = seg(a, v, r[2], r[3], r[4], r[5]); D = B[0] - 0.034 + B[1] * 0.012; if (M.hypot((a - r[4]) / 0.036, (v - r[5] + 0.004 - r[6] * 0.012) / (0.026 + r[6] * 0.026)) < 1) { c = r[6] > 0.35 ? v < r[5] - 0.012 ? W0[3] : W0[1] : W0[0]; return; } if (D < 0) c = M.sin(v * 170 + a * 60) > 0.15 ? D > -e ? SHADE : W0[3] : W0[0]; else if (A[0] < 0.045) c = W0[0]; });
      if (c !== col || run === null) { if (run !== null && col) dot(g, x0 + run, y0 - j - 1, col, i - run, 1); run = i; col = c; }
    } if (run !== null && col) dot(g, x0 + run, y0 - j - 1, col, n + 2 - run, 1); }
  };
  // your shadow, thrown toward us over the bridge: from your feet at y down, hz: the row of the horizon
  function shadow(g, x, y, h, hz, H) { var j, i, k, w, m = M.min(H, y + h * 1.7); x = M.round(x); for (j = M.round(y - h * 0.03); j < m; j++) { k = M.max(0, (j - y) / (h * 1.7)); w = h * 0.13 * M.min(1, 0.55 + k * 7) * (j - hz) / M.max(1, y - hz) * (1 - k * 0.35); for (i = -M.round(w); i <= w; i++) if (S.st(i + x + 7 * S.beat(), j) > k * 1.05 + 0.25 * M.max(0, M.abs(i) / w - 0.7)) dot(g, x + i, j, k < 0.55 ? INK : '#0a2a3c'); } }
  // Where we are t seconds after the first step: D how far from the gate, c how far behind you (both in eighths of your height: the gate is 24 high), where the gate stands on the screen, ay how far below it our eye is. First we walk with you; at the gate we let go
  Op.WALK = { T: Op.SHOTS[0][1] / 60, V: 5.2, START: 18.5, FAR: 490 };
  Op.at = function (D) { var L = M.log, k = ease(L(26), L(230), L(D)), e = R.OpeningArt.title.eye; return { D: D, sx: 90 + (e[0] - 90) * k, sy: 166 + (e[1] - 166) * k, ay: 0.09 - 0.44 * k }; };
  Op.walk = function (t) { var K = Op.WALK, c = 12.5 * M.exp(M.log(K.FAR / 12.5) * M.pow(M.min(1, t / K.T), 2.5)), z = K.START - K.V * t, q; if (z < -16) z = -16 - (-16 - z) * 0.6; q = Op.at(M.max(9, c + z)); q.c = c; q.z = z; q.x = 90 + (q.sx - 90) * q.D / c; q.hz = q.sy + q.ay * 176; q.y = q.hz + (12 - q.ay * q.D) / c * 176; q.h = 8 / c * 176; q.ph = t * K.V / 3.1; q.t = t; return q; };
  Op.light = function (h) { var q = Op.walk(0); return [M.round(q.sx), M.round(q.sy) + top(h)]; };      // where the light waits before the first step: the gate from too far away
  // the walker over the picture of the gate; whoever has gone in is seen through the gate only
  Op.go = function (g, q, dy, H) { var u = 176 / q.D; if (q.h < 2) return; if (q.z > 0) { if (q.h > 12) shadow(g, q.x, q.y + dy, q.h, q.hz + dy, H); Op.walker(g, q.x, q.y + dy, q.h, q.ph, 1 - ease(0.05, 0.95, q.t)); return; } g.save(); g.beginPath(); g.rect(M.round(q.sx - 7.5 * u), 0, M.round(15 * u), M.round(q.sy + dy + 12 * u)); g.clip(); Op.walker(g, q.x, q.y + dy, q.h, q.ph); g.restore(); };
  function walk(g, h, t) {
    var q = Op.walk(t), o = R.OpeningArt, i = 0, A, B, z, zb, dy = top(h); while (i < GATE.length - 1 && o[GATE[i]].near < q.D) i++; A = load(GATE[i]); z = M.max(1, o[GATE[i]].near / q.D); zb = i ? o[GATE[i - 1]].near / q.D : 0; B = i && zb > 0.86 ? load(GATE[i - 1]) : null;
    plate(g, h, A, z, [q.sx, q.sy], [q.sx, q.sy + dy], B, zb, B ? (zb - 0.86) / 0.14 : 0, 6 * (1 - ease(0.1, 1.1, t))); Op.go(g, q, dy, h);
  }

  // ------------------------------------------------------------------ the opening
  function way(l, f) { var K = [0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9, 1], i = 0, k; while (i < 6 && K[i + 1] < f) i++; k = (f - K[i]) / (K[i + 1] - K[i]); return [l[i][0] + (l[i + 1][0] - l[i][0]) * k, l[i][1] + (l[i + 1][1] - l[i][1]) * k]; }
  Op.film = function (g, h, t) {
    var i = Op.SHOTS.length - 1, s, u, n, z, P, q, a, y, k, p; begin(); while (i && AT[i] > t) i--; s = Op.SHOTS[i]; n = s[0]; g.fillStyle = INK; g.fillRect(0, 0, W, h);
    if (n === 'title') { Op.title(g, h, t - Op.CUT); return; }
    if (n === 'black') { q = R.OpeningArt.title.eye; dot(g, q[0] - 2, q[1] - 3 + top(h), WHITE, 4, 6); return; }
    if (n === 'walk') { walk(g, h, t); return; }
    u = M.min(1, (t - AT[i]) * 60 / M.max(1, s[1] - 1)); P = load(file(n)); z = M.max(1, h / P.h) * M.exp(M.log(s[2]) * (1 - u)); if (!P.a) return;
    if (n.slice(0, 2) === 'r:') { a = MID[n.slice(2)]; if (n === 'r:kiln') z *= 1.2; y = a * h / P.h; g.imageSmoothingEnabled = false; g.drawImage(P.img, 0, 0, W, P.h, M.round(90 - 90 * z), M.round(y - a * z), M.round(W * z), M.round(P.h * z)); return; }
    a = [90, P.h * (n === 'well' ? 0.5 : 0.52)]; y = [90, h * (n === 'well' ? 0.5 : 0.52)]; plate(g, h, P, z, a, y); q = P.q; if (!q.way || !q.way.length) return;
    k = function (e) { return [y[0] + (e[0] - a[0]) * z, y[1] + (e[1] - a[1]) * z]; };
    if (n.charAt(1) !== '_') { q.doors.forEach(function (d) { var b = d.box, e = k([b[0], b[1]]), f = k([b[2], b[3]]); lit(g, e[0], e[1], f[0], f[1]); }); p = k(way(q.way, 0.96)); R.Endless.him(g, p[0] + 2, p[1], t); }
    p = k(way(q.way, 0.38 + (t - AT[i]) * 0.07)); R.Endless.you(g, p[0], p[1], M.floor(t * 3.4));
  };
  // an open door, far away: only its light
  function lit(g, a, b, c, d) { var w = M.max(2, M.round((c - a) * 0.62)), h = M.max(3, M.round((d - b) * 0.86)), x = M.round((a + c) / 2 - w / 2), y = M.round(d - h), e = M.max(1, w * 0.2); dot(g, x - 1, y - 1, INK, w + 2, h + 1); dot(g, x, y, WHITE, w, h); dot(g, x + w - e, y, SHADE, e, h); }

  // ------------------------------------------------------------------ the title. Rows of the plate: his eyes at 133, your feet at 290, the water from 273 on
  var HZ = 273, FEET = 290, MAN = ['...III..', '..IIIII.', '..IIIII.', '..IIIII.', '...III..', '..IIIII.', '.IIIIIII', '.IIIIIII', '.IIIIIII', '.IIIIIII', '.IIIIIII', 'IIIIIIII', 'IIIIIIII', 'IIIIIIII', 'IIIIIIII', 'IIIIIIII', '..II.II.', '..II.II.', '..II.II.'], HIM = ['....II..II....', '....II..II....', '...IIII.II....', '...IIIIIIIII..', '..IIIIIIIIII..', '...IIIIIIIII..', '...IIIIIIIII..', '...IIIIIIII...', '...IIIIIIII...', '..IIIIIIIIII..', '..IIIIIIIIII..', '...IIIIIIII...', '....RRRRRR....', '...RRRRRRRR...', '...rrIWWIrr...', '...IIWWWWII...', '...IWWIIWWI...', '..IIWWWWWWII..', '..IIWWWWWWII..', '..IIIIWWIIII..', '..IIWWWWWWII..', '...IWWWWWWI...', '...IIWWWWII...', '....IIIIII....'];
  // how far the picture is moved so that you, his eyes and the name have room: shorter screens lose the top of his head
  function lay(h, o) { var a = o && o.safe || 0, foot = o && o.foot, q = {}; q.big = h - a >= 350 ? 34 : h - a >= 310 ? 28 : 22; q.y1 = a + (q.big > 30 ? 9 : 5); q.y2 = foot ? foot - q.big - 7 : M.min(h - q.big - 9, 347); q.dy = M.min(0, M.max(q.y2 - (foot ? 32 : 34) - FEET, q.y1 + q.big + 12 - 133)); return q; }
  function top(h) { return M.min(0, h - 390); }
  function men(g, x, y, t) {
    var C = { I: INK, W: WHITE, R: R.Pal.hex[R.Pal.R7.cloth[4]], r: R.Pal.hex[R.Pal.R7.cloth[3]] }, i, j, w; function spr(l, X, Y) { for (i = 0; i < l.length; i++) if (C[l[i]]) dot(g, X + i, Y, C[l[i]]); }
    for (j = 0; j < MAN.length; j++) spr(MAN[j], x - 4, y - 18 + j); for (i = 0; i < 11; i++) dot(g, x + 4 + i * 0.5, y - 10 + i, WHITE);
    for (j = 0; j < HIM.length; j++) { w = j % 5 === 3 && j < 13 ? M.round(M.sin(j * 2 + t * 3)) : 0; spr(HIM[j], x - 7 + w, y + 3 + j); } for (i = 0; i < 34; i++) dot(g, x + 4 + i, y + 16 + M.round(M.sin(i * 0.30 - t * 4) * i * 0.10 + i * 0.08), i > 23 ? C.r : C.R, 1, i < 22 ? 2 : 1);
  }
  Op.title = function (g, h, t, o) {
    var q, p, T = load('title'), nz, L, i, j, k, l, a, y, c = (t * 26) % 560 - 120, w, b = S.beat(), on = {}, x, e, la = lay(h, o); begin(); g.fillStyle = INK; g.fillRect(0, 0, W, h); if (!T.a) return; q = sheet(h); p = q.p; nz = N[b]; L = LUT.red;
    for (k = 0; k < 14; k++) { e = M.floor(t * 0.7 + H1(k, 3, 5) * 9); if (H1(e, k, 5) > 0.5) continue; x = M.floor(H1(k * 3, e, 5) * W); y = M.floor(20 + H1(e, k * 7, 5) * 235); for (j = 0; j < 2; j++) for (i = 0; i < 2; i++) on[(y + j) * W + x + i] = 1; }
    for (j = 0; j < h; j++) { y = j - la.dy; if (y >= T.h) y = T.h - 1; w = y > HZ + 3 ? M.round((H1(y, 7 + b, 3) - 0.5) * M.min(5, (y - HZ) * 0.12)) : 0;
      for (i = 0; i < W; i++) { k = y * W + M.max(0, M.min(W - 1, i + w)); a = T.a[k]; if (y < HZ) { if (on[k] && !T.b[k] && a < 2.2) a = 4.8; l = M.abs(i * 0.8 + y * 0.55 - c); if (l < 34) a += (a > 0.5 ? 0.8 : 0.2) * (1 - l / 34); } a += nz[(y & 127) * 128 + (i & 127)]; p[j * W + i] = L[(T.b[k] << 3) + (a < 0 ? 0 : a > 6 ? 6 : (a + 0.5) | 0)]; } }
    q.g.putImageData(q.d, 0, 0); g.drawImage(q.c, 0, 0); men(g, 90, FEET + la.dy, t); if (o && o.light === false) return;
    x = la.big > 30 ? 6.1 : la.big > 25 ? 5.4 : 4.6; Op.slab(g, 'SHOW ME', 90, la.y1, la.big, x, 0.56); Op.slab(g, 'MY RIVAL', 90, la.y2, la.big, x, 0.5);
  };
  Op.window = function (h, o) { var e = R.OpeningArt.title.eye; return [e[0], e[1] + lay(h, o).dy]; };      // the lit window in his eye, where it all began

  // ------------------------------------------------------------------ the letters. Widths in stems; bars [x0, y0, x1, y1] in stems and in parts of the height (t, m, b: the bars at the top, in the middle, at the bottom), then slanted parts
  var GL = {
    S: [3.1, [[0, 0, 3.1, 't'], [0, 0, 1, 0.53], [0, 'm', 3.1, 'mt'], [2.1, 0.47, 3.1, 1], [0, 'b', 3.1, 1]]], H: [3.2, [[0, 0, 1, 1], [2.2, 0, 3.2, 1], [0, 'm', 3.2, 'mt']]], O: [3.2, [[0, 0, 1, 1], [2.2, 0, 3.2, 1], [0, 0, 3.2, 't'], [0, 'b', 3.2, 1]]],
    E: [2.7, [[0, 0, 1, 1], [0, 0, 2.7, 't'], [0, 'm', 2.35, 'mt'], [0, 'b', 2.7, 1]]], L: [2.6, [[0, 0, 1, 1], [0, 'b', 2.6, 1]]], I: [1, [[0, 0, 1, 1]]], R: [3.1, [[0, 0, 1, 1], [0, 0, 3.1, 't'], [2.1, 0, 3.1, 0.54], [0, 'm', 3.1, 'mt']], [[[1.15, 0.5], [2.2, 0.5], [3.25, 1], [2.15, 1]]]],
    W: [4.6, [], [[[0, 0], [1, 0], [1.45, 1], [0.55, 1]], [[0.85, 1], [1.55, 1], [2.62, 0.25], [1.98, 0.25]], [[1.98, 0.25], [2.62, 0.25], [3.75, 1], [3.05, 1]], [[3.6, 0], [4.6, 0], [4.05, 1], [3.15, 1]]]], M: [4.4, [[0, 0, 1, 1], [3.4, 0, 4.4, 1]], [[[0, 0], [1.1, 0], [2.55, 0.72], [1.85, 0.72]], [[3.3, 0], [4.4, 0], [2.55, 0.72], [1.85, 0.72]]]],
    Y: [3.3, [[1.15, 0.5, 2.15, 1]], [[[0, 0], [1.05, 0], [2.15, 0.6], [1.15, 0.6]], [[2.25, 0], [3.3, 0], [2.15, 0.6], [1.15, 0.6]]]], V: [3.4, [], [[[0, 0], [1.02, 0], [2.15, 1], [1.25, 1]], [[2.38, 0], [3.4, 0], [2.15, 1], [1.25, 1]]]], A: [3.5, [[0.8, 0.66, 2.7, 0.8]], [[[1.25, 0], [2.25, 0], [1.02, 1], [0, 1]], [[1.25, 0], [2.25, 0], [3.5, 1], [2.48, 1]]]]
  }, cut = {};
  function inside(q, x, y) { var r = false, i, j, a, b; for (i = 0, j = q.length - 1; i < q.length; j = i++) { a = q[i]; b = q[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) r = !r; } return r; }
  Op.wide = function (s, T) { var w = -M.round(T * 0.62), i; for (i = 0; i < s.length; i++) w += s[i] === ' ' ? 1.5 * T : M.round(GL[s[i]][0] * T) + M.round(T * 0.62); return M.round(w); };
  // x is the middle; where: the height at which the blade went through (0..1), lean: how much it slopes
  Op.slab = function (g, s, x, y, h, T, where, lean) {
    var id = [s, h, T, where, lean].join(), c = cut[id], w = Op.wide(s, T), bw = w + 20, B, O, q, cx = 0, th = M.max(2, M.round(T * 0.86)), mid = M.round(h * 0.5 - th / 2), i, j, k, a, b, G, X, Y, on, d, n; lean = lean === undefined ? -0.09 : lean;
    if (!c) {
      B = new Uint8Array(bw * (h + 20)); O = new Uint8Array(B.length); q = function (v) { return v === 't' ? th : v === 'm' ? mid : v === 'mt' ? mid + th : v === 'b' ? h - th : v * h; };
      for (k = 0; k < s.length; k++) { if (s[k] === ' ') { cx += 1.5 * T; continue; } G = GL[s[k]]; for (j = 0; j < h; j++) for (i = 0; i < M.ceil(G[0] * T) + 1; i++) { X = i + 0.5; Y = j + 0.5; on = G[1].some(function (r) { return X >= M.round(r[0] * T) && X < M.round(r[2] * T) && Y >= q(r[1]) && Y < q(r[3]); }) || (G[2] || []).some(function (r) { return inside(r.map(function (e) { return [e[0] * T, e[1] * h]; }), X, Y); }); if (on) B[(j + 10) * bw + M.round(cx) + i + 10] = 1; } cx += M.round(G[0] * T) + M.round(T * 0.62); }
      for (j = 0; j < h + 20; j++) for (i = 0; i < bw; i++) { d = j - 10 - (where * h + (i - 10 - w / 2) * lean); if (M.abs(d) < 0.62) continue; X = d < 0 ? i - 2 : i; if (X >= 0 && B[j * bw + X]) O[j * bw + i] = 1; }
      c = cut[id] = document.createElement('canvas'); c.width = bw; c.height = h + 20; q = c.getContext('2d');
      for (j = 0; j < h + 20; j++) for (i = 0; i < bw; i++) { if (O[j * bw + i]) { dot(q, i, j, S.fl(i * 1.3 + 40, j + 20) < 0.035 ? SHADE : S.st(i + 11, j) > 0.93 ? '#d8e4da' : WHITE); continue; } n = 0; for (a = -1; a < 3; a++) for (b = -1; b < 3; b++) if (i >= a && j >= b && i - a < bw && j - b < h + 20 && O[(j - b) * bw + i - a]) n = 1; if (n) dot(q, i, j, INK); }
    }
    g.drawImage(c, M.round(x - w / 2) - 10, y - 10);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
