// SHOW ME MY RIVAL 2.0 - the Organ: its options, its helpers (R.Organ) and its place. The floor is a keyboard, the wall a fan of pipes out of the lower left corner.
// Options (S.o)
//   tune  four kinds 'S' 'G' 'F'.   note  0..4 played.   by  ['p'|'r', ...] who played each.   keys  'p'|'r'|null who holds the newest.   lit  [4] 0..1 the light of each great pipe (its blade grows out of the corner)
//   sound 0..1 all pipes tremble (runs out by itself).   beat  the clock in beats of 0.4 s (runs always).   press  [key numbers] held down until you take them out. The key under each foot goes down by itself
//   burst { S, G, F: 0..1 }  light of the small pipes (three groups); runs out by itself, chord() sets it
//   up    { key number: px }  keys that stand up out of the row (rise() moves one). A body on it: set its y yourself, to minus the same px
//   cut   [4] 0, or how far from the corner the blade of light is cut through (px; about 40..200): beyond it there is dark, with a torn edge
//   fall  [4] 0..1 the pipe tips over to the right, round the corner, and is gone at 1.   wind 1..0 the breath of the bellows: at 0 all light is dead
//   dim   0..1 the light goes back into the great pipes, down to their mouths (put it back to 0).   thin 1..0 how far the small pipes shine along once the tune is whole.   on  [key numbers] keys that shine.   calm 0..1 the breath that lies behind the two of them
//   night 0..1 at 1 there is nothing to see but black (after the lid)
//   hush  0..1 a silence: every light of the pipes goes out but the thin breath of the next one (put it back to 0)
//   lid   0..1 the lid of the keys comes down before everything (1: closed over them).   page 0..0.5 one huge page with the four signs turns over the picture, from lying flat before it (just over 0) to gone at the left (0.5)
// R.Organ
//   KW 24 key width.   at(x) number of the key under x.   mid(i) its middle.   next(S) number of the next pipe.   mouth(S, i) [x, y] in the world of pipe i's mouth.   ray(S, i, r) [x, y] r px out from the corner along pipe i
//   key(S, x) the key under x goes down once.   rise(S, x, h, t) coroutine: the key under x stands up to h px (0: back down).   beat(S, n) coroutine: waits for the n-th next beat.   left(S) seconds until the next beat
//   chord(S, k, vol, pitch) sound and light of the small pipes.   sounds(S, k) is this blow the note.   play(S, side) the next pipe lights (once for each blow, harmless when it is too often or not a note; it also comes by itself when the blow lands)
(function (R) {
  'use strict';
  var M = Math, F = R.Fort, H = F.H, KW = 24, BT = 0.4, O = R.Organ = { KW: KW, BEAT: BT }, ST = null, RAD = M.PI / 180;
  var CX = -10, CY = 14, ANG = [74, 55, 39.5, 27], RM = [128, 138, 150, 170], PAR = 0.2, W = 232, UP = 330, C0 = 14;      // the corner (from the left edge of the picture, below the floor), the great pipes, their mouths
  var dip = new Float32Array(60), pulse = new Float32Array(60), OFF = 20, lt = 0, lastKey = {}, keyT = 0;

  // ---------------------------------------------------------------- sound: pipes, not bells
  (function () {
    var K = R.Audio && R.Audio._kit; if (!K || !K.def) return; var osc = K.osc, noise = K.noise;
    function pipe(v, f, t, d, pk, a) { osc(v, 'sine', f, t, d, pk, { a: a, s: d * 0.5 }); osc(v, 'triangle', f * 2.003, t, d * 0.95, pk * 0.5, { a: a * 0.8, s: d * 0.45 }); osc(v, 'sine', f * 3, t, d * 0.9, pk * 0.28, { a: a * 0.6, s: d * 0.4 }); osc(v, 'sine', f * 4.01, t, d * 0.8, pk * 0.16, { a: a * 0.6, s: d * 0.3 }); }
    function chiff(v, f, t, pk) { noise(v, t, 0.06, pk, { ft: 'bandpass', f: f * 5, q: 2, a: 0.004 }); }
    K.def('organ_S', 3, 0.2, 1, function (v, t, p) { [36.7, 73.4, 110, 146.8, 174.6].forEach(function (f, i) { pipe(v, f * p, t, 1.1, i ? 0.5 : 0.9, 0.012); }); osc(v, 'sawtooth', 73.4 * p, t, 0.5, 0.22, { a: 0.006, c: 6 }); chiff(v, 146 * p, t, 1.4); });
    K.def('organ_G', 3, 0.17, 1, function (v, t, p) { [73.4, 146.8, 220, 293.7, 440].forEach(function (f, i) { pipe(v, f * p, t + i * 0.012, 1.9, 0.5 - i * 0.05, 0.07); }); chiff(v, 293 * p, t, 0.7); });
    K.def('organ_F', 3, 0.15, 1, function (v, t, p) { [587.3, 698.5, 880, 1174.7].forEach(function (f, i) { pipe(v, f * p, t + i * 0.055, 0.42, 0.5, 0.006); chiff(v, f * p, t + i * 0.055, 0.8); }); });
    K.def('organ_key', 2, 0.16, 0, function (v, t, p) { noise(v, t, 0.02, 1.2, { ft: 'bandpass', f: 900, q: 1.2, a: 0.001 }); pipe(v, 146.8 * p, t, 0.3, 0.5, 0.012); });
    K.def('organ_full', 3, 0.24, 1, function (v, t, p) { [36.7, 73.4, 110, 146.8, 185, 220, 293.7, 440, 587.3].forEach(function (f, i) { pipe(v, f * p, t, 3.4, i ? 0.42 : 0.9, 0.03); }); chiff(v, 200, t, 1.6); });
    K.def('organ_die', 3, 0.2, 1, function (v, t, p) { [73.4, 110, 146.8, 174.6].forEach(function (f, i) { osc(v, i & 1 ? 'triangle' : 'sine', f * p, t, 3, 0.6, { f1: f * p * 0.42, a: 0.03, s: 1.2, c: i * 5 }); }); noise(v, t + 0.3, 2.6, 0.5, { ft: 'bandpass', f: 700, f1: 160, q: 0.8, a: 0.3 }); });
  })();

  // ---------------------------------------------------------------- helpers
  O.at = function (x) { return M.floor(x / KW); }; O.mid = function (i) { return (i + 0.5) * KW; };
  O.next = function (S) { return S.o.note; };
  function corner(cx) { return CX - M.round((cx - 90) * PAR); }
  O.ray = function (S, i, r) { var cx = S.kit && S.kit.cam ? S.kit.cam.x : 90, a = ANG[i] * RAD; if (!(cx === cx) || cx === undefined) cx = 90; return [corner(cx) + cx + M.cos(a) * r, CY - M.sin(a) * r]; };
  O.mouth = function (S, i) { return O.ray(S, i, RM[H.cl(i, 0, 3)]); };
  O.key = function (S, x, quiet) { var i = O.at(x) + OFF; if (i >= 0 && i < 60) { pulse[i] = 0.2; if (!quiet) H.sfx('organ_key', M.pow(2, [0, 2, 3, 5, 7, 8, 10][((i % 7) + 7) % 7] / 12), 0.7); } };
  O.left = function (S) { var b = S.st.clock / BT; return (M.floor(b) + 1 - b) * BT; };
  O.beat = function* (S, n) { var c = S.st.clock, to = (M.floor(c / BT + 0.08) + (n || 1)) * BT, i; for (i = 0; i < 200 && S.st.clock < to - 0.004; i++) yield 0.008; };
  O.rise = function* (S, x, h, t) { var i = O.at(x), a = S.o.up[i] || 0, n = M.max(2, M.round((t || 0.12) / 0.016)), j, u; for (j = 1; j <= n; j++) { u = j / n; u = 1 - (1 - u) * (1 - u); S.o.up[i] = a + (h - a) * u; yield (t || 0.12) / n; } if (!h) delete S.o.up[i]; };
  O.chord = function (S, k, vol, pitch) { var b = S.o.burst; if (b) b[k] = 1; S.o.sound = M.max(S.o.sound || 0, 0.7); H.sfx('organ_' + k, pitch || 1, vol === undefined ? 1 : vol); };
  O.sounds = function (S, k) { var o = S.o; return o.now ? o.now === k : !!o.tune && o.tune[o.note] === k; };
  O.play = function (S, side) {
    var o = S.o, i = o.note, k; if (!o.tune || i >= o.tune.length || o.due !== null && o.due !== undefined && i >= o.due) return false;
    k = o.tune[i]; o.note = i + 1; o.by[i] = side || null; o.keys = o.by[i]; o.lit[i] = 0.02; o.sound = 1; H.sfx(o.note >= 4 ? 'organ_full' : 'organ_' + k, 1, 1); if (o.burst) o.burst[k] = 1; S.kit.shake(o.note >= 4 ? 4 : 2.6); return true;
  };
  function sync(S, Q) { var o = S.o, i; o.now = null; o.due = null; if (!Q || !Q.tune) return; o.tune = Q.tune.slice(); o.note = Q.note || 0; for (i = 0; i < 4; i++) { if (i >= o.note) { o.lit[i] = 0; o.by[i] = null; } else if (!o.by[i]) o.by[i] = Q.by && Q.by[i] || null; if (i < o.note && !(o.lit[i] > 0)) o.lit[i] = 1; } o.by.length = 4; o.keys = o.note ? o.by[o.note - 1] : null; Q.by = o.by.slice(); }      // who played which note is not in the rule: the room keeps the book itself, and with it a saved fight has it too

  // ---------------------------------------------------------------- once for each picture: what runs by itself
  function run(p) {
    var o = p.o, dt = p.t - lt, S = ST, i, k, a, n; if (dt === 0) return; if (!(dt > 0 && dt < 0.3)) dt = 0.016; lt = p.t; o.beat = p.t / BT;
    for (i = 0; i < 4; i++) if (i < o.note && o.lit[i] < 1) o.lit[i] = M.min(1, o.lit[i] + dt * 4.5);
    if (o.sound > 0) o.sound = M.max(0, o.sound - dt * 0.9); for (k in o.burst) if (o.burst[k] > 0) o.burst[k] = M.max(0, o.burst[k] - dt * 2.4);
    for (i = 0; i < 60; i++) { a = pulse[i] > 0 ? 1 : 0; if (a) pulse[i] -= dt; if (!a && o.press.length && o.press.indexOf(i - OFF) >= 0) a = 1; p.K.want[i] = a; }
    if (S) [S.P, S.V].forEach(function (b, j) { if (b.hidden || b.sink || (b.y || 0) < -3) { lastKey[j] = null; return; } n = O.at(b.x); if (n + OFF >= 0 && n + OFF < 60) p.K.want[n + OFF] = 1; if (lastKey[j] !== n) { if (lastKey[j] !== undefined && p.t - keyT > 0.13) { keyT = p.t; O.key(S, b.x, false); } lastKey[j] = n; } });
    for (i = 0; i < 60; i++) dip[i] += (p.K.want[i] - dip[i]) * M.min(1, dt * (p.K.want[i] ? 30 : 11));
  }
  function dp(i) { i += OFF; return i >= 0 && i < 60 ? dip[i] : 0; }
  // ---------------------------------------------------------------- the wall: four great pipes and eleven thin ones, all out of one corner
  var HUGE = [252, 240, 224, 222], THIN = [[92, 'S', 3.4, 214], [87, 'G', 3, 190], [82.4, 'F', 2.6, 226], [66.8, 'G', 3.2, 196], [62.4, 'F', 2.4, 214], [47, 'S', 3.4, 206], [33.2, 'F', 2.4, 200], [20.4, 'S', 3.6, 208], [15.6, 'G', 2.8, 184], [11.2, 'F', 2.2, 196], [7, 'S', 3, 170]];
  function polar(X, Y) { var x = X - C0, y = UP + CY - Y; return [M.sqrt(x * x + y * y), M.atan2(y, x) / RAD]; }
  function girth(i, r) { var a = RM[i] - 20; return r < a ? 3 + 10.5 * M.max(0, r - 24) / (a - 24) : 14; }
  function wedge(K, i, lit) {
    return K.sheets(W, UP, function (X, Y, v) {
      var q = polar(X, Y), r = q[0], d = (q[1] - ANG[i]) * RAD * r, w, u, f, s, a = r - RM[i]; if (M.abs(d) > 52) return -1;
      f = K.fl(X + v * 40, Y + i * 9); s = K.st(r * 0.8 + v * 31 + i * 40 | 0, d * 2.4 + 60 + v * 9 | 0); w = girth(i, r);
      if (lit) {
        w += r > HUGE[i] ? 1 + (r - HUGE[i]) * 0.06 : 0; w += (f - 0.5) * 2.4 + (K.big(r, i * 30 + v * 5, 14) - 0.5) * 3; u = M.abs(d); if (u > w || r < 26) return -1;
        if (r < HUGE[i] && u > w - 1.4) return 0; if (M.abs(a + 20) < 1.1 && u < w - 3) return 0;
        return u > w * 0.8 ? (s > 0.5 ? 5 : s > 0.16 ? 4 : 2) : u > w * 0.55 ? (s < 0.14 ? 4 : 6) : s < 0.05 ? 5 : 6;
      }
      if (r > HUGE[i] + (1 - d * d / 196) * 5 || r < 22 || M.abs(d) > w + (f - 0.5) * 1.2) return -1; u = d / w; if (M.abs(u) > 0.9) return 0;
      if (r > HUGE[i] - (1 - d * d / 196) * 5) return M.abs(u) > 0.75 ? 3 : 0;       // its open end
      q = M.sqrt(d * d + a * a) + (f - 0.5) * 2; if (q < 15) return q > 13 ? (f > 0.2 ? 3 : 1) : 0;      // the shield that carries the sign
      if (M.abs(a + 20) < 4.4 - u * u * 3.4) return M.abs(a + 20) > 2.4 - u * u * 2 ? 5 : 0;             // the mouth and its lips
      if (M.abs(a - 26) < 1.2 || M.abs(r - HUGE[i] + 16) < 1.2) return u > 0.3 ? 1 : 3;
      w = r < 70 ? 1 : 0; if (u > 0.62) return s > 0.8 ? 5 : w ? 4 : 3; if (u > 0.4) return s > 0.3 ? 3 + w : 2; if (u > -0.3) return s > 0.86 ? 3 + w : s < 0.12 ? 1 : 2 + w; if (u > -0.62) return s > 0.7 ? 2 : 1 + w; return s > 0.9 ? 2 : 0;
    });
  }
  function thin(K) {
    return K.sheets(W, UP, function (X, Y, v) {
      var q = polar(X, Y), r = q[0], i, d, w, s, f, z; for (i = 0; i < THIN.length; i++) { z = THIN[i]; d = (q[1] - z[0]) * RAD * r; w = z[2] * (r < 90 ? 0.4 + r / 150 : 1); if (M.abs(d) < w + 0.9 && r < z[3] && r > 34) { if (M.abs(d) > w || M.abs(r - 104 - (i * 7) % 13) < 1.6) return 0; if (r > z[3] - 2) return 4; s = K.st(r + v * 31 + i * 20 | 0, i * 9); if (z[0] < 25) return d > w * 0.2 ? (s > 0.2 ? 5 : 3) : d > -w * 0.5 ? (s > 0.6 ? 4 : 3) : 2; return d > w * 0.3 ? (s > 0.24 ? (r < 90 ? 4 : 3) : 2) : s > 0.7 ? 2 : 1; } }
      s = K.st(r + v * 17 | 0, q[1] * 2 + v * 5 | 0); f = K.fl(X + v * 40, Y); if (UP - Y < 34 + f * 16 && X > 60) return s > 0.8 ? 3 : s < 0.2 ? 1 : 2; return s > 0.93 && r > 120 ? 1 : 0;
    });
  }
  function needles(K, k) { return K.sheets(W, UP, function (X, Y, v) { var q = polar(X, Y), r = q[0], i, z, d, w; for (i = 0; i < THIN.length; i++) { z = THIN[i]; if (z[1] !== k) continue; d = M.abs(q[1] - z[0]) * RAD * r; w = z[2] * (r < 90 ? 0.4 + r / 150 : 1) + M.max(0, r - 100) * 0.03 + (K.fl(X + v * 40, Y) - 0.5) * 1.6; if (d < w && r > 40) { z = K.fl(X + v * 23, Y + i * 7); return d > w - 0.9 ? (z > 0.3 ? 4 : 2) : z < 0.1 ? 4 : 6; } } return -1; }); }

  // ---------------------------------------------------------------- the floor: keys. Their back edge is the hinge, the front falls
  var KT = 21, KF = 15;
  function keys(K, lit) {                                              // four white keys side by side, each with its own wear: the top, then the front
    return K.sheets(KW * 4, KT + KF, function (X, Y, v) {
      var i = X / KW | 0, x = X % KW, s = K.st(X * 3 + v * 17, (Y >> 1) + v * 29 + i * 30), f = K.fl(X + v * 40, Y + i * 11), a = lit ? 1 : 0;
      if (x < 1 || x > KW - 2 || Y > KT + KF - 2) return 0; if (Y >= KT) return Y < KT + 1 ? 0 : Y > KT + KF - 5 ? 1 : x < 3 ? 3 : s > 0.7 ? 3 : 2 + (s < 0.15 ? -1 : 0);
      if (Y > KT - 3) return f < 0.1 ? 3 : 5 + a; if (i === 2 && x > 15 && Y > 13 && x + Y > 33 + f * 3) return 2;      // a corner is broken off
      if (x < 3) return 5 + a; if (K.big(X + i * 40, Y * 2, 9) > 0.74) return 3 + a; return s > 0.82 ? 5 + a : s < 0.16 ? 2 + a * 2 : 4 + a;
    });
  }
  function blacks(K) { return K.sheets(15, 19, function (x, y, v) { var s = K.st(x * 3 + v * 9, y), e = y > 15; if (x < 1 || x > 13) return y > 1 ? 0 : -1; if (y < 1) return s > 0.2 ? 4 : 0; if (e) return y > 17 ? 0 : 1; if (y > 13) return 3; return x < 3 ? 2 : x === 4 && s > 0.3 ? 2 : s > 0.92 ? 2 : 0; }); }
  function manual(K, dim) {                                                 // the lower row of keys, nearer to us and in the dark
    function f(X, Y, v) {
      var x = X % 30, i = X / 30 | 0, s = K.st(X * 2 + v * 17, Y + v * 29 + i * 20), b; if (Y < 9) return Y < 1 ? 0 : Y < 3 ? (s > 0.15 ? 3 : 1) : Y > 7 ? 0 : s > 0.8 ? 2 : 1;      // the wooden rail between them
      Y -= 9; b = M.abs((X + 8) % 30 - 8); if ('1101110'.charAt((i + (x > 20 ? 1 : 0) + 6) % 7) === '1' && b < 8 && Y < 32) return b > 6.5 || Y > 30 ? 0 : Y > 26 ? 3 : Y > 25 ? 2 : s > 0.9 ? 1 : 0;
      if (x < 1 || x > 28) return 0; if (Y > 52) return Y > 54 ? (s > 0.8 ? 1 : 0) : 4; return Y > 44 ? (s > 0.3 ? 3 : 2) : s > 0.8 ? 3 : s < 0.2 ? 1 : 2;
    }
    return K.sheets(210, 74, dim ? function (X, Y, v) { return M.max(0, f(X, Y, v) - 1); } : f);
  }
  function board(K) { return K.sheets(180, 260, function (x, y, v) { var s = K.st(x + v * 17, y + v * 29), k = K.big(x * 0.5 + 9, y * 2.2, 26); y = 260 - y; if (y < 2) return 0; if (y < 5) return s > 0.06 ? 6 : 4; if (y < 8) return 0; if (y < 11) return s > 0.3 ? 3 : 2; if (y < 13) return 0; if ((x - 90) * (x - 90) + (y - 40) * (y - 40) < 14 || M.abs(x - 90) < 2 && y > 28 && y < 40) return 0; if ((x - 90) * (x - 90) + (y - 38) * (y - 38) * 0.6 < 60) return s > 0.3 ? 4 : 2; return k > 0.7 ? (s > 0.6 ? 3 : 2) : s > 0.88 ? 2 : s > 0.4 ? 1 : 0; }); }

  function sheetOf(K) { return K.sheets(178, 236, function (x, y, v) { var f = K.fl(x + v * 40, y), s = K.st(x + v * 17, y + v * 29), e = M.min(y, 235 - y, 177 - x) - f * 3 - K.big(x, y, 7) * 2, l = y - 24 - (y > 160 ? 146 : y > 82 ? 73 : 0); if (e < 0) return -1; if (e < 1.2) return 0; if (l >= 0 && l < 57 && l % 14 < (f > 0.6 ? 2 : 1) && x > 8 && x < 170 && f > 0.07) return 0; if (x < 9) return s > 0.4 ? 3 : 2; return K.big(x, y * 1.7, 30) > 0.72 ? (s > 0.5 ? 4 : 5) : s > 0.9 ? 4 : s < 0.1 ? 5 : 6; }); }

  function ring(p, x, y, r) { var g = p.g, i, a, q; g.beginPath(); g.moveTo(x, y); for (i = 0; i <= 40; i++) { a = i / 40 * 2; q = r * (0.93 + 0.14 * p.K.h(i, p.v, 41)); g.lineTo(M.round(x + M.cos(a) * q), M.round(y - M.sin(a) * q)); } g.closePath(); }
  // the player's mark: a cloth tied round the foot of the pipe, two ends in the wind of it
  function tie(p, x, y, i, who) {
    var g = p.g, P = p.K.P, c = who === 'r' ? [P.cloth[1], P.cloth[3], P.cloth[4]] : [P.wood[0], P.wood[2], P.wood[3]], a = ANG[i] * RAD, r = RM[i] - 34, w = girth(i, r) + 2, n, u, X, Y, e, h, L, px, py;
    for (n = -w; n <= w; n++) for (u = -3; u < 4; u++) { X = x + M.cos(a) * (r + u + (n * n) / 60) - M.sin(a) * n; Y = y - M.sin(a) * (r + u + (n * n) / 60) - M.cos(a) * n; p.K.fill(g, R.Pal.hex[p.m[0]] && (u === -3 || u === 3) ? p.m[0] : u > 0 ? c[2] : c[1], X, Y, 1, 1); }
    X = x + M.cos(a) * r + M.sin(a) * w * 0.6; Y = y - M.sin(a) * r + M.cos(a) * w * 0.6; p.K.fill(g, p.m[0], X - 2, Y - 3, 6, 6); p.K.fill(g, c[1], X - 1, Y - 2, 4, 4);
    for (e = 0; e < 2; e++) { L = e ? 15 : 30; px = X; py = Y; for (n = 0; n < L; n++) { h = p.t * (3 + p.o.sound * 14) - n * 0.32 + e * 2 + i; px += (e ? 0.35 : -0.25) + M.sin(h) * (0.25 + p.o.sound * 0.6) * n / L * 2; py += 1; u = n > L - 5 ? (n & 1 ? 1 : 3) : 2 + n / L * 2.6 + (p.K.h(n, e + p.v * 2, 49) > 0.7 ? 1 : 0); p.K.fill(g, p.m[0], px - 1, py, u + 2, 1); p.K.fill(g, n % 7 < 2 ? c[1] : c[2], px, py, u, 1); } }
  }

  // The breath of the bellows lies behind the two of them, one even grey with a torn upper edge, as high as a man where a man stands: black, bone and brown can all be read on it
  var BX = [0, 0], BK = [0, 0], bt = 0;
  function fog(K, c) { return K.sheets(240, 130, function (x, y, v) { var q = x + y * 0.7, s = K.st(q * 0.8 + v * 31 | 0, y * 2.2 - x * 1.1 + v * 17 + 300 | 0), f = K.fl(x + v * 40, y), e = y / 17; if (y < 17 && (s * 0.6 + f * 0.5 > e + 0.12)) return -1; if (y < 17 && s > e * 0.9 + 0.1) return c + 1; q = K.big(q * 0.5 + v * 9, y * 2 - x, 7); return s > 0.8 && q > 0.66 ? c + 1 : s < 0.24 && q < 0.36 ? c - 1 : c; }); }
  function breath(p) {
    var S = ST, g = p.g, o = p.o, x, h, j, u, X, dt = p.t - bt, q = p.q.fog[o.note >= 3 ? 1 : 0][p.v].get(p.hue); if (!S) return; bt = p.t; if (!(dt >= 0 && dt < 0.3)) dt = 1;
    [S.P, S.V].forEach(function (b, j) { if (!b.hidden && M.abs(b.x - BX[j]) > 90) BX[j] = b.x; BX[j] += (b.x - BX[j]) * M.min(1, dt * 14); BK[j] += ((b.hidden ? 0 : M.max(0, 1 + M.min(0, b.y || 0) / 90)) - BK[j]) * M.min(1, dt * 9); });
    for (x = 0; x < 180; x += 2) {
      X = x + p.cx; h = 30; for (j = 0; j < 2; j++) { u = (X - BX[j]) / (j ? 52 : 44); h = M.max(h, BK[j] * (j ? 80 : 56) / (1 + u * u * u * u * 2.6)); }
      h = M.round((h + (p.K.big(X - p.t * 16, 3, 15) - 0.5) * 30 + (p.K.h(X >> 1, p.v, 46) - 0.5) * 7) * o.calm); if (h > 2) g.drawImage(q, p.K.md(X, 240), 0, 2, h, x, p.fy - h, 2, h);
    }
  }

  function drawBack(p) {
    var g = p.g, m = p.m, o = p.o, q = p.q, i, k, x = corner(p.cx), y = p.fy + CY, sx = x - C0, sy = p.fy - UP, a, r, j, w, n, u, b, on; run(p); g.imageSmoothingEnabled = false;
    j = o.sound > 0.15 && !(o.hush > 0.5) ? (M.floor(p.t * 30) & 1 ? 1 : -1) : 0; p.K.fill(g, m[0], 0, p.fy - 440, 180, 446); g.drawImage(q.thin[p.v].get(p.hue), sx, sy);
    on = !(o.hush > 0.5) && o.wind > 0.02;
    if (on) for (k in o.burst) if (o.burst[k] > 0.04 || o.note >= 4) { b = M.min(1, M.max(o.burst[k] * 1.7, o.note >= 4 ? o.lit[3] * o.wind * o.thin * (1 - o.dim) : 0)); g.save(); ring(p, x, y, b * 420); g.clip(); g.drawImage(q.ray[k][p.v].get(p.hue), sx, sy); g.restore(); }
    for (i = 0; i < 4; i++) {
      if (o.fall[i] >= 1) continue; g.save(); if (o.fall[i] > 0) { g.translate(x, y); g.rotate(o.fall[i] * o.fall[i] * (ANG[i] + 14) * RAD); g.translate(-x, -y); }
      g.drawImage(q.dark[i][p.v].get(p.hue), sx + (o.lit[i] > 0 || i === o.note ? j : 0), sy); a = ANG[i] * RAD; r = on ? o.lit[i] * o.wind * (430 - 340 * o.dim) : 0; if (o.cut[i] > 0) r = M.min(r, o.cut[i]);
      if (r > 24) { g.save(); ring(p, x, y, r); g.clip(); g.drawImage(q.lit[i][p.v].get(p.hue), sx + j, sy); g.restore(); }
      if (i === o.note) {                                              // the next one breathes: its lips part, a thread of light, once in four beats deep
        u = (0.5 - 0.5 * M.cos(o.beat * M.PI / 2)) * o.wind; w = girth(i, RM[i] - 20) - 3; for (n = -w; n <= w; n++) { b = M.round(1 + (1 - n * n / w / w) * (1 + u * 5)); p.K.fill(g, m[6], x + M.cos(a) * (RM[i] - 20) - M.sin(a) * n, y - M.sin(a) * (RM[i] - 20) - M.cos(a) * n - (b >> 1), 1, b); }
        for (n = 17; n < 17 + u * 150; n++) if (p.K.h(n, p.v, 43) > 0.25) for (k = -1; k < 2; k++) if (k === 0 || u > 0.4 && p.K.h(n >> 2, k + p.v * 3, 44) > 0.4) p.K.fill(g, m[k ? 4 : 6], x + M.cos(a) * (RM[i] + n) - M.sin(a) * k * 3, y - M.sin(a) * (RM[i] + n) - M.cos(a) * k * 3, 2, 1);
      }
      if (o.tune && o.tune[i]) R.Soot.sign(g, o.tune[i], x + M.cos(a) * RM[i] - 11 + j, y - M.sin(a) * RM[i] - 11, 22, r > RM[i] + 12 ? m[0] : i === o.note ? m[6] : m[i < o.note ? 5 : 3]);
      if (i < o.note && o.by[i]) tie(p, x, y, i, o.by[i]); g.restore();
    }
    if (o.calm > 0) breath(p);
  }
  var LITK = [0, 2, 1, 3];
  function drawFloor(p) {
    var g = p.g, m = p.m, o = p.o, q = p.q, i, x, d, u, s, n, y = p.fy - 6, f = p.K.md, b = M.max(o.burst.S || 0, o.burst.G || 0, o.burst.F || 0), dark = o.hush > 0.5; p.K.fill(g, m[0], 0, y, 180, 300);
    x = -f(M.round(p.cx * 1.25), 210); for (; x < 180; x += 210) g.drawImage(q.manual[p.v].get(p.hue), x, y + KT + KF + 3);
    if (y + KT + KF + 77 < 420) for (x = -f(M.round(p.cx * 1.5) + 40, 210); x < 180; x += 210) g.drawImage(q.low[p.v].get(p.hue), x, y + KT + KF + 69);
    for (i = O.at(p.cx) - 1; i <= O.at(p.cx + 180) + 1; i++) {
      x = i * KW - p.cx; d = M.round(dp(i) * 5); u = M.round(o.up[i] || 0); n = f(i, 4) * KW; s = !dark && (LITK[f(i, 4)] < o.note || p.K.h(i, 5, 45) < b || d > 2 || o.on.indexOf(i) >= 0); s = (s ? q.keyL : q.keyD)[p.v].get(p.hue);
      if (u > 0) { p.K.fill(g, m[0], x - 1, y - u, KW + 2, u + 2); }
      g.drawImage(s, n, 0, KW, KT, x, y - u, KW, KT + d); g.drawImage(s, n, KT, KW, KF, x, y - u + KT + d, KW, KF + u - d + 1); if (d > 1) { p.K.fill(g, m[0], x - 1, y + 3, 2, KT + d); p.K.fill(g, m[0], x + KW - 1, y + 3, 2, KT + d); p.K.fill(g, m[0], x, y + KT + KF, KW, 1); }
    }
    for (i = O.at(p.cx) - 1; i <= O.at(p.cx + 180) + 1; i++) if ('1101110'.charAt(f(i, 7)) === '1') { d = o.up[i] > 0 && o.up[i + 1] > 0 ? M.min(o.up[i], o.up[i + 1]) : 0; g.drawImage(q.black[p.v].get(p.hue), (i + 1) * KW - 8 - p.cx, y - 5 - M.round(d)); }
  }
  function drawFront(p) {
    var g = p.g, o = p.o, m = p.m, y, c, s, i, n, z, k; g.imageSmoothingEnabled = false;
    if (o.page > 0.01 && o.page < 0.5) {                               // the page: hinged at the left edge, it bends as it comes up, and is over at one half
      c = M.cos(o.page * M.PI); s = M.sin(o.page * M.PI); n = M.max(3, M.round(c * 180)); y = p.fy - 232; k = p.q.page[p.v].get(p.hue);
      for (i = 0; i < n; i++) { z = i / n * 178 | 0; g.drawImage(k, z, 0, 1, 236, i, y - M.round(M.sin(z / 178 * M.PI * 0.8) * s * 40), 1, 236); }
      for (i = 0; i < 4; i++) { z = 0.12 + i * 0.22; g.save(); g.translate(M.round(z * n), M.round(y + 98 + [10, 0, 16, 4][i] - M.sin(z * M.PI * 0.8) * s * 40)); g.scale(M.max(0.1, c), 1); R.Soot.sign(g, (o.tune || [])[i] || 'S', 0, 0, 34, m[0]); g.restore(); }
    }
    if (o.lid > 0.01) { y = p.fy + 40 - M.round((1 - o.lid) * (p.fy + 60)); if (y > 260) p.K.fill(g, m[0], 0, 0, 180, y - 259); g.drawImage(p.q.board[p.v].get(p.hue), 0, y - 260); }
    if (o.night > 0.5) p.K.fill(g, m[0], 0, 0, 180, 440);
  }
  var place = R.Grit.place({
    id: 'organ', bounds: [0, 360], flakes: 8, wind: 0,
    build: function (K) { K.want = new Uint8Array(60); return { thin: thin(K), ray: { S: needles(K, 'S'), G: needles(K, 'G'), F: needles(K, 'F') }, dark: [0, 1, 2, 3].map(function (i) { return wedge(K, i, 0); }), lit: [0, 1, 2, 3].map(function (i) { return wedge(K, i, 1); }), keyD: keys(K, 0), keyL: keys(K, 1), black: blacks(K), manual: manual(K), low: manual(K, 1), board: board(K), fog: [fog(K, 2), fog(K, 3)], page: sheetOf(K) }; },
    back: drawBack, floor: drawFloor, front: drawFront
  });
  F.room('organ', { phrases: false, name: 'THE ORGAN', arena: place, who: R.Rig7.BODY.organist ? 'organist' : 'r1', walk: R.Rig7.BODY.organist ? 'or_step' : undefined, walkSpeed: 60, music: 'room_vespers',
    options: function () { return { tune: ['S', 'G', 'F', 'S'], note: 0, by: [null, null, null, null], keys: null, lit: [0, 0, 0, 0], sound: 0, beat: 0, press: [], burst: { S: 0, G: 0, F: 0 }, up: {}, cut: [0, 0, 0, 0], fall: [0, 0, 0, 0], wind: 1, hush: 0, lid: 0, page: 0, dim: 0, thin: 1, on: [], calm: 1, night: 0, due: null, now: null }; },
    text: {
      says: '"PLAY IT AGAIN."',
      break: { act: 'YOU CUT THE BREATH OUT OF THE ORGAN.', after: ['THE LAST TONE SINKS.', 'NOBODY IS LEFT TO HEAR IT STOP.'] },
      letup: { act: 'YOU HOLD ONE KEY DOWN. HE LAYS A FINGER ON THE NEXT.', after: ['IT IS A CHORD.', 'HE HAD ONLY EVER PLAYED ALONE.'] },
      betray: { act: 'YOU GIVE HIM THE BEAT. THEN YOU STOP IT.', after: ['HE FELL WHERE THE NOTE SHOULD HAVE BEEN.', 'YOU STILL HOLD THE BATON.'] } } });
  // the upper row: the tune. A played note is a block in the colour of who played it, the next one white and lifted, the rest dust
  R.NightRooms.add('organ', { top: function (g, Q, y, sc, U) {
    var S = R.Soot, i, x, c; R.NightRooms.row(g, Q, y, sc, U); if (!Q.tune) return;
    for (i = 0; i < Q.tune.length; i++) { x = 64 + i * 14; c = sc.stage && sc.stage.o && sc.stage.o.by && sc.stage.o.by[i]; if (i < Q.note) { R.D.rect(g, x, y, 13, 13, c === 'r' ? S.HIS : c === 'p' ? S.WHITE : S.DUST); S.sign(g, Q.tune[i], x + 1, y + 1, 11, S.INK); } else { S.sign(g, Q.tune[i], x + 1, y + (i === Q.note ? 0 : 1), 11, i === Q.note ? S.WHITE : S.DUST); if (i === Q.note) R.D.rect(g, x + 1, y + 12, 11, 2, S.WHITE); } }
  } });
  F.on('organ', {
    ready: function (S) { ST = S; dip.fill(0); pulse.fill(0); lastKey = {}; },
    start: function (S, Q) { sync(S, Q); },
    before: function (S, Q, r) { var o = S.o; o.due = Q && Q.tune ? Q.note : null; o.now = r && r.ev && r.ev.indexOf('note') >= 0 && Q.tune ? Q.tune[Q.note - 1] : Q && Q.tune ? '-' : null; },
    hit: function (S, Q, r) { if (r && r.ev && r.ev.indexOf('note') >= 0) O.play(S, r.won); },
    turn: function (S, Q, r) { sync(S, Q); }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
