// SHOW ME MY RIVAL 2.0 - rough surfaces for the detailed fights. The bodies and their movement stay those of the rig (v2/show/art/rig7.js); what changes is how
// they are inked: every picture of a body passes through one of these before it is shown, and the Kiln gets a place painted in the same hand (place7_grit.js).
//
//   R.Grit.use('soot' | 'cut' | 'rust' | '')     '' = the clean look
//
//   soot   black bodies before a furnace. What is on them is a few hard pieces: mask, steel, scarf, oven, and firelight that has flaked off
//   cut    a woodcut: black, bone and fire. Light is cut out of the dark in strokes that follow the form
//   rust   all the colours, two tones each, chipped and dirty
//
// Three things make it rough, and none of them slows the movement: the outline is torn and torn anew eight times a second, tones break off in flakes that hang on
// the body (not on the screen), and whatever is fast drags dry strokes behind it.
(function (R) {
  'use strict';
  if (!R.Rig7 || !R.Pal.R7) return;
  var M = Math, P = R.Pal.R7, N = 128, FLAKE = new Uint8Array(N * N), STROKE = new Uint8Array(N * N), FINE = new Uint8Array(N * N), RAMP = new Array(256), LEV = new Float32Array(256), T = new Uint8Array(304 * 240), k, i, r;
  var INK = P.night[0], WHITE = P.bone[5], G = R.Grit = { style: '', use: use, flake: FLAKE, stroke: STROKE, fine: FINE, N: N, beat: beat, h: h };

  function h(x, y, s) { var n = (M.imul(x | 0, 374761393) + M.imul(y | 0, 668265263) + M.imul(s | 0, 1442695041)) | 0; n = M.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; }
  function vn(x, y, s, px, py) { var a = M.floor(x), b = M.floor(y), u = x - a, v = y - b, q = function (i, j) { return h((i % px + px) % px, (j % py + py) % py, s); }; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (q(a, b) * (1 - u) + q(a + 1, b) * u) * (1 - v) + (q(a, b + 1) * (1 - u) + q(a + 1, b + 1) * u) * v; }
  // evened out, so that a threshold of 60 takes 60 of 255 pixels whatever the noise
  function even(f, out) { var a = [], n = N * N, j; for (j = 0; j < n; j++) a.push([f(j % N, j / N | 0), j]); a.sort(function (u, v) { return u[0] - v[0]; }); for (j = 0; j < n; j++) out[a[j][1]] = j / n * 256 | 0; }
  even(function (x, y) { return vn(x / 4, y / 4, 1, 32, 32) + vn(x / 2, y / 2, 2, 64, 64) * 0.7 + h(x, y, 3) * 0.25; }, FLAKE);
  even(function (x, y) { return vn((x + y) / 16, (y - x + 128) / 2, 4, 16, 128) + h(x, y, 5) * 0.12; }, STROKE);        // long, slanted, two pixels thick
  even(function (x, y) { return vn(x / 2, y / 2, 6, 64, 64) + h(x, y, 7) * 0.8; }, FINE);
  for (k in P) for (r = P[k], i = 0; i < r.length; i++) { RAMP[r[i]] = k; LEV[r[i]] = i / (r.length - 1); }

  function beat() { return R.Engine && R.Engine.real ? M.floor(R.Engine.real * 8) : 0; }

  // c: the colour the rig gave, l: its lightness in its own ramp, f, s: flake and stroke 0..255 at this place of the body, e: it lies at the edge that looks at the fire
  var INKS = {
    soot: function (c, l, f, s, e, w, him) {
      if (w === 'ember') return l > 0.7 ? P.gold[5] : l > 0.4 ? P.ember[4] : l > 0.2 ? P.ember[2] : INK;
      if (w === 'bone') return l > 0.5 ? (f < 14 ? INK : WHITE) : l > 0.3 && s > 150 ? P.bone[3] : INK;
      if (w === 'cloth') return l > 0.3 && f > 50 ? P.cloth[3] : INK;
      if (w === 'steel') { if (!him) return l > 0.5 ? WHITE : l > 0.3 && s > 110 ? P.bone[3] : INK; return l > 0.55 && f > 90 ? P.gold[3] : l > 0.35 && s > 214 ? P.ember[1] : INK; }
      if (w === 'gold') return P.gold[4];
      if (e && f > 80) return him ? P.ember[2] : P.gold[3];
      if (him) return l > 0.45 && s > 205 ? P.ember[1] : INK;
      return l > 0.62 && f > 70 ? P.wood[4] : l > 0.42 && s > 165 ? P.wood[3] : INK;
    },
    // the Nave: no colour but his scarf and blood. You are worn cloth, he is a hole in the light. What you did last lies on both of you as a rim (R.Grit.stain)
    ash: function (c, l, f, s, e, w, him) {
      var S = G.stain, m = S && S.ramp();
      if (w === 'bone') return l > 0.5 ? (f < 12 ? INK : WHITE) : l > 0.3 && s > 120 ? P.bone[3] : INK;
      if (w === 'steel') return l > 0.5 ? WHITE : l > 0.3 && s > 90 ? P.bone[3] : him && s > 200 ? P.steel[2] : INK;
      if (w === 'gold') return P.gold[4];
      if (w === 'cloth') return l > 0.7 ? (f > 26 ? P.cloth[4] : P.cloth[2]) : l > 0.5 ? (s > 96 ? P.cloth[3] : P.cloth[1]) : l > 0.3 && s > 150 ? P.cloth[2] : INK;
      if (e && f > 34) return m && G.stain.hue ? m[4] : G.rim ? G.rim[him ? 3 : 4] : him ? P.bone[2] : P.bone[4];      // the light of the room on their edges
      if (him) return l > 0.5 && s > 200 ? P.steel[2] : INK;
      return l > 0.62 && f > 44 ? P.wood[5] : l > 0.44 && s > 100 ? P.wood[4] : l > 0.3 && s > 170 ? P.wood[3] : INK;
    },
    cut: function (c, l, f, s, e, w, him) {
      if (w === 'ember') return l > 0.7 ? P.gold[4] : l > 0.35 ? P.ember[3] : INK;
      if (w === 'bone') return l > 0.45 ? WHITE : INK;
      if (w === 'cloth') return l > 0.25 ? (s > 60 ? P.cloth[4] : INK) : INK;
      if (e) return f > 40 ? P.bone[4] : INK;
      if (w === 'steel') return l > 0.7 ? P.bone[4] : l > 0.35 ? (s > (him ? 168 : 100) ? P.bone[4] : INK) : s > 238 ? P.bone[4] : INK;
      if (w === 'wood') return l > 0.6 ? (s > 88 ? P.bone[4] : INK) : l > 0.3 ? (s > 176 ? P.bone[4] : INK) : INK;
      return l > 0.6 ? (s > 100 ? P.bone[4] : INK) : l > 0.3 ? (s > 186 ? P.bone[4] : INK) : INK;
    },
    rust: function (c, l, f, s, e, w, him) {
      var d = f < 58 ? -0.34 : f > 226 ? 0.2 : 0, a = P[w];
      if (w === 'ember') return l > 0.7 ? P.gold[4] : l > 0.4 ? P.ember[3] : P.ember[1];
      if (w === 'bone') return l > 0.5 ? (f < 34 ? P.wood[3] : f < 70 ? P.bone[3] : P.bone[4]) : l > 0.2 ? P.wood[2] : INK;
      if (e && f > 70) return P.ember[3];
      if (w === 'steel') { l += d; return l > 0.62 ? P.stone[5] : l > 0.32 ? (s > 200 ? P.ember[1] : P.stone[3]) : l > 0.12 ? P.stone[1] : INK; }
      if (w === 'cloth') return l + d > 0.34 ? P.cloth[3] : P.cloth[1];
      if (!a) return c; l += d; if (w === 'stone') return l > 0.5 ? P.wood[2] : l > 0.2 ? P.wood[1] : INK; return l > 0.66 ? P.wood[4] : l > 0.36 ? P.wood[3] : l > 0.16 ? P.wood[1] : INK;
    }
  };
  // how much is torn off the outline and put on it, of 256
  var TEAR = { soot: [66, 40], ash: [58, 36], cut: [40, 14], rust: [76, 24] };

  // For rooms with an ink of their own: R.Grit.INKS.<name> = f(c, l, f, s, e, w, him) -> colour, R.Grit.TEAR.<name> = [off, on], and R.Grit.PLAIN.<name> = 1 if it is a hand without colour:
  // then it gets the thin rim, colourless strokes, dulled impact drawings and rare smears, as 'ash' has them
  G.INKS = INKS; G.TEAR = TEAR; var PLAIN = G.PLAIN = { ash: 1 };

  function skin(S, B, K) {
    var ink = INKS[G.style]; if (!ink) return;
    var b = S.box(), W = S.W, x0 = M.max(18, b[0]), x1 = M.min(W - 19, b[2]), y0 = M.max(3, b[1]), y1 = M.min(S.H - 4, b[3]), I = S.ix, D = S.d(), x, y, o, c, n, bt = beat(), him = B.id !== 'ash7', t = TEAR[G.style] || TEAR.ash, ax, ay, q, u, sp, e, hx = K.head[0] * D + S.X0, hy = S.Y0 - K.head[1] * D, hr = 9 * D, w;
    if (x1 < x0) return;
    ax = M.round(S.X0 + K.hip[0] * D) - N * 4; ay = M.round(S.Y0 - K.hip[1] * D) - N * 4;
    var jx = (bt % 4) * 37, jy = (bt % 4) * 53;
    for (y = y0; y <= y1; y++) for (x = x0, o = y * W + x0; x <= x1; x++, o++) {
      c = I[o]; if (!c) { T[o] = 0; continue; }
      q = ((y - ay) & 127) * N + ((x - ax) & 127); w = RAMP[c] || 'night';
      n = !I[o - 1] || !I[o + 1] || !I[o - W] || !I[o + W]; e = !n && (!I[o - 2 * W] || !I[o - 2] || !I[o + 2]) ;
      if (n && (w === 'night' || LEV[c] < 0.5) && FINE[((y + jy) & 127) * N + ((x + jx) & 127)] < t[0] && M.abs(x - hx) + M.abs(y - hy) > hr) { T[o] = 0; continue; }
      T[o] = ink(c, LEV[c] || 0, FLAKE[q], STROKE[q], PLAIN[G.style] ? !n && (!I[o - 2 * W] || !I[o - 2]) : e && y < hy + 46 * D && !I[o - 2 * W], w, him);
    }
    for (y = y0; y <= y1; y++) for (x = x0, o = y * W + x0; x <= x1; x++, o++) I[o] = T[o];
    // lumps of ink outside the line, and dry strokes behind what is fast
    sp = K.vx || 0; u = sp > 0 ? -1 : 1; sp = M.min(15, M.max(0, M.abs(sp) - 50) * 0.055 * D);
    for (y = y0; y <= y1; y++) {
      n = FINE[((y * 3 + jy) & 127) * N + (jx & 127)];
      if (n < t[1] * 2) { x = n & 1 ? x0 : x1; q = n & 1 ? 1 : -1; for (; x >= x0 && x <= x1 && !I[y * W + x]; x += q); if (I[y * W + x]) { I[y * W + x - q] = INK; } }
      if (sp > 1 && (n = STROKE[((y * 2 + jy) & 127) * N + 9]) > 110) {
        x = u < 0 ? x0 : x1; q = -u; for (; x >= x0 && x <= x1 && !I[y * W + x]; x += q); if (x < x0 || x > x1) continue;
        c = I[y * W + x]; if (c === INK && x + q * 3 >= x0 && x + q * 3 <= x1) c = I[y * W + x + q * 3] || c; n = M.round(sp * (n - 90) / 165); for (i = 1; i <= n; i++) if (i < n * 0.6 || (i + y) % 3) I[y * W + x + u * i] = c;
      }
    }
    S.grow(x0 - 16, y0, x1 + 16, y1);
  }

  // what is painted over the bodies (sparks, dust, the arc of a blade) comes off in flakes, too
  function chew(o) {
    var X = o.px, W = 180, n = W * o.h, j, b = beat() % 4 * 41, c, lim = G.style === 'cut' ? 70 : 56; for (j = 0; j < n; j++) if ((c = X[j]) && STROKE[(((j / W | 0) + b) & 127) * N + ((j % W + b) & 127)] < lim) X[j] = 0;
  }
  G.over = function () { var o = R.Lens7.over, p = o.paint; if (!p || p.grit) return; o.paint = function (V, q) { p(V, q); if (!q.cover) chew(q); }; o.paint.grit = true; };

  // The whole picture as one drawing for the instant of a blow (v2/show/art/hit7.js): its cut edges are torn, its flat pages brushed on, and in the Nave they lose their colour
  var CP = null, TO = null, TI = null, TR = null;                    // TI: the same table in the ink of the room (place7_grit_color.js)
  function tone(i) { var q = R.Pal.rgb[i]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }
  function dull() { var m = {}, a = function (r, i) { var q = R.Pal.rgb[P[r][i]]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }; [[['night', 2], ['bone', 1]], [['night', 3], ['bone', 1]], [['night', 4], ['bone', 4]], [['violet', 1], ['steel', 0]], [['violet', 3], ['steel', 3]], [['cloth', 1], ['cloth', 0]], [['cloth', 2], ['cloth', 1]], [['cloth', 3], ['cloth', 4]], [['wood', 3], ['bone', 3]]].forEach(function (q) { m[a(q[0][0], q[0][1])] = a(q[1][0], q[1][1]); }); m.ink = a('night', 0); return m; }
  function tornPlate(o) {
    var X = o.px, W = 180, H = o.h, n = W * H, j, x, y, q, c, b = beat() % 4 * 41; TO = TO || dull(); if (!CP || CP.length < n) CP = new Uint32Array(n); CP.set(X.subarray(0, n)); if (PLAIN[G.style] && G.rim) { if (G.rim !== TR) { TR = G.rim; TI = {}; for (c in TO) TI[c] = TO[c]; [['bone', 4, 5], ['bone', 3, 4], ['steel', 0, 1], ['steel', 3, 3]].forEach(function (q) { var from = tone(P[q[0]][q[1]]), k; for (k in TI) if (k !== 'ink' && TI[k] === from) TI[k] = tone(TR[q[2]]); TI[from] = tone(TR[q[2]]); }); } } else TI = TO;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      j = y * W + x; q = FINE[((y + b) & 127) * N + ((x + b) & 127)]; c = CP[j + (q < 56 && x > 2 ? -2 : q > 200 && x < W - 2 ? 2 : 0)]; if (PLAIN[G.style] && TI[c]) c = TI[c];
      if (c !== TO.ink && STROKE[((y * 2 + b) & 127) * N + ((x * 2) & 127)] < 26) c = TO.ink; X[j] = c;
    }
  }
  G.rush = { k: 0, x: 0, y: 0 };                                     // the place smears behind a dash or a fall: painted by the rough places themselves, not by the lens
  if (R.Art.hit7) (function (F, L) {
    var run = 0, start = -9, end = -9;
    R.Art.hit7.frame = function () { var r = F.apply(this, arguments), o = R.Lens7.over, p = o.paint; if (r && G.style && p && !p.grit) { o.paint = function (V, q) { p(V, q); tornPlate(q); }; o.paint.grit = true; } return r; };
    R.Art.hit7.lights = function () { var r = L.apply(this, arguments), q = R.Lens7.look; if (G.style && q) { var T = R.Engine.time, on = q.drag > 0 ? 1 : 0;
      if (on && PLAIN[G.style] && !run) { if (T - end > 0.3 && T - start < 4.5 && T > start) on = 0; else if (T - end > 0.3) start = T; } if (run && !on) end = T; run = on;      // in the Nave the place gives way to strokes once in a while, not at every dash
      G.rush.k = on; G.rush.x = q.dragX || 0; G.rush.y = q.dragY || 0; q.drag = 0; } return r; };
  })(R.Art.hit7.frame, R.Art.hit7.lights);

  // dry strokes of a wide brush over the whole page, in the tones m (dark to light); fy the floor, u how far the place has run
  G.smear = function (g, w, fy, u, m) {
    var K = G.rush, i, y, x, l, n = 46, c, b = beat(), up = M.abs(K.y) > M.abs(K.x); g.fillStyle = R.Pal.hex[m[0]]; g.fillRect(0, 0, w, 700);
    for (i = 0; i < n; i++) {
      l = 50 + h(i, 1, 51) * 190; x = ((h(i, 2, 51) * 420 + u * (0.5 + h(i, 3, 51))) % 420 + 420) % 420 - 200; y = h(i, 4, 51); c = m[1 + M.floor(M.pow(h(i, 5, 51), 1.5) * (m.length - 1.01))]; g.fillStyle = R.Pal.hex[c];
      var th = 1 + M.floor(h(i, 6, 51) * h(i, 6, 51) * 12), k, r, e; for (k = 0; k < th; k++) { r = h(i, k, 52) * 34; e = h(i, k, 53 + (b & 1)) * 44; if (h(k, i, 54) < 0.12) continue; if (up) g.fillRect(M.round(y * w) + k, M.round(x * 2 + r), 1, M.max(1, M.round(l * 1.4 - r - e))); else g.fillRect(M.round(x + r), M.round(y * (fy + 60)) + k, M.max(1, M.round(l - r - e)), 1); }
    }
  };

  if (R.Art.fx7 && R.Art.fx7.ghosts) (function (F) { R.Art.fx7.ghosts = function () { if (!PLAIN[G.style]) return F.apply(this, arguments); }; })(R.Art.fx7.ghosts);      // no flat brown shapes behind a run: the dry strokes do that
  // In the Nave the strokes of steel have no colour either: the brush's tones (fx7.js) are changed in place and given back elsewhere
  var KEEP = null;
  function strokes(plain) {
    var B = R.Art.fx7 && R.Art.fx7.brush, T = B && B.TONE, k, i, m; if (!T) return; if (!KEEP) { KEEP = {}; for (k in T) KEEP[k] = T[k].slice(); }
    m = [P.bone[5], P.bone[5], P.bone[4], P.bone[3], P.stone[4], P.steel[1]]; for (k in KEEP) for (i = 0; i < KEEP[k].length; i++) T[k][i] = plain && 'SGFXNE'.indexOf(k) >= 0 ? B.pack(m[Math.min(5, i)]) : KEEP[k][i];
  }
  function use(s) { strokes(!!PLAIN[s]); G.style = INKS[s] ? s : ''; R.Rig7.skin = G.style ? skin : null; }
})(globalThis.RIVAL = globalThis.RIVAL || {});
