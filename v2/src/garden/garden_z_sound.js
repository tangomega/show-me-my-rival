// SHOW ME MY RIVAL 2.0 - the sound of the garden at the top of the fortress, and of the being of 89 petals. Load after audio/audio.js.
//
// ONE COLUMN. Every pitch up here is a whole number of times (once a half) one low D of 36.708 Hz: the overtones of a single string too long to be heard.
// So no two of them can quarrel, whatever order the law puts them in, and the climb is that string being spelled from below. Two things are kept back until
// g_last: the string itself (1), and the tone it all closes in on (16, D5). The ninth step stands on both sides of it (15 and 18) and does not touch it.
//
//   step      G  bowl      F  bends      S  blade     as a chord
//    0        4  D3        6  A3         9  E4        4:6:9     nothing but fifths
//    1        5  F#3       7.5  C#4      9  E4        10:15:18  minor
//    2        6  A3        7  C4 low     9  E4        6:7:9     the narrow third no piano has
//    3        6  A3        8  D4         10 F#4       3:4:5     the first plain light
//    4        7  C4 low    9  E4         12 A4        7:9:12    and the strange one again, wider
//    5        8  D4        9  E4         12 A4        8:9:12    open
//    6        9  E4        12 A4         15 C#5       3:4:5
//    7        10 F#4       12 A4         15 C#5       10:12:15  minor, and high
//    8        12 A4        15 C#5        18 E5        4:5:6     the question
//    9        16 D5        16            16           1         the answer
//
//   R.Audio.sfx(name)   g_S0..9 g_G0..9 g_F0..9 the flowers      g_tS g_tG g_tF what is coming      g_hit g_miss g_row g_neck g_bud g_first g_last g_fall
//     g_row rings the flowers that have sounded since the last g_row (six at most of the last step).      g_bud goes to the nearest tone of the column, whatever pitch it is given.
//   R.Audio.music('garden')      R.Audio.intensity(x)   0 wind, far water, a tone now and then | from 0.15 the bed | from 0.3 the pulse | from 0.45 the canon, 2:1 | from 0.8 its third voice, 4:1, and one human one
//     intensity keeps its value between pieces of music: set it before music('garden').
(function (R) {
  'use strict';
  var A = R.Audio, K = A && A._kit; if (!K || !K.def || !K.cseq) return;
  var D = 36.708, osc = K.osc, noise = K.noise, voice = K.voice, clamp = K.clamp, biq = K.biq, rnd = K.rnd, rung = [], M = Math;
  var STEP = { G: [4, 5, 6, 6, 7, 8, 9, 10, 12, 16], F: [6, 7.5, 7, 8, 9, 9, 12, 12, 15, 16], S: [9, 9, 9, 10, 12, 12, 15, 15, 18, 16] };

  // ------------------------------------------------------------------ the three voices of the flowers. d: how long, b: how bright or how much of its beginning
  function blade(v, f, t, d, pk, b, to) {                  // a bar of steel: all of it at once, its false overtones gone before the tone is
    osc(v, 'sine', f, t, d, pk, { a: 0.0015, d: to }); osc(v, 'sine', f * 1.0011, t, d * 0.8, pk * 0.35, { a: 0.0015, d: to });
    osc(v, 'sine', f * 2, t, d * 0.55, pk * 0.3, { a: 0.0015, d: to }); osc(v, 'sine', f * 4, t, d * 0.6, pk * 0.55 * b, { a: 0.001, d: to });
    osc(v, 'sine', f * 2.756, t, 0.6, pk * 0.5 * b, { a: 0.001, d: to }); osc(v, 'sine', f * 5.404, t, 0.9, pk * 0.5 * b, { a: 0.001, d: to }); osc(v, 'sine', f * 8.93, t, 0.2, pk * 0.2 * b, { a: 0.001, d: to });
    noise(v, t, 0.02, pk * 1.3 * b, { ft: 'highpass', f: 3800, a: 0.0008, d: to });
  }
  function bowl(v, f, t, d, pk, a, to) {                   // a bowl struck with felt: no edge, and two of it that turn against each other, less than once a second
    var lo = clamp(330 / f, 0.45, 2.2);                    // the lower it is, the more of its overtones: a phone plays nothing under 280 Hz
    osc(v, 'sine', f, t, d, pk, { a: a, d: to }); osc(v, 'sine', f + 0.7, t, d, pk * 0.45, { a: a * 1.3, d: to });
    osc(v, 'sine', f / 2, t, d * 0.8, pk * 0.5, { a: a * 1.5, d: to }); osc(v, 'sine', f * 2, t, d * 0.7, pk * 0.3 * lo, { a: a, d: to }); osc(v, 'sine', f * 3, t, d * 0.45, pk * 0.12 * lo * lo, { a: a * 0.8, d: to });
    noise(v, t, 0.09, pk * 0.5, { ft: 'lowpass', f: 420, a: 0.012, d: to });
  }
  function bent(v, f, t, d, pk, cents, to) {               // a wet finger on glass: it comes from below, goes a little past, and settles
    var l = K.ctx().createOscillator(), g = K.ctx().createGain(), r = [1, 2, 3, 5], q = [1, 0.2, 0.42, 0.14], i, p;
    l.frequency.value = 5.1; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(9, t + 0.6); g.gain.linearRampToValueAtTime(0, t + d * 0.7);   // cents
    l.connect(g); v.n.push(g); v.s++; v.n.push(l); l.onended = v.end; l.start(t); l.stop(t + d);
    for (i = 0; i < 4; i++) {
      p = osc(v, 'sine', f * r[i], t, d * (1 - 0.18 * i), pk * q[i], { a: 0.045, s: 0.18, d: to }); g.connect(p.detune);
      p.detune.setValueAtTime(-cents, t); p.detune.linearRampToValueAtTime(-cents * 0.8, t + 0.06); p.detune.linearRampToValueAtTime(cents * 0.09, t + 0.27); p.detune.linearRampToValueAtTime(0, t + 0.38);
    }
  }
  // a boy, or what the garden remembers of one: a buzz through three hollows of a mouth. ah 0..1 from 'oo' to 'ah'
  function sung(v, f, t, d, pk, a, ah, to) {
    var g = K.ctx().createGain(), l = K.ctx().createOscillator(), lg = K.ctx().createGain(), F = [[380 + 420 * ah, 5, 1], [820 + 380 * ah, 7, 0.55], [2900, 9, 0.1 + 0.16 * ah]], i, b, p;
    K.env(g.gain, t, a, d, 1, d * 0.4); v.n.push(g, lg);
    for (i = 0; i < 3; i++) { b = biq('bandpass', F[i][0], F[i][1]); p = K.ctx().createGain(); p.gain.value = F[i][2]; g.connect(b); b.connect(p); p.connect(to || v.o); v.n.push(b, p); }
    l.frequency.value = 5.4; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(0, t + a); lg.gain.linearRampToValueAtTime(14, t + a + 0.8); l.connect(lg); v.s++; v.n.push(l); l.onended = v.end; l.start(t); l.stop(t + d);
    for (i = -1; i < 2; i += 2) { p = osc(v, 'sawtooth', f, t, d, pk, { a: 0.02, s: d * 0.9, c: i * 2.5, d: g }); lg.connect(p.detune); }
    osc(v, 'sine', f, t, d, pk * 0.5, { a: a, s: d * 0.4, d: to });
  }

  // ------------------------------------------------------------------ the flowers. The music steps back a little under each, so that it stands in clear air
  var PLAY = {
    S: function (v, t, f, i) { blade(v, f, t, 4.6 - 0.15 * i, 0.8, 1); },
    G: function (v, t, f, i) { bowl(v, f, t, 5.4 - 0.15 * i, 0.95, 0.07 - 0.003 * i); },
    F: function (v, t, f, i) { bent(v, f, t, 4.2 - 0.12 * i, 0.72, 330 - 12 * i); }
  }, TRIM = { S: 0.2, G: 0.23, F: 0.25 }, LEAN = { S: 0.68, G: 0.97, F: 0.75 };   // the ear hears the low ones as weaker: LEAN evens the steps out
  Object.keys(PLAY).forEach(function (k) {
    STEP[k].forEach(function (n, i) {
      K.def('g_' + k + i, 3, TRIM[k] * M.pow(9 / n, LEAN[k]), 1, function (v, t, p) {
        if (rung.length && (t - rung[rung.length - 1].t > 12 || rung[0].i !== i)) rung = [];
        rung.push({ k: k, n: n, t: t, i: i }); K.dip(t, 0.6, 0.03, 0.35, 0.5); PLAY[k](v, t, D * n * p, i);
      });
    });
  });
  K.def('g_row', 3, 0.25, 1, function (v, t, p) {           // they ring on together: from the lowest up, then the same an octave higher and thinner
    var seen = {}, l = rung.filter(function (r) { var x = !seen[r.n]; seen[r.n] = 1; return x; }).map(function (r) { return r.n; }), j, f, n; rung = [];
    if (!l.length) l = [6, 8, 12]; l.sort(function (a, b) { return a - b; });
    n = l.length * 4; for (j = 0; j < n; j++) {
      f = D * p * l[j % l.length] * M.pow(2, M.floor(j / l.length)); if (f > 5200) break; if (M.abs(M.log(f / p / D / 16)) < 0.01) continue;
      osc(v, 'sine', f, t + j * 0.055, 2.3 - j * 0.05, 0.34 / (1 + j * 0.1), { a: 0.05 }); osc(v, 'sine', f * 1.0016, t + j * 0.055, 2 - j * 0.05, 0.2 / (1 + j * 0.1), { a: 0.09 });
    }
  });

  // ------------------------------------------------------------------ what is coming. A third of a second each, and three different things: up and hard | down and soft | round
  K.def('g_tS', 1, 0.52, 1, function (v, t, p) {            // many blades slide into one line
    for (var k = 0, a; k < 6; k++) { a = t + 0.25 * M.sqrt(k / 6); noise(v, a, 0.045, 0.7 + 0.1 * k, { ft: 'bandpass', f: (2600 + 620 * k) * p, q: 5, a: 0.004 }); osc(v, 'sine', D * (48 + 12 * k) * p, a, 0.09, 0.16, { a: 0.002 }); }
    osc(v, 'triangle', D * 72 * p, t + 0.27, 0.12, 0.22, { a: 0.002 });
  });
  K.def('g_tG', 1, 0.4, 1, function (v, t, p) {           // petals close like lids
    for (var k = 0, a, f; k < 7; k++) { a = t + 0.27 * M.pow(k / 6, 0.8); f = D * (15 - 1.4 * k) * p; osc(v, 'sine', f * 1.25, a, 0.075, 0.55, { f1: f * 0.8, gt: 0.06, a: 0.004 }); noise(v, a, 0.03, 0.6, { ft: 'bandpass', f: 760 - 60 * k, q: 2, a: 0.003 }); }
  });
  K.def('g_tF', 1, 0.27, 1, function (v, t, p) {           // it turns, faster
    var g = K.ctx().createGain(), k, a, s = t, o; g.gain.setValueAtTime(0.1, t); g.connect(v.o); v.n.push(g);
    for (k = 0; k < 5; k++) { a = 0.092 - k * 0.013; g.gain.linearRampToValueAtTime(1, s + a * 0.5); g.gain.linearRampToValueAtTime(0.12, s + a); s += a; }
    noise(v, t, 0.33, 1.5, { ft: 'bandpass', f: 700 * p, f1: 1500 * p, gt: 0.3, q: 2.5, a: 0.03, s: 0.2, d: g });
    o = osc(v, 'sine', D * 18 * p, t, 0.33, 0.4, { a: 0.03, s: 0.2, d: g }); for (k = 0, s = t; k < 5; k++) { a = 0.092 - k * 0.013; o.detune.linearRampToValueAtTime(350, s + a * 0.5); o.detune.linearRampToValueAtTime(-350, s + a); s += a; }
  });

  // ------------------------------------------------------------------ the fight
  K.def('g_hit', 2, 0.62, 1, function (v, t, p) {          // stone, steel and a great petal: all its weight in a sixth of a second, so that the flower has the rest
    noise(v, t, 0.01, 1.5, { ft: 'highpass', f: 2800, a: 0.0006 }); noise(v, t, 0.13, 1.7, { ft: 'bandpass', f: 2100 * p, f1: 640 * p, q: 0.7, a: 0.0012 });
    osc(v, 'triangle', D * 18 * p, t, 0.2, 1.3, { f1: D * 6 * p, gt: 0.12, a: 0.0015 }); osc(v, 'sine', D * 5 * p, t + 0.004, 0.24, 0.7, { f1: D * 1.5 * p, gt: 0.13, a: 0.003 });
    K.metal(v, t, D * 32 / 523 * p, 0.3, 0.75, 0); noise(v, t + 0.03, 0.26, 0.5, { b: 1, ft: 'lowpass', f: 700, a: 0.01 });
  });
  K.def('g_miss', 1, 0.5, 1, function (v, t, p) {          // the column is torn: a D and what is left of it, each sliding its own way
    var l = biq('lowpass', 1500, 1, v.o); v.n.push(l);
    osc(v, 'sawtooth', D * 4 * p, t, 0.62, 0.5, { f1: D * 3.1 * p, gt: 0.5, a: 0.004, d: l }); osc(v, 'sawtooth', D * 4.24 * p, t, 0.55, 0.45, { f1: D * 2.7 * p, gt: 0.5, a: 0.004, d: l });
    osc(v, 'pulse', D * 5.66 * p, t, 0.5, 0.4, { f1: D * 5.2 * p, gt: 0.4, a: 0.003, d: l }); osc(v, 'triangle', D * 11.3 * p, t, 0.42, 0.6, { f1: D * 8.3 * p, gt: 0.28, a: 0.002 });
    noise(v, t, 0.22, 2.2, { ft: 'bandpass', f: 1500 * p, f1: 480 * p, q: 0.8, a: 0.0015 }); noise(v, t + 0.05, 0.4, 0.7, { ft: 'bandpass', f: 2600 * p, f1: 700 * p, q: 3, a: 0.02, d: K.trem(v, t + 0.05, 31, 0.45, 0.5) });
    osc(v, 'sine', 118 * p, t, 0.3, 0.75, { f1: 41 * p, gt: 0.18, a: 0.002 }); K.dip(t, 0.15, 0.006, 0.5, 0.5);
  });
  K.def('g_neck', 1, 0.62, 1, function (v, t, p) {         // green wood under load: it holds, gives, holds. Then the sinew
    var a = t, k = 0, s, b1 = biq('bandpass', 410 * p, 6, v.o), b2 = biq('bandpass', 980 * p, 8, v.o); v.n.push(b1, b2);
    while (a < t + 1.25 && k < 46) { s = (a - t) / 1.25; noise(v, a, 0.022, (5 + rnd() * 6) * M.sin(3.1 * s + 0.04), { ft: 'lowpass', f: 2600, a: 0.0015, d: k % 3 ? b1 : b2 }); a += (0.052 - 0.034 * M.sin(3.14 * s)) * (0.75 + rnd() * 0.5); k++; }
    osc(v, 'triangle', D * 2 * p, t, 1.5, 0.17, { f1: D * 3 * p, gt: 1.2, a: 0.35, s: 0.3 }); osc(v, 'sine', D * 6 * p, t + 0.1, 1.4, 0.11, { f1: D * 9 * p, gt: 1.1, a: 0.4, s: 0.3 });
    noise(v, t, 1.4, 0.8, { ft: 'bandpass', f: 260 * p, f1: 620 * p, gt: 1.1, q: 2, a: 0.5 });
  });
  var NEAR = [16.8, 18, 20, 21, 24, 27, 28, 30, 36, 40, 42, 45, 48];
  K.def('g_bud', 3, 0.13, 0, function (v, t, p) {          // a small lid of green lifts, and there is a tone in it
    var n = 24 * p, b = 18, k; for (k = 1; k < NEAR.length; k++) if (M.abs(M.log(NEAR[k] / n)) < M.abs(M.log(b / n))) b = NEAR[k];
    noise(v, t, 0.03, 0.7, { ft: 'bandpass', f: 1500 * p, q: 2, a: 0.004 }); osc(v, 'sine', D * b * 0.75, t, 0.12, 0.4, { f1: D * b, gt: 0.05, a: 0.006 });
    osc(v, 'sine', D * b, t + 0.04, 1.6, 0.6, { a: 0.02 }); osc(v, 'sine', D * b * 2, t + 0.05, 0.7, 0.16, { a: 0.02 }); osc(v, 'sine', D * b * 3, t + 0.05, 0.35, 0.08, { a: 0.01 });
  });

  K.def('g_first', 3, 0.3, 1, function (v, t) {           // it unfolds: the column rises out of the floor, each overtone a petal. It has no 16
    [2, 3, 4, 6, 7, 9, 12, 14, 18, 21, 27, 36].forEach(function (n, i) {
      var a = t + 1.5 * (1 - M.pow(1 - i / 12, 1.7)), pk = i < 2 ? 0.32 : 0.5 / (1 + 0.13 * i); osc(v, 'sine', D * n, a, 3.4 - 0.75 * (a - t), pk, { a: 0.3, s: 0.35 }); osc(v, 'sine', D * n * 1.002, a, 3 - 0.7 * (a - t), pk * 0.5, { a: 0.4, s: 0.3 });
      if (i > 4) noise(v, a, 0.05, 0.3, { ft: 'bandpass', f: 1300 + 300 * i, q: 3, a: 0.012 });
    });
    osc(v, 'triangle', D * 4, t, 0.5, 0.5, { a: 0.012 }); noise(v, t, 2.4, 0.22, { ft: 'bandpass', f: 500, f1: 1300, gt: 1.6, q: 1.2, a: 1.1 });
    sung(v, D * 12, t + 1, 2.7, 0.5, 0.6, 0.3); K.dip(t, 0.35, 0.2, 2.2, 0.8);
  });
  K.def('g_last', 3, 0.36, 1, function (v, t) {             // the string itself, and every number of it at once. Then they leave, and the one tone is what stays
    var i, a, n, d; K.dip(t, 0.08, 0.05, 5.4, 1.2); rung = [];
    blade(v, D * 16, t, 9, 0.62, 0.8); bowl(v, D * 16, t, 9, 0.5, 0.02); bent(v, D * 8, t, 6, 0.34, 200); osc(v, 'triangle', D * 8, t, 0.3, 0.6, { f1: D * 4, gt: 0.1, a: 0.003 });
    osc(v, 'sine', D, t, 6, 0.5, { a: 0.1, s: 1.2 }); osc(v, 'triangle', D * 2, t, 6, 0.6, { a: 0.06, s: 1 }); osc(v, 'triangle', D * 3, t + 0.05, 5.6, 0.34, { a: 0.1, s: 1 }); osc(v, 'triangle', D * 4, t, 5.8, 0.36, { a: 0.05, s: 1 });
    for (i = 1; i <= 20; i++) for (a = -1; a < 2; a += 2) {                                       // out from 16 to both sides, a petal at a time
      n = 16 + a * (i > 12 ? 2 * i - 12 : i); if (n < 5 || n > 44 || n % 11 === 0 || n % 13 === 0 || n % 17 === 0 || n % 19 === 0 || n % 23 === 0) continue;
      d = t + 0.03 + 0.05 * i; osc(v, 'sine', D * n, d, 5.4 - 0.14 * i, 1.5 / n * (n % 2 ? 0.8 : 1), { a: 0.02 + 0.012 * i, s: 0.5 }); osc(v, 'sine', D * n * 1.0012, d, 4.6 - 0.12 * i, 0.7 / n, { a: 0.1, s: 0.5 });
    }
    [[8, 0.25, 0.3], [12, 0.4, 0.45], [16, 0.55, 0.7], [20, 0.75, 0.6]].forEach(function (q) { sung(v, D * q[0], t + q[1], 5 - q[1], 0.36, 0.7, q[2]); });
    [32, 40, 48, 36, 64, 60, 48, 40].forEach(function (m, j) { osc(v, 'sine', D * m, t + 0.9 + j * 0.31, 1.7, 0.1, { a: 0.004 }); });       // and the garden below answers
  });
  K.def('g_fall', 2, 0.44, 1, function (v, t, p) {          // every tone you had, letting go one after the other; then the ground, which is a D as well
    [12, 9, 8, 6].forEach(function (n, i) { osc(v, 'triangle', D * n * p, t + i * 0.09, 1.1 - i * 0.07, 0.4, { f1: D * n * p * 0.42, gt: 1, a: 0.01, s: 0.25 }); });
    noise(v, t, 1, 0.9, { ft: 'bandpass', f: 1500 * p, f1: 260 * p, gt: 0.85, q: 1.1, a: 0.25 }); bowl(v, D * 4 * p, t + 0.86, 2.6, 0.7, 0.012); osc(v, 'sine', D * 4 * p, t + 0.85, 0.4, 1, { f1: D * 1.2 * p, gt: 0.16, a: 0.003 });
    noise(v, t + 0.85, 0.16, 1.2, { ft: 'lowpass', f: 900, f1: 260, a: 0.003 }); K.dip(t, 0.2, 0.15, 1.3, 0.8);
  });

  // ------------------------------------------------------------------ the music. The tones all steps have in common are D and A; E is the only guest. No 16 here either
  // The canon's melody is the law too: nine kinds in a ring, the ring grown from it, and so on. The ninth one is the first again, so it closes by itself. Its three voices sing the same, one twice as slow as the other.
  var LAW = (function () { var r = [0, 1, 1, 2, 0, 2, 2, 1, 0], o = [], k, j; for (k = 0; k < 9; k++) { o = o.concat(r); r = r.map(function (x, i) { return (6 - x - r[(i + 1) % 9]) % 3; }); } for (j = 0; j < o.length; j++) o[j] = [6, 12, 9][o[j]]; return o; })();
  function ease(x, a, b) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  var U = 1.25;                                            // the slow unit: the canon's first voice; its second 2U, its third 4U, the pulse 2U
  K.CUES.garden = function (c, t) {
    var LAY = [['bed', 0.15, 0.5], ['pul', 0.3, 0.5], ['can', 0.45, 0.65], ['low', 0.8, 0.95]], L = {}, air = K.cbus(c, 0.8, 0.3), tone = K.cbus(c, 0.3, 0.8), all = K.cbus(c, 0.62, 0.6), w = K.cg(c, 0.055, air), wf = K.cf(c, 'bandpass', 620, 0.8, w), wa = K.cg(c, 0.035, air);
    c.x = K.level(); LAY.forEach(function (l) { L[l[0]] = K.cg(c, ease(c.x, l[1], l[2]), all); });
    c.lvl = function (x, tt) { c.x = x; LAY.forEach(function (l) { L[l[0]].gain.setTargetAtTime(ease(x, l[1], l[2]), tt, 1.2); }); };
    K.cnoise(c, K.white(), wf); K.clfo(c, 0.061, 0.03, w.gain); K.clfo(c, 0.037, 240, wf.frequency);                                   // wind
    K.cnoise(c, K.white(), K.cf(c, 'bandpass', 1500, 1.6, wa)); K.clfo(c, 0.83, 0.012, wa.gain); K.clfo(c, 1.31, 0.01, wa.gain);          // far water
    // the bed: D and A as bowed metal, each of them breathing at its own rate
    [[2, 0.1, 0.071], [3, 0.075, 0.053], [4, 0.05, 0.089], [6, 0.04, 0.043], [8, 0.018, 0.067], [12, 0.014, 0.097], [24, 0.005, 0.079]].forEach(function (b, i) {
      var g = K.cg(c, b[1], L.bed); K.clfo(c, b[2], b[1] * 0.6, g.gain); K.cosc(c, i < 2 ? 'triangle' : 'sine', D * b[0], 0, 0.7, g); K.cosc(c, 'sine', D * b[0] + 0.21 + 0.06 * i, 0, 0.5, g);
    });
    K.cseq(c, 0, t + 1.2, function (i, a) {                 // a tone now and then, and a drop of water
      var n = [6, 12, 8, 24, 18, 12][rnd() * 6 | 0], v = voice(tone, 0, 1), k = 1 - 0.55 * ease(c.x, 0.3, 0.7), f = D * [48, 54, 36, 72][rnd() * 4 | 0];
      osc(v, 'sine', D * n, a, 6, 0.42 * k, { a: 0.012 }); osc(v, 'sine', D * n + 0.4, a, 5, 0.2 * k, { a: 0.03 }); osc(v, 'sine', D * n * 2, a, 2.6, 0.1 * k, { a: 0.01 }); osc(v, 'sine', D * n * 3, a, 1.4, 0.06 * k, { a: 0.006 });
      osc(v, 'sine', f, a + 1.7 + rnd(), 0.13, 0.07, { f1: f * 1.33, gt: 0.09, a: 0.008 }); return 3.6 + rnd() * 3.4;
    });
    K.cseq(c, U * 2, t + 0.1, function (i, tt) {           // the pulse: a felt hammer on a long string, D and A in turn, the bar of four begins lower
      if (c.x < 0.29) return; var v = voice(L.pul, 0, 1), f = D * [2, 6, 4, 6][i & 3], pk = i & 3 ? 0.11 : 0.17;
      osc(v, 'triangle', f, tt, 2.6, pk, { a: 0.012 }); osc(v, 'sine', f * 2, tt, 1.6, pk * 0.5, { a: 0.012 }); osc(v, 'sine', f * 3, tt, 0.9, pk * 0.25, { a: 0.01 });
      if (c.x > 0.7) { osc(v, 'triangle', D * 4, tt + U, 1.2, pk * 0.5 * ease(c.x, 0.7, 1), { a: 0.012 }); osc(v, 'sine', D * 12, tt + U, 0.8, pk * 0.3 * ease(c.x, 0.7, 1), { a: 0.012 }); }
    });
    [['can', 1, 2, 0.05], ['can', 2, 1, 0.085], ['low', 4, 0.5, 0.12]].forEach(function (q) {
      K.cseq(c, U * q[1], t + 0.1, function (i, tt) {
        if (c.x < (q[1] === 4 ? 0.79 : 0.44)) return; var v = voice(L[q[0]], 0, 1), f = D * LAW[i % LAW.length] * q[2], d = U * q[1] * 1.7;
        osc(v, 'sine', f, tt, d, q[3], { a: 0.14 * q[1], s: d * 0.2 }); osc(v, 'sine', f * 2, tt, d * 0.8, q[3] * 0.16, { a: 0.14 * q[1] }); osc(v, 'sine', f * 3, tt, d * 0.7, q[3] * 0.2, { a: 0.1 * q[1] });
      });
    });
    K.cseq(c, U * 16, t + 0.1 + U * 4, function (i, tt) { if (c.x > 0.85) sung(voice(L.low, 0, 1), D * (i & 1 ? 9 : 12), tt, 6, 0.07, 1.6, 0.1); });
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
