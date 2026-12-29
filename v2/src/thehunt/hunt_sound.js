// SHOW ME MY RIVAL 2.0 - the sound of the Hunt: its own set of blows, and one piece of music in five steps. R.HuntSound
// Nothing here is a recording except the drums and the string of audio/samples.js. Every blow is worked out once (32 kHz, in slices of a few ms, from the moment the
// page is open), each in several takes; to play one costs a source, a gain and a filter. Two takes of a name never follow each other, and none is ever played twice at the same speed.
//
//   R.Audio.sfx(name, { pitch, vol, pan: -1..1, w: 0..1, ... })     the same call as always. In a phrase: k.sfx(name, pitch, vol, { pan: 0.5, w: 1 })
//   w: how heavy (0 a touch, 1 all he has). Left out, a low pitch says it. From 0.6 on a boom lies under the blow; the band makes room for it by the same weight.
//
//   name       what                                                      its own options          takes
//   h_clash    sword on sword                                                                       5
//   h_bind     two edges leaning on each other, 0.6 s                                               3
//   h_cut      a sword through cloth and what is in it                                              5
//   h_dull     a blow that does nothing: short, dead, no room behind it, and the band goes on       4
//   h_grip     your hand closes on the hilt in his back                                             3
//   h_strain   it does not want to come, 0.6 s. Louder and higher: pitch 1, 1.1, 1.2                3
//   h_out      it is out. THE BAND STOPS for one breath, and comes back on the first beat           3        { stop: seconds, default 1.15; 0: it plays on }
//   h_stab     a sword goes into a body and stays there                                             4
//   h_fist     knuckles                                                                             6
//   h_crack    something in there breaks                                                            4
//   h_slam     a body and the ground                                                                4
//   h_throw    somebody is in the air, 0.6 s                                                        3
//   h_land     two feet, or a knee                                                                  4
//   h_air      a blade or an arm on its way. w: how big                                             6
//   h_guard    the guard goes up                                                                    3
//   h_drag     his blade on the ground, for as long as you like              { sec: 1.6, near: 0..3, pan, to: pan at the end }      3
//   h_step     his boot                                                      { near: 0 far .. 3 at your back, pan }                 6
//   h_run      your feet. n of them, gap seconds apart                       { n: 1, gap: 0.16, pan }                               6
//   h_breath   yours: in, and out                                            { left: 1 calm .. 0 nearly gone }                      6
//   h_stone    a wall                                                                               4
//   h_glass    a window                                                                             3
//   h_boom     far off, or under everything                                                         3
//   h_tower    a tower falls, 2.6 s                                                                 3
//   h_blow     the last one                                                                         3
//   h_face     a head and the stone under it                                                        8
//   h_peel     it comes off the stone again                                                         4
//   h_drop     one drop                                                                             3
//   h_ring     your ear, afterwards, 2.5 s                                                          2
//   h_rage     his throat behind the mask: w under 0.6 through the teeth, else all the air he has   { sec: it breaks off }      6
//   h_hush     he is not there. All sound leaves, for sec                    { sec: 0.9 }           3
//
//   R.HuntSound.on(yes)      while it is on, the old names are played by these too (OLD, below): a phrase written with 'hit', 'land', 'whoosh_f' sounds like the rest
//   R.HuntSound.play(name, o)   -> true, or false when there is nothing to play it with
//   R.HuntSound.stop(name)   ends what still sounds of it (h_drag, h_breath, h_tower)
//   R.HuntSound.state({ stage: 1..5, danger: 0..1, held, k: 0..1 })     for the band. danger 1: your next loss kills you. held: he lies on the ground. k: how far the stage is
//   R.HuntSound.hear(F, i, r)   the same out of a state of R.Hunt and what just happened: hunt_fight.js calls it at each contact
//   R.HuntSound.breath(sec)  the band stops dead and comes back on its first beat
//
// The music is one piece. Its germ is a figure of 23 sixteenths over a cymbal that never leaves four:  hunt1 the road (kick and bass alone have it, over a drone; the guitars come
// in with each sword) - hunt2 the city (all have it, faster, and it runs) - hunt3 bare hands (what is left when you take out every note that is not needed, lower, slower) - hunt4 the
// dark (only its long notes, very far apart, and his blade) - hunt5 the turn (one guitar plays it forwards and the other backwards, and then all of it).
// When he lands a blow the band strikes with it, and a hard one is where its next bar begins.
(function (R) {
  'use strict';
  var A = R.Audio, K = A && A._kit, H = R.HuntSound = { ON: false }, NO = {};
  function none() { return false; }
  H.on = H.play = H.stop = H.state = H.hear = H.breath = none; H.ready = none;
  if (!K || !K.graph || !A._hunt) return;
  var M = Math, PI2 = M.PI * 2, SR = 32000, clamp = K.clamp, st = K.st;
  function num(x, d) { return typeof x === 'number' && isFinite(x) ? x : d; }
  function clock() { return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now(); }

  // ------------------------------------------------------------------ the workshop. Everything adds to x from second t on
  var seed = 1, dice = 77;
  function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; }                                  // -1..1, for making
  function die() { dice = (dice * 1664525 + 1013904223) >>> 0; return dice / 4294967296; }                                      // 0..1, for playing. Not the game's dice, and not Math.random
  function near1(q) { return 1 + rnd() * q; }
  function blank(sec) { return new Float32Array(M.ceil(sec * SR)); }
  function bend(v) { return v > 3 ? 1 : v < -3 ? -1 : v * (27 + v * v) / (27 + 9 * v * v); }
  // Noise through a filter that moves from f to f1. kind 0 band, 1 low, 2 high. a: rise, dur: until it is 60 dB down
  function air(x, t, dur, amp, f, f1, q, a, kind, flut) {
    var i0 = t * SR | 0, n = M.min(x.length - i0, dur * SR | 0), i, k, g = 0, d = 0, b1 = 0, b2 = 0, v, h, e = 1, fall = M.exp(-6.9 / (dur * SR)), up = 0, ku = 1 - M.exp(-1 / ((a || 0.0006) * SR)), r = 1 / (q || 1);
    for (i = 0; i < n; i++) {
      if ((i & 31) === 0) { k = i / (dur * SR * 0.7); if (k > 1) k = 1; g = M.tan(M.PI * M.min(f * M.pow(f1 / f, k), 14500) / SR); d = 1 / (1 + g * (g + r)); }
      v = rnd(); h = (v - b2 - (g + r) * b1) * d; v = g * h; k = v + b1; b1 = k + v; v = g * k; h = kind === 2 ? h : 0; v += b2; b2 = v + g * k;
      up += (1 - up) * ku; e *= fall; if (n - i < 640) e *= 0.993; x[i0 + i] += (kind === 1 ? v : kind === 2 ? h : k * r) * e * up * amp * (flut ? 1 + 0.8 * M.sin(PI2 * flut * i / SR + 0.7 * M.sin(i * 0.0011)) : 1);
    }
  }
  // A mass: a tone that falls from f to f1 within about gt, driven: its overtones are what a phone can play of it
  function mass(x, t, dur, amp, f, f1, gt, dr) {
    var i0 = t * SR | 0, n = M.min(x.length - i0, dur * SR | 0), i, h = 0, e = 1, fall = M.exp(-6.9 / (dur * SR)), g = 1, kg = M.exp(-1 / (gt * SR)), up, dd = dr || 1.5, nn = bend(dd);
    for (i = 0; i < n; i++) { h += (f1 + (f - f1) * g) / SR; g *= kg; e *= fall; up = i < 24 ? i / 24 : 1; if (n - i < 960) up *= (n - i) / 960; x[i0 + i] += bend(M.sin(PI2 * h) * dd * (0.35 + 0.65 * e)) / nn * e * up * amp; }
  }
  // Steel, bone, stone: tones that ring from one stroke. l: [[hz, level, seconds]]
  function modes(x, t, amp, l) {
    var i0 = t * SR | 0; l.forEach(function (m) {
      if (m[0] > 14500 || m[2] < 0.004) return; var w = PI2 * m[0] / SR, n = M.min(x.length - i0, m[2] * SR | 0), r = M.exp(-6.9 / (m[2] * SR)), a = 2 * r * M.cos(w), b = r * r, y1 = 0, y = M.sin(w) * m[1] * amp, i, z;
      for (i = 0; i < n; i++) { x[i0 + i] += y; z = a * y - b * y1; y1 = y; y = z; }
    });
  }
  // The tones of a blade: a flat bar held at one end of it. f: its lowest (never heard), sec: how long the low ones ring. A hand on it takes the high ones first
  function blade(f, sec, from, to, dull) {
    var l = [], n, h, k; for (n = from; n <= to; n++) { h = f * M.pow((2 * n + 1) / 3.011, 2) * near1(0.018); k = sec / (1 + h / (dull || 2600)) * near1(0.3); l.push([h, near1(0.6) / M.pow(n - from + 1, 0.3), k * 0.8]); l.push([h * near1(0.03), 0.7 * near1(0.5), k * 0.5]); l.push([h * near1(0.09), 0.6 * near1(0.6), k * 0.28]); } return l;
  }
  // Crackle: n small breaks within span seconds, thinning out by pw
  function grains(x, t, n, span, amp, f, f1, len, pw) { for (var i = 0, u, h; i < n; i++) { u = M.pow((i + 0.5 + rnd() * 0.5) / n, pw || 1); h = f * M.pow(f1 / f, u) * near1(0.35); air(x, t + u * span, len * near1(0.4), amp * (1 - 0.6 * u) * near1(0.5), h, h * 0.7, 3); } }
  // Steel dragged over something: it sticks and slips. rate: slips a second, from, to. l: the tones it wakes. shape(u): how loud
  function scrape(x, t, dur, amp, r0, r1, l, rough, shape) {
    var i0 = t * SR | 0, n = M.min(x.length - i0, dur * SR | 0), S = l.filter(function (m) { return m[0] < 14500; }).map(function (m) { var r = M.exp(-6.9 / (m[2] * SR)); return { a: 2 * r * M.cos(PI2 * m[0] / SR), b: r * r, g: m[1] * M.sin(PI2 * m[0] / SR), y: 0, z: 0 }; }), i, j, u, e, o, s, y, ph = 0, lp = 0, slow = 0;
    for (i = 0; i < n; i++) {
      u = i / n; if ((i & 255) === 0) slow += (rnd() - slow) * 0.3; ph += (r0 * M.pow(r1 / r0, u)) * (1 + 0.8 * slow) * (1 + 0.5 * rnd()) / SR; e = rnd() * rough * 0.16; if (ph >= 1) { ph -= 1 + 0.4 * rnd(); e += 1 + 0.5 * rnd(); }
      e *= shape(u) * (1 + 0.6 * slow); lp += (e - lp) * 0.5; o = lp * rough * 0.5; for (j = 0; j < S.length; j++) { s = S[j]; y = s.a * s.y - s.b * s.z + e * s.g; s.z = s.y; s.y = y; o += y; } x[i0 + i] += o * amp;
    }
  }
  function cut(x, f) { var k = 1 - M.exp(-PI2 * f / SR), l = 0, i; for (i = 0; i < x.length; i++) { l += (x[i] - l) * k; x[i] -= l; } return x; }            // what lies under f leaves
  function press(x, d) { for (var i = 0, p = 1e-9; i < x.length; i++) p = M.max(p, M.abs(x[i])); for (i = 0; i < x.length; i++) x[i] = bend(x[i] / p * d); return x; }
  // The floor of a sound (under 170 Hz) takes the room of everything a phone can play. low: how much of it stays.
  // bite: how much of what lies over 600 Hz is added once more. Then all of it is pressed, by dr
  function lean(x, low, dr, bite) { var k = 1 - M.exp(-PI2 * 170 / SR), q = 1 - M.exp(-PI2 * 600 / SR), a = 0, b = 0, h = 0, i, v; for (i = 0; i < x.length; i++) { v = x[i]; a += (v - a) * k; b += (a - b) * k; h += (v - h) * q; x[i] = v - b * (1 - low) + (v - h) * (bite || 0); } return press(x, dr); }
  function shut(x) {                                       // full height, both ends closed, nothing but sound in it
    var n = x.length, p = 1e-9, i, e; cut(x, 28); for (i = 0; i < n; i++) p = M.max(p, M.abs(x[i])); for (i = 0; i < n; i++) x[i] *= 0.95 / p; e = n - 1; while (e > 800 && M.abs(x[e]) < 0.0012) e--; x = x.slice(0, e + 1); n = x.length;
    for (i = 0; i < 12; i++) x[i] *= i / 12; e = M.min(n >> 2, 700); for (i = 0; i < e; i++) x[n - 1 - i] *= i / e; return x;
  }
  function loop(x, sec) { var n = sec * SR | 0, m = x.length - n, y = x.slice(0, n), i, u; for (i = 0; i < m; i++) { u = i / m; y[i] = x[i] * M.sqrt(u) + x[n + i] * M.sqrt(1 - u); } return y; }      // its end runs into its beginning

  // ------------------------------------------------------------------ the sounds. i: which take. A take is another event, not the same one tuned
  var STEEL = [92, 104, 81, 117, 74];
  // What a phone can play of a heavy thing: it falls through the middle of the ear, f its end
  function meat(x, t, amp, f, dur) { mass(x, t, dur || 0.2, amp, f * 2.7, f, 0.035, 2.4); air(x, t, (dur || 0.2) * 0.8, amp * 1.5, f * 3.2, f * 1.5, 0.8); }
  function edge(x, t, amp) { air(x, t, 0.012, amp, 7000, 5000, 0.7, 0.0002, 2); }
  var MAKE = {
    // [seconds, takes, level, how much the band steps aside, how much hall, how it is made]
    h_clash: [0.95, 5, 0.75, 0.5, 0.2, function (x, i) {
      var f = STEEL[i], j, u = 0; edge(x, 0, 2.2);
      for (j = 0; j < [3, 1, 4, 2, 1][i]; j++) { modes(x, u, 0.5 * M.pow(0.72, j), blade(f * near1(0.03), [0.7, 0.35, 0.5, 0.95, 0.22][i], 5, 17, [2600, 1500, 2200, 3400, 900][i])); air(x, u, 0.03, 1.6 * M.pow(0.7, j), 3800, 2200, 1); u += 0.007 + 0.008 * j + 0.004 * rnd(); }      // they jump on each other before they rest
      modes(x, 0.002, 0.45, blade(f * 1.31, 0.4, 5, 13, 1700)); mass(x, 0, 0.11, 1.5, 420, 190, 0.02, 2.5); air(x, 0, 0.07, 1.3, 1500, 700, 0.9);
      if (i === 1 || i === 3) scrape(x, 0.03, 0.24, 0.05, 900, 2600, blade(f, 0.12, 8, 15), 2, function (u) { return 1 - u; });      // and slide off
      if (i === 4) { mass(x, 0, 0.2, 1.6, 230, 90, 0.03, 3); air(x, 0.012, 0.09, 1.4, 900, 500, 1.2); }                     // hilt to hilt
      press(x, 2.1);
    }],
    h_bind: [0.75, 3, 0.42, 0.35, 0.15, function (x, i) {
      scrape(x, 0, 0.7, 0.1, [130, 210, 90][i], [420, 160, 700][i], blade(STEEL[i], 0.16, 5, 14), 1.6, function (u) { return M.min(1, u * 14) * (0.55 + 0.45 * M.sin(u * [9, 14, 5][i])) * (u > 0.85 ? (1 - u) / 0.15 : 1); }); edge(x, 0, 1); modes(x, 0, 0.35, blade(STEEL[i] * 1.2, 0.3, 5, 12)); mass(x, 0, 0.14, 0.9, 260, 120, 0.03, 2.5); press(x, 2.2);
    }],
    h_cut: [0.6, 5, 1, 0.8, 0.12, function (x, i) {
      var r = [0.10, 0.06, 0.15, 0.09, 0.05][i]; edge(x, 0, 1.6); grains(x, 0.002, 26, r, 1.5, [2400, 5200, 1700, 3600, 2900][i], [5200, 2300, 4200, 1500, 2100][i], 0.009, 0.9);            // threads, one after the other
      air(x, 0, r + 0.06, 1.5, [5200, 6500, 3600, 4800, 5600][i], 1500, 0.8, 0.0004); mass(x, 0.004, 0.24, 2.1, [300, 260, 340, 280, 220][i], [66, 58, 78, 62, 52][i], 0.026, 3.2); air(x, 0.004, 0.12, 2.3, 950, 420, 0.9);
      if (i === 1) modes(x, 0.004, 0.22, blade(STEEL[i], 0.2, 6, 13, 900)); if (i === 4) { grains(x, 0.004, 7, 0.06, 4, 1300, 800, 0.02); mass(x, 0.05, 0.16, 1.8, 190, 70, 0.03, 3); }
      if (i === 2 || i === 3) air(x, 0.05, 0.22, 1.1, 1500, 380, 2.2, 0.012); if (i === 3) grains(x, 0.02, 5, 0.05, 2, 1500, 900, 0.014); air(x, 0.09, 0.3, 0.35, 2600, 900, 1.2, 0.03); meat(x, 0.004, [1.3, 1.1, 1.5, 1.6, 1.2][i], [360, 460, 300, 410, 250][i], [0.22, 0.16, 0.3, 0.2, 0.24][i]); press(x, 2.6);
    }],
    h_dull: [0.26, 4, 0.62, 0, 0, function (x, i) {
      var f = [176, 148, 205, 160][i]; mass(x, 0, 0.09, 1.6, f * 1.5, f, 0.012, 1.6); modes(x, 0, 0.9, [[f * 2.3, 1, 0.07], [f * 3.9, 0.7, 0.05], [f * 5.6, 0.35, 0.04]]); air(x, 0, 0.03, 1.1, 900, 600, 1);
      if (i === 1) { mass(x, 0.045, 0.07, 0.8, f * 1.3, f * 0.9, 0.012, 1.4); } if (i === 2) modes(x, 0.001, 0.4, blade(88, 0.05, 5, 9, 700)); if (i === 3) air(x, 0.02, 0.12, 0.5, 700, 420, 1, 0.02);
    }],
    h_grip: [0.42, 3, 0.55, 0.25, 0.1, function (x, i) {
      air(x, 0, 0.05, 1.3, 1300, 700, 1.2); mass(x, 0, 0.09, 1.1, 300, 140, 0.02, 2); scrape(x, 0.04, 0.3, 0.12, [70, 45, 110][i], [150, 120, 60][i], [[620, 1, 0.03], [980, 0.8, 0.025], [1750, 0.6, 0.02], [2600, 0.4, 0.014]], 0.7, function (u) { return M.sin(M.PI * M.pow(u, 0.7)); }); modes(x, [0.03, 0.07, 0.012][i], 0.4, blade(STEEL[i + 1], 0.16, 6, 13, 1300)); press(x, 1.8);
    }],
    h_strain: [0.8, 3, 0.5, 0.5, 0.12, function (x, i) {
      var up = function (u) { return M.pow(u, 0.6) * (0.6 + 0.4 * M.abs(M.sin(u * [11, 17, 7][i]))) * (u > 0.93 ? (1 - u) / 0.07 : 1); };
      scrape(x, 0, 0.72, 0.13, [38, 55, 28][i], [190, 130, 240][i], blade(STEEL[i], 0.09, 4, 13, 2200), 1.8, up); scrape(x, 0, 0.72, 0.3, [24, 31, 19][i], [70, 60, 90][i], [[310, 1, 0.03], [540, 0.9, 0.03], [890, 0.8, 0.02], [1430, 0.5, 0.015]], 1.2, up);      // steel, and what it sits in
      grains(x, 0.12, 7, 0.55, 1.6, 1100, 2100, 0.016, 0.8); mass(x, 0.02, 0.7, 0.7, 62, 92, 0.4, 2.6); press(x, 2.4);
    }],
    h_out: [1.5, 3, 0.85, 1, 0.3, function (x, i) {
      grains(x, 0, 16, 0.07, 2, 900, 3000, 0.014); air(x, 0, 0.2, 2.4, 1100, 420, 1, 0.0006); mass(x, 0.0, 0.5, 2.6, 330, 48, 0.035, 3.4);                    // what held it gives
      scrape(x, 0.012, 0.2, 0.12, 700, [4200, 3000, 5200][i], blade(STEEL[i], 0.4, 6, 17, 4200), 2.2, function (u) { return M.sin(M.PI * M.pow(u, 0.5)); }); air(x, 0.02, 0.32, 1.6, 900, 6800, 1.6, 0.04);      // the whole length of it, upwards
      modes(x, [0.16, 0.13, 0.19][i], 0.6, blade(STEEL[i] * 0.97, 1.3, 6, 15, 5200)); air(x, 0.1, 0.35, 0.8, 1300, 350, 2.4, 0.02); if (i === 1) grains(x, 0.2, 9, 0.35, 0.6, 1800, 900, 0.02, 1.4); if (i === 2) mass(x, 0.17, 0.3, 1.2, 190, 60, 0.03, 2.5); press(x, 2.4);
    }],
    h_stab: [0.85, 4, 1.05, 1, 0.2, function (x, i) {
      edge(x, 0, 1.4); grains(x, 0.001, [9, 5, 13, 7][i], [0.05, 0.03, 0.08, 0.045][i], 2.6, 1900, 850, 0.018); mass(x, 0, 0.42, 2.7, [360, 300, 420, 330][i], [58, 50, 64, 46][i], 0.03, 3.6); air(x, 0.002, 0.16, 2.4, 1500, 420, 0.9);
      modes(x, 0.006, 0.5, blade(STEEL[i], 0.13, 5, 13, 1000)); mass(x, [0.11, 0.14, 0.09, 0.16][i], 0.3, 1.3, 150, 50, 0.04, 2.4); air(x, [0.11, 0.14, 0.09, 0.16][i], 0.16, 1.1, 620, 300, 1.4, 0.004);      // in, and up to the hilt
      if (i & 1) air(x, 0.24, 0.3, 0.6, 1700, 520, 3, 0.05, 0, 21); meat(x, 0, 1.6, [290, 350, 250, 320][i], [0.3, 0.24, 0.34, 0.26][i]); press(x, 2.8);
    }],
    h_fist: [0.36, 6, 1, 0.7, 0.08, function (x, i) {
      var f = [250, 210, 300, 190, 270, 230][i], s = [1500, 950, 2100, 1200, 1750, 800][i]; air(x, 0, [0.035, 0.06, 0.028, 0.05, 0.04, 0.075][i], 3, s, s * 0.55, 0.8); mass(x, 0, [0.2, 0.26, 0.15, 0.3, 0.17, 0.24][i], 2.4, f * 1.3, [70, 54, 84, 48, 76, 60][i], 0.022, 3.2); edge(x, 0, 0.9);
      if (i === 0 || i === 4) grains(x, 0.003, 4, 0.022, 2, 2100, 1300, 0.01); if (i === 1) air(x, 0.02, 0.12, 2, 520, 260, 1.4, 0.006); if (i === 5) { air(x, 0, 0.05, 5, 3600, 2300, 0.8); air(x, 0.045, 0.06, 1.6, 4200, 2600, 1); } if (i === 2) air(x, 0.012, 0.03, 2.2, 1800, 1100, 1.1); if (i === 3) { mass(x, 0.035, 0.18, 1.3, 170, 60, 0.03, 2.4); air(x, 0.035, 0.05, 1.4, 1100, 700, 1); }      // the ribs, a second knuckle, the flat of the hand
      meat(x, 0, [1.5, 1.8, 1.3, 1.9, 1.5, 1.1][i], [330, 270, 420, 240, 370, 520][i], [0.2, 0.26, 0.14, 0.28, 0.17, 0.12][i]); press(x, 3);
    }],
    h_crack: [0.4, 4, 0.9, 0.7, 0.18, function (x, i) {
      var j, n = [3, 5, 2, 7][i], u = 0; for (j = 0; j < n; j++) { air(x, u, 0.014, 2.6 * M.pow(0.86, j), [1900, 2600, 1300, 3100][i] * near1(0.25), 1100, 1.8, 0.0002); modes(x, u, 0.8 * M.pow(0.85, j), [[780 * near1(0.3), 1, 0.05], [1450 * near1(0.3), 0.9, 0.035], [2700 * near1(0.3), 0.6, 0.02]]); u += [0.021, 0.012, 0.038, 0.009][i] * near1(0.5); }
      mass(x, 0, [0.2, 0.1, 0.32, 0.16][i], [1.9, 0.9, 2.6, 1.4][i], [340, 420, 240, 300][i], [78, 120, 50, 90][i], 0.02, 3); if (i === 1) { edge(x, 0, 4); air(x, 0, 0.05, 2.4, 4300, 2600, 1); } if (i === 3) scrape(x, 0.05, 0.2, 0.5, 60, 25, [[900, 1, 0.02], [1600, 0.8, 0.016], [2900, 0.5, 0.01]], 1, function (u) { return 1 - u; }); if (i !== 1) air(x, 0.01, 0.12, 0.9, 800, 380, 1); press(x, 2.6);
    }],
    h_slam: [1.1, 4, 1.1, 0.95, 0.28, function (x, i) {
      edge(x, 0, 1); air(x, 0, 0.09, 3, [1100, 1500, 850, 1300][i], 420, 0.7); mass(x, 0, [0.6, 0.45, 0.8, 0.5][i], 3, [290, 340, 240, 310][i], [44, 52, 38, 48][i], 0.04, 3.6); air(x, 0.004, 0.3, 1.8, 620, 170, 0.8, 0.002, 1);
      if (i !== 2) { var u = [0.1, 0.075, 0, 0.13][i]; mass(x, u, 0.24, 1.3, 180, 58, 0.03, 2.6); air(x, u, 0.07, 1.2, 1000, 500, 1); }      // the rest of him arrives
      grains(x, 0.05, 22, 0.6, 0.7, [2400, 3300, 1600, 2800][i], 1500, 0.014, 1.7); if (i === 3) grains(x, 0.0, 5, 0.04, 2, 1500, 900, 0.018); meat(x, 0, 1.8, [260, 310, 220, 285][i], [0.36, 0.28, 0.44, 0.3][i]); press(x, 2.9);
    }],
    h_throw: [0.75, 3, 0.85, 0.3, 0.15, function (x, i) {
      air(x, 0, 0.75, 2.2, [260, 420, 300][i], [1100, 700, 1700][i], 1.3, 0.09, 0, [15, 23, 11][i]); air(x, 0.04, 0.6, 0.8, 2300, 3200, 1.1, 0.08, 0, [15, 23, 11][i]); mass(x, 0, 0.16, 1, 160, 70, 0.04, 2); if (i === 2) air(x, 0.3, 0.3, 1.5, 700, 2100, 1.5, 0.05); press(x, 1.7);
    }],
    h_land: [0.45, 4, 0.66, 0.4, 0.12, function (x, i) {
      var u = [0.03, 0.055, 0, 0.08][i]; mass(x, 0, 0.26, 2, [230, 260, 200, 240][i], [62, 74, 50, 68][i], 0.024, 2.8); air(x, 0, 0.06, 2, [1200, 900, 700, 1500][i], 500, 0.9); if (u) { mass(x, u, 0.16, 1.2, 210, 80, 0.02, 2.2); air(x, u, 0.05, 1.3, 1300, 600, 1); } grains(x, 0.03, 9, 0.25, 0.55, 3200, 2000, 0.012, 1.5); meat(x, 0, 1, [330, 290, 380, 350][i], [0.12, 0.16, 0.2, 0.1][i]); press(x, 2.3);
    }],
    h_air: [0.5, 6, 0.5, 0, 0.06, function (x, i) {        // small to big: play() chooses by weight
      var f = [1500, 1100, 900, 560, 420, 300][i], d = [0.12, 0.15, 0.2, 0.26, 0.32, 0.42][i]; air(x, 0, d, 2.4, f, f * [4, 3.2, 4.4, 3.4, 4, 5][i], 1.5, d * 0.28); air(x, d * 0.3, d * 0.8, 1.2, f * 3.2, f * 1.1, 1.3, d * 0.12); if (i > 2) air(x, 0, d, 2, f * 0.5, f * 0.9, 1, d * 0.3, 1); if (i === 1 || i === 4) air(x, 0, d * 1.2, 1.1, f * 2, f * 2.4, 1.1, d * 0.2, 0, 34); press(x, 1.6);
    }],
    h_guard: [0.35, 3, 0.75, 0.1, 0.08, function (x, i) { air(x, 0, 0.06, 1.6, [900, 1200, 700][i], 480, 1.1, 0.002); mass(x, 0, 0.13, 1.3, 240, 130, 0.02, 2.2); modes(x, [0.02, 0.0, 0.035][i], 0.45, blade(STEEL[i + 1], 0.2, 5, 12, 1100)); if (i !== 1) grains(x, 0.03, 4, 0.06, 0.8, 2600, 1800, 0.01); press(x, 1.9); }],
    h_drag: [2.5, 3, 0.5, 0, 0.14, function (x, i) {
      var w = [0.5, 0.9, 0.7][i]; scrape(x, 0, 2.5, 0.085, [170, 95, 260][i], [150, 130, 210][i], blade(STEEL[i + 2] || 90, 0.13, 5, 15, 2600), 2.4, function (u) { return 0.6 + 0.4 * M.sin(PI2 * u * (3 + i) + w) * M.sin(PI2 * u * 7.3); }); air(x, 0, 60, 0.5, 520, 520, 0.8, 0.01); grains(x, 0.05, 15, 2.3, 1.3, 2600, 2300, 0.02); press(x, 1.9);
    }, 2.2],
    h_step: [0.55, 6, 0.85, 0.35, 0.16, function (x, i) {
      var q = i & 1 ? 0.93 : 1; mass(x, 0, 0.26, 2.4, 230 * q, [58, 54, 63, 50, 60, 56][i], 0.022, 3); air(x, 0, 0.05, 2.2, 700 * q, 420, 0.9); edge(x, 0, 0.5); air(x, [0.07, 0.085, 0.06, 0.1, 0.075, 0.09][i], 0.09, 1.3, 1000 * q, 560, 1, 0.004);      // heel, sole
      grains(x, 0.08, [8, 5, 11, 6, 9, 13][i], 0.13, 0.9, 2700, 1700, 0.012); if (i % 3 === 0) modes(x, 0.13, 0.3, blade(140, 0.12, 6, 11, 1500)); if (i === 5) air(x, 0.06, 0.24, 1.8, 2400, 1300, 1.2, 0.04); if (i === 4) { modes(x, 0, 0.5, [[610, 1, 0.05], [1330, 0.8, 0.04], [2240, 0.4, 0.03]]); } if (i === 2) mass(x, 0.09, 0.14, 1.4, 180, 80, 0.02, 2.4); if (i % 3 === 1) air(x, 0.12, 0.14, 0.5, 1900, 1100, 1.4, 0.03); meat(x, 0, 1.3, 300 * q + 12 * i, 0.13 + 0.015 * i); press(x, 2.5);      // grit, and what he carries
    }],
    h_run: [0.2, 6, 0.42, 0, 0.06, function (x, i) { var q = 0.9 + 0.05 * i; mass(x, 0, 0.09, 1.3, 330 * q, 130, 0.012, 2); air(x, 0, 0.035, 2, 1500 * q, 800, 0.9); air(x, [0.03, 0.04, 0.025, 0.035, 0.045, 0.03][i], 0.05, 1.1, 2400 * q, 1500, 1.1, 0.003); if (i % 3) grains(x, 0.02, 3 + i, 0.09, 1.3, i < 3 ? 3600 : 1900, 1500, 0.008); if (i === 3 || i === 0) air(x, 0.02, 0.13, 1.2, i ? 3300 : 5200, 1900, 1, 0.012); if (i === 5) mass(x, 0.028, 0.08, 1, 240, 110, 0.012, 2); press(x, 1.9); }],
    h_breath: [1.05, 6, 0.4, 0, 0.02, function (x, i) {    // 0..2 calm, 3..5 nearly gone
      var b = i > 2, a = b ? [0.24, 0.2, 0.27][i - 3] : [0.44, 0.38, 0.48][i], u = a + (b ? 0.03 : 0.07), fl = b ? 27 + i * 2 : 0; air(x, 0, a * 1.5, 1.2, 1300, b ? 2700 : 2100, 1.6, a * 0.5, 0, fl); air(x, 0, a * 1.4, 0.4, 3600, 4300, 1.5, a * 0.5); air(x, u, b ? 0.42 : 0.62, 1.9, 1050, 480, 1.4, 0.03, 0, fl); air(x, u, b ? 0.3 : 0.5, 0.9, 2700, 1400, 1.8, 0.03);
      if (b) { air(x, u + 0.02, 0.3, 1.6, 620, 420, 3.5, 0.02, 0, 31 + i); grains(x, u + 0.05, 4, 0.2, 0.7, 900, 700, 0.02); }
    }],
    h_stone: [1.2, 4, 0.9, 0.85, 0.3, function (x, i) {
      edge(x, 0, 1.6); air(x, 0, 0.14, 3, [1700, 1100, 2300, 1400][i], 500, 0.7); mass(x, 0, 0.5, 2.6, 320, [52, 46, 60, 42][i], 0.035, 3.6); grains(x, 0, 14, 0.09, 2.4, 1500, 800, 0.024); grains(x, 0.07, [36, 26, 44, 30][i], 0.95, 1.3, [1700, 1100, 2300, 900][i], 800, 0.022, 1.6); for (var j = 0; j < 4; j++) mass(x, 0.13 + j * 0.13 + 0.05 * rnd(), 0.12, 0.9 - j * 0.15, 260 * near1(0.3), 100, 0.015, 2.2); press(x, 2.7);
    }],
    h_glass: [1.3, 3, 0.75, 0.7, 0.3, function (x, i) {
      var j, u; edge(x, 0, 2.6); air(x, 0, 0.18, 2, 5200, 3300, 0.7); mass(x, 0, 0.3, 1.9, 300, 70, 0.03, 3.2); air(x, 0, 0.08, 1.6, 1300, 700, 0.9);
      for (j = 0; j < 34; j++) { u = M.pow((j + 0.5) / 34, 1.7) * [0.95, 0.7, 1.1][i]; modes(x, u, 0.55 * (1 - 0.7 * j / 34) * near1(0.5), [[2300 * near1(0.35) + j * 40, 1, 0.09], [4300 * near1(0.35) + j * 50, 0.8, 0.06], [7100 * near1(0.3), 0.5, 0.04]]); } grains(x, 0.05, 20, 0.8, 0.7, 5200, 6500, 0.01, 1.5); press(x, 2.2);
    }],
    h_boom: [1.7, 3, 0.9, 0.6, 0.35, function (x, i) { mass(x, 0, [1.3, 1, 1.6][i], 2.6, [130, 170, 105][i], [36, 42, 33][i], 0.12, 3.4); air(x, 0, 1.4, 2.6, [420, 620, 300][i], 90, 0.7, 0.008, 1); if (i === 1) { mass(x, 0.21, 0.8, 1.5, 120, 40, 0.09, 3); } if (i === 2) air(x, 0.25, 1.1, 2, 260, 120, 0.8, 0.15, 1, 7); meat(x, 0, 0.9, [210, 260, 180][i], 0.7); press(x, 2.2); }],
    h_tower: [2.8, 3, 0.95, 0.9, 0.35, function (x, i) {
      var j, u; grains(x, 0, 9, 0.35, 2, 1700, 900, 0.03, 0.7); scrape(x, 0.1, 0.9, 0.5, 14, 46, [[170, 1, 0.08], [290, 0.9, 0.07], [460, 0.7, 0.05], [830, 0.5, 0.03]], 1.3, function (u) { return u; });      // it gives, it groans
      for (j = 0; j < 9; j++) { u = 0.75 + j * [0.13, 0.17, 0.11][i] + 0.05 * rnd(); mass(x, u, 0.5, 1.4 + 0.25 * j, 230 * near1(0.3), 46 + 3 * (j % 4), 0.04, 3.4); air(x, u, 0.2, 1.7, 900 * near1(0.4), 300, 0.8); } u = [2.0, 2.2, 1.85][i]; mass(x, u, 0.75, 3.8, 260, 38, 0.05, 3.8); air(x, u, 0.5, 3, 1100, 200, 0.7);      // floor by floor, and the last
      grains(x, 0.7, 90, 1.9, 1.5, 1900, 700, 0.03, 0.8); air(x, 0.7, 2.1, 1.4, 700, 260, 0.7, 0.5, 1); press(x, 2.2);
    }],
    h_blow: [1.8, 3, 1.25, 1, 0.4, function (x, i) {
      edge(x, 0, 2.4); air(x, 0, 0.12, 3.4, [2200, 1600, 2800][i], 600, 0.7); mass(x, 0, 0.9, 3.4, [420, 360, 480][i], [40, 36, 44][i], 0.045, 4); grains(x, 0.002, 11, 0.09, 2.6, 2300, 900, 0.022); modes(x, 0.004, 0.35, blade(STEEL[i], 1.2, 5, 14, 3000)); u = [0.2, 0.17, 0.24][i]; var u;
      mass(x, u, 1.1, 2.6, 200, 33, 0.08, 3.6); air(x, u, 0.7, 2.2, 700, 130, 0.7, 0.002, 1); grains(x, 0.3, 24, 1, 0.6, 1800, 900, 0.02, 1.4); meat(x, 0, 2.2, [280, 240, 330][i], 0.45); meat(x, u, 1.3, 200, 0.5); press(x, 2.9);      // twice: the blow, and then what it means
    }],
    // a head and the stone under it: bone first, then the weight of the hand behind it, then what is wet. Eight, because it comes fifty times
    h_face: [0.62, 8, 1.3, 1, 0.2, function (x, i) {
      var q = [1, 0.9, 1.12, 0.82, 1.05, 0.95, 1.2, 0.86][i], j, u; edge(x, 0, 2.6); air(x, 0, 0.022, 4.4, 2500 * q, 1300, 0.9, 0.0002); modes(x, 0, 1.5, [[540 * q, 1, 0.07], [930 * q, 1, 0.05], [1720 * q, 0.8, 0.035], [2950 * q, 0.5, 0.02]]);
      mass(x, 0, [0.34, 0.26, 0.3, 0.42, 0.28, 0.36, 0.24, 0.4][i], 3.2, 390 * q, [46, 54, 60, 42, 52, 48, 64, 44][i], 0.026, 4); meat(x, 0.001, 2.4, 330 * q, 0.2 + 0.03 * (i % 4)); air(x, 0.004, 0.1, 2.6, 1100 * q, 420, 0.8);
      air(x, 0.016, 0.13, 1.7, 1900 * q, 620, 2.6, 0.004, 0, 31 + i * 5); for (j = 0; j < 2 + i % 3; j++) { u = 0.012 + j * 0.013 * near1(0.4); air(x, u, 0.012, 2.4, 2300 * near1(0.35), 1200, 2, 0.0002); modes(x, u, 0.7, [[1250 * near1(0.3), 1, 0.03], [2300 * near1(0.3), 0.7, 0.02]]); }      // wet; and what gives in there
      if (i & 1) { mass(x, 0.085, 0.13, 1.1, 220, 80, 0.02, 2.6); air(x, 0.085, 0.04, 1.1, 1300, 700, 1); } grains(x, 0.03, 12, 0.34, 0.75, 3100, 1700, 0.011, 1.6); press(x, 3.2);
    }],
    // it comes off the stone again
    h_peel: [0.4, 4, 0.55, 0, 0.04, function (x, i) { scrape(x, 0, 0.26, 0.5, [40, 62, 30, 50][i], [150, 110, 190, 90][i], [[720, 1, 0.012], [1350, 0.9, 0.01], [2400, 0.6, 0.008]], 0.9, function (u) { return M.sin(M.PI * M.pow(u, 0.6)); }); air(x, 0.02, 0.24, 1.6, 1500, 700, 3, 0.03, 0, 37 + i * 6); grains(x, 0.04, 6, 0.2, 1.1, 2700, 1800, 0.009); press(x, 1.9); }],
    h_drop: [0.16, 3, 0.4, 0, 0.25, function (x, i) { var f = [1150, 980, 1320][i]; air(x, 0, 0.012, 0.7, 2600, 1800, 1); mass(x, 0.004, 0.06, 1.2, f * 0.7, f * 1.25, 0.018, 1.1); }],
    // your ear, afterwards
    h_rage: [1.2, 6, 1.05, 0.25, 0.14, function (x, i) {     // 0..2 through the teeth, short; 3..5 all the air he has. A throat: torn pulses, and the room of a mouth behind a mask
      var l = i > 2, d = (l ? [0.95, 0.78, 1.05][i - 3] : [0.32, 0.26, 0.38][i]), f = [74, 84, 68, 58, 66, 54][i], n = d * SR | 0, ph = 0, sub = 0, h = 1, k, u, e, v, y, form = [[430, 1.5, 9], [980, 1.2, 8], [1850, 0.9, 9], [3000, 0.55, 8]].map(function (m) { var r = M.exp(-PI2 * m[0] / m[2] / SR / 2); return { a: 2 * r * M.cos(PI2 * m[0] * (0.92 + 0.04 * i) / SR), b: r * r, g: m[1] * (1 - r) * 5, y: 0, z: 0 }; });
      for (k = 0; k < n; k++) {
        u = k / n; e = M.min(1, u * (l ? 7 : 12)) * M.pow(1 - u, 0.5); ph += f * (1 + (l ? 0.75 : 0.4) * M.sin(M.PI * M.pow(u, 0.7)) + 0.05 * rnd()) * h / SR; if (ph >= 1) { ph -= 1; sub++; h = 1 + 0.16 * rnd(); }
        v = ((1 - ph) * (1 - ph) - 0.33) * (sub % 2 ? 1 : 0.45) + rnd() * 0.42 * (1 - ph); y = v * 0.25; form.forEach(function (o) { var q = o.a * o.y - o.b * o.z + v * o.g; o.z = o.y; o.y = q; y += q; }); x[k] += bend(y * (1 + 2 * e)) * e;
      }
      air(x, 0, d * 1.5, 0.9, 1500, 900, 1.2, 0.05, 0, 29 + i * 3); if (l) grains(x, d * 0.3, 9, d * 0.6, 0.6, 1500, 900, 0.02); press(x, 2.6);
    }],
    h_ring: [2.6, 2, 0.2, 0.3, 0, function (x, i) { var f = [3900, 4350][i], n; modes(x, 0, 1, [[f, 1, 2.5], [f * 1.006, 0.7, 2.3], [f * 1.51, 0.25, 1.4]]); for (n = 0; n < 2600; n++) x[n] *= n / 2600; air(x, 0, 1.6, 0.5, 260, 180, 0.8, 0.05, 1); }],
    h_hush: [0.5, 3, 0.4, 1, 0.05, function (x, i) {       // the air leaves: it runs backwards, and stops
      var y = blank(0.4), j; air(y, 0, 0.4, 2, 700, [2600, 1500, 3600][i], 1.1); air(y, 0, 0.3, 1.5, 260, 200, 0.8, 0.001, 1); for (j = 0; j < y.length; j++) x[j] += y[y.length - 1 - j] * M.min(1, (y.length - 1 - j) / 60); if (i === 0) modes(x, 0.42, 0.12, blade(110, 0.07, 6, 10, 1500)); if (i === 2) air(x, 0, 0.42, 0.7, 5200, 7000, 2, 0.3, 0, 19);
    }]
  };
  var ORDER = ['h_fist', 'h_cut', 'h_clash', 'h_air', 'h_step', 'h_land', 'h_slam', 'h_dull', 'h_grip', 'h_strain', 'h_out', 'h_stab', 'h_run', 'h_breath', 'h_boom', 'h_crack', 'h_hush', 'h_drag', 'h_blow', 'h_stone', 'h_throw', 'h_guard', 'h_bind', 'h_glass', 'h_tower', 'h_face', 'h_peel', 'h_drop', 'h_ring', 'h_rage'];
  var LEAN = { all: [0.4, 2.2], h_boom: [0.7, 3, 1], h_tower: [0.5, 2.6, 0.8], h_blow: [0.42, 3, 0.7], h_step: [0.3, 2.8, 1.6], h_land: [0.3, 2.8, 1.6], h_fist: [0.32, 3.2, 1.8], h_face: [0.36, 3.6, 1.5], h_peel: 0, h_drop: 0, h_ring: 0, h_rage: 0, h_cut: [0.32, 3.2, 1.2], h_slam: [0.4, 3.2, 1.1], h_stab: [0.4, 3, 1.2], h_dull: [0.5, 2, 0.6], h_clash: [0.5, 2.6], h_air: 0, h_breath: 0, h_hush: 0, h_drag: 0, h_throw: 0, h_run: [0.4, 1.8], h_guard: 0, h_bind: 0 };      // [how much floor stays, how hard it is pressed, how much bite]
  var RAW = {}, BANK = {}, job = { n: 0, i: 0 }, KIT = null, kj = { m: 0, k: 0 }, timer = null, SLICE = 6;

  function forge(name, i) { var m = MAKE[name], x = blank(m[0]); seed = 1000 + ORDER.indexOf(name) * 97 + i * 13; m[5](x, i); if (LEAN[name] !== 0) lean(x, (LEAN[name] || LEAN.all)[0], (LEAN[name] || LEAN.all)[1], (LEAN[name] || LEAN.all)[2]); return m[6] ? loop(cut(shut2(x), 28), m[6]) : shut(x); }
  function shut2(x) { var p = 1e-9, i; for (i = 0; i < x.length; i++) p = M.max(p, M.abs(x[i])); for (i = 0; i < x.length; i++) x[i] *= 0.95 / p; return x; }
  // One slice of the work. First the blows (they need no speaker), then the band's instruments (audio/hunt_music.js knows how). true: all is there
  function work() {
    var t = clock(), n, l, c, m, b, x; do {
      if (job.n < ORDER.length) { n = ORDER[job.n]; (RAW[n] = RAW[n] || []).push(forge(n, job.i)); if (++job.i >= MAKE[n][1]) { job.i = 0; job.n++; } continue; }
      c = K.ctx(); if (!c || !A._hunt.load()) return false; l = A._hunt.make; if (kj.m >= l.length) return true;
      m = l[kj.m]; x = m[2](c.sampleRate, kj.k); b = c.createBuffer(1, x.length, c.sampleRate); b.getChannelData(0).set(x); (kj.kit = kj.kit || {}); (kj.kit[m[0]] = kj.kit[m[0]] || []).push(b);
      if (++kj.k >= m[1]) { kj.k = 0; if (++kj.m >= l.length) { KIT = kj.kit; return true; } }
    } while (clock() - t < SLICE); return false;
  }
  var slow = 0;
  function later() { if (timer === null && typeof setTimeout === 'function') timer = setTimeout(function () { timer = null; var done = true; var t = clock(); try { done = work(); } catch (e) { fault(e); } slow = M.max(slow, clock() - t); if (!done) later(); }, job.n >= ORDER.length && !K.ctx() ? 250 : 24); }
  function fault(e) { try { if (A.onerror) A.onerror(e); } catch (x) { /* silent */ } }
  function takes(name) {                                   // the buffers of a name, or null while they are not made
    var r = RAW[name], c = K.ctx(); if (BANK[name]) return BANK[name]; if (!r || !c || r.length < MAKE[name][1]) return null;
    BANK[name] = r.map(function (x) { var b = c.createBuffer(1, x.length, SR); b.getChannelData(0).set(x); return b; }); RAW[name] = []; return BANK[name];
  }

  // ------------------------------------------------------------------ playing them
  // audio.js ends in a wall at 0.94 (-0.5 dB). A phone's own converter wants a little air: 0.93 behind that wall makes it -1.1 dB. The wall is only in reach while it is built
  var init = A.init;
  A.init = function () {
    var G = globalThis, n = G.AudioContext ? 'AudioContext' : G.webkitAudioContext ? 'webkitAudioContext' : null, Real = n && G[n], wall = null, c, f, g; if (!Real || K.ctx()) { init(); return; }
    G[n] = function () { c = new Real(); f = c.createWaveShaper; c.createWaveShaper = function () { var w = f.call(c); if (!wall) wall = w; return w; }; return c; };
    try { init(); } finally { G[n] = Real; if (c && f) c.createWaveShaper = f; }
    if (wall && K.ctx() === c) { g = c.createGain(); g.gain.value = 0.93; wall.disconnect(); wall.connect(g); g.connect(c.destination); } if (H.ON) { later(); if (A._fight) A.place(8); }
  };
  var bus = null, hall = null, VO = [], MOST = 12, last = {}, lastAt = {}, force = null, voicesMax = 0;
  function wire() {                                        // their own way out, past the limiter: straight to a wall that bends (audio.js: loud)
    var c = K.ctx(), g = K.graph(), ws, out, k = new Float32Array(2049), i, v; if (bus) return true; if (!c || !g) return false;
    ws = c.createWaveShaper(); for (i = 0; i < 2049; i++) { v = (i / 1024 - 1) * 2; k[i] = M.abs(v) < 0.55 ? v : (v < 0 ? -1 : 1) * (0.62 + 0.38 * M.tanh((M.abs(v) - 0.62) / 0.38)); } ws.curve = k;
    bus = c.createGain(); bus.gain.value = 0.5; hall = c.createGain(); hall.gain.value = 1; out = c.createGain(); out.gain.value = 1; bus.connect(ws); ws.connect(out); out.connect(g.loud); hall.connect(g.hall); bus.out = out; return true;
  }
  function gone(v) { var i = VO.indexOf(v); if (i >= 0) VO.splice(i, 1); v.n.forEach(function (n) { try { n.disconnect(); } catch (e) { /* gone already */ } }); }
  function drop(v, t, sec) { if (v.pri < 0) return; try { v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0.0001, t, (sec || 0.012) / 3); v.s.stop(t + (sec || 0.012) * 2.4); } catch (e) { /* it has ended */ } v.pri = -1; }
  function pick(name, n, w, o) {
    var l = last[name] || (last[name] = []), a = 0, b = n, k, i = 0, out; if (force !== null) return force % n;
    if (name === 'h_air') { a = w < 0.34 ? 0 : w < 0.67 ? 2 : 3; b = w < 0.34 ? 3 : w < 0.67 ? 5 : 6; } if (name === 'h_breath') { a = num(o.left, 1) > 0.45 ? 0 : 3; b = a + 3; } if (name === 'h_rage') { a = w < 0.6 ? 0 : 3; b = a + 3; }
    out = b - a > 3 ? 2 : 1; do { k = a + (die() * (b - a) | 0); } while (l.slice(-out).indexOf(k) >= 0 && i++ < 40); l.push(k); if (l.length > 4) l.shift(); return k;
  }
  var QUIET = { h_peel: 1, h_drop: 1, h_ring: 1, h_rage: 1, h_drag: 1, h_step: 1, h_run: 1, h_breath: 1, h_air: 1, h_guard: 1, h_throw: 1, h_hush: 1 }, ONCE = { h_air: 0.02, h_step: 0.02, h_run: 0.02 };
  // How loud each is in the Hunt, beside its own level: what falls and breaks stays behind the blows, the blows stay beside the music. In a beating every blow keeps its full force, only the rubble goes back. Outside the Hunt nothing changes.
  // H.EVEN = false gives back the levels of before
  var RUBBLE = { h_stone: 0.32, h_glass: 0.32, h_boom: 0.45, h_tower: 0.5 }, BLOWS = { h_cut: 0.44, h_fist: 0.5, h_slam: 0.44, h_land: 0.48, h_crack: 0.5, h_clash: 0.65, h_blow: 0.6, h_stab: 0.65, h_out: 0.75 }; H.EVEN = true;
  function even(name) { return !H.EVEN || !H.ON ? 1 : RUBBLE[name] || !beaten && BLOWS[name] || 1; }
  function play(name, o, at) {
    var m = MAKE[name], c = K.ctx(), b, t, p, w, vol, v, s, g, n, f, i, pan, hr, near, low; o = o || NO; if (!m || !c || A.muted || !K.graph() || (c.state && c.state !== 'running')) return false; b = takes(name); if (!b || !wire()) return false;
    t = at === undefined ? c.currentTime : at; if (at === undefined && t - num(lastAt[name], -9) < (ONCE[name] || 0.034)) return true; if (at === undefined) lastAt[name] = t;      // two callers in one picture are one blow
    p = clamp(num(o.pitch, 1), 0.2, 4); w = clamp(num(o.w, QUIET[name] ? 0.5 + (1 - p) * 0.8 : 0.62 + (1 - p) * 0.8), 0, 1); vol = clamp(num(o.vol, 1), 0, 2); if (vol < 0.02) return true;
    if (name === 'h_run' && o.n > 1 && at === undefined) { for (i = 0; i < M.min(12, o.n); i++) play(name, { pitch: p, vol: vol * (0.85 + 0.15 * die()), pan: o.pan }, t + i * num(o.gap, 0.16) * (1 + (die() - 0.5) * 0.08)); return true; }
    if (name === 'h_hush') hush(t, clamp(num(o.sec, 0.9), 0.1, 4));
    if (VO.length >= MOST + 6) return true; low = { t: 1e9 }; if (VO.filter(function (q) { return q.pri >= 0; }).length >= MOST) { VO.forEach(function (q) { if (q.pri >= 0 && (q.pri < (low.pri === undefined ? 9 : low.pri) || q.pri === low.pri && q.t < low.t)) low = q; }); if (low.pri > w + (QUIET[name] ? 0 : 0.5)) return true; drop(low, t); }
    v = { name: name, n: [], t: t, pri: w + (QUIET[name] ? 0 : 0.5) }; i = pick(name, b.length, w, o); near = name === 'h_step' || name === 'h_drag' ? clamp(num(o.near, 2), 0, 3) / 3 : 1;
    s = c.createBufferSource(); s.buffer = b[i]; s.playbackRate.value = M.pow(p, 0.55) * (0.965 + 0.07 * die());      // half of a pitch is weight, and that is not made by slowing down
    g = c.createGain(); g.gain.setValueAtTime(m[2] * even(name) * vol * (0.62 + 0.5 * w) * (0.93 + 0.14 * die()) * (0.22 + 0.78 * near), t); s.connect(g); n = g; v.n.push(s, g); v.s = s; v.g = g;
    if (near < 0.95 || p < 0.62) { f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = near < 0.95 ? 420 + 8000 * near * near : 12000 * M.max(0.3, p); n.connect(f); n = f; v.n.push(f); }
    pan = clamp(num(o.pan, 0), -1, 1); if ((pan || o.to !== undefined && typeof o.to === 'number') && c.createStereoPanner) { f = c.createStereoPanner(); f.pan.setValueAtTime(pan * 0.85, t); if (typeof o.to === 'number') f.pan.linearRampToValueAtTime(clamp(o.to, -1, 1) * 0.85, t + num(o.sec, 1.6)); n.connect(f); n = f; v.n.push(f); }
    n.connect(bus); if (m[4]) { hr = c.createGain(); hr.gain.value = m[4] * (0.5 + 0.7 * w) * (near < 1 ? 1.8 - 0.8 * near : 1); n.connect(hr); hr.connect(hall); v.n.push(hr); }
    s.onended = function () { gone(v); }; VO.push(v); if (VO.length > voicesMax) voicesMax = VO.length;
    if (m[6]) { f = clamp(num(o.sec, 1.6), 0.15, 12); s.loop = true; g.gain.cancelScheduledValues(t); hr = m[2] * vol * (0.22 + 0.78 * near); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(hr, t + 0.06); g.gain.setValueAtTime(hr, t + f - 0.07); g.gain.linearRampToValueAtTime(0.0001, t + f); s.start(t, die() * m[6]); s.stop(t + f + 0.02); } else { s.start(t); if (name === 'h_rage' && o.sec > 0) { g.gain.setTargetAtTime(0.0001, t + o.sec - 0.03, 0.012); } }      // it breaks off when the blow falls
    if (at !== undefined) return true;
    weight(name, m, t, w, vol, near, o); return true;
  }
  // What a blow does to everything else
  function weight(name, m, t, w, vol, near, o) {
    var d = m[3] * (0.35 + 0.65 * w) * M.min(1, vol) * (name === 'h_step' ? near * near : 1);
    if (d > 0.08 && name !== 'h_hush') K.dip(t, H.EVEN && H.ON && !beaten ? 1 - 0.5 * M.min(1, d) : M.max(0.06, 1 - 1.05 * d), 0.003, 0.06 + 0.2 * d, 0.07 + 0.13 * d);
    if (o.to === 'p' && d > 0.5) { K.lpTo(480, t + 0.01, 0.012); K.lpTo(18000, t + 0.3 + 0.3 * d, 0.25); }      // it was you: for a moment you hear the band through a wall
    if (!QUIET[name] && name !== 'h_dull' && name !== 'h_boom' && w >= 0.6 && vol > 0.5 && m[3] >= 0.7 && t - num(lastAt.sub, -9) > 0.3) { lastAt.sub = t; play('h_boom', { vol: 0.5 * w, w: w, pitch: 1.15 }, t + 0.004); }
    if (name === 'h_out' && num(o.stop, 1.15) > 0) H.breath(num(o.stop, 1.15)); if (beaten && !QUIET[name] && name !== 'h_dull') strike(t, num(o.pitch, 1), name === 'h_blow', w);
  }
  function hush(t, sec) { K.dip(t, 0, 0.02, sec, 0.12); VO.forEach(function (v) { if (v.name !== 'h_hush') drop(v, t, 0.14); }); if (band) band.till = M.max(band.till, t + sec); }
  function stop(name) { var c = K.ctx(); if (!c) return false; VO.forEach(function (v) { if (!name || v.name === name) drop(v, c.currentTime, 0.12); }); return true; }

  // ------------------------------------------------------------------ the old names. f(pitch, options) -> [name, what to change, name, ...]; null: the old sound stays
  function bare() { return S.stage === 3 || !!(R.Art && R.Art.bareYou7); }
  function hv(p, o) { return o.dmg > 0 ? clamp(0.35 + 0.1 * o.dmg, 0, 1) : clamp(0.55 + (1 - p) * 0.9, 0.2, 1); }
  var alt = 0, OLD = {
    hit: function (p, o) { var w = hv(p, o), q = 0.8 + 0.2 * p; alt++; return bare() ? w > 0.8 && alt % 3 === 0 ? ['h_fist', { w: w, pitch: q }, 'h_crack', { w: 0.3, vol: 0.6 }] : ['h_fist', { w: w, pitch: q }] : beaten && alt % 3 ? [alt % 3 === 1 ? 'h_fist' : 'h_cut', { w: w, pitch: q }] : ['h_cut', { w: w, pitch: q }]; },
    cut_big: function (p) { return ['h_cut', { w: 0.9, pitch: 0.75 + 0.25 * p }, 'h_air', { w: 0.8, vol: 0.6 }]; }, final_blow: function (p) { return ['h_blow', { w: 1, pitch: 0.7 + 0.3 * p }]; }, deathblow: function () { return lately('h_out', 0.2) ? [] : ['h_stab', { w: 1 }]; }, yank: function () { return ['h_out', { w: 1 }]; },
    clash: function (p) { return ['h_clash', { w: 0.75, pitch: p }]; }, clash_s: function (p) { return ['h_clash', { w: 0.95, pitch: p }, 'h_bind', { w: 0.6, vol: 0.7, pitch: p }]; }, parry: function (p) { return ['h_clash', { w: 0.45, pitch: 1.12 * p }]; }, clang: function (p) { return ['h_clash', { w: p < 0.7 ? 0.8 : 0.5, pitch: p }]; }, clank: function (p) { return ['h_clash', { w: 0.35, pitch: p }]; }, wheel_arm: function (p) { return ['h_clash', { w: 0.4, pitch: p }]; },
    lock: function (p) { return ['h_bind', { w: 0.8, pitch: p }]; }, clash_g: function (p) { return p < 0.6 ? ['h_slam', { w: 0.55, pitch: 0.8 + 0.4 * p }] : ['h_land', { w: 0.6, pitch: p }, 'h_guard', { w: 0.6 }]; }, clash_f: function (p) { return ['h_air', { w: 0.2, pitch: p }, 'h_run', { n: 2, gap: 0.09 }]; }, guard_break: function (p) { return lately('h_strain', 1.2) || lately('h_grip', 1.2) ? ['h_strain', { pitch: 0.8 + 0.4 * p }] : ['h_crack', { w: 0.9, pitch: 0.7 + 0.3 * p }, 'h_clash', { w: 0.6, pitch: 0.7 + 0.3 * p }]; }, resist: function () { return ['h_dull', { w: 0.8 }]; }, shove: function (p) { return ['h_land', { w: 0.7, pitch: p }]; },
    guard_up: function (p) { return ['h_guard', { pitch: p }]; }, slam: function (p) { return ['h_slam', { w: 0.9, pitch: 0.7 + 0.3 * p }]; }, land: function (p) { return p < 0.65 ? ['h_slam', { w: clamp(1.25 - p, 0.6, 1), pitch: 0.75 + 0.4 * p }] : ['h_land', { w: 0.6, pitch: p }]; },
    whoosh_s: function (p) { return ['h_air', { w: clamp(1.25 - p * 0.75, 0, 1), pitch: 0.7 + 0.3 * p }]; }, whoosh_f: function (p) { return p < 0.55 ? ['h_throw', { w: 0.6, pitch: 0.8 + 0.4 * p }] : ['h_air', { w: clamp(0.95 - p * 0.65, 0, 1), pitch: 0.7 + 0.3 * p }]; }, swing: function (p) { return ['h_air', { w: 0.6, pitch: p }]; }, dash: function (p) { return ['h_air', { w: 0.55, vol: 0.8, pitch: p }, 'h_run', { n: 3, gap: 0.075, w: 0.8 }]; }, leap: function (p) { return ['h_run', { w: 1 }, 'h_air', { w: 0.6, pitch: p }]; },
    step: function (p, o) { return p < 0.72 ? ['h_step', { near: clamp(1 + 2 * num(o.vol, 1), 0, 3), vol: 1, pitch: 0.8 + 0.3 * p }] : ['h_run', { pitch: p }]; }, hunt_step: function (p, o) { return ['h_step', { near: num(o.near, 1), pitch: 0.7 + 0.3 * p }]; }, hunt_breath: function () { return ['h_breath', NO]; }, hunt_silence: function () { return ['h_hush', { sec: 0.85 }]; },
    crack: function (p) { return ['h_crack', { w: 0.6, pitch: 0.7 + 0.3 * p }]; }, stone: function (p) { return ['h_stone', { w: 0.8, pitch: 0.75 + 0.25 * p }]; }, door_burst: function () { return ['h_stone', { w: 1 }]; }, glass_storm: function (p) { return ['h_glass', { w: 0.9, pitch: 0.75 + 0.25 * p }, 'h_stone', { w: 0.7, vol: 0.6 }]; }, thunder: function (p) { return ['h_boom', { w: 1, pitch: 0.7 + 0.3 * p }]; }, splash: function () { return ['h_cut', { w: 0.3, vol: 0.6 }]; }
  };
  // While a sound is not yet made, the old one nearest to it
  var FALL = { h_face: 'hit', h_peel: 'step', h_drop: 'tick', h_ring: 'hunt_silence', h_rage: 'hunt_breath', h_clash: 'clash', h_bind: 'lock', h_cut: 'hit', h_dull: 'clash_g', h_grip: 'guard_up', h_strain: 'guard_break', h_out: 'yank', h_stab: 'deathblow', h_fist: 'hit', h_crack: 'crack', h_slam: 'land', h_throw: 'whoosh_s', h_land: 'land', h_air: 'whoosh_s', h_guard: 'guard_up', h_drag: 'whoosh_f', h_step: 'hunt_step', h_run: 'step', h_breath: 'hunt_breath', h_stone: 'stone', h_glass: 'glass_storm', h_boom: 'thunder', h_tower: 'thunder', h_blow: 'final_blow', h_hush: 'hunt_silence' };
  function lately(name, sec) { var c = K.ctx(); return !!c && c.currentTime - num(lastAt[name], -9) < sec; }
  var sfx = A.sfx;
  A.sfx = function (name, o) {
    var f, l, i, q, k, a; if (MAKE[name]) { if (A.muted || !K.ctx()) return; if (!play(name, o)) sfx(FALL[name], o && { pitch: o.pitch, vol: o.vol, near: o.near, pan: o.pan, left: o.left }); return; }
    if (H.ON && name === 'silence') { a = K.ctx(); if (a) VO.forEach(function (v) { drop(v, a.currentTime, 0.05); }); }
    f = H.ON && OLD[name]; if (!f) { sfx(name, o); return; } if (A.muted || !K.ctx()) return; o = o && typeof o === 'object' ? o : NO;
    l = f(clamp(num(o.pitch, 1), 0.1, 8), o); for (i = 0; i < l.length; i += 2) { a = l[i + 1]; q = { vol: num(o.vol, 1) * num(a.vol, 1), pan: o.pan }; for (k in o) if (q[k] === undefined && k !== 'pitch') q[k] = o[k]; for (k in a) if (k !== 'vol') q[k] = a[k]; if (a.vol === 1 && a.near !== undefined) q.vol = 1; if (!play(l[i], q) && i === 0) { sfx(name, o); return; } }
  };

  // ------------------------------------------------------------------ the band
  var S = { stage: 0, danger: 0, held: false, k: 0 }, band = null, beaten = false, still = false, pits = null, pitT = -9;
  // x the palm, hard   o the palm, only when it gets dangerous   a..p let ring, each letter a half step up   A..P the same, and it sinks   = rings on   h two strokes in one step   . nothing
  var GERM = 'x.xx..a==.x.xx.b=.x..x.';
  function read(s) { for (var i = 0, l = [], c, u, n; i < s.length; i++) { c = s[i]; u = null; if (c === 'x' || c === 'o' || c === 'h') u = { k: c, n: 0, len: 1 }; else if (/[a-pA-P]/.test(c)) { n = 1; while (s[i + n] === '=') n++; u = { k: 'r', n: c.toLowerCase().charCodeAt(0) - 97, len: n, dive: c < 'a' }; } l.push(u); } return l; }
  // the same figure from its end: a note that lasted three steps still does
  function turned(l) { var n = l.length, out = l.map(function () { return null; }); l.forEach(function (u, i) { if (u) out[n - i - u.len] = u; }); return out; }
  var G0 = read(GERM), G1 = turned(G0);
  // One line of a stage: fig, right (another figure for the right hand guitar), bars, up (half steps), and who plays: g guitars, kick lock '+' or running 'r', sn snare, cy cymbal: q quarters on the hat, e eighths, c china, n none; solo: all stop but the figure
  var PART = {
    1: { bpm: 112, vol: 0.8, lines: [{ fig: G0, bars: 8, g: 0, cy: 'q' }, { fig: G0, bars: 8, g: 0.6, cy: 'q', sn: 1 }] },
    2: { bpm: 132, vol: 0.8, lines: [{ fig: G0, bars: 8, g: 1, cy: 'e', sn: 1 }, { fig: read('x.xx.ob=.xoxx.g=.'), bars: 8, g: 1, cy: 'c', sn: 1 }, { fig: read('xx.xx.x.xx.b=.'), bars: 6, g: 1, cy: 'c', sn: 1, run: 1 }, { fig: G0, bars: 2, g: 1, cy: 'n', solo: 1 }] },
    3: { bpm: 96, vol: 1, up: -2, lines: [{ fig: read('A====.x.A==.x.xB==.'), bars: 8, g: 1, cy: 'c', sn: 1 }, { fig: read('A==.x.xx.B==.'), bars: 8, g: 1, cy: 'c', sn: 1 }, { fig: read('A========.......x.x.xx'), bars: 4, g: 1, cy: 'n', solo: 1 }, { fig: read('A==.A==.x.x.x.'), bars: 6, g: 1, up: 1, cy: 'c', sn: 1 }] },
    4: { bpm: 66, vol: 0.85, dark: 1, lines: [{ fig: G0, bars: 16, cy: 'n' }] },
    5: { bpm: 132, vol: 0.95, lines: [{ fig: G0, right: G1, bars: 8, g: 1, cy: 'c', sn: 1 }, { fig: read('hxxA==.xhx.xA=.xB==.'), bars: 8, g: 1, cy: 'c', sn: 1, run: 1, lead: 1 }, { fig: G1, bars: 8, g: 1, up: 1, cy: 'c', sn: 1, run: 1, lead: 1 }, { fig: read('A====.x.A==.x.xB==.'), bars: 4, up: -2, g: 1, cy: 'n', solo: 1 }, { fig: read('hxhxxhx.b=.hx'), bars: 6, up: -2, g: 1, cy: 'c', sn: 1, run: 1 }] }
  };
  var SONG = [24, null, null, null, 25, null, null, 18, null, null, null, 30, null, 29, null, null, 25, null, null];      // eighths over the last stage: 19 of them, against everything

  function note(b, t, vol, dst, rate, len, fall) {         // one stroke, gone when it has ended. It can be taken back as long as it has not sounded
    var c = K.ctx(), s = c.createBufferSource(), g = c.createGain(), v = { s: s, g: g, t: t }; s.buffer = b; s.playbackRate.setValueAtTime(rate || 1, t); if (fall) s.playbackRate.linearRampToValueAtTime((rate || 1) * fall, t + len);
    g.gain.setValueAtTime(vol, t); if (len) g.gain.setTargetAtTime(0.0001, t + len, 0.008); s.connect(g); g.connect(dst); if (band) band.v.push(v);
    s.onended = function () { try { s.disconnect(); g.disconnect(); } catch (e) { /* gone */ } if (band) { var i = band.v.indexOf(v); if (i >= 0) band.v.splice(i, 1); } }; s.start(t); s.stop(t + (len ? M.min(len + 0.07, b.duration / (rate || 1)) : b.duration / (rate || 1))); return v;
  }
  function silence(t, all) { if (band && band.orch) band.orch.hush(t); if (band) band.v.forEach(function (v) { try { v.g.gain.cancelScheduledValues(t); if (v.t > t) { v.g.gain.setValueAtTime(0, t); v.s.stop(v.t); } else if (all) { v.g.gain.setTargetAtTime(0.0001, t, 0.007); v.s.stop(t + 0.07); } } catch (e) { /* it has ended */ } }); }

  function begin(c, t, id) {
    var P = PART[id], e = 60 / P.bpm / 4, out = K.cg(c, P.vol, c.out), gt = K.cg(c, 0.62, out), low = K.cg(c, 0.34, out), dr = K.cg(c, 0.52, out), wet = K.cg(c, P.dark ? 0.7 : 0.12, c.send), L, D, far = K.cf(c, 'lowpass', 16000, 0.5, gt), ringing = [null, null], q, take = 0, me;
    function side(p) { var n = K.ctx().createStereoPanner ? K.ctx().createStereoPanner() : K.ctx().createGain(); if (n.pan) n.pan.value = p; n.connect(far); c.n.push(n); return n; } L = side(-0.86); D = side(0.86); out.connect(wet);
    me = band = { id: +id, c: c, v: [], till: 0, line: 0, pos: 0, e: e, t0: t + 0.05, fresh: true, big: false }; me.orch = A._score && A._score.hunt ? A._score.hunt(c, me) : null;      // the orchestra over the band (src/audio/night_score_finals.js)
    if (me.orch && !P.dark) { gt.gain.value = 0.58; q = K.cf(c, 'peaking', 850, 0.8, gt); q.gain.value = -3; far.disconnect(); far.connect(q); dr.gain.value = 0.5; }      // the guitars make room where the horns are
    function choke(t, s) { [0, 1].forEach(function (k) { if (s !== undefined && s !== k) return; if (ringing[k]) ringing[k].forEach(function (v) { try { v.g.gain.setTargetAtTime(0.0001, t, 0.006); } catch (x) { /* ended */ } }); ringing[k] = null; }); }
    function drum(n, t, v, r) { var b = KIT[n]; note(b[(b.k = (b.k | 0) + 1) % b.length], t, v * (0.92 + 0.08 * die()), dr, r); }
    function guitar(u, t, s, up, v, left) {                // s: 0 left, 1 right
      var r = st(u.n + up), hi = u.n >= 6, b, dst = s ? D : L; choke(t, s); if (u.k !== 'r') { take = (take + 1) % 3; note(KIT.chug[take * 2 + s], t + s * 0.004, v * (u.k === 'o' ? 0.72 : 1), dst, st(up)); if (u.k === 'h') note(KIT.chug[((take + 1) % 3) * 2 + s], t + e / 2, v * 0.8, dst, st(up)); return; }
      b = hi ? KIT.sour : KIT.open; ringing[s] = [note(b[s], t + s * 0.005, v * 0.95, dst, hi ? st(u.n - 6 + up) : r, M.min(u.len, left) * e * 0.96, u.dive ? 0.74 : 0)];
    }
    me.accent = function (t) { drum('kick', t, 1); drum('crash', t, 0.34); note(KIT.bl[0], t, 0.8, low, st(P.up || 0), e * 3); [0, 1].forEach(function (s) { choke(t, s); ringing[s] = [note(KIT.open[s], t, 0.85, s ? D : L, st(P.up || 0), e * 3)]; }); };
    K.cseq(c, e, t + 0.05, function (i, tt) {
      var W, n, s, bar, m, m2, dg = S.danger, tense = dg >= 0.6, last, k, up, g, x; if (!KIT || band !== me) return; q = c.seq[0]; if (tt < me.till) return;
      if (me.fresh) { me.fresh = false; me.pos = 0; if (!beaten && me.id !== 4) { if (me.big) { drum('crash', tt, 0.8); drum('kick', tt, 1); } } me.t0 = tt; }
      if (beaten) { if (!me.off) { choke(tt); me.off = true; } if (!still && i % 16 === 0) note(KIT.bl[0], tt, 0.4, low, 1, e * 15); return; } if (me.off) { me.off = false; me.line = 0; me.pos = 0; me.t0 = tt; }
      W = P.lines[me.line]; s = me.pos & 15; bar = me.pos >> 4; last = bar === W.bars - 1; n = W.fig.length; m = W.fig[me.pos % n]; up = (P.up || 0) + (W.up || 0);
      if (me.orch && s === 0) me.orch.bar(tt, bar, me.line, P.dark ? 0 : up, W.g || 0, !!W.solo);
      if (P.dark) { gloom(tt, s, bar, m, dg); step(W); return; }
      if (S.held && me.id === 3) {                         // he lies there. The guitars wait too: only the drums walk up and down, and they get closer
        if (!me.wait) { me.wait = 0; choke(tt); } me.wait++; if (!(s & 3)) drum('china', tt, 0.34); if (!(s & 1)) drum('tom', tt, M.min(0.9, 0.35 + me.wait * 0.012), st(-3 + (s >> 2))); if (s === 0) { drum('kick', tt, 0.9); note(KIT.bl[0], tt, 0.7, low, st(up), e * 15); } step(W); return;
      } if (me.wait) { me.wait = 0; me.pos = 0; m = W.fig[0]; s = 0; bar = 0; drum('crash', tt, 0.7); }
      g = me.id === 1 ? M.max(W.g * (S.k > 0 || tense ? 1 : 0.35), S.k * 0.9, tense ? 0.9 : 0) : W.g;      // on the road the guitars are far off, until the first sword is out or your life is short
      if (me.id === 1) { far.frequency.setTargetAtTime(g > 0.8 ? 5200 : 900 + 1500 * g, tt, 0.3); if (s === 0 && !(bar & 3)) { x = bar & 4 ? 1 : 0; note(KIT.open[0], tt, 0.34, L, st(x), e * 60); note(KIT.open[1], tt, 0.34, D, st(x + (tense ? 6 : 0)), e * 60); note(KIT.bl[0], tt, 0.55, low, st(x), e * 60); } }
      if (last && s >= 12 && !W.solo) { choke(tt); m = null; drum(s < 15 ? 'tom' : 'snare', tt, 0.8, st(4 - (s - 12) * 3)); drum('kick', tt, 0.7); }      // round the drums, into the next line
      else {
        m2 = W.right ? W.right[me.pos % n] : m; k = W.bars * 16 - me.pos;
        if (m && (m.k !== 'o' || tense)) { if (g > 0) guitar(m, tt, 0, up, g, k); if (m.k === 'r') { note(KIT.bl[0], tt, 0.9, low, st(m.n + up), M.min(m.len, k) * e * 0.96, m.dive ? 0.74 : 0); } else note(KIT.bs[0], tt, 0.95, low, st(up)); }
        if (m2 && (m2.k !== 'o' || tense) && g > 0) guitar(m2, tt, 1, up, g, k);
        if ((m && (m.k !== 'o' || tense)) || W.right && m2) { drum('kick', tt, 0.85); if (m && m.k === 'h') drum('kick', tt + e / 2, 0.8); } else if (W.run || dg >= 0.95 && !W.solo && (me.id !== 3 || !(s & 1))) drum('kick', tt, 0.55);      // no gap is left to hide in
        if (W.solo) { if (me.pos === 0) drum('crash', tt, 0.7); }
        else { if (s === 8 && W.sn && (me.id > 1 || g > 0.5)) { drum('snare', tt, 1); if (me.id === 3) drum('tom', tt, 0.8, 0.8); }
          if (!(s & 3)) { if (me.pos === 0) drum('crash', tt, 0.6); else if (W.cy === 'c' || tense && me.id > 1) drum('china', tt, 0.42, s ? 1 : 0.94); else drum('hat', tt, me.id === 1 ? 0.62 : 0.55); } else if (W.cy === 'e' && !(s & 1)) drum('hat', tt, 0.3, 1.1); }
        if (tense && !W.solo && s === 0 && !(bar & 1)) { x = 0.2 + 0.25 * (dg - 0.6) / 0.4; note(KIT.sour[0], tt, x, L, st(7), e * 30); note(KIT.sour[1], tt, x, D, st(8), e * 30); }      // two notes that will not agree
        if (tense && me.id > 1 && !W.lead && !(s & 1)) note(KIT.lead[0], tt, 0.07 + 0.1 * dg * (s & 2 ? 0.5 : 1), out, st(s & 4 ? 1 : bar & 1 ? 6 : 0), 0.16);      // one high string that will not stop
        if (W.lead && !me.orch && !(me.pos & 1)) { k = SONG[(me.pos >> 1) % SONG.length]; if (k !== null) { note(KIT.lead[0], tt, 0.17, out, st(k - 24)); note(KIT.lead[0], tt + 3 * e, 0.08, out, st(k - 24)); } }
      } step(W);
    });
    // The dark: a step is as long as a beat of the city. Of the germ only the long notes and the first are left; each stands alone until it is gone
    function gloom(tt, s, bar, m, dg) {
      var at = me.pos % 23, hold = me.pos % 46 >= 23; if (at === 0 || m && m.k === 'r' && !(hold && at < 10)) { var k = m && m.k === 'r' ? m.n : 0; note(KIT.open[bar & 1], tt, 0.62, bar & 1 ? D : L, st(k - 2), e * 9, 0.94); note(KIT.bl[0], tt, 0.95, low, st(k - 2), e * 9, 0.94); drum('tom', tt, 0.75, 0.62); drum('kick', tt, 0.5, 0.8); far.frequency.setValueAtTime(2600, tt); far.frequency.setTargetAtTime(500, tt, 0.5); }
      if (at === 13 && hold) play('h_drag', { sec: 1 + die() * 0.9, near: 0.6 + 1.6 * dg, vol: 0.55, pan: die() < 0.5 ? -0.9 : 0.9, to: die() * 1.2 - 0.6 }, tt);      // he is not far
      if (dg >= 0.6 && (me.pos % 8 === 0 || me.pos % 8 === 1)) drum('kick', tt, me.pos % 8 ? 0.4 : 0.6, 0.62);                       // it is your heart
      if (S.k > 0 && at === 20) { drum('hat', tt, 0.3, 0.7); }
    }
    function step(W) { if (++me.pos >= W.bars * 16) { me.pos = 0; me.line = (me.line + 1) % P.lines.length; } }
  }
  // From t on nothing; then the figure from its first note, with everything behind it
  function restart(t) { var c = K.ctx(), q = band && band.c.seq[0], n; if (!q) return; n = c.currentTime; q.next = M.max(t, n + 0.005); band.fresh = true; band.till = 0; band.big = true; }
  H.breath = function (sec) { var c = K.ctx(), t; if (!band || !KIT || !c || beaten) return false; t = c.currentTime; silence(t, true); restart(t + clamp(num(sec, 1.15), 0.2, 5)); return true; };
  // His blow has landed: the band strikes with it. A hard one is the one: the bar begins there, but not more than once in six seconds, or the figure would never get anywhere
  function one(t, hard) { if (!band || !KIT || beaten || band.fresh || t < band.till || band.id === 4 && !hard) return; if (hard && band.id !== 4 && t > band.t0 + 6) { silence(t); restart(t); } else band.accent(t); }

  // He has you: the band is gone and his blows play the guitars, as high as each is pitched
  function strike(t, p, big, w) {
    var c = K.ctx(), n, i, l; if (!KIT || !wire() || t - pitT < 0.07 && !big) return; pitT = t; if (!pits) { pits = { d: [], h: null }; for (i = 0; i < 2; i++) { l = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (l.pan) l.pan.value = i ? 0.8 : -0.8; l.connect(bus); pits.d.push(l); } }
    if (pits.h) pits.h.forEach(function (v) { try { v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0.0001, t, 0.006); } catch (e) { /* ended */ } }); n = st(clamp(M.round(12 * M.log(p) / M.LN2), big ? 0 : -3, 12)); l = big ? 1.8 : 0.34; i = 0.3 + 0.16 * w;
    pits.h = [note(KIT.open[0], t, i, pits.d[0], n, l, big ? 0.8 : 0), note(KIT.open[1], t, i, pits.d[1], n, l, big ? 0.8 : 0)]; if (big) note(KIT.crash[0], t, 0.3, pits.d[1]);
  }

  ['1', '2', '3', '4', '5'].forEach(function (id) {
    var old = K.CUES['hunt' + id]; K.CUES['hunt' + id] = function (c, t) { if (!H.ON) { old(c, t); return; } begin(c, t, id); };
    var acc = A._accents && A._accents['hunt' + id]; if (A._accents) A._accents['hunt' + id] = function (now, tight) { if (!H.ON || !band) return acc ? acc(now, tight) : now; var b = band.e * (tight ? 2 : 4); return band.t0 + M.ceil(M.max(0, now - band.t0) / b - 1e-6) * b; };
  });
  var music = A.music, pummel = A.pummel, place = A.place;
  A.music = function (name, fade) { if (!name || String(name).indexOf('hunt') !== 0 || !band || 'hunt' + band.id !== name) { band = null; if (!name) beaten = false; } music(name, fade); };
  A.pummel = function (on) { if (pummel) pummel(on); beaten = !!on; still = on === 2; if (band && on) { var c = K.ctx(); if (c) silence(c.currentTime, true); } };
  A.place = function (id) { if (H.ON && (id === null || id === undefined)) id = 8; if (place) place(id); };      // the films of his beatings give the place back when they end; the hunt stays the hunt

  H.state = function (s) { var k; s = s || NO; for (k in s) if (s[k] !== undefined && k in S) S[k] = k === 'held' ? !!s[k] : num(s[k], S[k]); return true; };
  H.hear = function (F, i, r) {
    if (!F || !R.Hunt) return false; var d, w = R.Hunt.weight(F), c = K.ctx();
    if (F.both) d = F.mine <= 1 ? (F.his.length ? 1 : 0.8) : (F.mineAll - F.mine) / F.mineAll * 0.8; else d = w >= F.hp ? 1 : clamp(0.75 * w / F.hp + 0.25 * (1 - F.hp / F.max), 0, 0.9);
    H.state({ stage: i + 1, danger: F.over ? 0 : d, held: !!F.held, k: F.all ? 1 - F.swords / F.all : 0 });
    if (r && c && (r.won === 'r' || r.ev.indexOf('stab') >= 0) && !F.over) one(c.currentTime, r.dmg >= 3 || r.ev.indexOf('stab') >= 0); return true;
  };
  H.on = function (yes) { H.ON = yes !== false; if (H.ON) { later(); A.place(8); } return H.ON; };
  H.play = function (name, o) { try { return play(name, o); } catch (e) { fault(e); return false; } }; H.stop = stop;
  ['state', 'hear', 'breath', 'stop', 'on'].forEach(function (n) { var f = H[n]; H[n] = function (a, b, c) { try { return f(a, b, c); } catch (e) { fault(e); return false; } }; });
  ['init', 'sfx', 'music', 'pummel', 'place'].forEach(function (n) { var f = A[n]; A[n] = function (a, b) { try { return f(a, b); } catch (e) { fault(e); } }; });
  H.ready = function () { return job.n >= ORDER.length; };
  // for tests: make everything now, choose a take, count
  H._ = { MAKE: MAKE, OLD: OLD, PART: PART, forge: forge, work: work, force: function (k) { force = k; }, kit: function () { return KIT; }, S: S, band: function () { return band; }, voices: function () { return { blows: VO.length, most: voicesMax, band: band ? band.v.length : 0, slow: slow }; } };
  later();
})(globalThis.RIVAL = globalThis.RIVAL || {});
