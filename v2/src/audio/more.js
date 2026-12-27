// SHOW ME MY RIVAL 2.0 - the sounds that the rooms call by name and that nobody had made: until now those calls were silent.
// Most of them lie under a blow that has its own sound, so they are kept low. K: the kit of src/audio/audio.js.
(function (R) {
  'use strict';
  var K = R.Audio && R.Audio._kit, def, osc, noise, S; if (!K || !K.def) return; osc = K.osc; noise = K.noise; S = K.S;
  def = function (name, bus, trim, fn) { if (!S[name]) K.def(name, bus, trim, 0, fn); };
  def('slam', 1, 0.42, function (v, t, p) {                       // a body into boards or stone, all of it at once
    osc(v, 'sine', 120 * p, t, 0.3, 1, { f1: 40 * p, gt: 0.16, a: 0.002 }); osc(v, 'triangle', 240 * p, t, 0.14, 0.5, { f1: 80 * p, gt: 0.1, a: 0.002 });
    noise(v, t, 0.12, 1.3, { ft: 'bandpass', f: 900 * p, f1: 320 * p, gt: 0.1, q: 0.7 }); noise(v, t + 0.09, 0.26, 0.14, { ft: 'highpass', f: 2600, a: 0.02 });
  });
  def('whoosh_h', 1, 0.5, function (v, t, p) {                    // something long and heavy goes past overhead
    noise(v, t, 0.5, 1.5, { ft: 'bandpass', f: 180 * p, f1: 900 * p, gt: 0.3, q: 0.9, a: 0.16 }); osc(v, 'sine', 62 * p, t, 0.4, 0.45, { f1: 105 * p, gt: 0.3, a: 0.12 });
  });
  def('sheathe', 2, 0.3, function (v, t, p) {                     // steel along the mouth of the sheath, and home
    noise(v, t, 0.34, 1, { ft: 'bandpass', f: 4200 * p, f1: 1700 * p, gt: 0.3, q: 2.2, a: 0.05 }); osc(v, 'sine', 2093 * p, t + 0.02, 0.3, 0.05, { f1: 1560 * p, gt: 0.28, a: 0.03 });
    osc(v, 'triangle', 310 * p, t + 0.35, 0.06, 0.7, { f1: 150 * p, gt: 0.05 }); noise(v, t + 0.35, 0.03, 1, { ft: 'bandpass', f: 1500 * p, q: 1.4 });
  });
  def('grab', 1, 0.45, function (v, t, p) {                       // fingers close on cloth
    noise(v, t, 0.09, 1.3, { ft: 'bandpass', f: 1300 * p, f1: 500 * p, gt: 0.07, q: 0.9, a: 0.004 }); osc(v, 'sine', 130 * p, t + 0.02, 0.1, 0.8, { f1: 70 * p, gt: 0.08 });
  });
  def('cloth', 1, 0.36, function (v, t, p) {                      // a cloak turns
    noise(v, t, 0.2, 1, { ft: 'bandpass', f: 700 * p, f1: 1500 * p, gt: 0.12, q: 0.8, a: 0.05 }); noise(v, t + 0.12, 0.12, 0.6, { ft: 'bandpass', f: 1800 * p, f1: 800 * p, gt: 0.1, q: 1, a: 0.02 });
  });
  def('page', 1, 0.34, function (v, t, p) {                       // a leaf of stiff paper is turned
    noise(v, t, 0.16, 1, { ft: 'bandpass', f: 2200 * p, f1: 4600 * p, gt: 0.12, q: 0.9, a: 0.05 }); noise(v, t + 0.17, 0.05, 1, { ft: 'bandpass', f: 1200 * p, q: 1.2 });
  });
  def('ice_crack', 2, 0.36, function (v, t, p) {                  // it runs away from under your foot
    for (var k = 0; k < 5; k++) noise(v, t + k * k * 0.022, 0.03, 1.5 - k * 0.22, { ft: 'bandpass', f: (1700 + 620 * k) * p, q: 3 });
    osc(v, 'sine', 1900 * p, t, 0.4, 0.3, { f1: 420 * p, gt: 0.3 }); osc(v, 'sine', 80 * p, t, 0.2, 0.7, { f1: 45 * p, gt: 0.16 });
  });
  def('ring', 2, 0.3, function (v, t, p) {                        // a small thing of metal, struck once
    osc(v, 'sine', 1244 * p, t, 0.9, 0.5, { a: 0.002 }); osc(v, 'sine', 3300 * p, t, 0.35, 0.2, { a: 0.002 }); noise(v, t, 0.02, 0.8, { ft: 'highpass', f: 5000 });
  });
  def('levelup', 2, 0.26, function (v, t, p) {                    // three tones that rise and stay
    [392, 523.25, 783.99].forEach(function (f, i) { osc(v, 'triangle', f * p, t + i * 0.11, 0.7 - i * 0.08, 0.5, { a: 0.01 }); osc(v, 'sine', 2 * f * p, t + i * 0.11, 0.4, 0.12, { a: 0.01 }); });
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
