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
  var TEAR = { soot: [66, 40], cut: [40, 14], rust: [76, 24] };

  function skin(S, B, K) {
    var ink = INKS[G.style]; if (!ink) return;
    var b = S.box(), W = S.W, x0 = M.max(18, b[0]), x1 = M.min(W - 19, b[2]), y0 = M.max(3, b[1]), y1 = M.min(S.H - 4, b[3]), I = S.ix, D = S.d(), x, y, o, c, n, bt = beat(), him = B.id !== 'ash7', t = TEAR[G.style], ax, ay, q, u, sp, e, hx = K.head[0] * D + S.X0, hy = S.Y0 - K.head[1] * D, hr = 9 * D, w;
    if (x1 < x0) return;
    ax = M.round(S.X0 + K.hip[0] * D) - N * 4; ay = M.round(S.Y0 - K.hip[1] * D) - N * 4;
    var jx = (bt % 4) * 37, jy = (bt % 4) * 53;
    for (y = y0; y <= y1; y++) for (x = x0, o = y * W + x0; x <= x1; x++, o++) {
      c = I[o]; if (!c) { T[o] = 0; continue; }
      q = ((y - ay) & 127) * N + ((x - ax) & 127); w = RAMP[c] || 'night';
      n = !I[o - 1] || !I[o + 1] || !I[o - W] || !I[o + W]; e = !n && (!I[o - 2 * W] || !I[o - 2] || !I[o + 2]) ;
      if (n && (w === 'night' || LEV[c] < 0.5) && FINE[((y + jy) & 127) * N + ((x + jx) & 127)] < t[0] && M.abs(x - hx) + M.abs(y - hy) > hr) { T[o] = 0; continue; }
      T[o] = ink(c, LEV[c] || 0, FLAKE[q], STROKE[q], e && y < hy + 46 * D && !I[o - 2 * W], w, him);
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

  function use(s) { G.style = INKS[s] ? s : ''; R.Rig7.skin = G.style ? skin : null; }
})(globalThis.RIVAL = globalThis.RIVAL || {});
