// SHOW ME MY RIVAL — the seventh fight hits harder. Load after audio/fight.js. Only in its own places (R.Audio.place(1..12)).
//
// Loud is a comparison. Everything used to arrive at the limiter at once, so a hit came out no louder than a parry. Here:
//   the bed      music and the small sounds stand lower for the whole fight, and so there is room above them
//   the vacuum   a blade on its way (swing) already pulls the music down, so a blow falls into a hole
//   the punch    under each blow: a crack, a body driven through a soft clipper (its overtones carry the low end on a phone), a sub,
//                and for the heavy ones a boom that goes on in the hall. By weight (WEIGHT), so that a parry stays small beside a hit
//   the hole     what else sounds is pushed aside by the same weight, and comes back slowly
//   past it      a blow and its punch go around the limiter, straight to the roof: on its way the sub would press the crack down,
//                and a phone, which has no sub, would get a smaller blow than before
//   who          { to: 'p' }: it hit you. The world goes dull for a moment. { to: 'r' }: you hit it, and the steel rings on
(function (R) {
  'use strict';
  var A = R.Audio, K = A && A._kit;
  if (!K || !K.graph || !A._fight) return;
  var S = K.S, M = K.M, osc = K.osc, noise = K.noise, clamp = K.clamp;
  var MUS = 0.55, BED = { mus: 0.4, sfx: 0.7 };          // MUS: the music's level everywhere else (audio.js, build)
  var on = false, pin = null, big = null, lastT = -9, lastW = 0, asideTo = 0, aside0 = 1, dipTo = 0, dip0 = 1;

  // weight of a blow at full volume: 0.25 a touch, 1 a heavy hit, 1.6 the last one
  var WEIGHT = {
    hit: function (p, o) { return o.dmg > 0 ? clamp(0.5 + 0.09 * o.dmg, 0.55, 1.15) : clamp(0.7 + (1 - p) * 0.5, 0.45, 1); },
    final_blow: 1.6, guard_break: 1.05, cut_big: 0.75, unlearned: 1.1, posture: 1.3, resist: 0.6, late: 0.6, end_ruthless: 1.2, end_deceitful: 1.15,
    clash: 0.5, clash_s: 0.42, clash_g: 0.32, parry: 0.27, clang: 0.35, clank: 0.45, wheel_arm: 0.4, land: 0.34, shove: 0.45,
    thunder: 0.8, glass_storm: 1.05, screen_cut: 1, toll: 1.2, door_burst: 0.9, stone: 0.8, phase2: 1
  };

  function level(p, v, t) { p.cancelScheduledValues(t); p.setTargetAtTime(v, t, 0.08); }
  function bed(yes) {
    var g = K.graph(), t;
    on = yes; if (!g) return;
    t = K.ctx().currentTime; level(g.mus.gain, yes ? BED.mus : MUS, t); level(g.sfx.gain, yes ? BED.sfx : 1, t);
    if (yes && !pin) {                                     // once for the page
      var c = K.ctx(), ws = c.createWaveShaper(), send = c.createGain(), n = 1024, k = new Float32Array(n), i, out = c.createGain();
      for (i = 0; i < n; i++) k[i] = Math.tanh(3.2 * (i / (n - 1) * 2 - 1));
      ws.curve = k; pin = c.createGain(); pin.gain.value = 0.55; out.gain.value = 0.72; pin.connect(ws); ws.connect(out);
      big = c.createGain(); big.gain.value = 1; big.connect(g.loud); send.gain.value = 0.3; big.connect(send); send.connect(g.hall); out.connect(big);
    }
  }
  // Everything else steps aside for w, and comes back. A lighter blow never ends the hole of a heavier one early.
  function aside(t, w) {
    var g = K.graph().sfx.gain, m = Math.min(w, 1), v = 1 - 0.85 * m;
    aside0 = t < asideTo ? Math.min(aside0, v) : v; asideTo = Math.max(t < asideTo ? asideTo : 0, t + 0.08 + 0.22 * m);
    g.cancelScheduledValues(t); g.setTargetAtTime(BED.sfx * aside0, t, 0.003); g.setTargetAtTime(BED.sfx, asideTo, 0.08 + 0.14 * m);
    v = Math.max(0.03, 0.75 - 0.75 * w);
    dip0 = t < dipTo ? Math.min(dip0, v) : v; dipTo = Math.max(t < dipTo ? dipTo : 0, t + 0.09 + 0.3 * w);
    K.dip(t, dip0, 0.003, dipTo - t, 0.1 + 0.2 * w);
  }
  function punch(t, w, to) {
    var v = K.voice(pin, 1), sub = K.ctx().createGain(), you = to === 'p', q = (you ? 0.84 : 1) * (0.95 + K.rnd() * 0.1), d = Math.min(w, 1.2);
    sub.gain.value = 0.4; sub.connect(big); v.n.push(sub);
    noise(v, t, 0.012 + 0.008 * d, 2.2 * d, { a: 0.0005, d: sub });                                             // the crack: everything at once
    noise(v, t, 0.09 + 0.09 * d, 2.4 * d, { ft: 'bandpass', f: (you ? 1300 : 2400) * q, f1: 700 * q, q: 0.6, a: 0.001 });
    osc(v, 'triangle', 340 * q, t, 0.16 + 0.26 * d, 1.5 * d, { f1: 64 * q, gt: 0.07 + 0.04 * d, a: 0.001 });    // the body
    if (w < 0.4) return;
    noise(v, t + 0.004, 0.12 + 0.24 * d, 1.3 * d, { ft: 'lowpass', f: 1000 * q, f1: 160, a: 0.002 });           // what gives way
    osc(v, 'sine', 118 * q, t, 0.3 + 0.6 * d, 0.95 * d, { f1: 43, gt: 0.12 + 0.08 * d, a: 0.002, d: sub });     // the floor of it
    if (w < 0.85) return;
    noise(v, t + 0.03, 0.8 + 0.8 * d, 1 * d, { b: 1, ft: 'lowpass', f: 300, f1: 90, a: 0.03, d: sub });         // and the hall
    osc(v, 'triangle', 92 * q, t + 0.05, 0.7 + 0.4 * d, 0.55 * d, { f1: 49, gt: 0.5, a: 0.02 });
    if (you) { K.lpTo(420, t + 0.01, 0.012); K.lpTo(18000, t + 0.4 + 0.2 * d, 0.3); osc(v, 'sine', 2637, t + 0.08, 1, 0.028 * d, { a: 0.08, d: sub }); }
    else if (to === 'r') K.blade(v, t + 0.012, 587.33, 0.9, 0.16 * d, 3);
    if (w > 1.4) {                                         // the last one falls twice: the blow, and then what it means
      osc(v, 'triangle', 210, t + 0.2, 0.7, 1.6, { f1: 44, gt: 0.16, a: 0.002 }); osc(v, 'sine', 90, t + 0.2, 1.5, 1.1, { f1: 34, gt: 0.5, a: 0.003, d: sub });
      noise(v, t + 0.2, 0.05, 1.8, { a: 0.0008 }); noise(v, t + 0.21, 1.9, 1.3, { b: 1, ft: 'lowpass', f: 420, f1: 80, a: 0.02, d: sub });
    }
  }
  // endings that strike more than once, or late (their recipes in audio/fight.js): [seconds, share of the weight]
  var BEATS = {
    end_ruthless: function (d) { return [[0, 0.7], [0.3, 0.8], [0.55, 0.9]].slice(0, Math.min(3, 1 + Math.round(3 * d))).concat(d > 0.9 ? [[0.75, 1.1]] : []); },
    end_deceitful: function (d) { return [[0.26 + 0.12 * d, 1]]; }
  };
  Object.keys(WEIGHT).forEach(function (name) {
    var own = S[name], W = WEIGHT[name];
    if (!own) return;
    S[name] = function (v, t, p, o) {
      var w;
      if (!on || !big) { own(v, t, p, o); return; }
      w = (typeof W === 'function' ? W(p, o) : W) * Math.pow(clamp(v.o.gain.value / M[name][1], 0, 1.3), 0.8);
      if (w >= 0.4) { v.o.disconnect(); v.o.connect(big); }
      own(v, t, p, o);
      if (BEATS[name]) { BEATS[name](clamp(+o.deep || 0, 0, 3) / 3).forEach(function (b) { punch(t + b[0], w * b[1], o.to); aside(t + b[0], w * b[1]); }); return; }
      // blows of one frame are one blow: the heaviest has the punch
      if (w < 0.12 || t - lastT < 0.045 && w <= lastW * 1.2) return;
      var again = t - lastT < 0.16 && w < 1.2;                // a flurry: short, so that each is heard and the last one stands
      lastT = t; lastW = w;
      punch(t, again ? Math.min(w * 0.75, 0.8) : w, o.to);
      if (w >= 0.4) aside(t, w);
    };
  });
  var swing = S.swing;
  S.swing = function (v, t, p, o) {
    var d = clamp(typeof o.sec === 'number' && isFinite(o.sec) ? o.sec : 0.08, 0.03, 0.4);
    swing(v, t, p, o); if (on && t - lastT > 0.25) K.dip(t, 0.4, d * 0.4, d + 0.03, 0.12);
  };

  function seventh(id) { return /^\d+$/.test(String(id)); }
  var place = A.place, music = A.music, init = A.init;
  A.place = function (id) { var was = on; place(id); on = seventh(A._fight.here()); if (on !== was || on && !pin) bed(on); };
  A.music = function (name, fade) { music(name, fade); if (on && A._fight.here() === null) bed(false); };
  A.init = function () { init(); if (on && !pin) bed(true); };
  A._impact = { WEIGHT: WEIGHT, on: function () { return on; } };
})(globalThis.RIVAL = globalThis.RIVAL || {});
