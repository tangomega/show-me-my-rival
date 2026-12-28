// SHOW ME MY RIVAL — R.Audio. Every sound is synthesised at runtime with the Web Audio API; no assets.
// Chain: sfx voices -> 4 buses (fixed reverb-send levels) -> sfxBus ┐
//        music cue (dry fader + wet fader) -> music low-pass -> musBus ┴-> mix -> master -> limiter -> out
//        in the seventh fight the music bus dips under every blow and sinks under sfx('draw') until the blow lands (dip, below)
//        both buses and the reverb return meet in `mix` (hush() empties it), so a cut or a silence takes everything.
//        breath() swaps the music's direct path for a muffled one; a cue's pulse goes round it.
//        one shared convolver (generated 1.8 s dark impulse) is "the cathedral".
// Monophonic music parts (bass, lead, kick, snare, pad) are persistent oscillators driven by
// AudioParam automation, so a looping cue creates almost no nodes after it has started.
(function (R) {
  'use strict';

  var G = globalThis;
  var MASTER = 0.8, LOOK = 0.15, TICK = 50, MAXV = 24;
  var ctx = null, sr = 44100, ready = false, failed = false, muted = false, mutedSet = false, held = false;
  var master, sfxBus, musBus, musLP, musSendLP, revIn, typeBus, hbGain, loud, B = [];
  var white, brown, typeBuf, type2Buf, hbBuf, crackBuf = null, pulse = null, curves = {};
  var live = 0, liveType = 0, timer = null;
  var cue = null, dying = [], want = null, hbWant = 0;
  var hbBpm = 0, hbNext = 0, hbLast = -9, duck = false;
  var mix, over, plsG, brD, brW, brSD, brSW, brOn = false, air = null, hushEnd = 0, inten = 0.4;
  var duckD, duckS, drawn = null, drawTo = 0, tens = 0, meetN = 0, meetAt = -9, lastAt = {};
  var E0 = {}, H = -99, X = -98;
  var D1 = 36.708, D2 = 73.416, D3 = 146.83, D4 = 293.66;

  // ------------------------------------------------------------------ helpers
  function num(x, d) { return typeof x === 'number' && isFinite(x) ? x : d; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function fq(f) { return clamp(f, 8, 18000); }
  function rnd() { return Math.random(); }
  function st(n) { return Math.pow(2, n / 12); }
  function now() { return ctx.currentTime; }
  function nop() {}
  function kill(n) { try { n.disconnect(); } catch (e) {} }
  function srcEnd() { kill(this); }
  function quiet(p) { if (p && p.catch) p.catch(nop); }
  function gainNode(v, dst) { var g = ctx.createGain(); g.gain.value = v; if (dst) g.connect(dst); return g; }
  function biq(type, f, q, dst) {
    var b = ctx.createBiquadFilter();
    b.type = type; b.frequency.value = fq(f); b.Q.value = q || 0.7;   // (low/high-pass Q is in dB)
    if (dst) b.connect(dst);
    return b;
  }
  function setType(o, type) {
    if (type !== 'pulse') o.type = type;
    else if (pulse) o.setPeriodicWave(pulse);
    else o.type = 'square';
  }
  // 0 -> pk over `a` (exponential when x), optional hold, exponential fall to silence at t + d
  function env(p, t, a, d, pk, hold, x) {
    if (pk < 0.0002) pk = 0.0002;
    p.setValueAtTime(0.0001, t);
    if (x) p.exponentialRampToValueAtTime(pk, t + a); else p.linearRampToValueAtTime(pk, t + a);
    if (hold) p.setValueAtTime(pk, t + a + hold);
    p.exponentialRampToValueAtTime(0.0001, t + Math.max(d, a + (hold || 0) + 0.005));
  }

  // ------------------------------------------------------------------ voices
  // A voice owns its nodes and disconnects all of them when its last source ends.
  function voice(dst, vol, mus) {
    var v = { n: [], s: 0, o: mus ? dst : gainNode(vol, dst), m: mus, end: null };
    v.end = function () { if (--v.s <= 0 && v.n) vDone(v); };
    if (!mus) live++;
    return v;
  }
  function vDone(v) {
    for (var i = 0; i < v.n.length; i++) kill(v.n[i]);
    v.n = null;
    if (!v.m) { kill(v.o); live--; }
  }
  function track(v, s, t0, t1, off) {
    v.s++; v.n.push(s); s.onended = v.end;
    if (off === undefined) s.start(t0); else s.start(t0, off);
    s.stop(t1);
  }
  // o: { f1 glide target, gt glide time, a attack, s hold, x exp attack, c detune cents, d destination }
  function osc(v, type, f, t, dur, pk, o) {
    o = o || E0;
    var s = ctx.createOscillator(), g = ctx.createGain();
    setType(s, type);
    s.frequency.setValueAtTime(fq(f), t);
    if (o.f1) s.frequency.exponentialRampToValueAtTime(fq(o.f1), t + (o.gt || dur));
    if (o.c) s.detune.value = o.c;
    env(g.gain, t, o.a || 0.004, dur, pk, o.s, o.x);
    s.connect(g); g.connect(o.d || v.o); v.n.push(g);
    track(v, s, t, t + dur + 0.02);
    return s;
  }
  // o: { b brown, ft filter type, f, f1, gt, q, a, s, x, d }
  function noise(v, t, dur, pk, o) {
    var s = ctx.createBufferSource(), g = ctx.createGain(), len = dur + 0.03, fl = null;
    s.buffer = o.b ? brown : white;
    if (len > 1.8) s.loop = true;
    env(g.gain, t, o.a || 0.002, dur, pk, o.s, o.x);
    if (o.ft) {
      fl = biq(o.ft, o.f, o.q, g);
      if (o.f1) { fl.frequency.setValueAtTime(fq(o.f), t); fl.frequency.exponentialRampToValueAtTime(fq(o.f1), t + (o.gt || dur)); }
      s.connect(fl); v.n.push(fl);
    } else s.connect(g);
    g.connect(o.d || v.o); v.n.push(g);
    track(v, s, t, t + len, s.loop ? rnd() : rnd() * (1.9 - len));
    return fl;
  }
  // tremolo / ring-mod stage: returns the node to play into
  function trem(v, t, f, dur, depth, dst) {
    var g = gainNode(1 - depth, dst || v.o), l = ctx.createOscillator(), lg = gainNode(depth, g.gain);
    l.frequency.value = f; l.connect(lg); v.n.push(g, lg);
    track(v, l, t, t + dur);
    return g;
  }
  // steel: four inharmonic partials, each a square + triangle pair beating 12 cents apart
  var MP = [523, 784, 1178, 1661], MG = [1, 0.8, 0.65, 0.5];
  function metal(v, t, m, dur, pk, bend, dst) {
    var hp = biq('highpass', 300, 0.5, dst || v.o), i, f, d;
    v.n.push(hp);
    for (i = 0; i < 4; i++) {
      f = MP[i] * m; d = dur * (1 - i * 0.13);
      osc(v, 'square', f, t, d, pk * MG[i] * 0.13, { a: 0.005, c: -6, f1: bend ? f * bend : 0, gt: 0.3, d: hp });
      osc(v, 'triangle', f, t, d, pk * MG[i] * 0.3, { a: 0.005, c: 6, f1: bend ? f * bend : 0, gt: 0.3, d: hp });
    }
    osc(v, 'sine', 2637 * m, t, dur * 0.4, pk * 0.1, { d: hp });
    osc(v, 'sine', 3951 * m, t, dur * 0.3, pk * 0.07, { d: hp });
    noise(v, t, 0.012, pk * 0.5, { ft: 'highpass', f: 2500, d: hp });
  }
  // FM bell: sine carrier, modulator at 3.5x whose index collapses, plus the octave
  function fmBell(v, f, t, dur, pk, idx) {
    var c = osc(v, 'sine', f, t, dur, pk, { a: 0.003 }), m = ctx.createOscillator(), mg = ctx.createGain(), fm = fq(f * 3.5);
    m.frequency.value = fm;
    mg.gain.setValueAtTime(fm * idx, t);
    mg.gain.exponentialRampToValueAtTime(fm * 0.02, t + dur * 0.6);
    m.connect(mg); mg.connect(c.frequency); v.n.push(mg);
    track(v, m, t, t + dur + 0.02);
    osc(v, 'sine', f * 2, t, dur * 0.5, pk * 0.3, { a: 0.003 });
  }
  function laugh(v, t, p) {
    osc(v, 'triangle', 700 * p, t, 0.08, 0.9, { f1: 1100 * p, gt: 0.07 });
    osc(v, 'triangle', 1100 * p, t + 0.09, 0.09, 0.8, { f1: 700 * p, gt: 0.07 });
  }
  var CHIME = [880, 1174.66, 1396.91], RAR = { common: 1, uncommon: 2, rare: 3 };
  function chime(v, t, p, o) {
    var n = clamp((o.n || o.notes || RAR[o.rarity] || +o.rarity || 2) | 0, 1, 3), k, e;
    for (k = 0; k < n; k++) {
      for (e = 0; e < 3; e++) osc(v, 'triangle', CHIME[k] * p, t + k * 0.09 + e * 0.17, 0.5, 0.8 * Math.pow(0.3, e));
      osc(v, 'sine', CHIME[k] * p * 2, t + k * 0.09, 0.15, 0.15);
    }
    return n;
  }
  function lpTo(f, t, tc) { musLP.frequency.setTargetAtTime(f, t, tc); musSendLP.frequency.setTargetAtTime(f, t, tc); }

  // Everything out at `at` for `sec`, back with time constant `back`. `spare` leaves the over bus alone (the posture tone).
  // Overlapping calls join: the mix comes back once, when the last of them ends.
  function hush(at, sec, back, spare) {
    hushEnd = Math.max(hushEnd, at + sec);
    [mix, spare ? null : over].forEach(function (g) {
      if (!g) return;
      g.gain.cancelScheduledValues(at);
      g.gain.setTargetAtTime(0, at, 0.004); g.gain.setTargetAtTime(1, hushEnd, back);
    });
  }

  // The music alone steps aside: to `v` at `t`, back from `t + sec`. Only under the altar cues. A new call replaces the old one.
  function dip(t, v, down, sec, back) {
    [duckD, duckS].forEach(function (g) {
      g.gain.cancelScheduledValues(t);
      g.gain.setTargetAtTime(v, t, down); g.gain.setTargetAtTime(1, t + sec, back);
    });
  }
  // A blow lands. If a breath was drawn for it (sfx 'draw'), this is what ends the silence, however long the wind-up took.
  function lands(t, d, w) {
    if (drawn && drawTo > t) { drawn.gain.cancelScheduledValues(t); drawn.gain.setTargetAtTime(0, t, 0.008); }
    drawn = null; drawTo = 0;
    if (cue && cue.lay) dip(t, 1 - (1 - d[0]) * w, 0.004, d[1] * (0.6 + 0.4 * w), d[2]);
  }
  var DIP = { hit: [0.5, 0.11, 0.09], parry: [0.55, 0.09, 0.09], clash: [0.6, 0.07, 0.08], clash_s: [0.7, 0.06, 0.08], cut_big: [0.55, 0.11, 0.1], resist: [0.3, 0.13, 0.1], late: [0.45, 0.14, 0.12],
    unlearned: [0.35, 0.24, 0.2], guard_break: [0.4, 0.2, 0.15], final_blow: [0.12, 0.42, 0.45], posture: [0.1, 0.7, 0.5], thunder: [0.7, 0.2, 0.3] };
  // One blow, one sound: two callers on the same frame are one event (seconds within which a repeat is dropped).
  var ONCE = { parry: 0.012, clash: 0.012, draw: 0.3, deathblow: 0.1, final_blow: 0.012, posture: 0.1, guard_break: 0.012, resist: 0.05, unlearned: 0.05, clank: 0.012, wheel_arm: 0.012, swing: 0.012, toll: 1.2 };
  // Blade on blade climbs D minor pentatonic: a flurry goes up a step a blow, and starts higher the higher the tension.
  var CLIMB = [0, 3, 5, 7, 10, 12, 15, 17, 19], LEAN = [0, 0, 1, 3];
  function climb(t, name) {
    var k = LEAN[tens];
    if (name === 'clash' || name === 'parry') { meetN = t - meetAt < 0.3 ? Math.min(meetN + 1, 5) : 0; meetAt = t; k = (name === 'clash' ? k : 0) + meetN; }
    return st(CLIMB[k]);
  }

  // ------------------------------------------------------------------ SFX
  var S = Object.create(null), M = Object.create(null);
  function def(name, bus, trim, crit, fn) { S[name] = fn; M[name] = [bus, trim, crit]; }

  def('tick', 1, 0.13, 0, function (v, t, p) {
    osc(v, 'triangle', 880 * p, t, 0.04, 0.9);
    osc(v, 'square', 1760 * p, t, 0.014, 0.1);
  });
  def('select', 1, 0.16, 0, function (v, t, p) {
    osc(v, 'triangle', 660 * p, t, 0.06, 0.8); osc(v, 'square', 660 * p, t, 0.04, 0.1);
    osc(v, 'triangle', 990 * p, t + 0.045, 0.09, 0.8); osc(v, 'square', 990 * p, t + 0.045, 0.04, 0.1);
  });
  def('back', 1, 0.16, 0, function (v, t, p) {
    osc(v, 'triangle', 440 * p, t, 0.11, 0.8, { f1: 330 * p, gt: 0.07 });
    osc(v, 'square', 440 * p, t, 0.07, 0.1, { f1: 330 * p, gt: 0.07 });
  });
  def('seal', 1, 0.5, 0, function (v, t, p) {            // wax stamp
    noise(v, t, 0.1, 1.8, { ft: 'bandpass', f: 1200 * p, f1: 700 * p, q: 0.9 });   // the part a phone can play
    noise(v, t, 0.04, 1.6, { ft: 'bandpass', f: 300 * p, q: 4 });
    osc(v, 'sine', 90 * p, t, 0.16, 1, { f1: 50 * p, gt: 0.12 });
    osc(v, 'triangle', 180 * p, t, 0.12, 0.3, { f1: 100 * p, gt: 0.1 });
  });
  def('crack', 2, 0.3, 0, function (v, t, p) {
    noise(v, t, 0.012, 1, { ft: 'highpass', f: 6000 * p });
    noise(v, t + 0.04, 0.012, 0.8, { ft: 'highpass', f: 6000 * p });
    noise(v, t + 0.09, 0.014, 1, { ft: 'highpass', f: 6000 * p });
    osc(v, 'sine', 2400 * p, t, 0.12, 0.35);
  });
  def('whoosh_s', 1, 0.8, 0, function (v, t, p) {
    noise(v, t, 0.16, 1.6, { ft: 'bandpass', f: 400 * p, f1: 2400 * p, gt: 0.14, q: 1.5, a: 0.02 });
  });
  def('whoosh_f', 1, 0.6, 0, function (v, t, p) {
    var d = v.o, fl;
    if (ctx.createStereoPanner) {                        // slight stereo wobble
      d = ctx.createStereoPanner(); d.connect(v.o); v.n.push(d);
      d.pan.setValueAtTime(-0.5, t); d.pan.linearRampToValueAtTime(0.5, t + 0.09); d.pan.linearRampToValueAtTime(-0.3, t + 0.2);
    }
    fl = noise(v, t, 0.21, 1.4, { ft: 'bandpass', f: 2000 * p, f1: 500 * p, gt: 0.09, q: 1.8, a: 0.025, d: d });
    fl.frequency.exponentialRampToValueAtTime(fq(1800 * p), t + 0.18);
  });
  def('guard_up', 1, 0.36, 0, function (v, t, p) {
    osc(v, 'triangle', 147 * p, t, 0.16, 0.9, { a: 0.01 });
    osc(v, 'triangle', 294 * p, t, 0.12, 0.3, { a: 0.01 });
    osc(v, 'triangle', 588 * p, t, 0.18, 0.6, { a: 0.008 });
    noise(v, t, 0.06, 0.5, { ft: 'bandpass', f: 1300 * p, q: 1.2, a: 0.006 });
    noise(v, t, 0.11, 0.8, { b: 1, ft: 'lowpass', f: 600 * p, a: 0.01 });
  });
  // { dmg } makes it heavier: lower, longer, more floor under it. Without it, a pitch below 1 says the same thing.
  def('hit', 1, 0.43, 1, function (v, t, p, o) {
    var w = o.dmg > 0 ? clamp((o.dmg - 1) / 5, 0, 1) : clamp((1 - p) * 1.6, 0, 1), k = 1 + 0.3 * w;
    if (o.dmg > 0) p *= 1.06 - 0.34 * w;
    noise(v, t, 0.009, 1.1, { ft: 'highpass', f: 3600, a: 0.0008 });                          // the edge arriving
    osc(v, 'sine', 120 * p, t + 0.006, 0.22 + 0.24 * w, 0.75 + 0.6 * w, { f1: 45 * p, gt: 0.14 + 0.08 * w, a: 0.008 });
    osc(v, 'triangle', 620 * p, t, 0.36, 1.15 * k, { f1: 210 * p, gt: 0.32, a: 0.003 });      // the body
    osc(v, 'triangle', 415 * p, t + 0.012, 0.26, 0.5 * k, { f1: 150 * p, gt: 0.16, a: 0.003 });
    noise(v, t, 0.17, 1.9, { ft: 'bandpass', f: 1500 * p, f1: 650 * p, q: 0.8, a: 0.003 });    // the bite
    noise(v, t + 0.035, 0.2 + 0.18 * w, 1 + 0.3 * w, { ft: 'bandpass', f: 700 * p, f1: 350 * p, q: 0.8, a: 0.01 }); // and what gives way after it
    if (w > 0.3) {                                         // a heavy one goes on into the floor, and the steel sings after it
      noise(v, t + 0.05, 0.75, 1.1 * w, { b: 1, ft: 'lowpass', f: 330, a: 0.03 });
      osc(v, 'triangle', 73.42, t + 0.03, 0.6, 0.5 * w, { a: 0.02 });
      osc(v, 'sine', 1174.66, t + 0.02, 0.9, 0.09 * w, { a: 0.01 }); osc(v, 'sine', 1181, t + 0.02, 0.8, 0.07 * w, { a: 0.01 });
    }
  });
  def('clang', 2, 0.44, 1, function (v, t, p) { metal(v, t, p, 0.55, 1); });
  def('clash_s', 2, 0.38, 0, function (v, t, p) {        // bind: two strikes, the second shimmering
    metal(v, t, 0.8 * p, 0.3, 0.8);
    metal(v, t + 0.06, 0.8 * p, 0.7, 0.9, 0, trem(v, t, 30, 0.85, 0.5));
  });
  def('clash_g', 1, 0.4, 0, function (v, t, p) {         // standoff: no transient
    osc(v, 'triangle', 98 * p, t, 0.3, 1, { a: 0.03 });
    osc(v, 'triangle', 196 * p, t, 0.24, 0.35, { a: 0.03 });
    noise(v, t, 0.22, 0.8, { b: 1, ft: 'lowpass', f: 600 * p, a: 0.03 });
  });
  def('clash_f', 2, 0.22, 0, function (v, t, p) { laugh(v, t, p); });
  def('guard_break', 2, 0.5, 1, function (v, t, p) {
    metal(v, t, p, 0.6, 1, 0.7);
    noise(v, t, 0.45, 1.1, { ft: 'lowpass', f: 3000 * p, f1: 500 * p, gt: 0.4, a: 0.004 });
    osc(v, 'sine', 55 * p, t, 0.5, 1, { f1: 38 * p, gt: 0.4 });
    osc(v, 'triangle', 110 * p, t, 0.35, 0.5, { f1: 76 * p, gt: 0.3 });
  });
  def('bell', 3, 0.3, 1, function (v, t, p) { fmBell(v, 392 * p, t, 0.45, 0.8, 2); });
  def('deathblow', 2, 0.5, 1, function (v, t, p) {       // inhale, then the stab
    var lp = biq('lowpass', 240 * p, 3, v.o), t2 = t + 0.6;
    v.n.push(lp);
    noise(v, t, 0.64, 1.2, { ft: 'bandpass', f: 300 * p, f1: 1600 * p, gt: 0.6, q: 0.8, a: 0.6, x: 1 });
    osc(v, 'sawtooth', 49 * p, t2, 0.8, 1, { a: 0.005, d: lp });
    osc(v, 'sawtooth', 98 * p, t2, 0.6, 0.5, { a: 0.005, d: lp });
    osc(v, 'triangle', 98 * p, t2, 0.5, 0.3, { a: 0.005 });
  });
  // Fired on contact, so the recipe's pre-swell cannot lead it: the music drops under a 400 Hz
  // low-pass at the blow and the noise becomes the air rushing back in afterwards.
  def('final_blow', 1, 0.36, 1, function (v, t, p) {
    musLP.frequency.cancelScheduledValues(t); musSendLP.frequency.cancelScheduledValues(t);   // blows in a row share one dip
    lpTo(400, t, 0.015); lpTo(18000, t + 0.8, 0.4);
    metal(v, t, 0.75 * p, 2.4, 1.35);
    metal(v, t + 0.012, 1.5 * p, 1.4, 0.65);
    noise(v, t, 0.45, 1.7, { ft: 'bandpass', f: 1700 * p, f1: 600 * p, q: 0.7 });
    osc(v, 'triangle', 620 * p, t, 0.8, 1.1, { f1: 190 * p, gt: 0.5, a: 0.003 });
    noise(v, t + 0.02, 0.9, 0.35, { ft: 'bandpass', f: 2400 * p, f1: 500 * p, gt: 0.8, q: 0.7, a: 0.03 });
    osc(v, 'sine', 80 * p, t + 0.015, 0.6, 0.6, { f1: 40 * p, gt: 0.4, a: 0.012 });   // just behind the edge, so the two do not stack
    osc(v, 'triangle', 160 * p, t + 0.01, 0.5, 0.4, { f1: 80 * p, gt: 0.4 });
  });
  def('heal', 3, 0.24, 0, function (v, t, p) {
    osc(v, 'sine', 293.66 * p, t, 0.5, 0.35, { a: 0.08 });
    osc(v, 'sine', 440 * p, t, 0.5, 0.25, { a: 0.08 });
    osc(v, 'triangle', 587.33 * p, t, 0.3, 0.7);
    osc(v, 'triangle', 698.46 * p, t + 0.06, 0.3, 0.7);
    osc(v, 'triangle', 880 * p, t + 0.12, 0.4, 0.7);
  });
  def('boon', 3, 0.22, 0, function (v, t, p, o) { chime(v, t, p, o); });
  def('rival_draft', 3, 0.22, 0, function (v, t, p, o) {
    laugh(v, t + 0.3 + 0.09 * chime(v, t, p * 0.7071, o), p * 0.8);
  });
  def('you_died', 3, 0.4, 1, function (v, t, p) {
    var lp = biq('lowpass', 600 * p, 1, v.o);
    v.n.push(lp);
    osc(v, 'sawtooth', 73.42 * p, t, 3.3, 0.5, { a: 0.3, s: 1, c: -5, d: lp });
    osc(v, 'sawtooth', 110 * p, t, 3.3, 0.4, { a: 0.3, s: 1, c: 4, d: lp });
    osc(v, 'sawtooth', 146.83 * p, t, 3.3, 0.4, { a: 0.3, s: 1, c: -3, d: lp });
    osc(v, 'sawtooth', 155.56 * p, t + 1, 2.3, 0.35, { a: 0.4, s: 0.2, d: lp });   // the E flat arrives late
  });
  def('phase2', 2, 0.5, 1, function (v, t, p) {
    var k, t2 = t + 0.5, bp = biq('bandpass', 200 * p, 8, trem(v, t2, 14, 1, 0.4));
    for (k = 0; k < 12; k++) osc(v, 'sine', (2000 + rnd() * 4000) * p, t + rnd() * 0.5, 0.03 + rnd() * 0.06, 0.2 + rnd() * 0.3, { a: 0.002 });
    noise(v, t, 0.6, 1, { ft: 'lowpass', f: 5000 * p, f1: 400 * p, gt: 0.5, a: 0.003 });
    osc(v, 'sine', 80 * p, t, 1, 1, { f1: 36 * p, gt: 0.6 });
    osc(v, 'triangle', 120 * p, t, 0.7, 0.4, { f1: 60 * p, gt: 0.5 });
    v.n.push(bp);                                         // what is under the mask
    bp.frequency.setValueAtTime(fq(200 * p), t2);
    bp.frequency.exponentialRampToValueAtTime(fq(3000 * p), t2 + 0.9);
    osc(v, 'sawtooth', 55 * p, t2, 0.95, 2, { a: 0.05, s: 0.6, d: bp });
    osc(v, 'sawtooth', 110.6 * p, t2, 0.95, 1.2, { a: 0.05, s: 0.6, d: bp });
  });
  def('unlock', 3, 0.22, 0, function (v, t, p) {
    var f = [293.66, 440, 587.33, 698.46], k;
    for (k = 0; k < 4; k++) osc(v, 'triangle', f[k] * p, t + k * 0.1, k === 3 ? 0.5 : 0.25, 0.7);
    noise(v, t, 0.5, 0.25, { ft: 'highpass', f: 5000, a: 0.12 });
  });
  def('step', 1, 0.38, 0, function (v, t, p) {
    noise(v, t, 0.05, 0.9, { b: 1, ft: 'lowpass', f: 500 * p });
    osc(v, 'sine', 70 * p, t, 0.05, 0.9);
    osc(v, 'triangle', 330 * p, t, 0.06, 0.45, { f1: 170 * p });
    noise(v, t, 0.08, 1.7, { ft: 'bandpass', f: 1000 * p, f1: 600 * p, q: 0.9 });   // the sole on the stone
  });
  def('ember', 1, 0.14, 0, function (v, t, p) {
    noise(v, t, 0.01 + rnd() * 0.03, 0.4 + rnd() * 1.2, { ft: 'bandpass', f: (1000 + rnd() * 3000) * p, q: 2 });
  });
  // ---- the seventh fight. Tuned to D, so a flurry lands inside the music.
  // parry: a struck blade as a free bar (1 : 1.5 : 2.76 : 4.07 : 5.43), each mode a beating pair, over a short dark knock
  var BAR = [1, 1.504, 2.76, 4.07, 5.43], BAG = [1, 0.5, 0.55, 0.3, 0.18];
  function blade(v, t, f, dur, pk, n) {
    for (var i = 0; i < n; i++) {
      osc(v, 'sine', f * BAR[i], t, dur * (1 - i * 0.15), pk * BAG[i], { a: 0.0015 });
      osc(v, 'sine', f * BAR[i] * 1.0032, t, dur * (0.85 - i * 0.13), pk * BAG[i] * 0.6, { a: 0.0015 });
    }
    noise(v, t, 0.014, pk * 1.6, { ft: 'highpass', f: 4200, a: 0.001 });
  }
  // clash: two edges meeting and neither giving. Short, hard and rough where the parry is one clear bar
  def('clash', 2, 0.56, 1, function (v, t, p) {
    noise(v, t, 0.01, 1.5, { ft: 'highpass', f: 3000, a: 0.0008 });
    metal(v, t, 1.1225 * p, 0.42, 1);                      // D and A
    metal(v, t + 0.018, 1.19 * p, 0.2, 0.4);               // the other blade, a semitone off
    noise(v, t, 0.09, 1.3, { ft: 'bandpass', f: 2300 * p, f1: 1500 * p, q: 1.4, a: 0.001 });
    osc(v, 'triangle', 293.66 * p, t, 0.11, 0.7, { f1: 196 * p, gt: 0.08, a: 0.002 });
    osc(v, 'sine', 165, t, 0.09, 0.6, { f1: 90, gt: 0.06, a: 0.002 });
  });
  // the breath before a blow that ends something. The music sinks almost to nothing and stays there until a blow lands, { sec } at most (1.3)
  def('draw', 2, 0.5, 1, function (v, t, p, o) {
    var d = clamp(num(o.sec, 1.3), 0.2, 4);
    noise(v, t, 0.5, 0.75, { ft: 'bandpass', f: 320 * p, f1: 1500 * p, gt: 0.42, q: 0.8, a: 0.4, x: 1 });
    osc(v, 'sine', 1174.66, t + 0.1, d, 0.035, { a: 0.3, s: Math.max(0, d - 0.6) }); osc(v, 'sine', 1181.5, t + 0.1, d, 0.025, { a: 0.3, s: Math.max(0, d - 0.6) });
    drawn = v.o; drawTo = t + d + 0.15;
    if (cue && cue.lay) dip(t, 0.05, 0.05, d, 0.35);
  });
  // a blade on its way: loudest { sec } seconds from now, when it arrives
  def('swing', 1, 0.62, 0, function (v, t, p, o) {
    var d = clamp(num(o.sec, 0.08), 0.03, 0.4);
    noise(v, t, d + 0.07, 1.5, { ft: 'bandpass', f: 480 * p, f1: 2900 * p, gt: d, q: 1.4, a: d, x: 1 });
  });
  def('parry', 2, 0.4, 1, function (v, t, p) {
    blade(v, t, 1174.66 * p, 1.5, 0.55, 5);
    osc(v, 'triangle', 587.33 * p, t, 0.32, 0.4, { a: 0.002 });
    osc(v, 'sine', 210, t, 0.1, 0.8, { f1: 105, gt: 0.07, a: 0.002 });
  });
  def('lock', 2, 0.4, 1, function (v, t, p) {             // two edges leaning on each other, the pitch creeping up
    var g = trem(v, t, 23, 1.05, 0.45), h = trem(v, t, 41, 1.05, 0.3, g);
    noise(v, t, 0.95, 2.4, { ft: 'bandpass', f: 1900 * p, f1: 3300 * p, gt: 0.9, q: 7, a: 0.05, s: 0.6, d: h });
    noise(v, t, 0.95, 1.6, { ft: 'bandpass', f: 740 * p, f1: 980 * p, gt: 0.9, q: 6, a: 0.05, s: 0.6, d: g });
    osc(v, 'sawtooth', 146.83 * p, t, 0.9, 0.16, { f1: 174.6 * p, a: 0.06, s: 0.5, d: h });
    osc(v, 'sine', 1244.5 * p, t, 0.9, 0.16, { f1: 1396.9 * p, a: 0.1, s: 0.5, d: g });
    blade(v, t, 880 * p, 0.35, 0.3, 2);
  });
  def('cut_big', 2, 0.42, 1, function (v, t, p) {          // it is through him already: the blow first, the air closing after it
    noise(v, t, 0.012, 1.4, { ft: 'highpass', f: 3200, a: 0.0008 });
    noise(v, t, 0.5, 1.5, { ft: 'bandpass', f: 5200 * p, f1: 600 * p, gt: 0.36, q: 0.9, a: 0.002 });
    metal(v, t, 1.35 * p, 0.4, 0.5, 0.8);
    osc(v, 'sine', 130 * p, t, 0.4, 1.1, { f1: 40 * p, gt: 0.2, a: 0.003 });
    osc(v, 'triangle', 220 * p, t, 0.2, 0.55, { f1: 80 * p, gt: 0.12, a: 0.003 });
  });
  def('dash', 1, 0.42, 0, function (v, t, p) {
    noise(v, t, 0.2, 1.7, { ft: 'bandpass', f: 700 * p, f1: 2600 * p, gt: 0.08, q: 1.1, a: 0.012 });
    noise(v, t + 0.05, 0.16, 0.7, { ft: 'bandpass', f: 2200 * p, f1: 500 * p, gt: 0.14, q: 1.4, a: 0.02 });
    osc(v, 'sine', 95 * p, t, 0.07, 0.6, { f1: 55 * p, gt: 0.06 });
  });
  def('leap', 1, 0.42, 0, function (v, t, p) {
    osc(v, 'sine', 90 * p, t, 0.1, 0.9, { f1: 48 * p, gt: 0.08 });
    noise(v, t, 0.07, 0.8, { b: 1, ft: 'lowpass', f: 700 * p });
    noise(v, t + 0.02, 0.42, 1.1, { ft: 'bandpass', f: 350 * p, f1: 1900 * p, gt: 0.36, q: 1.6, a: 0.1 });
  });
  def('land', 1, 0.5, 0, function (v, t, p) {
    osc(v, 'sine', 105 * p, t, 0.26, 1, { f1: 38 * p, gt: 0.14, a: 0.002 });
    osc(v, 'triangle', 180 * p, t, 0.12, 0.45, { f1: 70 * p, gt: 0.1, a: 0.002 });
    noise(v, t, 0.14, 0.9, { ft: 'lowpass', f: 1100 * p, f1: 300 * p, gt: 0.12 });
    noise(v, t + 0.07, 0.22, 0.1, { ft: 'highpass', f: 3000, a: 0.02 });   // grit settling
  });
  def('splash', 2, 0.34, 0, function (v, t, p) {
    noise(v, t, 0.3, 1.1, { ft: 'bandpass', f: 1500 * p, f1: 500 * p, gt: 0.24, q: 0.8, a: 0.008 });
    noise(v, t + 0.05, 0.4, 0.35, { ft: 'highpass', f: 3500 * p, a: 0.05 });
    for (var k = 0, f; k < 5; k++) { f = (600 + rnd() * 900) * p; osc(v, 'sine', f, t + 0.1 + k * 0.07 + rnd() * 0.04, 0.06, 0.3, { f1: f * 1.9, gt: 0.05 }); }
  });
  def('thunder', 2, 0.52, 1, function (v, t, p) {
    noise(v, t, 0.09, 1.1, { ft: 'highpass', f: 1800 * p });
    noise(v, t + 0.05, 0.4, 1.1, { ft: 'lowpass', f: 4200 * p, f1: 350 * p, gt: 0.35 });
    noise(v, t + 0.08, 1.1, 1.3, { b: 1, ft: 'lowpass', f: 420 * p, a: 0.03 });
    noise(v, t + 0.55, 1.2, 1.1, { b: 1, ft: 'lowpass', f: 300 * p, a: 0.25 });
    noise(v, t + 1.2, 1.7, 0.8, { b: 1, ft: 'lowpass', f: 220 * p, a: 0.35 });
    osc(v, 'sine', 62 * p, t + 0.05, 1, 0.7, { f1: 34 * p, gt: 0.8 });
  });
  def('glass_storm', 2, 0.42, 1, function (v, t, p) {      // the rose window goes, and the weather comes in through it
    var k, f, u;
    noise(v, t, 0.06, 1.6, { ft: 'highpass', f: 2500 * p, a: 0.001 });
    noise(v, t, 0.9, 1, { ft: 'highpass', f: 5000 * p, f1: 2600 * p, gt: 0.7, a: 0.003 });
    noise(v, t + 0.15, 1.9, 0.9, { ft: 'bandpass', f: 300, f1: 900, gt: 1.2, q: 0.7, a: 0.7 });
    osc(v, 'sine', 90 * p, t, 0.7, 1, { f1: 36 * p, gt: 0.4, a: 0.003 });
    osc(v, 'triangle', 160 * p, t, 0.35, 0.5, { f1: 70 * p, gt: 0.3, a: 0.003 });
    for (k = 0; k < 20; k++) {                             // shards, thinning and rising as the small ones land last
      u = k / 20; f = (1700 + u * 2600 + rnd() * 2200) * p;
      osc(v, 'sine', f, t + 0.03 + u * u * 1.3 + rnd() * 0.05, 0.07 + rnd() * 0.16, 0.34 - u * 0.2, { a: 0.0015 });
    }
  });
  def('posture', 2, 0.6, 1, function (v, t, p, o) {        // the crack, nothing at all, then one clear tone
    var g = gainNode(0.19 * clamp(num(o.vol, 1), 0, 4), B[4]), u = t + 0.62, k;
    v.n.push(g);
    noise(v, t, 0.02, 1.8, { ft: 'highpass', f: 2200, a: 0.001 });
    noise(v, t + 0.035, 0.03, 1.2, { ft: 'bandpass', f: 1400 * p, q: 1 });
    noise(v, t + 0.045, 0.3, 1.5, { ft: 'lowpass', f: 2600 * p, f1: 200 * p, gt: 0.14 });
    osc(v, 'sine', 170 * p, t, 0.35, 1.2, { f1: 34 * p, gt: 0.15, a: 0.002 });
    osc(v, 'triangle', 260 * p, t + 0.035, 0.15, 0.7, { f1: 70 * p, gt: 0.12, a: 0.002 });
    hush(t + 0.17, 0.45, 0.22, 1);
    for (k = 0; k < 3; k++) {
      osc(v, 'sine', [293.66, 440, 1174.66][k] * p, u, 2.2 - k * 0.4, [0.8, 0.45, 0.22][k], { a: 0.012, d: g });
      osc(v, 'sine', [294.9, 441.4, 1178][k] * p, u, 1.9 - k * 0.4, [0.5, 0.3, 0.12][k], { a: 0.012, d: g });
    }
    osc(v, 'triangle', 73.42 * p, u, 1.4, 0.7, { a: 0.02, d: g });
  });
  def('string', 1, 0.38, 0, function (v, t, p) {            // three blows sealed: D, F, A
    for (var k = 0, m, u; k < 3; k++) {
      m = [1, 1.189, 1.498][k] * p; u = t + k * 0.13;
      noise(v, u, 0.04, 1.5, { ft: 'bandpass', f: 320 * m, q: 4 });
      osc(v, 'sine', 98 * m, u, 0.14, 0.9, { f1: 55 * m, gt: 0.1 });
      osc(v, 'triangle', 293.66 * m, u, 0.13 + k * 0.06, 0.35);
    }
  });
  function verdict(v, t, a, b, c, p, fall) {
    var k, f = [a, b, c];
    for (k = 0; k < 3; k++) osc(v, 'triangle', f[k] * p, t + (k ? 0.05 : 0), 0.42, [0.7, 0.6, 0.18][k], { f1: fall ? f[k] * p * fall : 0, gt: 0.3 });
  }
  def('lie', 3, 0.2, 0, function (v, t, p) { verdict(v, t, 880, 932.33, 1244.5, p, 0.93); });    // a semitone that sags
  def('truth', 3, 0.2, 0, function (v, t, p) { verdict(v, t, 880, 1174.66, 2349.3, p, 0); });    // the same bell, a clean fourth
  function brass(v, t, f, f1, dur, pk) {
    var lp = biq('lowpass', 500, 4, v.o);
    v.n.push(lp);
    lp.frequency.setValueAtTime(500, t); lp.frequency.linearRampToValueAtTime(2600, t + 0.07); lp.frequency.exponentialRampToValueAtTime(400, t + dur);
    osc(v, 'sawtooth', f, t, dur, pk, { f1: f1, gt: dur * 0.8, a: 0.03, s: dur * 0.3, c: -8, d: lp });
    osc(v, 'sawtooth', f * 1.5, t, dur, pk * 0.7, { f1: f1 * 1.5, gt: dur * 0.8, a: 0.03, s: dur * 0.3, c: 8, d: lp });
  }
  function paper(v, t, dur, pk, f, f1) {
    noise(v, t, dur, pk, { ft: 'bandpass', f: f, f1: f1, q: 1.3, a: 0.01, s: dur * 0.5, d: trem(v, t, 62, dur + 0.05, 0.48) });
  }
  def('steal', 2, 0.34, 1, function (v, t, p) {
    noise(v, t, 0.1, 1.5, { ft: 'bandpass', f: 1500 * p, f1: 7000 * p, gt: 0.06, q: 1.2, a: 0.02 });
    metal(v, t + 0.05, 1.5 * p, 0.25, 0.4);
    paper(v, t + 0.06, 0.3, 2, 2600 * p, 4800 * p);
    brass(v, t + 0.14, 233.08 * p, 146.83 * p, 0.6, 0.5);  // it falls away with him
  });
  def('give_back', 2, 0.28, 1, function (v, t, p) {
    paper(v, t, 0.16, 1.7, 4600 * p, 2400 * p);
    brass(v, t + 0.06, 146.83 * p, 220 * p, 0.45, 0.45);
    blade(v, t + 0.3, 880 * p, 0.7, 0.4, 3);          // it is back in your hand
    osc(v, 'sine', 120 * p, t + 0.3, 0.14, 0.9, { f1: 60 * p, gt: 0.1 });
  });
  def('screen_cut', 2, 0.55, 1, function (v, t, p) {       // the whole mix is what gets cut, this sound included
    noise(v, t, 0.16, 2, { ft: 'bandpass', f: 900 * p, f1: 9000 * p, gt: 0.1, q: 0.9, a: 0.03, x: 1 });
    blade(v, t + 0.05, 1567.98 * p, 1.2, 0.5, 4);
    metal(v, t + 0.05, 2 * p, 0.8, 0.5);
    osc(v, 'sine', 150 * p, t + 0.05, 0.3, 1, { f1: 45 * p, gt: 0.12, a: 0.002 });
    hush(t + 0.2, 0.4, 0.012);
  });
  def('mask_off', 2, 0.32, 1, function (v, t, p) {         // porcelain gives, a breath nobody has drawn for years, a face
    noise(v, t, 0.012, 1.3, { ft: 'highpass', f: 3500 });
    noise(v, t + 0.07, 0.012, 0.9, { ft: 'highpass', f: 4500 });
    osc(v, 'triangle', 1480 * p, t, 0.07, 0.5); osc(v, 'triangle', 1108 * p, t + 0.07, 0.1, 0.5);
    noise(v, t + 0.18, 0.95, 1, { ft: 'bandpass', f: 1500 * p, f1: 380 * p, gt: 0.8, q: 1.3, a: 0.28 });
    osc(v, 'triangle', 146.83 * p, t + 0.45, 1.5, 0.5, { a: 0.4 }); osc(v, 'triangle', 155.56 * p, t + 0.45, 0.9, 0.3, { a: 0.35 });
    osc(v, 'sine', 587.33 * p, t + 0.75, 1.3, 0.25, { a: 0.25 });
  });
  def('mind', 3, 0.2, 0, function (v, t, p) {
    noise(v, t, 0.01, 0.9, { ft: 'bandpass', f: 2600 * p, q: 2 });
    osc(v, 'sine', 740 * p, t, 0.1, 0.6, { f1: 1174.66 * p, gt: 0.05, a: 0.006 });
    osc(v, 'triangle', 220 * p, t, 0.05, 0.5);
  });
  def('bow', 3, 0.16, 0, function (v, t, p) {              // cloth, a knee, and one bowed fifth
    noise(v, t, 0.4, 0.7, { ft: 'bandpass', f: 900 * p, f1: 350 * p, gt: 0.35, q: 0.9, a: 0.12 });
    osc(v, 'sine', 80 * p, t + 0.34, 0.12, 0.8, { f1: 50 * p, gt: 0.1 });
    osc(v, 'triangle', 146.83 * p, t + 0.25, 1.7, 0.6, { a: 0.4, s: 0.2 }); osc(v, 'triangle', 220 * p, t + 0.35, 1.6, 0.4, { a: 0.4, s: 0.2, c: 5 });
    osc(v, 'sine', 587.33 * p, t + 0.45, 1.4, 0.16, { a: 0.35 });
  });
  // ---- section 4: the wheel, the toll, the wager, the late mirror.
  // A great bell: hum, prime, minor tierce, quint, nominal and up, each a beating pair. On D it spells D F A by itself.
  var GB = [0.5, 1, 1.2, 1.5, 2, 2.4, 3.01, 4.17, 5.43], GA = [0.75, 0.6, 0.75, 0.4, 0.8, 0.4, 0.35, 0.2, 0.13];
  function great(v, t, f, dur, pk, n) {
    for (var i = 0, d; i < n; i++) {
      d = dur * [1, 0.8, 0.75, 0.5, 0.55, 0.32, 0.28, 0.18, 0.12][i];
      osc(v, 'sine', f * GB[i], t, d, pk * GA[i], { a: 0.004 });
      osc(v, 'sine', f * GB[i] * (1 + 0.0016 * (1 + i % 3)) + 0.25, t, d * 0.9, pk * GA[i] * 0.5, { a: 0.006 });
    }
  }
  def('toll', 3, 0.34, 1, function (v, t, p) {             // the bell at zero
    great(v, t, 146.83 * p, 6.5, 0.62, 9);
    noise(v, t, 0.05, 1.4, { ft: 'bandpass', f: 1700 * p, q: 0.8, a: 0.001 });
    noise(v, t, 0.5, 0.9, { ft: 'lowpass', f: 900 * p, f1: 120, gt: 0.3 });
    osc(v, 'sine', 110 * p, t, 1.1, 1.1, { f1: 36.7 * p, gt: 0.22, a: 0.002 });
    osc(v, 'triangle', 311.13 * p, t, 1.8, 0.16, { a: 0.004 });   // the flat second, dying inside it
  });
  def('bell_far', 3, 0.2, 0, function (v, t, p) {          // the same bell when it only swings: no blow in it, half its partials, gone in 2 s
    great(v, t, 146.83 * p, 2.4, 0.5, 5);
    noise(v, t, 0.06, 0.4, { ft: 'bandpass', f: 900 * p, q: 0.8, a: 0.004 });
  });
  def('tick_low', 1, 0.42, 0, function (v, t, p) {         // the count drops by one: an escapement the size of a door
    osc(v, 'sine', 146.83 * p, t, 0.13, 0.9, { f1: 73.4 * p, gt: 0.05, a: 0.001 });
    osc(v, 'triangle', 440 * p, t, 0.05, 0.4, { a: 0.001 });
    noise(v, t, 0.018, 1.2, { ft: 'bandpass', f: 1900 * p, q: 2.5, a: 0.001 });
    noise(v, t + 0.085, 0.014, 0.6, { ft: 'bandpass', f: 1300 * p, q: 3, a: 0.001 });
    osc(v, 'triangle', 311 * p, t + 0.085, 0.05, 0.25, { a: 0.001 });
  });
  // struck iron: a thick bar's modes, low, uneven and quickly dead
  function iron(v, t, f, dur, pk, n) {
    var k = [1, 1.83, 2.71, 3.94, 5.37, 7.2], g = [0.7, 1, 0.75, 0.6, 0.35, 0.2], i;
    for (i = 0; i < n; i++) {
      osc(v, 'triangle', f * k[i], t, dur * (1 - i * 0.12), pk * g[i] * 0.5, { a: 0.0015 });
      osc(v, 'sine', f * k[i] * 1.011, t, dur * (0.9 - i * 0.12), pk * g[i] * 0.4, { a: 0.0015 });
    }
    noise(v, t, 0.02, pk * 1.4, { ft: 'bandpass', f: 2400, q: 0.8, a: 0.001 });
  }
  def('clank', 2, 0.42, 1, function (v, t, p) {            // the wheel turns one blade: it drops on the frame it is called, drags, settles
    iron(v, t, 196 * p, 0.62, 0.62, 6);
    osc(v, 'sine', 105 * p, t, 0.3, 1, { f1: 44 * p, gt: 0.13, a: 0.002 });
    noise(v, t, 0.12, 0.8, { ft: 'lowpass', f: 700 * p });
    noise(v, t + 0.05, 0.1, 0.6, { ft: 'bandpass', f: 900 * p, f1: 520 * p, gt: 0.09, q: 5, a: 0.02, d: trem(v, t + 0.05, 47, 0.14, 0.45) });
    iron(v, t + 0.145, 233 * p, 0.2, 0.22, 4);
  });
  def('wheel_arm', 2, 0.36, 1, function (v, t, p) {        // a blade runs home into its socket, and stays. The flight before it is a whoosh of its own
    iron(v, t, 262 * p, 0.3, 0.6, 5);
    osc(v, 'sine', 130 * p, t, 0.2, 1, { f1: 55 * p, gt: 0.09, a: 0.002 });
    noise(v, t, 0.07, 0.9, { ft: 'bandpass', f: 5200 * p, f1: 1500 * p, gt: 0.06, q: 2, a: 0.001 });
    blade(v, t + 0.01, 880 * p, 1.1, 0.26, 3);
  });
  def('resist', 1, 0.72, 1, function (v, t, p) {           // the blow he has learned: a slammed door. All weight, no ring, no reverb
    osc(v, 'sine', 150 * p, t, 0.16, 1.1, { f1: 58 * p, gt: 0.08, a: 0.002 });
    osc(v, 'triangle', 311 * p, t, 0.1, 1.1, { f1: 185 * p, gt: 0.07, a: 0.0015 });
    osc(v, 'square', 415 * p, t, 0.07, 0.42, { a: 0.001 }); osc(v, 'square', 587 * p, t, 0.05, 0.3, { a: 0.001 });
    noise(v, t, 0.075, 2.6, { ft: 'bandpass', f: 720 * p, q: 1.1, a: 0.001 });
    noise(v, t, 0.03, 1.5, { ft: 'bandpass', f: 2100 * p, q: 1.2, a: 0.0008 });
    noise(v, t + 0.05, 0.16, 0.5, { b: 1, ft: 'lowpass', f: 420 * p, a: 0.01 });
  });
  def('unlearned', 2, 0.38, 1, function (v, t, p) {        // the one he never saw: through the plate, and the air lights up
    var k, f = [587.33, 880, 1174.66, 1760, 2349.3];
    noise(v, t, 0.03, 1.8, { ft: 'highpass', f: 1800, a: 0.001 });
    noise(v, t, 0.4, 1.1, { ft: 'lowpass', f: 6000 * p, f1: 300 * p, gt: 0.3 });
    osc(v, 'sine', 185 * p, t, 0.55, 1.3, { f1: 36.7 * p, gt: 0.22, a: 0.002 });
    osc(v, 'triangle', 294 * p, t, 0.22, 0.6, { f1: 73 * p, gt: 0.15, a: 0.002 });
    metal(v, t, 1.12 * p, 0.5, 0.45);
    for (k = 0; k < 5; k++) {                              // open fifths, climbing, each one held
      osc(v, 'triangle', f[k] * p, t + 0.05 + k * 0.055, 1.5 - k * 0.12, 0.42 - k * 0.05, { a: 0.006 });
      osc(v, 'sine', f[k] * 1.004 * p, t + 0.05 + k * 0.055, 1.3 - k * 0.12, 0.26 - k * 0.03, { a: 0.006 });
    }
    noise(v, t + 0.06, 0.85, 0.5, { ft: 'bandpass', f: 1500 * p, f1: 8500 * p, gt: 0.5, q: 0.9, a: 0.22 });
    osc(v, 'sawtooth', 146.83 * p, t + 0.02, 0.9, 0.16, { a: 0.02, d: biqv(v, 'lowpass', 1500, 2) });
  });
  function biqv(v, ty, f, q) { var b = biq(ty, f, q, v.o); v.n.push(b); return b; }
  function coin(v, t, f, dur, pk) {
    osc(v, 'sine', f, t, dur, pk, { a: 0.001 }); osc(v, 'sine', f * 1.013, t, dur * 0.8, pk * 0.6, { a: 0.001 });
    osc(v, 'sine', f * 2.31, t, dur * 0.5, pk * 0.45, { a: 0.001 }); noise(v, t, 0.006, pk, { ft: 'highpass', f: 5000, a: 0.001 });
  }
  def('bet', 1, 0.34, 0, function (v, t, p) {              // a coin put down flat, by someone who is sure
    osc(v, 'sine', 210 * p, t, 0.09, 0.8, { f1: 130 * p, gt: 0.05, a: 0.001 });
    noise(v, t, 0.025, 1.1, { ft: 'bandpass', f: 900 * p, q: 1.5, a: 0.001 });
    coin(v, t + 0.002, 2794 * p, 0.32, 0.34);
    coin(v, t + 0.1, 2637 * p, 0.1, 0.16); coin(v, t + 0.155, 2637 * p, 0.08, 0.1);
  });
  def('bet_win', 2, 0.3, 0, function (v, t, p) {           // yours: the table pays out, upward
    var f = [587.33, 880, 1174.66, 1396.91, 1760], k;
    for (k = 0; k < 5; k++) osc(v, 'triangle', f[k] * p, t + k * 0.065, k > 3 ? 0.7 : 0.28, 0.6, { a: 0.003 });
    for (k = 0; k < 7; k++) coin(v, t + 0.05 + k * 0.062 + rnd() * 0.02, (2500 + k * 170 + rnd() * 200) * p, 0.2, 0.24);
    osc(v, 'sine', 146.83 * p, t, 0.22, 0.8, { f1: 98 * p, gt: 0.1, a: 0.002 });
  });
  def('bet_lose', 2, 0.32, 0, function (v, t, p) {         // his: he laughs on the way down and rakes it in
    for (var k = 0, f; k < 4; k++) { f = [698.46, 622.25, 587.33, 440][k] * p; osc(v, 'triangle', f, t + k * 0.115, 0.1, 0.75, { f1: f * 1.35, gt: 0.05 }); osc(v, 'triangle', f / 2, t + k * 0.115, 0.1, 0.4, { f1: f * 0.6, gt: 0.08, c: 30 }); }
    noise(v, t + 0.4, 0.34, 0.7, { ft: 'bandpass', f: 3400 * p, f1: 1300 * p, gt: 0.3, q: 1.2, a: 0.06, d: trem(v, t + 0.4, 38, 0.4, 0.45) });
    coin(v, t + 0.47, 2300 * p, 0.12, 0.18); coin(v, t + 0.58, 2050 * p, 0.12, 0.16);
    osc(v, 'sine', 116.5 * p, t + 0.46, 0.5, 0.8, { f1: 77.8 * p, gt: 0.35, a: 0.03 });
  });
  def('yank', 2, 0.38, 0, function (v, t, p) {             // slack goes out of four strings, and your hand moves
    for (var k = 0, f; k < 4; k++) {
      f = [146.83, 220, 311.13, 440][k] * p;
      osc(v, 'sawtooth', f, t + 0.07 + k * 0.022, 0.42 - k * 0.05, 0.2, { f1: f * 1.5, gt: 0.09, a: 0.002, d: k ? v.o : biqv(v, 'lowpass', 2600, 3) });
      osc(v, 'triangle', f * 2, t + 0.07 + k * 0.022, 0.3, 0.26, { f1: f * 3, gt: 0.09, a: 0.002 });
    }
    noise(v, t, 0.13, 1.4, { ft: 'bandpass', f: 700 * p, f1: 3800 * p, gt: 0.09, q: 2, a: 0.07, x: 1 });
    noise(v, t + 0.16, 0.02, 1.2, { ft: 'highpass', f: 2600, a: 0.001 });
    noise(v, t + 0.2, 0.3, 0.45, { ft: 'bandpass', f: 480 * p, f1: 760 * p, gt: 0.28, q: 9, a: 0.05, d: trem(v, t + 0.2, 29, 0.36, 0.48) });
    osc(v, 'sine', 120 * p, t + 0.1, 0.14, 0.7, { f1: 70 * p, gt: 0.08, a: 0.002 });
  });
  def('curtain', 2, 0.3, 0, function (v, t, p) {          // velvet, and brass rings running along a rail
    noise(v, t, 1.15, 0.9, { ft: 'bandpass', f: 420 * p, f1: 1250 * p, gt: 0.8, q: 0.7, a: 0.28, s: 0.25 });
    noise(v, t, 1.2, 1.2, { b: 1, ft: 'lowpass', f: 380 * p, a: 0.2, s: 0.3 });
    for (var k = 0, u; k < 11; k++) { u = k / 11; osc(v, 'triangle', (1900 + rnd() * 1300) * p, t + 0.06 + Math.sqrt(u) * 0.85 + rnd() * 0.02, 0.05 + rnd() * 0.05, 0.26, { a: 0.001 }); }
    osc(v, 'sine', 92 * p, t + 0.98, 0.28, 0.9, { f1: 46 * p, gt: 0.14, a: 0.004 });
    noise(v, t + 0.98, 0.12, 0.6, { ft: 'lowpass', f: 600 * p });
  });
  def('late', 2, 0.6, 1, function (v, t, p) {              // the same blow, a quarter tone flat, on the far side of the pane
    var lp = biqv(v, 'lowpass', 520 * p, 4); p *= 0.9715;
    osc(v, 'sine', 120 * p, t, 0.24, 1.2, { f1: 45 * p, gt: 0.14, a: 0.006, d: lp });
    osc(v, 'triangle', 240 * p, t, 0.16, 0.8, { f1: 90 * p, gt: 0.1, a: 0.006, d: lp });
    noise(v, t, 0.12, 1.2, { a: 0.006, d: lp });
    osc(v, 'sine', 1864.7 * p, t + 0.012, 1.1, 0.2, { a: 0.01 }); osc(v, 'sine', 1875 * p, t + 0.012, 1, 0.14, { a: 0.01 });
    osc(v, 'sine', 4186 * p, t + 0.02, 0.45, 0.07, { a: 0.006 });
    osc(v, 'sine', 587.33 * p, t + 0.02, 0.8, 0.16, { a: 0.03 });
  });
  def('title_false', 3, 0.26, 1, function (v, t, p) {      // the title's music box (12 7 3 2 0), running down, and it does not land on D
    var n = [12, 7, 3, 2, 1], u = t, k, f, w = trem(v, t, 5.3, 5.4, 0.18);
    for (k = 0; k < 5; k++) {
      f = 293.66 * st(n[k]) * p * (1 - k * k * 0.0022);
      osc(v, 'triangle', f, u, k > 3 ? 1.9 : 1.5, 0.8, { f1: f * (k > 3 ? 0.9 : 0.994), gt: 1.4, d: w });
      osc(v, 'sine', f * 4, u, 0.25, 0.12, { c: 25 });
      osc(v, 'sine', f * 1.0594, u + 0.03, 1, 0.1 + k * 0.05, { a: 0.02, f1: f * 1.05, d: w });
      noise(v, u - (k ? 0.05 : 0), 0.012, 0.25, { ft: 'bandpass', f: 3000, q: 3 });   // the comb, catching
      u += 0.66 + k * k * 0.035;
    }
    osc(v, 'sine', 73.42 * p, t + 2.7, 2.2, 0.5, { a: 0.9 }); osc(v, 'sine', 77.78 * p, t + 2.7, 2.2, 0.4, { a: 0.9 });
  });
  def('eye', 2, 0.25, 1, function (v, t, p) {              // a lid, wet; then attention, which has a pitch; then it stops
    noise(v, t, 0.05, 0.8, { ft: 'bandpass', f: 1100 * p, f1: 420 * p, gt: 0.045, q: 4, a: 0.008 });
    noise(v, t + 0.07, 0.04, 0.6, { ft: 'bandpass', f: 700 * p, f1: 1700 * p, gt: 0.035, q: 5, a: 0.008 });
    osc(v, 'sine', 77.78 * p, t, 0.79, 0.9, { a: 0.7, x: 1 }); osc(v, 'triangle', 155.56 * p, t, 0.79, 0.6, { a: 0.7, x: 1, f1: 146.83 * p });
    osc(v, 'triangle', 146.83 * p, t, 0.79, 0.6, { a: 0.7, x: 1 });
    osc(v, 'sine', 1174.66 * p, t + 0.1, 0.69, 0.3, { a: 0.6, x: 1, f1: 1244.5 * p }); osc(v, 'sine', 1318.5 * p, t + 0.1, 0.69, 0.24, { a: 0.6, x: 1, f1: 1244.5 * p });
    osc(v, 'sine', 2489 * p, t + 0.75, 1.3, 0.09, { a: 0.01 }); osc(v, 'sine', 2502 * p, t + 0.75, 1.2, 0.07, { a: 0.01 });
    osc(v, 'sine', 65 * p, t + 0.75, 0.35, 0.9, { f1: 38 * p, gt: 0.2, a: 0.003 });
  });
  M.type = [0, 1, 0];
  M.silence = [0, 1, 0];                                   // sfx('silence', { sec: 0.6 }): not a sound, the absence of all of them

  // typewriter blip: one pre-rendered buffer source per blip, nothing else
  function typeEnd() { liveType--; kill(this); }
  function typeBlip(t, p, vol) {
    if (liveType >= 4) return;
    var s = ctx.createBufferSource(), low = p < 0.75, g;
    s.buffer = low ? type2Buf : typeBuf;
    s.playbackRate.value = clamp((low ? p * 2 : p) * (0.88 + rnd() * 0.24), 0.1, 8);
    if (vol === 1) { s.connect(typeBus); s.onended = typeEnd; }
    else { g = gainNode(vol, typeBus); s.connect(g); s.onended = function () { liveType--; kill(s); kill(g); }; }
    liveType++;
    s.start(t); s.stop(t + 0.5);
  }

  function sfx(name, opts) {
    if (!ready || muted || held) return;
    var m = M[name], p, vol, v, t;
    if (!m) return;
    wake();
    if (ctx.state && ctx.state !== 'running' && live >= 3) return;   // do not queue a burst behind a locked context
    opts = opts && typeof opts === 'object' ? opts : E0;
    p = clamp(num(opts.pitch, 1), 0.1, 8); vol = clamp(num(opts.vol, 1), 0, 4); t = now();
    if (name === 'silence') { hush(t, clamp(num(opts.sec, 0.5), 0.05, 6), 0.03); return; }
    if (name === 'type') { typeBlip(t, p, vol); return; }
    if (live >= (m[2] ? MAXV + 12 : MAXV)) return;
    if (ONCE[name]) { if (t - num(lastAt[name], -9) < ONCE[name]) return; lastAt[name] = t; }
    if (name === 'clash' || name === 'parry' || tens && (name === 'clash_s' || name === 'clash_g')) p *= climb(t, name);
    if (DIP[name]) lands(t, DIP[name], name === 'hit' && opts.dmg > 0 ? clamp(0.4 + opts.dmg * 0.12, 0.5, 1) : Math.min(1, vol));
    if (name === 'hit' && opts.dmg > 0) vol *= clamp(0.72 + opts.dmg * 0.085, 0.8, 1.25);
    v = voice(B[m[0]], vol * m[1]);
    try { S[name](v, t, p, opts); } catch (e) { if (!v.s && v.n) vDone(v); oops(e); }
  }

  // ------------------------------------------------------------------ generated buffers
  function mkNoise() {
    var n = sr * 2 | 0, i, b = 0, mx = 0, w, d, dr;
    white = ctx.createBuffer(1, n, sr); brown = ctx.createBuffer(1, n, sr);
    w = white.getChannelData(0); d = brown.getChannelData(0);
    for (i = 0; i < n; i++) { w[i] = rnd() * 2 - 1; b = (b + 0.02 * w[i]) / 1.02; d[i] = b; }
    dr = (d[n - 1] - d[0]) / n;                            // remove drift so the loop seam does not click
    for (i = 0; i < n; i++) { d[i] -= dr * i; if (Math.abs(d[i]) > mx) mx = Math.abs(d[i]); }
    for (i = 0; i < n; i++) d[i] *= 0.9 / (mx || 1);
  }
  function mkImpulse() {
    var n = sr * 1.8 | 0, b = ctx.createBuffer(2, n, sr), c, i, k, d, lp, x;
    for (c = 0; c < 2; c++) {
      d = b.getChannelData(c); lp = 0;
      for (i = 0; i < n; i++) {
        x = i / n;
        lp += (rnd() * 2 - 1 - lp) * (0.6 - 0.5 * x);     // the tail darkens as it dies
        d[i] = lp * Math.pow(1 - x, 2.6) * (i < 200 ? i / 200 : 1);
      }
      for (k = 0; k < 6; k++) d[(0.004 + rnd() * 0.07) * sr | 0] += (rnd() < 0.5 ? -1 : 1) * (0.7 - k * 0.08);   // early slaps off stone
    }
    return b;
  }
  function mkType(f, len, ring) {
    var n = sr * len | 0, b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), i, t, x, lp = 0;
    for (i = 0; i < n; i++) {
      t = i / sr;
      x = ring ? (2 * ((t * f) % 1) - 1) * Math.sin(6.2832 * 30 * t + 1) : ((t * f) % 1 < 0.5 ? 1 : -1);
      lp += (x - lp) * 0.3;
      d[i] = lp * Math.min(1, i / 40) * Math.exp(-t / (len * 0.3)) * Math.min(1, (n - i) / 40);
    }
    return b;
  }
  function mkHeart() {
    var n = sr * 0.34 | 0, b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), k, i, t, ph, off, m;
    for (k = 0; k < 2; k++) {                              // lub, then a softer dub 140 ms later
      off = k * 0.14 * sr | 0; ph = 0; m = sr * 0.2 | 0;
      for (i = 0; i < m && off + i < n; i++) {
        t = i / sr;
        ph += 6.2832 * Math.max(38, (k ? 64 : 60) * Math.pow(0.667, t / 0.07)) / sr;
        d[off + i] += (k ? 0.42 : 0.6) * Math.min(1, t / 0.004) * Math.exp(-t / 0.035) * Math.min(1, (m - i) / 60) *
          (Math.sin(ph) + 0.45 * Math.sin(2 * ph) + 0.2 * Math.sin(3 * ph));   // harmonics: phone speakers have no 50 Hz
      }
    }
    return b;
  }
  function mkCrackle() {                                   // 5.3 s of fire: about 9 crackles a second
    var n = sr * 5.3 | 0, b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), k, i, pos, len, a, c, amp, l1, l2;
    for (k = 0; k < 48; k++) {
      len = (0.008 + rnd() * 0.03) * sr | 0; pos = rnd() * (n - len - 1) | 0;
      a = 1 - Math.exp(-6.2832 * (1000 + rnd() * 3000) / sr); c = a * 0.35;
      amp = (0.15 + rnd() * rnd() * 0.85) * 2.5; l1 = l2 = 0;
      for (i = 0; i < len; i++) {
        l1 += (rnd() * 2 - 1 - l1) * a; l2 += (l1 - l2) * c;
        d[pos + i] += (l1 - l2) * amp * Math.exp(-i / (len * 0.25));
      }
    }
    return b;
  }
  function mkPulse() {                                     // 25 % duty, band-limited
    if (!ctx.createPeriodicWave) return null;
    var n = 24, re = new Float32Array(n), im = new Float32Array(n), k;
    for (k = 1; k < n; k++) re[k] = 2 / (k * Math.PI) * Math.sin(k * Math.PI * 0.25);
    return ctx.createPeriodicWave(re, im);
  }
  function curve(k) {
    if (curves[k]) return curves[k];
    var c = new Float32Array(1024), i, th = (Math.exp(k) - Math.exp(-k)) / (Math.exp(k) + Math.exp(-k)), e;
    for (i = 0; i < 1024; i++) { e = Math.exp(2 * k * (i / 511.5 - 1)); c[i] = (e - 1) / (e + 1) / th; }
    return (curves[k] = c);
  }

  function roofCurve() {                                   // straight up to 0.72, then bends: the first 2 ms of a blow slip past the limiter
    var c = new Float32Array(2049), i, x, a;
    for (i = 0; i < 2049; i++) { x = i / 1024 - 1; a = Math.abs(x); c[i] = a < 0.72 ? x : (x < 0 ? -1 : 1) * (0.72 + 0.22 * Math.tanh((a - 0.72) / 0.22)); }
    return c;
  }

  // ------------------------------------------------------------------ music: cue plumbing
  function newCue(name) { return { name: name, n: [], src: [], seq: [], killAt: 0, out: gainNode(0, musLP), send: gainNode(0, musSendLP) }; }
  function cg(c, val, dst) { var g = gainNode(val, dst); c.n.push(g); return g; }
  function cf(c, type, f, q, dst) { var b = biq(type, f, q, dst); c.n.push(b); return b; }
  function cbus(c, lvl, snd) { var g = cg(c, lvl, c.out); if (snd) g.connect(cg(c, snd, c.send)); return g; }
  function cosc(c, type, f, cents, lvl, dst) {
    var o = ctx.createOscillator();
    setType(o, type); o.frequency.value = f; if (cents) o.detune.value = cents;
    o.connect(cg(c, lvl, dst)); o.start(now());
    c.src.push(o); c.n.push(o);
    return o;
  }
  function cnoise(c, buf, dst) {
    var s = ctx.createBufferSource();
    s.buffer = buf; s.loop = true; s.connect(dst); s.start(now(), rnd() * 1.5);
    c.src.push(s); c.n.push(s);
  }
  function clfo(c, f, depth, param) {
    var o = ctx.createOscillator(), g = cg(c, depth);
    o.frequency.value = f; o.connect(g); if (param) g.connect(param); o.start(now());
    c.src.push(o); c.n.push(o);
    return g;
  }
  function cseq(c, dur, t0, fn) { c.seq.push({ next: t0, step: 0, dur: dur, fn: fn }); }
  function grit(c, k, dst) {
    var pre = cg(c, 1.6), ws = ctx.createWaveShaper();
    ws.curve = curve(k); pre.connect(ws); ws.connect(dst); c.n.push(ws);
    return pre;
  }
  // monosynth: persistent oscillators (type, freq multiple, level triples) behind one envelope gain
  function mono(c, dst, spec) {
    var m = { g: cg(c, 0.0001, dst), o: [], k: [] }, i;
    for (i = 0; i < spec.length; i += 3) { m.o.push(cosc(c, spec[i], 110, 0, spec[i + 2], m.g)); m.k.push(spec[i + 1]); }
    return m;
  }
  function mnote(m, f, t, dur, pk, a, sus, f1, gt) {
    var g = m.g.gain, i, p;
    for (i = 0; i < m.o.length; i++) {
      p = m.o[i].frequency; p.setValueAtTime(fq(f * m.k[i]), t);
      if (f1) p.exponentialRampToValueAtTime(fq(f1 * m.k[i]), t + gt);
    }
    g.setValueAtTime(0.0001, t); g.linearRampToValueAtTime(pk, t + a);
    if (sus) g.exponentialRampToValueAtTime(pk * sus, t + dur * 0.6);
    g.exponentialRampToValueAtTime(0.0001, t + dur);
  }
  function dispose(c) {
    var i;
    for (i = 0; i < c.src.length; i++) { try { c.src[i].stop(); } catch (e) {} }
    for (i = 0; i < c.n.length; i++) kill(c.n[i]);
    kill(c.out); kill(c.send); if (c.pls) kill(c.pls);
    c.src.length = c.n.length = c.seq.length = 0;
  }

  // ------------------------------------------------------------------ music: the cues
  var CUES = Object.create(null);

  // D + A saws under a slow low-pass, wind, and a lone bell somewhere in the nave
  function mkDrone(c, t, lvl, fixed, wind, bell) {
    var bus = cbus(c, lvl, 0.2), lp = cf(c, 'lowpass', fixed || 190, 1, bus), wg, bp, bb;
    cosc(c, 'sawtooth', D1, -4, 1, lp); cosc(c, 'sawtooth', D1 * 1.5, 4, 0.8, lp);
    cosc(c, 'sawtooth', D2, 3, 0.4, lp); cosc(c, 'sawtooth', D2 * 1.5, -3, 0.25, lp);
    cosc(c, 'sine', D3, 0, 0.07, bus); cosc(c, 'sine', D3 * 1.5 + 0.3, 0, 0.05, bus);   // a ghost fifth small speakers can carry
    if (!fixed) clfo(c, 0.07, 70, lp.frequency);
    if (wind) {
      wg = cg(c, 0.5, cbus(c, 0.5 * wind, 0.4)); bp = cf(c, 'bandpass', 400, 0.7, wg);
      cnoise(c, white, bp); clfo(c, 0.05, 0.3, wg.gain); clfo(c, 0.031, 130, bp.frequency);
    }
    if (bell) {
      bb = cbus(c, 0.2, 0.7);
      cseq(c, 0, t + 3 + rnd() * 3, function (i, tt) {
        fmBell(voice(bb, 0, 1), D4 * st([0, 3, 7][rnd() * 3 | 0]), tt, 3.5, 0.8, 1.4);
        return 6 + rnd() * 8;
      });
    }
  }
  CUES.drone = function (c, t) { mkDrone(c, t, 0.34, 0, 1, 1); };
  CUES.death = function (c, t) { mkDrone(c, t, 0.085, 150, 0.3, 0); };       // -12 dB, filter pinned, no bell

  var BOX = [12, 7, 3, 2, 0, X, 7, X, X, X, X, X, X, X, X, X, 12, 7, 3, 2, 0, X, 1, X, X, X, X, X, X, X, X, X];
  CUES.title = function (c, t) {
    var box = cbus(c, 0.22, 0.6);
    mkDrone(c, t, 0.3, 0, 1, 0);
    cseq(c, 1, t + 2.5, function (i, tt) {                 // music box, 60 bpm, 8 bars; the second answer sours to E flat
      var n = BOX[i & 31], v;
      if (n === X) return;
      v = voice(box, 0, 1);
      osc(v, 'triangle', D4 * st(n), tt, 1.8, 0.8);
      osc(v, 'sine', D4 * st(n) * 4, tt, 0.25, 0.12);
    });
  };

  var BON = [7, X, 3, 0, X, X, 2, X, -2, -5, X, X];
  CUES.bonfire = function (c, t) {
    var fire = cbus(c, 0.5, 0.1), pad = cbus(c, 0.2, 0.5), mel = cbus(c, 0.2, 0.55), pg = cg(c, 0, pad), ch = [0, 3, 7, 10, 14], k;
    if (!crackBuf) crackBuf = mkCrackle();
    cnoise(c, crackBuf, cg(c, 0.6, fire));
    cnoise(c, brown, cf(c, 'lowpass', 320, 1, cg(c, 0.35, fire)));
    for (k = 0; k < 5; k++) cosc(c, 'sine', D3 * st(ch[k]), 0, 0.3 - k * 0.04, pg);   // Dm9
    pg.gain.setTargetAtTime(0.8, t, 0.7);                  // 2 s swell
    clfo(c, 0.09, 0.15, pg.gain);
    cseq(c, 0, t + 0.3, function (i, tt) {                 // stray live crackles over the loop
      noise(voice(fire, 0, 1), tt, 0.01 + rnd() * 0.03, 0.3 + rnd() * 0.8, { ft: 'bandpass', f: 1000 + rnd() * 3000, q: 2 });
      return 0.2 + rnd() * 0.8;
    });
    cseq(c, 0.4, t + 2.4, function (i, tt) {               // 6/8 at 50: two bars of tune, two of fire
      var s = i % 48, n;
      if (s % 24 >= 12) return;
      n = s === 33 ? 0 : BON[s % 12];                      // the second time it comes home to D
      if (n !== X) osc(voice(mel, 0, 1), 'triangle', D4 * st(n), tt, 1.3, 0.8, { a: 0.015 });
    });
  };

  // Boss. Lead phrases: semitones from D4 per quarter note, four bars each (H holds, X rests).
  var PH = [
    [[0, 1, 3, 1], [0, H, -5, H], [-4, -5, -7, -5], [0, H, H, H]],      // A  the motif
    [[0, 1, 3, 1], [0, H, -5, H], [-4, -5, -7, -5], [0, H, -2, 1]],     // A' turns back on itself
    [[7, H, 5, 3], [1, H, 0, H], [3, 1, 0, -2], [0, H, H, H]],          // B  the answer, from above
    [[7, H, 8, 7], [5, H, 3, 1], [0, 1, -2, 1], [0, H, H, X]]           // B'
  ];
  var CHD = [[0, 3, 7], [1, 8, 12], [-2, 1, 5], [0, 7, 12]];            // Dm, Eb(maj7, no 3rd), Cm, D5
  var BASS = [0, 0, 0, 1, 0, 0, -2, 0], BASSC = [-2, -2, -2, 0, -2, -2, -4, -2];
  // per 4-bar block of a 32-bar loop: phrase (-1 = lead out), octave, eighth-note stutter
  var FORM1 = [0, 1, 2, 3, -1, -1, 0, 3], FORM2 = [0, 1, 2, 3, -1, 0, 2, 3];
  var OCT = [1, 1, 1, 1, 1, 1, 2, 1], STUT = [0, 0, 0, 1, 0, 1, 1, 1];

  function mkBoss(c, t, two) {
    var sd = 15 / (two ? 132 : 96), form = two ? FORM2 : FORM1, k,
      bassBus = cbus(c, two ? 0.26 : 0.34, 0.06), leadBus = cbus(c, two ? 0.22 : 0.26, 0.4), drumBus = cbus(c, 0.38, 0.12),
      snBus = cbus(c, 0.6, 0.45), padBus = cbus(c, 0.2, 0.5), bellBus = cbus(c, 0.3, 0.7),
      bassLP = cf(c, 'lowpass', two ? 440 : 300, two ? 9 : 5, two ? grit(c, 3, bassBus) : bassBus),
      leadLP = cf(c, 'lowpass', two ? 2400 : 1700, 3, two ? grit(c, 2, leadBus) : leadBus),
      padG = cg(c, 0, two ? cg(c, 0.65, padBus) : padBus), padLP = cf(c, 'lowpass', two ? 1300 : 900, 1, padG),
      bass = mono(c, bassLP, ['sawtooth', 1, 1, 'sawtooth', 2, 0.3]),
      lead = mono(c, leadLP, two ? ['pulse', 1, 1, 'sawtooth', 0.70711, 0.6] : ['pulse', 1, 1]),   // phase 2: doubled a tritone below
      kick = mono(c, drumBus, ['sine', 1, 1, 'triangle', 2, 0.3]),
      body = mono(c, snBus, ['triangle', 1, 0.5]),
      sg = cg(c, 0.0001, snBus), vib = clfo(c, 5, 9), pads = [];
    cnoise(c, white, cf(c, 'bandpass', 1800, 0.8, sg));
    for (k = 0; k < lead.o.length; k++) vib.connect(lead.o[k].detune);
    for (k = 0; k < 6; k++) pads.push(cosc(c, 'sawtooth', D3, k & 1 ? 7 : -7, 0.33, padLP));
    if (two) clfo(c, 14, 0.35, padG.gain);                 // 14 Hz tremolo
    function fx(n) { return two && ((n % 12) + 12) % 12 === 7 ? n - 1 : n; }   // Locrian: A -> A flat
    function kk(tt, pk, short) { mnote(kick, 105, tt, short ? sd * 0.9 : 0.2, pk, 0.003, 0, 42, 0.09); }
    function sn(tt, pk, short) {
      env(sg.gain, tt, 0.002, short ? sd * 0.9 : 0.2, pk);
      mnote(body, 200, tt, 0.09, pk * 0.6, 0.002, 0, 140, 0.08);
    }
    cseq(c, sd, t + 0.05, function (i, tt) {
      var s = i & 15, bar = i >> 4, bi = bar & 3, b32 = bar & 31, blk = b32 >> 2, ph = form[blk],
        fill = (b32 & 7) === 7, row = CHD[bi], q, n, len;
      if (!s) {                                            // pad: glide to the bar's chord and swell
        for (k = 0; k < 6; k++) pads[k].frequency.setTargetAtTime(D3 * st(fx(row[k >> 1])), tt, 0.02);
        padG.gain.setTargetAtTime(0.3, tt, 0.015); padG.gain.setTargetAtTime(1, tt + 0.05, 0.3);
        if (!(b32 & 7) || (ph < 0 && !(bar & 1)))          // the bell tolls on the long downbeats
          fmBell(voice(bellBus, 0, 1), D4 * (ph < 0 && (bar & 2) ? st(fx(-5)) : 1), tt, 3.2, 0.7, 1.5);
      }
      if (two || !(s & 1)) {                               // bass: 8ths (16ths with an octave kick in phase 2)
        n = (bi === 2 ? BASSC : BASS)[s >> 1];
        if (two && (s & 7) === 7) n += 12;
        mnote(bass, D2 * st(n), tt, sd * (two ? 0.9 : 1.7), two && (s & 1) ? 0.6 : 0.9, 0.004, 0.4);
      }
      if (ph >= 0 && !(s & 1)) {                           // lead
        row = PH[ph][bi]; q = s >> 2; n = row[q];
        if (STUT[blk] && two) {
          while (q > 0 && row[q] === H) q--;
          if (row[q] > X) mnote(lead, D4 * OCT[blk] * st(fx(row[q])), tt, 1.8 * sd, s & 2 ? 0.6 : 0.9, 0.008, 0.5);
        } else if (!(s & 2) && n > X) {
          len = 1; while (q + len < 4 && row[q + len] === H) len++;
          mnote(lead, D4 * OCT[blk] * st(fx(n)), tt, (len * 4 - 0.4) * sd, 0.9, 0.012, 0.6);
        }
      }
      if (two) {                                           // drums
        if (!(s & 3) && !duck) kk(tt, 0.95);               // in Deathblow the heartbeat replaces the kick
        if (s === 4 || s === 12) sn(tt, 0.8, fill && s === 12);
        if ((bi & 1) && s === 14 && !duck) kk(tt, 0.6);
        if (fill && s > 12) sn(tt, 0.3 + (s - 12) * 0.15, 1);
      } else {
        if (s === 0 || s === 8) kk(tt, 0.9);
        if (s === 12 && (ph >= 0 || blk === 5)) sn(tt, 0.8);
        if (bi === 3 && s === 14) kk(tt, 0.6, 1);
        if (fill && (s === 10 || s === 11 || s === 15)) kk(tt, 0.55, s !== 11);
      }
    });
  }
  CUES.boss = function (c, t) { mkBoss(c, t, false); };
  CUES.boss2 = function (c, t) { mkBoss(c, t, true); };

  // Credits: the motif in D Dorian at 66 on a triangle; Dm - Em - Am - and at last D major.
  var CCH = [[0, 3, 7, 12], [2, 5, 9, 14], [-5, 7, 10, 14], [0, 4, 7, 16]], CRT = [0, 2, 7, 0];
  var CLD = [[0, 2, 3, 2], [0, H, -5, H], [-3, -5, -7, -5], [0, H, H, H]], CARP = [0, 4, 7, 12];
  CUES.credits = function (c, t) {
    var q = 60 / 66, k, pads = [], padG = cg(c, 0, cbus(c, 0.2, 0.6)),
      lead = mono(c, cbus(c, 0.24, 0.55), ['triangle', 1, 1, 'sine', 2, 0.18]),
      bass = mono(c, cbus(c, 0.3, 0.2), ['sine', 1, 1, 'triangle', 2, 0.3]),
      vib = clfo(c, 4.5, 6);
    for (k = 0; k < 4; k++) pads.push(cosc(c, 'sine', D3, k & 1 ? 4 : -4, 0.3 - k * 0.04, padG));
    for (k = 0; k < 2; k++) vib.connect(lead.o[k].detune);
    cseq(c, q, t + 0.05, function (i, tt) {
      var s = i & 3, bi = (i >> 2) & 3, two = (i >> 4) & 1, row = CLD[bi], n, len;
      if (!s) {
        for (k = 0; k < 4; k++) pads[k].frequency.setTargetAtTime(D3 * st(CCH[bi][k]), tt, 0.08);
        padG.gain.setTargetAtTime(0.5, tt, 0.05); padG.gain.setTargetAtTime(1, tt + 0.15, 0.6);
        mnote(bass, D2 * st(CRT[bi]), tt, q * 3.8, 0.8, 0.03, 0.5);
      }
      if (two && bi === 3) { mnote(lead, D4 * st(CARP[s]), tt, q * 0.95, 0.85, 0.02, 0.6); return; }   // the major chord, spelled out
      n = row[s];
      if (n > X) {
        len = 1; while (s + len < 4 && row[s + len] === H) len++;
        mnote(lead, D4 * (two ? 2 : 1) * st(n), tt, (len - 0.08) * q, 0.9, 0.02, 0.6);
      }
    });
  };

  // ---- the seventh fight: one work in four movements (D4 Eb4 F4 Eb4 | D4 - A3 throughout).
  // Chords are letters. Tones are semitones from D3, roots from D2:
  //   d Dm  e Eb  c Cm  b Bb  g Gm  f F  n Fm  m Am  a A  h Ab  C C  5 open fifth  D D major  G G major
  // F sharp is spelled nowhere but in D, and D is played nowhere but in the last bar of altar4 and in resolve().
  var CT = { d: [0, 3, 7], e: [1, 5, 8], c: [1, 5, 10], b: [0, 3, 8], g: [0, 5, 8], f: [3, 7, 10], n: [3, 6, 10], m: [2, 7, 10],
      a: [2, 7, 11], h: [1, 6, 10], C: [2, 5, 10], 5: [0, 7, 12], D: [0, 4, 7], G: [0, 5, 9] },
    RT = { d: 0, e: 1, c: -2, b: -4, g: 5, f: 3, n: 3, m: -5, a: -5, h: -6, C: -2, 5: 0, D: 0, G: 5 };

  // Intensity: each entry fades one AudioParam from v0 to v1 while x crosses a..b.
  function layV(l) { var k = clamp((inten - l[1]) / (l[2] - l[1]), 0, 1); return l[3] + (l[4] - l[3]) * k * k * (3 - 2 * k); }
  function lay(c, p, a, b, v0, v1) { var l = [p, a, b, v0, v1]; c.lay.push(l); p.value = layV(l); }
  function lbus(c, lvl, snd, a, b, v0) { var g = cbus(c, 0, snd); lay(c, g.gain, a, b, v0 || 0, lvl); return g; }
  function runLay(c, t) {
    if (!c.lay || Math.abs(c.x - inten) < 0.004) return;
    for (var i = 0, up = inten > c.x; i < c.lay.length; i++) c.lay[i][0].setTargetAtTime(layV(c.lay[i]), t, up ? 0.3 : 0.9);
    c.x = inten;
  }
  function altar(c, lo, hi) {                                   // a layered cue, with a pulse that the held breath does not touch
    c.lay = []; c.x = inten;
    c.pls = gainNode(0, plsG);
    [[c.out, musLP], [c.send, musSendLP]].forEach(function (o) {   // the whole cue swells too, about 5 dB
      var g = cg(c, 1, o[1]);
      kill(o[0]); o[0].connect(g); lay(c, g.gain, 0, 1, lo * (hi || 1), hi || 1);
    });
    return mono(c, cg(c, 0.5, c.pls), ['sine', 1, 1, 'triangle', 2, 0.35, 'sine', 3, 0.12]);
  }
  function thump(m, t, pk) { if (!duck && hbBpm <= 0) mnote(m, 78, t, 0.3, pk, 0.006, 0, 46, 0.12); }   // the heartbeat, when it runs, is the pulse
  function str(c, dst, type, det) {                        // bowed voice: glides, never clicks
    var m = mono(c, dst, [type, 1, 0.6, 'sawtooth', 1, 0.4]);
    m.o[1].detune.value = det;
    clfo(c, 4.7, 7, m.o[0].detune);
    return m;
  }
  function bow(m, f, t, dur, pk, a) {
    for (var i = 0; i < m.o.length; i++) m.o[i].frequency.setTargetAtTime(fq(f * m.k[i]), t, 0.007);
    m.g.gain.setTargetAtTime(pk, t, a);
    m.g.gain.setTargetAtTime(pk * 0.72, t + Math.min(dur * 0.45, a * 5), dur * 0.35);
    m.g.gain.setTargetAtTime(0.0001, t + dur * 0.93, Math.min(0.12, dur * 0.1));
  }
  // The voice: one singer, D5, almost a sine. It has the motif alone before the first bar of the fight, crosses the storm once,
  // carries the last movement, and is what is left when resolve() has sent everybody else home.
  function singer(c, dst) {
    var m = mono(c, dst, ['sine', 1, 0.8, 'triangle', 1, 0.35, 'sine', 2, 0.1]), vib = clfo(c, 4.6, 9), k;
    for (k = 0; k < 3; k++) vib.connect(m.o[k].detune);
    return m;
  }
  function pad(c, dst, type, lvl, det, n) { for (var k = 0, p = []; k < (n || 6); k++) p.push(cosc(c, type, D3, k & 1 ? det : -det, lvl, dst)); return p; }
  function chord(p, ch, base, t, tc) { for (var k = 0, n = p.length; k < n; k++) p[k].frequency.setTargetAtTime(base * st(CT[ch][k * 3 / n | 0]), t, tc); }
  function drum(c, dst) {                                  // war drum: skin and air
    var d = { k: mono(c, dst, ['sine', 1, 1, 'triangle', 1.6, 0.4]), n: cg(c, 0.0001, dst) };
    cnoise(c, white, cf(c, 'lowpass', 900, 0.7, d.n));
    return d;
  }
  function boom(d, t, f, len, pk) { mnote(d.k, f, t, len, pk, 0.003, 0, f * 0.45, 0.1); env(d.n.gain, t, 0.002, len * 0.5, pk * 0.5); }
  function tones(row, q) { var n = 1; while (q + n < row.length && row[q + n] === H) n++; return n; }

  // I. The Altar. 76 bpm, 24 bars of 4/4 (76 s). Melody and harmony move in half notes: the motif at a quarter of its speed.
  var A1M = [0, 1, 3, 1, 0, H, -5, H, -4, -5, -7, -5, 0, H, H, X,          // A  low strings alone
      7, 5, 3, 1, 0, H, 8, 7, 5, H, 3, 1, -2, H, 0, H,                      // B  the answer, from above, over a falling bass
      0, 1, 3, 1, 0, H, -5, H, -4, -5, -7, -5, 1, H, X, X],                 // C  the motif in octaves, then only the bell
    A1C = 'dedcddddgdefdd55' + 'dgbeggedeedchhdd' + 'dedcddddgdefee55',
    A1B = [0, 0, 0, -2, 0, 0, -5, -5, 5, 3, 1, -2, 0, 0, 0, 0, 0, 5, -4, 1, 5, 5, 1, 0, 1, 1, 0, -2, -6, -6, 0, 0,
      0, 0, 0, -2, 0, 0, -5, -5, 5, 3, 1, -2, 1, 1, 0, 0],
    // the voice, in quarters: the answer over bar 7, and the motif itself across the loop, so that the low strings take it over from her
    A1V = { 7: [7, 8, 10, 8], 8: [7, H, H, X], 15: [0, 1, 3, 1], 16: [0, H, X, X], 22: [X, X, X, X], 23: [0, 1, 3, 1], 24: [0, H, X, X] }, A1I = [0, 1, 3, 1, 0, H, -5, H],
    A1K = [2, 1, 0, 1, 2, 1, 2, 0];                                         // counter-line: chord tones only
  CUES.altar1 = function (c, t) {
    var pl = altar(c, 0.5), e = 30 / 76, lowB = cbus(c, 0.25, 0.15), melB = cbus(c, 0.37, 0.4), padB = cbus(c, 0.15, 0.5), bellB = cbus(c, 0.3, 0.7),
      cntB = lbus(c, 0.2, 0.5, 0.35, 0.75), upB = lbus(c, 0.13, 0.6, 0.5, 1), drB = lbus(c, 0.5, 0.25, 0.2, 0.7, 0.05),
      blp = cf(c, 'lowpass', 340, 2, lowB), mlp = cf(c, 'lowpass', 1200, 1.5, melB), padG = cg(c, 0, padB), plp = cf(c, 'lowpass', 700, 1, padG),
      upG = cg(c, 0, upB), ulp = cf(c, 'lowpass', 1800, 1, upG),
      bass = str(c, blp, 'sawtooth', 9), mel = str(c, mlp, 'sawtooth', -8), oct = str(c, mlp, 'pulse', 6), cnt = str(c, cf(c, 'lowpass', 2200, 1, cntB), 'triangle', 7),
      p1 = pad(c, plp, 'sawtooth', 0.3, 7), p2 = pad(c, ulp, 'sawtooth', 0.35, 5, 3), dr = drum(c, drB), vox = singer(c, cbus(c, 0.2, 0.75));
    lay(c, mlp.frequency, 0.1, 1, 900, 2200);
    clfo(c, 6.5, 0.12, upG.gain);
    cseq(c, e, t + 0.05, function (i, tt) {
      if (i < 16) {                                        // before anything else: the motif, bare, once
        if (!(i & 1) && A1I[i >> 1] > X) bow(vox, D4 * 2 * st(A1I[i >> 1]), tt, tones(A1I, i >> 1) * 2 * e, 1, 0.05);
        if (!i) { bow(bass, D2, tt, e * 15, 0.4, 0.5); fmBell(voice(bellB, 0, 1), D3, tt, 4.2, 0.4, 1.1); }
        if (!(i & 3)) thump(pl, tt, i & 7 ? 0.4 : 0.7);
        return;
      }
      i -= 16;
      var s = i & 7, bar = (i >> 3) % 24, sec = bar >> 3, h = bar * 2 + (s >> 2), row = A1V[bar || (i > 7 ? 24 : 0)], n, k, v;
      if (row && !(s & 1) && row[s >> 1] > X) bow(vox, D4 * 2 * st(row[s >> 1]), tt, tones(row, s >> 1) * 2 * e, 0.8, 0.05);
      if (!(s & 1)) thump(pl, tt, s ? 0.5 : 0.85);
      if (!(s & 3)) {
        n = A1C[h];
        chord(p1, n, D3, tt, 0.06); chord(p2, n, D4 * (sec ? 1 : 2), tt, 0.06);
        padG.gain.setTargetAtTime(bar === 23 ? 0.12 : 0.55, tt, 0.05); padG.gain.setTargetAtTime(bar === 23 ? 0.05 : 1, tt + 0.3, 0.4);
        upG.gain.setTargetAtTime(bar === 23 ? 0 : 0.8, tt, 0.4);
        if (!s || A1B[h] !== A1B[h - 1]) bow(bass, D2 * st(A1B[h]), tt, e * (s || A1B[h] !== A1B[h + 1] ? 4 : 8), 0.8, 0.09);
        n = A1M[h];
        if (n > X) {
          k = tones(A1M, h) * 4 * e;
          bow(mel, (sec === 1 ? D4 : D3) * st(n), tt, k, 0.8, 0.08);
          if (sec === 2) bow(oct, D4 * st(n), tt, k, 0.55, 0.08);
        }
      }
      if (!s && (!(bar & 3) || sec === 2)) { v = voice(bellB, 0, 1); fmBell(v, D3, tt, 4.2, 0.8, 1.1); osc(v, 'sine', D2, tt, 2.5, 0.5); }
      if (bar === 23 && s === 4) fmBell(voice(bellB, 0, 1), D3 * st(-5), tt, 4, 0.7, 1.1);
      if (sec && !(s & 1) && bar < 22) bow(cnt, D4 * (sec === 2 ? 2 : 1) * st(CT[A1C[h]][A1K[(bar & 1) * 4 + (s >> 1)]]), tt, e * 2, 0.7, 0.07);
      n = bar === 23 ? 0 : +'90030600900306459003050790346064'[(sec === 2 ? 16 : 0) + (bar & 1) * 8 + s];   // the tread
      if (n) boom(dr, tt, n > 6 ? 82 : 98, 0.36, n / 9);
    });
  };

  // II. The Unmasked. 148 bpm, 32 bars (52 s): A climbs by thirds; A' an octave up in stuttered eighths, falling into a hole
  // at bar 16; B is the answer in whole notes at half time; C climbs by steps and runs up the dominant into the top.
  var A2M = [[0, 1, 3, 1], [0, H, -5, H], [3, 5, 6, 5], [3, H, -2, H], [7, 8, 10, 8], [7, H, 2, H], [12, H, 10, 8], [7, H, H, H],
      [0, 1, 3, 1], [0, H, -5, H], [3, 5, 6, 5], [3, H, -2, H], [7, 8, 10, 8], [7, H, 2, H], [13, H, 12, 10], [7, X, X, X],
      [7, H, H, H], [5, H, 3, H], [1, H, H, H], [0, H, H, H], [3, H, H, H], [1, H, 5, H], [-2, H, H, H], [-1, H, 2, H],
      [0, 1, 3, 1], [0, H, -5, H], [1, 3, 5, 3], [1, H, -4, H], [3, 5, 6, 5], [5, 7, 8, 7], [7, 8, 11, 8], [X, X, X, X]],
    A2C = 'ddnnmmbaddnnmmhadgebfchaddeengaa', RUN = [-5, -4, -1, 2, 7, 8, 11, 14],
    OST = [[0, 0, 12, 0, 0, 12, 0, 1, 0, 0, 12, 0, 0, 12, 1, -2], [0, 0, 12, 0, 0, 12, 0, 0, 7, 0, 12, 0, 0, 12, 7, 0], [0, X, 0, 0, 12, X, 0, 0, 7, X, 0, 0, 12, X, 7, 0]],
    WAR = ['9003006090030070', '9003006090360676', '9000000070000050', '9030604090306077'], SNR = ['0000700000007003', '0000700300007034', '0000000080000000', '0000700000407040'],
    ARP = [0, 1, 2, 4, 5, 4, 2, 1];
  CUES.altar2 = function (c, t) {
    var pl = altar(c, 0.4, 0.86), d = 15 / 148, bassB = cbus(c, 0.25, 0.05), leadB = cbus(c, 0.21, 0.35), warB = cbus(c, 0.48, 0.2), padB = cbus(c, 0.16, 0.45), bellB = cbus(c, 0.3, 0.7),
      drB = lbus(c, 0.42, 0.18, 0.15, 0.6), snB = lbus(c, 0.4, 0.4, 0.25, 0.7), hatB = lbus(c, 0.16, 0.2, 0.45, 0.95), cntB = lbus(c, 0.13, 0.4, 0.35, 0.8), upB = lbus(c, 0.12, 0.6, 0.5, 1),
      blp = cf(c, 'lowpass', 500, 7, grit(c, 2.5, bassB)), llp = cf(c, 'lowpass', 2000, 2, grit(c, 1.6, leadB)),
      padG = cg(c, 0, padB), plp = cf(c, 'lowpass', 1100, 1, padG), upG = cg(c, 0, upB), ulp = cf(c, 'lowpass', 3000, 1, upG),
      bass = mono(c, blp, ['sawtooth', 1, 1, 'sawtooth', 2, 0.35]), lead = mono(c, llp, ['pulse', 1, 0.9, 'sawtooth', 0.5, 0.6, 'sawtooth', 1, 0.4]),
      cnt = mono(c, cf(c, 'lowpass', 3600, 1, cntB), ['pulse', 1, 0.8]), kick = mono(c, drB, ['sine', 1, 1, 'triangle', 2, 0.3]), body = mono(c, snB, ['triangle', 1, 0.6]),
      sg = cg(c, 0.0001, snB), hg = cg(c, 0.0001, hatB), war = drum(c, warB), roar = cg(c, 0, cbus(c, 0.5, 0.3)),
      p1 = pad(c, plp, 'sawtooth', 0.3, 8), p2 = pad(c, ulp, 'sawtooth', 0.32, 6, 3), vib = clfo(c, 5.5, 8), vox = singer(c, cbus(c, 0.3, 0.9)), k;
    lead.o[2].detune.value = 12;
    for (k = 0; k < 3; k++) vib.connect(lead.o[k].detune);
    cnoise(c, white, cf(c, 'bandpass', 1900, 0.7, sg)); cnoise(c, white, cf(c, 'highpass', 6500, 0.7, hg));
    cnoise(c, brown, cf(c, 'lowpass', 500, 0.7, roar));
    clfo(c, 9.87, 0.4, upG.gain);                          // tremolo strings, in sixteenths
    lay(c, blp.frequency, 0, 1, 330, 900); lay(c, llp.frequency, 0, 1, 1500, 3400);
    cseq(c, d, t + 0.05, function (i, tt) {
      var s = i & 15, bar = (i >> 4) & 31, sec = bar >> 3, hole = bar === 15 && s, run = bar === 31, ch = A2C[bar], q = s >> 2, row = A2M[bar], n, o;
      if (!(s & 7)) thump(pl, tt, s ? 0.5 : 0.8);
      if (bar === 15 && !(s & 3)) bow(vox, D4 * 2 * st(A2M[0][q]), tt, d * 4, 0.9, 0.03);   // in the hole, over the roar, the voice, once
      if (bar === 16 && !s) bow(vox, D4 * 2, tt, d * 12, 0.7, 0.03);
      if (!s) {
        chord(p1, ch, D3, tt, 0.015); chord(p2, ch, D4 * (sec === 2 ? 2 : 1), tt, 0.015);
        padG.gain.setTargetAtTime(0.35, tt, 0.012); padG.gain.setTargetAtTime(1, tt + 0.04, 0.25);
        upG.gain.setTargetAtTime(0.6, tt, 0.1);
        if (bar === 15) {                                  // the drop-out: one stroke, and the sky answers
          padG.gain.setTargetAtTime(0, tt + d, 0.03); upG.gain.setTargetAtTime(0, tt + d, 0.03);
          roar.gain.setTargetAtTime(0.9, tt + d * 2, 0.12); roar.gain.setTargetAtTime(0, tt + d * 9, 0.18);
        }
        if (!(bar & 7) || sec === 2) fmBell(voice(bellB, 0, 1), D4 * st(sec === 2 ? CT[ch][0] - 12 : 0), tt, 2.6, 0.7, 1.6);
      }
      n = +WAR[sec][s];
      if (run) n = 3 + (s >> 1);
      if (n && !hole) boom(war, tt, n > 6 ? 88 : n > 4 ? 118 : 150, n > 6 ? 0.28 : d * 0.95, n / 10);
      if (hole) {                                          // pickup out of the hole
        if (s > 11) { env(sg.gain, tt, 0.002, d * 0.9, 0.2 * (s - 11)); boom(war, tt, 150, d * 0.95, 0.2 * (s - 11)); }
        return;
      }
      n = OST[ch === 'd' && sec !== 2 ? 0 : sec === 2 ? 2 : 1][s];
      if (n > X) mnote(bass, D2 * st(RT[ch] + n), tt, d * 0.92, s === 0 || s === 3 || s === 6 || s === 8 || s === 11 || s === 14 ? 0.95 : 0.55, 0.004, 0.4);
      if (run) { if (!(s & 1)) mnote(lead, D4 * st(RUN[s >> 1]), tt, 1.85 * d, 0.6 + s * 0.02, 0.008, 0.6); }
      else if (sec === 1) {                                // stuttered eighths, an octave up
        if (!(s & 1)) { while (q > 0 && row[q] === H) q--; if (row[q] > X) mnote(lead, D4 * 2 * st(row[q]), tt, 1.75 * d, s & 2 ? 0.45 : 0.7, 0.006, 0.5); }
      } else if (!(s & 3) && row[q] > X) mnote(lead, D4 * st(row[q]), tt, (tones(row, q) * 4 - 0.35) * d, 0.9, sec === 2 ? 0.05 : 0.01, 0.65);
      if (!(s & 1) && bar > 3) {                           // counter-line: chord tones over two octaves
        o = ARP[(s >> 1) + (bar & 1) * 3 & 7];
        mnote(cnt, D4 * (sec === 1 ? 1 : 2) * st(CT[ch][o % 3] + (o > 2 ? 12 : 0)), tt, 1.7 * d, 0.8, 0.005, 0.3);
      }
      if (sec === 2 ? s === 0 || s === 10 : !(s & 3)) { if (!duck) mnote(kick, 110, tt, 0.18, 0.9, 0.003, 0, 42, 0.08); }
      n = run ? 2 + (s >> 1) : +SNR[sec][s];
      if (n) { env(sg.gain, tt, 0.002, n > 5 ? 0.19 : d * 0.9, n / 9); if (n > 5) mnote(body, 210, tt, 0.09, 0.6, 0.002, 0, 140, 0.08); }
      env(hg.gain, tt, 0.002, d * (s & 3 ? 0.5 : 0.9), s & 1 ? 0.35 : s & 2 ? 0.8 : 0.55);
    });
  };

  // III. The Thief. The Altar's own bars on a tape that has been cut: 7/8 at 96 (each bar short by an eighth), 24 bars (52 s).
  // Only the menu's own click keeps time, and it is outside the tape. In the last eight bars the note D has been stolen.
  var A3O = [0, 1, 2, 3, 4, 5, 4, 6, 8, 9, 8, 9, 10, 11, 13, 14, 16, 17, 16, 17, 18, 20, 21, 22],   // which bar of altar1 is spliced where
    // per bar: kind, first sixteenth, length. m mute, s stutter, d tape droop, r reversed swell into the barline
    A3X = ['', 'r95', 'm86', 's95', '', 'm43', 's15', 'r59', '', 's95', 'd77', 'm05', 'r77', 's17', 'm95', 'r59',
      'm86', 's95', 'm05', 'd68', 'r95', 's16', 'm39', 's95'],
    CLK = ['9000700070000', '9000700000700', '0000700070000', '9000000070700', '9000700070000', '9000700000000', '9070700070000', '0000000070707'],
    DUD = ['90000000600000', '90000500000000', '00000000700030', '90000000000067'];
  var DET = [0, 22, 0, -38, -16, 16, -16, 16, -16, 16];
  CUES.altar3 = function (c, t) {
    var pl = altar(c, 0.55), d = 15 / 96, tape = cg(c, 1), dry = cg(c, 1), dl = ctx.createDelay(0.2), din = cg(c, 1, dl), fb = cg(c, 0, dl), wet = cg(c, 0),
      out = cbus(c, 1.45, 0.35), box = cg(c, 1), clkB = cbus(c, 0.16, 0.12), bass = str(c, cf(c, 'lowpass', 360, 3, cg(c, 0.3, tape)), 'sawtooth', 22),
      mel = str(c, cf(c, 'lowpass', 3000, 3, cg(c, 0.34, tape)), 'pulse', -38), padG = cg(c, 0, cg(c, 0.14, tape)), p1 = pad(c, cf(c, 'lowpass', 750, 2, padG), 'sawtooth', 0.3, 16),
      revB = cg(c, 0.3, tape), drB = lbus(c, 0.55, 0.3, 0.2, 0.7, 0.04), cntB = lbus(c, 0.2, 0.6, 0.35, 0.8), upB = lbus(c, 0.1, 0.6, 0.55, 1),
      dr = drum(c, drB), ug = cg(c, 0.8, upB), det = [], wow = clfo(c, 0.37, 24), k;
    c.n.push(dl); dl.delayTime.value = d;
    box.connect(cf(c, 'highpass', 330, 0.7, cg(c, 0.62, out))); box.connect(cf(c, 'bandpass', 1500, 1.1, cg(c, 1.1, out)));   // the stolen music comes out of something small
    tape.connect(dry); dry.connect(box); tape.connect(din); dl.connect(fb); dl.connect(wet); wet.connect(box);
    cosc(c, 'sine', D4 * 2, 0, 0.5, ug); cosc(c, 'sine', D4 * 2 * st(1), 0, 0.4, ug); clfo(c, 7.3, 0.3, ug.gain);   // a wire: D against E flat
    bass.o.concat(mel.o, p1).forEach(function (o) { wow.connect(o.detune); det.push(o.detune); });
    lay(c, clkB.gain, 0, 1, 0.13, 0.22);
    function sw(p, v, tt) { p.setTargetAtTime(v, tt, 0.002); }
    cseq(c, d, t + 0.05, function (i, tt) {
      var s = i % 14, bar = (i / 14 | 0) % 24, sec = bar >> 3, src = A3O[bar], h = src * 2 + (s ? 1 : 0), x = A3X[bar], x0 = +x[1], x1 = Math.min(14, x0 + +x[2]), n, v, len, k;
      if (s === 0 || s === 8) {                            // 4 + 3 eighths: the bar limps on its second foot
        len = d * (s ? 6 : 8);
        thump(pl, tt, s ? 0.45 : 0.85);
        chord(p1, A1C[h], D3, tt, 0.03);
        padG.gain.setTargetAtTime(0.4, tt, 0.01); padG.gain.setTargetAtTime(sec === 1 ? 0.5 : 1, tt + 0.08, 0.3);
        bow(bass, D2 * st(A1B[h]), tt, len * (sec === 1 ? 0.4 : 1), 0.8, 0.03);
        n = A1M[h];
        if (n > X && !(sec === 2 && !(n % 12))) bow(mel, (sec === 1 ? D4 : D3) * st(n), tt, len, 0.8, 0.03);
        else if (sec === 2 && n === 0) { v = voice(clkB, 0, 1); osc(v, 'triangle', 330, tt, 0.09, 0.9, { f1: 247, gt: 0.07 }); }   // the dead button where D was
      }
      if (s === x1 || !s) {               // the tape is spliced back
        sw(dry.gain, 1, tt); sw(din.gain, 1, tt); sw(fb.gain, 0, tt); sw(wet.gain, 0, tt);
        if (!s) for (k = 0; k < det.length; k++) det[k].setValueAtTime(DET[k], tt);
      }
      if (s === x0 && x[0] === 'm') sw(dry.gain, 0, tt);
      if (s === x0 && x[0] === 's') { sw(dry.gain, 0, tt); sw(din.gain, 0, tt); sw(fb.gain, 0.98, tt); }   // the delay line now holds the sixteenth just gone
      if (x[0] === 's' && s >= x0 && s < x1) for (k = 0, n = s > x1 - 3 ? 2 : 1; k < n; k++) { sw(wet.gain, 1.2, tt + k * d / 2); sw(wet.gain, 0, tt + (k + 0.62) * d / n); }
      if (s === x0 && x[0] === 'd') for (k = 0; k < det.length; k++) { det[k].setValueAtTime(DET[k], tt); det[k].linearRampToValueAtTime(-1300, tt + (x1 - x0) * d); }
      if (s === x0 && x[0] === 'r') {
        len = (x1 - x0) * d; v = voice(revB, 0, 1);
        for (k = 0; k < 3; k++) osc(v, 'sine', D4 * st([0, 7, 13][k]), tt, len + 0.015, [0.7, 0.5, 0.2][k], { a: len, x: 1, c: k * 14 });
        noise(v, tt, len + 0.015, 0.25, { ft: 'bandpass', f: 900, f1: 3800, q: 1, a: len, x: 1 });
      }
      n = +(CLK[bar & 7][s] || 0);
      if (n) { v = voice(clkB, 0, 1); osc(v, 'triangle', n > 8 ? 1174.66 : 880, tt, 0.04, n / 9); osc(v, 'square', n > 8 ? 2349.3 : 1760, tt, 0.014, 0.12); }
      n = +DUD[(bar + sec) & 3][s];
      if (n) boom(dr, tt, n > 6 ? 74 : 110, 0.3, n / 9);
      if ((s === 3 || s === 10 || (sec && s === 5)) && (bar & 3) !== 2)   // glass, off the beat
        osc(voice(cntB, 0, 1), 'triangle', D4 * 2 * st(CT[A1C[src * 2 + (s > 7 ? 1 : 0)]][(bar + s) % 3]), tt, 0.5, 0.7, { c: 18, f1: 0 });
    });
  };

  // IV. Show Me My Rival. 60 bpm, 32 bars (128 s). The motif as it was; then its flat second lifts (E for E flat) and it finds the
  // rest of its melody; the last bar is D major. resolve() leaves at the next barline for an eight-bar coda that stays there.
  var A4M = [0, H, 1, H, 3, H, 1, H, 0, H, H, H, -5, H, H, H, -4, H, -5, H, -7, H, -5, H, 0, H, H, H, H, H, X, X,
      0, 2, 3, 2, 0, H, -5, H, -4, -2, 0, -2, -5, H, H, H, 0, 2, 3, 5, 7, H, 3, H, 2, H, 0, -2, 0, H, H, X,
      7, H, 5, 3, 2, H, 3, 5, 3, H, 2, 0, -1, H, 0, 2, 3, H, 2, 0, 0, H, -2, -4, -5, H, 0, H, 2, H, -1, H,
      0, 2, 3, 2, 0, H, -5, H, -4, -2, 0, 3, 7, H, H, 5, 3, H, 2, 0, 2, H, -1, H, 0, H, 2, H, 4, H, H, H,
      0, 2, 4, 2, 0, H, -5, H, -3, -1, 0, -1, -5, H, H, H, 0, 2, 4, 7, 9, H, 7, H, 5, 4, 2, H, 0, H, H, H],   // coda, in D
    A4C = '55555555' + 'dbgdbfCd' + 'bCdabgda' + 'dbgfba5D' + 'DGGDDGaD',
    A4K = [X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, 3, 7, 8, 3, 5, 0, 3, 0, -4, 0, 3, -2, 2, -2, 0, -5,
      0, 3, 5, 2, 7, 3, 2, 7, 8, 3, 5, 0, 3, 0, 2, -5, 0, 3, 3, 8, 8, 5, 7, 10, 8, 3, 7, 2, 0, 7, 7, H,
      0, 7, 5, 0, 5, 9, 7, 0, 4, 7, 9, 5, 7, 2, 0, H];
  CUES.altar4 = function (c, t) {
    var pl = altar(c, 0.6), line = cbus(c, 0.24, 0.9), lowB = cbus(c, 0.11, 0.3), padB = cbus(c, 0.2, 0.7), cntB = lbus(c, 0.22, 0.6, 0.25, 0.7, 0.03), upB = lbus(c, 0.12, 0.8, 0.45, 1), drB = lbus(c, 0.4, 0.5, 0.3, 0.8),
      hi = singer(c, line), low = mono(c, lowB, ['sine', 1, 1, 'triangle', 2, 0.35, 'sine', 3, 0.12]),
      cnt = str(c, cf(c, 'lowpass', 1100, 1, cntB), 'sawtooth', 8), padG = cg(c, 0, padB), upG = cg(c, 0, upB), p1 = pad(c, cf(c, 'lowpass', 1000, 0.7, padG), 'triangle', 0.3, 6), p2 = pad(c, upG, 'sine', 0.45, 5, 3),
      dr = drum(c, drB), off = -1;
    clfo(c, 0.13, 0.15, upG.gain); lay(c, padB.gain, 0, 1, 0.09, 0.19);
    cseq(c, 1, t + 0.1, function (i, tt) {
      if (c.res && off < 0) {                              // resolve(): on this beat everyone stops but the voice. The motif as it was, bare; then the coda
        off = i + 4;
        [padG, upG, low.g, cnt.g, hi.g].forEach(function (g) { g.gain.cancelScheduledValues(tt); g.gain.setTargetAtTime(0.0001, tt, g === hi.g ? 0.03 : 0.3); });
      }
      if (i < off) { bow(hi, D4 * 2 * st(A1I[i - off + 4]), tt, 1, 0.75, 0.06); return; }
      var s = i & 3, bar = off < 0 ? (i >> 2) & 31 : 32 + ((i - off) >> 2), end = bar > 39, n, ch, full;
      if (end) bar = 39;
      ch = A4C[bar]; full = bar > 15 && bar < 31 || bar > 31;
      thump(pl, tt, (end ? 0.3 : s ? 0.35 : 0.75) * (bar < 8 ? 0.45 : 0.7));
      if (end) return;                                     // the last chord is held for as long as anyone stays
      if (!s) {
        chord(p1, ch, D3, tt, 0.12); chord(p2, ch, D4 * 2, tt, 0.12);
        n = bar < 8 ? 0.25 + bar * 0.03 : bar < 16 ? 0.7 : 1;
        padG.gain.setTargetAtTime(n * 0.7, tt, 0.15); padG.gain.setTargetAtTime(n, tt + 0.8, 0.9);
        upG.gain.setTargetAtTime(bar < 8 ? 0.15 : full || ch === 'D' ? 1 : 0.5, tt, 1);
        bow(low, D2 * st(RT[ch]), tt, 4, bar < 8 ? 0.3 : 0.8, 0.15);
        if (full && ch !== 'D' || bar === 31 || bar === 32) boom(dr, tt, 70, 0.9, bar === 31 ? 1 : 0.7);
      }
      if (full && s === 3 && (bar & 1)) { boom(dr, tt, 82, 0.4, 0.35); boom(dr, tt + 0.5, 82, 0.4, 0.5); }
      n = A4M[bar * 4 + s];
      if (n > X) bow(hi, D4 * 2 * st(n), tt, tones(A4M, bar * 4 + s), bar < 8 ? 0.5 : full ? 0.85 : 0.7, 0.05);
      if (!(s & 1)) { n = A4K[bar * 2 + (s >> 1)]; if (n > X) bow(cnt, D3 * st(n), tt, n === A4K[bar * 2 + 1] && bar === 31 ? 4 : 2, 0.8, 0.16); }
    });
  };

  // ---- section 4: three middle movements. Same motif, same hour. Each has a dial of its own beside intensity().
  CT.x = [2, 5, 8]; RT.x = 2;
  // A dial: params with one value per state. Pending events are dropped first, so any state may follow any other at any time.
  function dial(c, p, a) { c.dial.push([p, a]); p.value = a[c.di]; return p; }
  function turn(c, k, t, tc) { c.di = k; for (var i = 0, p; i < c.dial.length; i++) { p = c.dial[i][0]; p.cancelScheduledValues(t); p.setTargetAtTime(c.dial[i][1][k], t, tc); } }

  // V. The Toll. 63 bpm, 32 bars (122 s): eight four-bar counts. Three strokes, two strokes, one stroke, bell. The great bell is always D;
  // the harmony starts each count a semitone or so higher (D Eb E F | G Ab A) and at the dominant steps up to B flat instead of home.
  // tollCount(): 3 a room; 2 the clockwork; 1 everything, and the room is gone; 0 nothing at all, then the strike, then its hum.
  var A5M = [0, H, 1, H, 3, H, 1, H, 0, H, -5, H, X, X, X, X, 1, H, 2, H, 5, H, 2, H, 1, H, -4, H, X, X, X, X,
      2, 3, 5, 3, 2, H, -2, H, 2, 3, 5, H, X, X, X, X, 3, 5, 6, 5, 3, H, 0, H, 3, 5, 6, H, X, X, X, X,
      5, 6, 8, 6, 5, H, 0, H, 5, 6, 8, H, X, X, X, X, 6, 8, 10, 8, 6, H, 1, H, 6, 8, 10, H, X, X, X, X,
      7, 8, 10, 8, 7, H, 2, H, 7, 8, 10, 11, X, X, X, X, 13, H, 12, 10, 8, H, 7, H, 5, 3, 1, H, X, X, X, X],
    A5C = 'ddd5eec5xxx5nnn5ggg5hhh5aaa5bbe5', A5R = [0, 1, 2, 3, 5, 6, 7, 8], A5L = [0.35, 0.5, 0.66, 0.85, 0.5, 0.7, 0.9, 1], toll = 3, stk = 1;
  CUES.altar5 = function (c, t) {
    c.dial = []; c.di = 3 - toll;
    var pl = altar(c, 0.5), q = 60 / 63, d = q / 4, body = cg(c, 1, c.out), room = cg(c, 1, c.send),
      b = function (lvl, snd) { var g = cg(c, lvl, body); g.connect(cg(c, snd, room)); return g; },
      dl = function (dst, a) { var g = cg(c, 1, dst); dial(c, g.gain, a); return g; },
      il = function (dst, lvl, lo, hi, v0) { var g = cg(c, 0, dst); lay(c, g.gain, lo, hi, v0 || 0, lvl); return g; },
      low = b(0.42, 0.2), melB = b(0.44, 0.5), bellB = b(0.66, 0.7), padB = b(0.17, 0.6), clkB = dl(b(0.42, 0.1), [0, 0.7, 1, 0]), hiB = dl(b(0.17, 0.5), [0, 0.25, 1, 0]),
      drB = il(b(0.6, 0.25), 1, 0.1, 0.8, 0.25), octB = dl(melB, [0, 0.7, 1, 0]),
      shB = cg(c, 0.115, c.out), blp = cf(c, 'lowpass', 340, 4, low), mlp = cg(c, 1), vow = cf(c, 'bandpass', 430, 5, cg(c, 1.5, melB)), vo2 = cf(c, 'bandpass', 860, 6, cg(c, 1.1, melB)), vo3 = cf(c, 'bandpass', 2700, 5, cg(c, 0.8, melB)), padG = cg(c, 0, padB),
      hiG = cg(c, 1, il(hiB, 1, 0, 0.8, 0.45)), bass = str(c, blp, 'sawtooth', 9), mel = str(c, mlp, 'sawtooth', -8), oct = str(c, cf(c, 'lowpass', 2600, 1.5, octB), 'pulse', 7),
      p1 = pad(c, cf(c, 'lowpass', 500, 1, padG), 'triangle', 0.4, 7), p2 = pad(c, cf(c, 'lowpass', 3200, 1, hiG), 'sawtooth', 0.32, 8, 3), dr = drum(c, drB),
      cg1 = cg(c, 0.0001, clkB), cg2 = cg(c, 0.0001, clkB), iro = mono(c, clkB, ['triangle', 1, 0.6, 'sine', 2.71, 0.4, 'sine', 5.4, 0.2]),
      aft = cg(c, 0, c.out), sh = [], base = 0, grp = 0, k;
    dial(c, body.gain, [0.86, 1, 1, 0]); dial(c, room.gain, [1.15, 0.55, 0.08, 0]);
    dial(c, shB.gain, [0.045, 0.085, 0.14, 0]); shB.connect(cg(c, 0.5, room));
    mlp.connect(vow); mlp.connect(vo2); mlp.connect(vo3);  // three formants: men's voices, no words
    lay(c, vo2.frequency, 0.1, 1, 760, 1020); lay(c, blp.frequency, 0, 1, 170, 380);
    cnoise(c, white, cf(c, 'bandpass', 3100, 5, cg1)); cnoise(c, white, cf(c, 'bandpass', 5200, 3, cg2));
    clfo(c, 8.4, 0.42, hiG.gain);
    aft.connect(cg(c, 0.7, c.send));                       // what is left at zero: the hum of the bell and a wire of D against E flat
    cosc(c, 'sine', D2, 0, 0.09, aft); cosc(c, 'sine', D2 + 0.41, 0, 0.08, aft); cosc(c, 'triangle', D3, 0, 0.035, aft); cosc(c, 'sine', D3 * 1.2, 3, 0.025, aft);
    cosc(c, 'sine', D4 * 4, 0, 0.007, aft); cosc(c, 'sine', D4 * 4 * st(1), 0, 0.006, aft);
    if (!toll) aft.gain.value = 0.4;
    c.toll = function (n, was, at) {                       // called by tollCount()
      var tt = now();
      turn(c, 3 - n, tt, n ? 0.18 : 0.012);
      aft.gain.cancelScheduledValues(tt); aft.gain.setTargetAtTime(0, tt, 0.05);
      if (!n) { c.quietTo = at; aft.gain.setTargetAtTime(0.4, at + 0.4, 0.8); shB.gain.setTargetAtTime(0.018, at + 1.5, 1.2); }
      else if (!was) c.go = 1;                             // out of the silence the count begins again, one step higher
    };
    // the climb: seven octaves of one note, always rising, fading in below as it fades out above (faster as the count falls)
    for (k = 0; k < 7; k++) { sh.push({ p: k, g: cg(c, 0.0001, shB) }); sh[k].o = cosc(c, 'triangle', D1 * Math.pow(2, k), 0, 1, sh[k].g); }
    cseq(c, q, t + 0.05, function (i, tt) {
      var r = [1, 1.7, 3, 1][3 - toll] / 48, k, s, h;
      for (k = 0; k < 7; k++) {
        s = sh[k]; h = Math.sin(Math.PI * s.p / 7);
        if (!i) { s.o.frequency.setValueAtTime(D1 * Math.pow(2, k), tt); s.g.gain.setValueAtTime(h * h + 0.0001, tt); }
        s.p += r;
        if (s.p >= 7) { s.p = r; s.o.frequency.setValueAtTime(D1, tt); }
        s.o.frequency.exponentialRampToValueAtTime(D1 * Math.pow(2, s.p), tt + q); h = Math.sin(Math.PI * s.p / 7); s.g.gain.linearRampToValueAtTime(h * h * (s.p > 5 ? 0.6 : 1) + 0.0001, tt + q);
      }
    });
    cseq(c, d, t + 0.05, function (i, tt) {
      if (c.go && toll) { c.go = 0; base = i; grp = (grp + 1) & 7; }
      if (!toll) { if (!(i & 7) && tt > (c.quietTo || 0) + 1.2) thump(pl, tt, 0.4); return; }
      var pos = (i - base + grp * 64) % 512, s = pos & 15, bar = pos >> 4, g = bar >> 2, bi = bar & 3, bell = bi === 3, z = s >> 2, on = !(s & 3), l = A5L[g], n, v;
      if (base && (pos & 63) === 0) { grp = g; base = i; }
      if (on && !(z & 1)) thump(pl, tt, z ? 0.45 : 0.9);
      if (!s) {
        chord(p1, A5C[bar], D3, tt, bell ? 0.3 : 0.08); chord(p2, A5C[bar], D4 * 2, tt, 0.04);
        padG.gain.setTargetAtTime(bell ? 0.06 : 0.6 * l, tt, 0.05); padG.gain.setTargetAtTime(bell ? 0.5 * l : 1.25 * l, tt + (bell ? q * 1.6 : 0.4), bell ? 0.7 : 0.5);
        hiG.gain.setTargetAtTime((bell ? 0.05 : 0.4 + bi * 0.4) * l, tt, bell ? 0.03 : 0.5);
        bow(bass, D2 * st(A5R[g] > 6 && !bell ? A5R[g] - 12 : A5R[g]), tt, q * 4, bell ? 0.55 : 0.6 + 0.35 * l, bell ? 0.02 : 0.12);
        if (bell) {                                        // the colossus. Under its ring the floor slides up to the next count
          v = voice(bellB, 0, 1); great(v, tt, D3, 5.6, 0.5, 8); noise(v, tt, 0.3, 0.5, { ft: 'lowpass', f: 800, f1: 120, gt: 0.2 });
          boom(dr, tt, 74, 0.7, 1);
          n = A5R[(g + 1) & 7]; if (n > 6) n -= 12;
          for (k = 0; k < 2; k++) bass.o[k].frequency.setTargetAtTime(D2 * st(n), tt + q * 1.5, 0.75);
        }
      }
      if (on && !bell && z < 3 - bi) {                     // the count itself: 3 strokes, 2, 1
        v = voice(bellB, 0, 1); fmBell(v, D3 * st([0, 1, 3][bi]) * 2, tt, 1.5, 0.3, 0.9); boom(dr, tt, 92 - z * 5, 0.4, 0.8 - z * 0.15);
      }
      if (bi === 2 && s === 14) { padG.gain.setTargetAtTime(0, tt, 0.03); hiG.gain.setTargetAtTime(0, tt, 0.03); }   // half a beat of nothing before it lands
      if (bi === 2 && s > 7 && s < 14) boom(dr, tt, 120 + s * 2, d * 0.95, (0.15 + (s - 7) * 0.13) * (0.4 + 0.6 * l));   // the rope is pulled
      if (on && !bell) {
        n = A5M[bar * 4 + z];
        if (n > X) { v = tones(A5M, bar * 4 + z); v = Math.min(v, 4 - z) * q; bow(mel, D3 * st(n), tt, v, 0.85, 0.08); if (g > 1) bow(oct, D4 * st(n), tt, v, 0.75 * l, 0.06); }
      }
      if (!(s & 1)) {                                      // clockwork: tick, tock, and at count 1 the teeth between
        env(cg1.gain, tt, 0.001, 0.05, s & 2 ? 0.5 : 0.95);
        if (!bell || s > 7) mnote(iro, (s & 2 ? 220 : 293.66) * st(A5R[g] ? 1 : 0), tt, 0.1, s & 2 ? 0.25 : 0.42, 0.001);
      }
      if (toll === 1 && s & 1 || bi === 2 && toll < 3) env(cg2.gain, tt, 0.001, 0.035, 0.35 + (s & 3) * 0.12);
    });
  };

  // VI. The Wager. A waltz at 172, 64 bars of 3/4 (67 s): the box has the tune, the organ has it, a trio over it that will not settle, then both
  // at once. The motif is the first four bars. stake(): 1 a little out of tune; 2 a second player, half a beat behind; 3 the floor tilts.
  var A6M = [[0, H, 1, H, 3, H], [1, H, H, X, 1, 2], [0, H, H, H, -5, H], [3, H, H, X, X, X], [5, H, 7, H, 8, H], [7, H, H, X, 7, 8], [5, H, H, H, 2, H], [-1, H, H, X, X, X],
      [12, X, 12, 13, 12, X], [8, X, 8, 10, 8, X], [5, X, 5, 7, 5, X], [3, H, 1, H, 0, H], [1, H, 3, H, 5, H], [7, H, 8, H, 11, H], [12, H, H, H, 7, H], [0, X, X, X, X, X],
      [10, H, H, H, H, H], [8, H, H, H, 7, H], [7, H, H, H, H, H], [3, H, H, H, 5, H], [8, H, H, H, H, H], [5, H, H, H, 1, H], [2, H, H, H, H, H], [-1, X, 2, X, 5, X],
      [12, H, H, H, H, H], [10, H, H, H, 8, H], [10, H, H, H, H, H], [5, H, H, H, 8, H], [10, H, H, H, H, H], [6, H, H, H, 8, H], [7, 8, 7, 5, 7, 8], [11, X, 11, X, 11, X]],
    A6C = 'deddgdaadbgeeadd' + 'ggddeeaabbgghhaa', RIF = [0, 0.17, 0.32, 0.45, 0.56, 0.65, 0.73, 0.8, 0.86, 0.91, 0.96];
  CUES.altar6 = function (c, t) {
    c.dial = []; c.di = stk - 1;
    var pl = altar(c, 0.5), q = 60 / 172, boxB = cbus(c, 0.4, 0.5), orgB = cbus(c, 0.19, 0.28), oomB = cbus(c, 0.5, 0.12), pahB = cbus(c, 0.21, 0.2), crdB = lbus(c, 0.6, 0.15, 0.05, 0.6, 0.3), laB = cbus(c, 0.17, 0.5),
      drB = lbus(c, 0.5, 0.2, 0.2, 0.7, 0.05), hiB = lbus(c, 0.12, 0.5, 0.5, 1), sway = side(c, 0, boxB), drunk = cg(c, 1, orgB), box = [], k,
      org = mono(c, cf(c, 'lowpass', 2300, 2, orgB), ['pulse', 1, 0.8, 'square', 2, 0.25]), late = mono(c, cf(c, 'lowpass', 1700, 2, drunk), ['pulse', 1, 0.7, 'triangle', 2, 0.6]),
      oom = mono(c, cf(c, 'lowpass', 420, 3, oomB), ['sawtooth', 1, 0.8, 'triangle', 2, 0.5]), pahG = cg(c, 0.0001, pahB), p1 = pad(c, cf(c, 'lowpass', 1500, 2, pahG), 'square', 0.17, 9),
      cardA = cg(c, 0.0001, crdB), cardB = cg(c, 0.0001, crdB), la = mono(c, laB, ['triangle', 1, 1, 'pulse', 0.5, 0.25]), dr = drum(c, drB), arp = mono(c, hiB, ['sine', 1, 0.8, 'triangle', 2, 0.3]),
      wow = cg(c, 0), lurch = cg(c, 0), turnN = 0, os = [];
    dial(c, drunk.gain, [0, 0.95, 1.5]); dial(c, wow.gain, [5, 16, 42]); dial(c, lurch.gain, [2, 12, 48]); dial(c, laB.gain, [0.15, 0.24, 0.36]);
    clfo(c, 0.61, 1).connect(wow); clfo(c, 0.17, 1).connect(lurch);
    for (k = 0; k < 3; k++) { box.push(mono(c, sway, ['sine', 1, 0.75, 'triangle', 1, 0.3, 'sine', 4, 0.16, 'sine', 6.27, 0.07])); box[k].o.forEach(function (o) { o.detune.value = [-11, 7, 17][k]; }); os = os.concat(box[k].o); }
    late.o.forEach(function (o) { o.detune.value = -33; }); org.o[1].detune.value = 14;
    os = os.concat(org.o, late.o, oom.o, p1, la.o, arp.o); os.forEach(function (o) { wow.connect(o.detune); lurch.connect(o.detune); });
    if (sway.pan) { k = cg(c, 0, sway.pan); dial(c, k.gain, [0.1, 0.35, 0.75]); clfo(c, 0.23, 1).connect(k); }
    cnoise(c, white, cf(c, 'bandpass', 4200, 0.9, cardA)); cnoise(c, white, cf(c, 'bandpass', 1900, 1.2, cardB));
    lay(c, pahB.gain, 0, 0.8, 0.17, 0.29);
    c.stake = function (n) { turn(c, n - 1, now(), 0.35); };
    cseq(c, 0, t + 0.05, function (i, tt) {
      var s = i % 6, bar = (i / 6 | 0) & 63, sec = bar >> 4, b16 = bar & 15, row = A6M[sec === 2 ? 16 + b16 : b16], ch = A6C[(sec === 2 ? 16 : 0) + b16], z = stk - 1, trio = sec === 2, hole = trio && b16 === 15,
        d = q / 2 * [1, 0.965, 0.92][z] * (1 + [0.012, 0.05, 0.13][z] * Math.sin(i * Math.PI / 12) + (s === 3 ? [0.03, 0.08, 0.16][z] : 0)), n, o, k;
      if ((bar & 7) === 7 && s === 5) d *= [1.1, 1.4, 2][z];                     // it nearly falls over, and catches itself
      n = row[s];
      if (n > X) {
        k = tones(row, s) * d;
        if (sec !== 1) {
          mnote(box[turnN = (turnN + 1) % 3], D4 * 2 * st(n), tt, 0.85, 0.85, 0.002);
          if (sec === 3) mnote(box[turnN = (turnN + 1) % 3], D4 * 4 * st(n), tt + 0.03 + z * 0.02, 0.6, 0.4, 0.002);
        }
        if (sec) mnote(org, D4 * st(n), tt, k * 0.92, sec === 2 ? 0.6 : 0.85, 0.02, 0.75);
        mnote(late, D4 * (sec === 1 ? 2 : 1) * st(n), tt + d * (0.5 + z * 0.4), Math.max(0.1, k * 0.9 - 0.02), 0.7, 0.02, 0.7);
      }
      if (sec === 1 || sec === 2) {                        // the box, relieved of the tune, chatters over it
        o = ARP[(i + (bar & 1) * 2) % 8];
        if (!hole && (sec === 1 || s & 1)) mnote(box[turnN = (turnN + 1) % 3], D4 * 2 * st(CT[ch][o % 3] + (o > 2 ? 12 : 0)), tt, 0.5, s & 1 ? 0.35 : 0.5, 0.002);
      }
      if (!hole && (s & 1 || sec === 3)) mnote(arp, D4 * 4 * st(CT[ch][(i * 2 + bar) % 3]), tt, d * 0.9, 0.7, 0.003);
      if (!s) {
        chord(p1, ch, D3, tt, 0.004);
        n = RT[ch] + (bar & 1 ? (ch === 'x' ? 6 : 7) : 0); if (n > 6) n -= 12;
        if (CT[ch].indexOf((n + 24) % 12) < 0) n = RT[ch];
        if (!hole) mnote(oom, D2 * st(trio ? RT[ch] : n), tt, d * (trio ? 3.4 : 1.9), trio ? 0.36 : sec === 3 ? 1 : 0.85, 0.008, 0.45);
        if (!trio) boom(dr, tt, 78, 0.24, sec === 3 ? 1 : 0.6);
        thump(pl, tt, bar & 1 ? 0.5 : 0.85);
        if ((bar & 3) === 3) for (k = 0; k < 11; k++) env((k & 1 ? cardB : cardA).gain, tt + RIF[k] * d * 5.4 + k * 0.001, 0.001, Math.min(0.032, 0.09 - k * 0.006), 0.35 + k * 0.055);   // a riffle, and
        if (!(bar & 3)) env(cardA.gain, tt, 0.02, 0.16, 0.5);                    // the deck squared on the table
      } else if (!(s & 1) && !hole) {
        env(pahG.gain, tt, 0.006, d * (s === 4 ? 1.1 : 1.35), trio ? 0.55 : 1);
        if (!trio && (bar & 3) !== 3) env(cardB.gain, tt, 0.001, 0.045, s === 4 ? 0.7 : 0.45);
      }
      if (hole || (bar & 7) === 7 || sec === 3 && (bar & 7) === 3) { n = [13, 12, 10, 8, 7, 5][s]; mnote(la, D4 * 2 * st(n), tt, Math.min(0.13, d * 0.85), 0.9 - s * 0.08, 0.006, 0, D4 * 2 * st(n) * 1.3, 0.06); }
      return d;
    });
  };
  function side(c, p, dst) {                               // where in the stereo field; a plain gain where there is no panner
    if (!ctx.createStereoPanner) return cg(c, 1, dst);
    var n = ctx.createStereoPanner(); n.pan.value = p; n.connect(dst); c.n.push(n); return n;
  }

  // VII. The Late Mirror. 54 bpm, 24 bars (107 s). Every sound is made twice: here, and a beat later, a quarter tone flat, over there.
  // From bar 16 to 23 it is the other side that begins, and you who are late.
  var A7M = [0, H, 1, H, 3, H, 1, H, 0, H, H, H, -5, H, H, X, 3, H, H, H, 1, H, H, X, 0, H, H, H, H, H, X, X,
      7, H, 5, 3, 1, H, 0, H, 8, H, 7, H, 3, H, H, H, 5, 3, 1, H, 0, H, -2, H, -4, H, -5, H, 0, H, X, X,
      0, 1, 3, 1, 0, H, -5, H, 3, H, 1, H, 0, H, H, X, 7, 8, 10, 8, 7, H, 3, H, 1, H, H, H, X, X, X, X],
    A7C = 'dedmbed5' + 'degfecbd' + 'ddbddde5', PIN = [0, 7, 13, 12, 3, 19, 12, 8];
  CUES.altar7 = function (c, t) {
    var pl = altar(c, 0.74), q = 60 / 54, sd = [], k;
    for (k = 0; k < 2; k++) (function (m) {                // m 0: this side. m 1: the pane, and the room behind it
      var bus = cg(c, 0.66, side(c, m ? 0.78 : -0.78, c.out)), o = { m: m }, wet = cg(c, m ? 0.52 : 0.2, side(c, m ? 0.6 : -0.6, c.send)), src = cg(c, 1), dt = m ? -50 : 0, padB, brB, tapB, hiB;
      if (m) { src.connect(cf(c, 'lowpass', 2600, 0.5, bus)); lay(c, bus.gain, 0, 1, 0.54, 0.76); } else src.connect(bus);
      src.connect(wet);
      function lb(v0, v1, a, b) { var g = cg(c, 0, src); lay(c, g.gain, a, b, v0, v1); return g; }
      o.g = mono(c, lb(0.27, 0.32, 0, 1), ['sine', 1, 0.8, 'sine', 2, 0.22, 'sine', 3.01, 0.13, 'triangle', 1, 0.1]);   // a wet finger on a glass rim
      padB = lb(0.025, 0.11, 0.3, 1); o.pg = cg(c, 0, padB); o.p = pad(c, cf(c, 'lowpass', 800, 0.7, o.pg), 'triangle', 0.4, 5, 3);
      o.low = mono(c, lb(0.09, 0.16, 0.3, 1), ['sine', 1, 1, 'triangle', 2, 0.35]);
      hiB = lb(0, 0.05, 0.45, 1); o.hg = cg(c, 0.6, hiB); o.h = [cosc(c, 'sine', D4 * 4, 0, 0.5, o.hg), cosc(c, 'sine', D4 * 4 * st(1), 0, 0.35, o.hg)]; clfo(c, 6.1 + m, 0.35, o.hg.gain);
      o.ping = lb(0.07, 0.15, 0, 0.8); tapB = lb(0, 0.12, 0.3, 0.9); o.tap = mono(c, tapB, ['sine', 1, 0.8, 'sine', 2.76, 0.3]);
      brB = lb(0.1, 0.17, 0, 0.7); o.br = cg(c, 0.0001, brB); o.bf = cf(c, 'bandpass', 1100, 1.1, o.br); cnoise(c, white, o.bf);
      o.g.o.concat(o.p, o.low.o, o.h, o.tap.o).forEach(function (x) { x.detune.value += dt; });
      clfo(c, 4.3 + m * 0.4, 5, o.g.o[0].detune); o.dt = dt;
      sd.push(o);
    })(k);
    cseq(c, q / 2, t + 0.05, function (i, tt) {
      var s = i & 7, z = s >> 1, bar = (i >> 3) % 24, sec = bar >> 3, ch = A7C[bar], n = s & 1 ? X : A7M[bar * 4 + z];
      if (s === 0 || s === 2) thump(pl, tt, s ? 0.3 : 0.75);                    // one heart, and what answers it
      sd.forEach(function (o) {
        var u = tt + (o.m === (sec === 2 ? 0 : 1) ? q : 0), v, f, h;
        if (bar === 23 && o.m && !(s & 1)) bow(o.g, D4 * 2 * st(A1I[z]), tt, q, 0.6, 0.12);   // nobody plays on this side: the pane has the motif to itself
        if (n > X) { h = Math.min(tones(A7M, bar * 4 + z), 8) * q; bow(o.g, D4 * 2 * st(n), u, h, 0.85, 0.14); if (sec === 1 || !s) { v = voice(o.ping, 0, 1); osc(v, 'sine', D4 * 8 * st(n), u, 1.4, 0.4, { c: o.dt, a: 0.002 }); osc(v, 'sine', D4 * 8.06 * st(n), u, 1.1, 0.25, { c: o.dt, a: 0.002 }); } }
        if (!s) {
          chord(o.p, ch, D3, u, 0.25); o.pg.gain.setTargetAtTime(bar === 23 ? 0 : 0.4, u, 0.3); o.pg.gain.setTargetAtTime(bar === 23 ? 0 : 1, u + 1.2, 0.9);
          if (!(bar & 1) && bar < 23) bow(o.low, D2 * st(RT[ch]), u, q * 3.5, 0.8, 0.3);
          o.br.gain.setTargetAtTime(0.75, u, 0.35); o.br.gain.setTargetAtTime(0.0001, u + q * 1.35, 0.09);              // in
          o.br.gain.setTargetAtTime(1, u + q * 1.75, 0.12); o.br.gain.setTargetAtTime(0.0001, u + q * 2.2, 0.3);         // out
          f = o.bf.frequency; f.setTargetAtTime(fq(1700), u, 0.4); f.setTargetAtTime(fq(650), u + q * 1.7, 0.2);
        }
        if (bar < 23 && (s === 3 || s === 6 || sec && s === 1)) mnote(o.tap, D4 * 4 * st(PIN[(bar * 3 + s) & 7] === 19 ? CT[ch][1] : CT[ch][(bar + s) % 3]), u, 0.5, 0.6, 0.002);   // a nail on the glass
      });
    });
  };

  // ------------------------------------------------------------------ scheduler
  function runSeqs(c, t) {
    var i, q, n, d;
    for (i = 0; i < c.seq.length; i++) {
      q = c.seq[i];
      if (q.next < t - 0.02) {                             // a late tick: skip what was missed, never burst
        if (q.dur) { n = Math.ceil((t - q.next) / q.dur); q.step += n; q.next += n * q.dur; } else q.next = t;
      }
      n = 0;
      while (q.next < t + LOOK && n++ < 8) {
        d = 0;
        try { d = q.fn(q.step, q.next > t ? q.next : t); } catch (e) { oops(e); }
        q.step++; q.next += num(d, 0) > 0 ? d : (q.dur || 1);
      }
    }
  }
  function beat(t) {
    var s = ctx.createBufferSource();
    s.buffer = hbBuf; s.connect(hbGain); s.onended = srcEnd;
    s.start(t); s.stop(t + 0.5);
  }
  function runHb(t) {
    var n = 0;
    if (hbNext < t - 0.02) hbNext = t + 0.02;
    while (hbNext < t + LOOK && n++ < 4) {
      if (!muted) beat(hbNext > t ? hbNext : t);
      hbLast = hbNext; hbNext += 60 / hbBpm;
    }
  }
  function tick() {
    try {
      if (!ready || held) return;
      var t = now(), i;
      for (i = dying.length - 1; i >= 0; i--) {
        if (t >= dying[i].killAt) { dispose(dying[i]); dying.splice(i, 1); } else runSeqs(dying[i], t);
      }
      if (cue) { runLay(cue, t); runSeqs(cue, t); }
      if (hbBpm > 0) runHb(t);
      if (!cue && !dying.length && hbBpm <= 0) stopTimer();
    } catch (e) { oops(e); }
  }
  function startTimer() { if (timer === null && !held) timer = G.setInterval(tick, TICK); }
  function stopTimer() { if (timer !== null) { G.clearInterval(timer); timer = null; } }

  // ------------------------------------------------------------------ public API
  function wake() {
    if (!held && ctx.state && ctx.state !== 'running' && ctx.resume) quiet(ctx.resume());
  }
  function unlock() {                                      // iOS: a one-sample silent buffer inside the gesture
    var s = ctx.createBufferSource();
    s.buffer = ctx.createBuffer(1, 1, sr); s.connect(ctx.destination); s.onended = srcEnd;
    s.start(now()); s.stop(now() + 0.05);
  }
  function build() {
    var comp = ctx.createDynamicsCompressor(), roof, pre, conv, i, SEND = [0, 0.12, 0.3, 0.6];
    comp.threshold.value = -12; comp.knee.value = 8; comp.ratio.value = 14;
    comp.attack.value = 0.002; comp.release.value = 0.12;
    roof = ctx.createWaveShaper(); roof.curve = roofCurve();
    comp.connect(roof); roof.connect(ctx.destination);
    master = gainNode(muted ? 0 : MASTER, comp);
    loud = gainNode(muted ? 0 : MASTER, roof);              // past the limiter: the blows of the seventh fight (impact.js)
    mix = gainNode(1, master); over = gainNode(1, master);
    sfxBus = gainNode(1, mix); duckD = gainNode(1, mix); musBus = gainNode(0.55, duckD);
    brD = gainNode(1, musBus); brW = gainNode(0, musBus); plsG = gainNode(0.6, musBus);
    musLP = biq('lowpass', 18000, 0.5, brD);
    musLP.connect(biq('lowpass', 380, 0.5, brW));
    revIn = gainNode(1);
    duckS = gainNode(1, revIn);
    brSD = gainNode(1, duckS); brSW = gainNode(0, duckS);
    musSendLP = biq('lowpass', 18000, 0.5, brSD);
    musSendLP.connect(biq('lowpass', 500, 0.5, brSW));
    pre = ctx.createDelay(0.1); pre.delayTime.value = 0.022;
    conv = ctx.createConvolver(); conv.buffer = mkImpulse();
    revIn.connect(pre); pre.connect(conv);
    conv.connect(biq('lowpass', 4200, 0.5, gainNode(0.7, mix)));
    for (i = 0; i < 4; i++) { B[i] = gainNode(1, sfxBus); if (SEND[i]) B[i].connect(gainNode(SEND[i], revIn)); }
    B[4] = gainNode(1, over); B[4].connect(gainNode(0.4, revIn));
    typeBus = gainNode(0.07, B[1]);
    hbGain = gainNode(0.75, biq('lowpass', 300, 0.5, B[0]));
    mkNoise();
    typeBuf = mkType(180, 0.018, 0); type2Buf = mkType(90, 0.036, 1);
    hbBuf = mkHeart(); pulse = mkPulse();
  }
  function init() {
    if (failed) return;
    if (ctx) { if (ready && ctx.state && ctx.state !== 'running') { unlock(); wake(); } return; }
    var AC = G.AudioContext || G.webkitAudioContext, sv;
    if (!AC) { failed = true; return; }
    try {
      ctx = new AC(); sr = ctx.sampleRate;
      sv = R.Save && R.Save.data && R.Save.data.settings;
      if (!mutedSet && sv) muted = !!sv.muted;
      build();
    } catch (e) { failed = true; oops(e); return; }
    ready = true; A.ready = true; A.muted = muted;
    unlock(); wake();
    if (want) music(want, 1);
    if (brOn) { brOn = false; breath(true); }
    if (hbWant) heartbeat(hbWant);
  }
  function setMuted(b) {
    muted = !!b; mutedSet = true; A.muted = muted;
    if (ready) [master, loud].forEach(function (g) { g.gain.setTargetAtTime(muted ? 0 : MASTER, now(), 0.01); });   // ~30 ms, no click
  }
  function suspend() {
    held = true;
    if (!ready) return;
    stopTimer();
    if (ctx.suspend) quiet(ctx.suspend());
  }
  function resume() {
    held = false;
    if (!ready) return;
    if (ctx.resume) quiet(ctx.resume());
    if (cue || dying.length || hbBpm > 0) { startTimer(); tick(); }
  }
  function music(name, fade) {
    if (name === undefined || name === '') name = null;
    if (name !== null && !CUES[name]) return;
    if (!name || name.indexOf('altar')) { tens = 0; if (brOn) breath(false); }   // a scene that left mid-breath
    if (!ready) { want = name; return; }
    if ((cue ? cue.name : null) === name) return;
    var t = now(), c, old = cue;
    fade = clamp(num(fade, 1), 0.02, 10);
    wake();
    if (old) {                                             // fade the old cue, then tear it down in tick()
      cue = null;
      if (old.toll) toll = 3;
      if (old.stake) stk = 1;
      old.out.gain.setTargetAtTime(0, t, fade / 4); old.send.gain.setTargetAtTime(0, t, fade / 4);
      old.out.gain.setTargetAtTime(0, t + fade * 0.8, 0.02); old.send.gain.setTargetAtTime(0, t + fade * 0.8, 0.02);
      if (old.pls) { old.pls.gain.setTargetAtTime(0, t, fade / 4); old.pls.gain.setTargetAtTime(0, t + fade * 0.8, 0.02); }
      old.killAt = t + fade + 0.1;
      dying.push(old);
      if (dying.length > 3) dispose(dying.shift());
    }
    if (name) {
      c = newCue(name);
      try { CUES[name](c, t); } catch (e) { dispose(c); c = null; oops(e); }
      if (c) {
        c.out.gain.setTargetAtTime(1, t, fade / 3); c.send.gain.setTargetAtTime(1, t, fade / 3);
        if (c.pls) c.pls.gain.setTargetAtTime(1, t, fade / 3);
        cue = c;
      }
    }
    startTimer();
    if (!held) tick();
  }
  // The music alone goes down to v (1: as ever) and stays there until the next call; blows and steps are heard as before.
  function still(v, down) { if (ready && duckD) [duckD, duckS].forEach(function (g) { g.gain.cancelScheduledValues(now()); g.gain.setTargetAtTime(clamp(num(v, 1), 0, 1), now(), clamp(num(down, 0.2), 0.004, 5)); }); }
  function heartbeat(bpm) {
    bpm = num(bpm, 0); bpm = bpm > 0 ? clamp(bpm, 20, 240) : 0;
    if (!ready) { hbWant = bpm; return; }
    if (bpm === hbBpm) return;
    var was = hbBpm, t = now(), d = bpm >= 90;
    hbBpm = bpm;
    if (d !== duck) { duck = d; lpTo(d ? 700 : 18000, t, 0.2); }   // Deathblow: the music sinks under the pulse
    if (!bpm) return;
    hbNext = was ? Math.max(t + 0.02, hbLast + 60 / bpm) : t + 0.03;
    wake(); startTimer();
    if (!held) runHb(t);
  }
  // The held breath. Independent of the Deathblow duck (which moves musLP, upstream of here) and of the heartbeat (an sfx),
  // so the three can start and stop in any order.
  function breath(on) {
    on = !!on;
    if (on === brOn) return;
    brOn = on;
    if (!ready) return;
    var t = now(), k = on ? 0.1 : 0.014, c;                // the release is 99 % open in 65 ms
    brD.gain.setTargetAtTime(on ? 0 : 1, t, k); brSD.gain.setTargetAtTime(on ? 0 : 1, t, k);
    brW.gain.setTargetAtTime(on ? 0.36 : 0, t, k); brSW.gain.setTargetAtTime(on ? 0.45 : 0, t, k);
    plsG.gain.setTargetAtTime(on ? 1.1 : 0.6, t, on ? 0.15 : 0.03);
    if (on) {                                              // air: a hush of noise and a thread of D and A
      c = air = { n: [], src: [], seq: [], killAt: 0, out: gainNode(0, musBus), send: gainNode(0, revIn) };
      cnoise(c, white, cf(c, 'bandpass', 1100, 0.6, cg(c, 0.06, c.out)));
      cosc(c, 'sine', D4 * 2, 0, 0.03, c.out); cosc(c, 'sine', D4 * 3, 4, 0.018, c.out);
      cosc(c, 'sine', D4 * 3, -4, 0.025, cg(c, 1, c.send));
      c.out.gain.setTargetAtTime(1, t, 0.3); c.send.gain.setTargetAtTime(1, t, 0.4);
    } else if ((c = air)) {
      air = null;
      c.out.gain.setTargetAtTime(0, t, 0.012); c.send.gain.setTargetAtTime(0, t, 0.012);
      c.killAt = t + 0.12; dying.push(c);
      startTimer();
    }
  }
  function intensity(x) { inten = clamp(num(x, inten), 0, 1); }   // applied (and smoothed) by the scheduler: safe to call every frame
  function resolve() {                                     // altar4 only: at the next beat the voice alone, the motif once, then the D major coda
    if (!cue || cue.res) return;
    cue.res = true;
    if (drawTo > now()) { drawTo = 0; dip(now(), 1, 0.08, 0.1, 0.1); }   // a drawn breath does not bury her: she is the silence now
  }
  // The Toll's count (3, 2, 1, 0). At 0 the music stops dead and the great bell falls `wait` seconds later, by itself.
  function tollCount(n, wait) {
    var was = toll, t, v;
    n = Math.round(num(n, was)); n = clamp(n, 0, 3);
    if (n === was) return;
    toll = n;
    if (!ready || !cue || !cue.toll) return;
    t = now() + 0.005 + clamp(num(wait, 0.9), 0, 4);
    cue.toll(n, was, t);
    if (n || muted || held) return;
    lastAt.toll = t;                                       // whoever asks for sfx('toll') on this frame, or on that one, has it already
    v = voice(B[M.toll[0]], M.toll[1]);
    try { S.toll(v, t, 1, E0); } catch (e) { if (!v.s && v.n) vDone(v); oops(e); }
  }
  function stake(n) {                                      // The Wager's stake (1, 2, 3)
    n = clamp(Math.round(num(n, stk)), 1, 3);
    if (n === stk) return;
    stk = n; if (ready && cue && cue.stake) cue.stake(n);
  }
  function tension(n) { tens = clamp(Math.round(num(n, 0)), 0, 3); }   // clashes start higher the more there is. 0 when the altar cues end
  function oops(e) { try { if (A.onerror) A.onerror(e); } catch (x) {} }   // dev hook; audio never throws into the game
  function safe(f) { return function (a, b) { try { return f(a, b); } catch (e) { oops(e); } }; }

  var A = R.Audio = {
    still: still,
    ready: false,
    muted: false,
    init: safe(init),
    setMuted: safe(setMuted),
    suspend: safe(suspend),
    resume: safe(resume),
    sfx: safe(sfx),            // (name, opts?)  opts: { vol, pitch }; hit takes { dmg }; draw, swing and silence take { sec }; boon / rival_draft also take { n: 1..3 } or { rarity }
    music: safe(music),        // (name|null, fadeSec = 1)
    heartbeat: safe(heartbeat),// (bpm|0)
    intensity: safe(intensity),// (0..1, default 0.4)  layers of the altar cues; keeps its value across cues
    breath: safe(breath),      // (on)  the held breath
    tollCount: safe(tollCount),// (3|2|1|0, wait = 0.9)  altar5: sheds the room and adds a layer per step; 0 = silence, then the bell after `wait` s
    stake: safe(stake),        // (1|2|3)  altar6: how drunk the waltz is. Both dials return to their first value when their cue ends
    tension: safe(tension),    // (0..3)  the bind so far: how high the next clash starts
    resolve: safe(resolve),    // ()  altar4: at the next beat the bare motif (4 s), then the D major coda, and stay there
    _dbg: function () { return { live: live, type: liveType, cue: cue ? cue.name : null, dying: dying.length, timer: timer !== null, hb: hbBpm, x: inten, breath: brOn, toll: toll, stake: stk, tension: tens }; }
  };
  // ------------------------------------------------------------------ extension point for src/audio/rooms.js
  // intensity is sticky: a cue started later opens at the last value set. A cue listens by setting c.lvl(x, t).
  A.intensity = safe(function (x) {
    x = Math.round(clamp(num(x, inten), 0, 1) * 50) / 50;  // 2 % steps: a per-frame caller does not flood the timeline
    if (x === inten) return;
    inten = x;
    if (ready && cue && cue.lvl) cue.lvl(x, now());
  });
  A._kit = {
    CUES: CUES, def: def, H: H, X: X, D2: D2, D3: D3, D4: D4, st: st, clamp: clamp, rnd: rnd, biq: biq, env: env,
    voice: voice, osc: osc, noise: noise, trem: trem, metal: metal, fmBell: fmBell, blade: blade, iron: iron, great: great, S: S, M: M, dip: dip, lpTo: lpTo,
    graph: function () { return ready ? { mus: musBus, sfx: sfxBus, loud: loud, hall: revIn } : null; },      // for src/audio/impact.js
    cg: cg, cf: cf, cbus: cbus, cosc: cosc, cnoise: cnoise, clfo: clfo, cseq: cseq, grit: grit, mono: mono, mnote: mnote,
    ctx: function () { return ctx; }, white: function () { return white; }, brown: function () { return brown; },
    level: function () { return inten; }
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
