// SHOW ME MY RIVAL — the sounds of being hunted (the ruthless seventh fight). Load after audio/impact.js.
// Dry and heavy, made of a boot, lungs and a chest: no sting, no scream, no note that tells you to be afraid.
//   hunt_step     { near: 0..3, pan: -1..1 }   his footstep. Far: a dull weight through the ground. 3, at your back: heel, sole, grit and his gear
//   hunt_breath   { left: 0..1 }               yours: in, and out. The less is left, the shorter and rougher
//   hunt_heart    { rate: 0..1 }               one double beat
//   the cue hunt_drums: his fourth stage. Four drums, and nothing else at all
//   hunt_silence                               his steps stop: a last pull of air, and then the music is not there for 0.8 s
(function (R) {
  'use strict';
  var A = R.Audio, K = A && A._kit;
  if (!K || !K.dip) return;
  var def = K.def, osc = K.osc, noise = K.noise, clamp = K.clamp, rnd = K.rnd, foot = 0;
  function num(x, d) { return typeof x === 'number' && isFinite(x) ? x : d; }

  def('hunt_step', 1, 0.5, 1, function (v, t, p, o) {
    var n = clamp(num(o.near, 1), 0, 3) / 3, pan = clamp(num(o.pan, 0), -1, 1), c = K.ctx(), w = 0.45 + 0.75 * n, g = c.createGain(), lp = c.createBiquadFilter(), pn;
    foot ^= 1; p *= (foot ? 1 : 0.92) * (0.97 + rnd() * 0.06);                     // a left one and a right one
    lp.type = 'lowpass'; lp.frequency.value = 500 + 8500 * n * n; g.gain.value = 1; g.connect(lp); v.n.push(g, lp);
    if (pan && c.createStereoPanner) { pn = c.createStereoPanner(); pn.pan.value = pan * 0.8; lp.connect(pn); pn.connect(v.o); v.n.push(pn); } else lp.connect(v.o);
    if (n > 0.6) K.dip(t, 1.1 - 0.7 * n, 0.01, 0.12, 0.2);                                                                    // near, he is louder than the music
    osc(v, 'triangle', 190 * p, t, 0.16 + 0.08 * n, 1.5 * w, { f1: 62 * p, gt: 0.07, a: 0.002, d: g });                     // the heel, with the weight on it
    osc(v, 'sine', 84 * p, t + 0.004, 0.28 + 0.14 * n, 0.9 * w, { f1: 44 * p, gt: 0.14, a: 0.004, d: g });
    noise(v, t, 0.09, 4.6 * w, { ft: 'bandpass', f: 640 * p, f1: 360 * p, q: 0.8, a: 0.001, d: g });
    noise(v, t + 0.075, 0.1, 2.4 * w, { ft: 'bandpass', f: 900 * p, f1: 560 * p, q: 0.8, a: 0.006, d: g });                // the sole
    if (n > 0.3) noise(v, t + 0.1, 0.14, 1.7 * n, { ft: 'bandpass', f: 2500 * p, f1: 1500 * p, q: 1.6, a: 0.03, d: g });    // grit under it
    if (n > 0.9) { noise(v, t, 0.012, 1.1, { a: 0.0008, d: g }); osc(v, 'triangle', 1560 * p, t + 0.13, 0.07, 0.1, { f1: 1480 * p, d: g }); osc(v, 'triangle', 2310 * p, t + 0.16, 0.05, 0.07, { d: g }); }      // and what he carries
  });

  def('hunt_breath', 0, 0.52, 0, function (v, t, p, o) {
    var bad = 1 - clamp(num(o.left, 1), 0, 1), i = 0.46 - 0.24 * bad, u = t + i + 0.05 - 0.03 * bad, e = 0.62 - 0.32 * bad, k = 0.55 + 0.75 * bad, d = v.o;
    if (bad > 0.35) d = K.trem(v, t, 23 + 9 * bad, i + e + 0.2, 0.42 * bad);                                               // the throat closes
    noise(v, t, i, 0.9 * k, { ft: 'bandpass', f: 1300 * p, f1: (2100 + 500 * bad) * p, q: 1.1, a: i * 0.6, d: d });
    noise(v, u, e, 1.1 * k, { ft: 'bandpass', f: 1050 * p, f1: 520 * p, q: 0.9, a: 0.05, d: d }); noise(v, u, e * 0.8, 0.7 * k, { ft: 'bandpass', f: 2700 * p, f1: 1500 * p, q: 1.5, a: 0.05, d: d });
  });

  def('hunt_heart', 0, 0.5, 1, function (v, t, p, o) {
    var r = clamp(num(o.rate, 0.3), 0, 1), gap = 0.3 - 0.13 * r, k = 0.6 + 0.5 * r;
    [[0, 1], [gap, 0.72]].forEach(function (b, i) {
      osc(v, 'triangle', (i ? 128 : 112) * p, t + b[0], 0.17, 1.4 * k * b[1], { f1: 52 * p, gt: 0.07, a: 0.004 });
      osc(v, 'sine', 62 * p, t + b[0], 0.24, 0.9 * k * b[1], { f1: 42 * p, a: 0.008 });
      noise(v, t + b[0], 0.07, 3 * k * b[1], { ft: 'bandpass', f: 400 * p, q: 0.8, a: 0.003 });                                   // so that a small speaker beats too
    });
  });

  // 150 a minute, eight bars: a floor drum that runs, a big one that stands, sticks on the rim; in the eighth bar they all fall down the stairs
  var RUN = ['9040604090406050', '9040604090605070', '9004600490046004', '9040604097008070'], BIG = ['9000000000000000', '9000000070000000', '9000009000009000', '9000900090009090'], RIM = ['0000700000007000', '0000700000007003', '0050005000500050', '0000700000007777'];
  K.CUES.hunt_drums = function (c, t) {
    var g = K.cg(c, 0.42, c.out), w = K.cg(c, 0.12, c.send), run = K.mono(c, g, ['sine', 1, 1, 'triangle', 1.6, 0.5]), big = K.mono(c, g, ['sine', 1, 1, 'triangle', 2, 0.45]), low = K.mono(c, g, ['triangle', 1, 0.8]), air = K.cg(c, 0.0001, g), rim = K.cg(c, 0.0001, g);
    K.cnoise(c, K.white(), K.cf(c, 'lowpass', 900, 0.7, air)); K.cnoise(c, K.white(), K.cf(c, 'bandpass', 1700, 1.2, rim)); g.connect(w);
    K.cseq(c, 0.1, t + 0.05, function (i, tt) {
      var s = i & 15, bar = (i >> 4) & 7, k = bar === 7 ? 3 : bar === 3 || bar === 6 ? 2 : bar & 1, n = +RUN[k][s], b = +BIG[k][s], r = +RIM[k][s];
      if (n) { K.mnote(run, n > 7 ? 118 : 150, tt, 0.13, n / 13, 0.003, 0, 74, 0.05); K.env(air.gain, tt, 0.002, 0.07, n / 26); }
      if (b) { K.mnote(big, 92, tt, 0.42, b / 8, 0.003, 0, 40, 0.12); K.mnote(low, 172, tt, 0.12, b / 16, 0.002, 0, 88, 0.05); }
      if (r) K.env(rim.gain, tt, 0.001, 0.05, r / 12);
    });
  };

  def('hunt_silence', 0, 0.3, 1, function (v, t, p) {
    noise(v, t, 0.16, 1.3, { ft: 'lowpass', f: 2600 * p, f1: 180 * p, a: 0.1, x: 1 });                                     // the air leaves
    K.dip(t + 0.05, 0, 0.03, 0.85, 0.3);
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
