// SHOW ME MY RIVAL — the music of the hunt (the ruthless seventh fight): five pieces for low guitars, bass and drums. Load after audio/hunt.js.
//
// An original piece in the manner of polymetric metal. In each part guitar, bass and kick drum repeat a figure of (nearly always) an odd length: 23, 17, 19, 13 and 11 steps
// while cymbal and snare stay in four: the figure starts somewhere else in every bar, and both meet again after eight.
//   R.Audio.music('hunt1'..'hunt5')   one part for each stage of the hunt (game/hunt7.js)
//   R.Audio.prowl(n)                  0 far .. 3 at your back. The same riff all the time, but far away only kick and cymbal reach you, and when he is near every gap is filled
//   R.Audio.stagger()                 your blow landed: the guitars miss one beat, the drums go on
//   R.Audio.pummel(on)                he has you: the riff stops, and from then on each of his blows strikes the guitars itself, as high as the blow is pitched. 2: not even a bass under it
//
// With R.Audio._samples (the 2.0 page: v2/src/audio/samples.js, CC0 recordings, see v2/SAMPLES.md) the drums are a recorded kit and the guitars a recorded low E string,
// tuned down here and put through an amplifier and a cabinet worked out here. Without them, or if they cannot be read, nothing is a recording: drums out of numbers,
// and plucked strings (Karplus-Strong). Either way it is made once, in slices between two ticks, when the first part is asked for. Until then the music waits.
(function (R) {
  'use strict';
  var A = R.Audio, K = A && A._kit;
  if (!K || !K.graph) return;
  var M = Math, PI = M.PI, clamp = K.clamp, st = K.st, LOW = 36.708;      // the lowest string: D, as everything in this game
  var KIT = null, work = null, near = 1, beaten = false, still = false, cur = null, pits = null, pitT = -9, SLICE = 9;

  // ------------------------------------------------------------------ the sounds that were recorded
  var RAW = null, wait = 0, asked = 0, E2 = 82.41, PRESS = { kick: 1.6, snare: 1.8, tom: 1.6, hat: 2.5, china: 3, crash: 3 };         // RAW: name -> takes (Float32Array at the rate of the context); false: there are none
  function trim(x) {                                       // an MP3 begins with silence that was never played
    var i, p = 1e-9, a = 0, y; for (i = 0; i < x.length; i++) p = M.max(p, M.abs(x[i])); while (a < x.length && M.abs(x[a]) < p * 0.02) a++;
    a = M.max(0, a - 32); y = new Float32Array(x.length - a); for (i = 0; i < y.length; i++) y[i] = x[a + i] / p; for (i = 0; i < 32 && i < y.length; i++) y[i] *= i / 32; return y;
  }
  function load() {                                        // true when the recordings are there, or will never be
    var S = A._samples, c = K.ctx(), run;
    if (RAW !== null) { if (wait > 0 && clock() - asked > 6000) { RAW = false; wait = 0; } return wait <= 0; }
    if (!S || !c.decodeAudioData || typeof atob !== 'function') { RAW = false; return true; }
    RAW = run = {}; asked = clock();
    Object.keys(S).forEach(function (n) {
      S[n].forEach(function (b64, i) {
        var bin, u, k, p, done = function (buf) { if (RAW !== run) return; if (!buf) { RAW = false; wait = 0; return; } (run[n] = run[n] || [])[i] = trim(buf.getChannelData(0)); wait--; };
        wait++;
        try { bin = atob(b64); u = new Uint8Array(bin.length); for (k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k); p = c.decodeAudioData(u.buffer, done, function () { done(null); }); if (p && p.catch) p.catch(function () {}); }
        catch (e) { done(null); }
      });
    });
    return wait <= 0;
  }
  function rec(n, i, sr, sec) {                            // a take as it was played, in a buffer of its own; null: make it of numbers
    var r = RAW && RAW[n], x; if (!r || !r.length || !r[i % r.length]) return null;
    r = r[i % r.length]; x = sec ? blank(sr, sec) : new Float32Array(r.length); x.set(r.length > x.length ? r.subarray(0, x.length) : r);
    for (var k = 0, d = PRESS[n] || 1; k < x.length; k++) x[k] = bend(x[k] * d); return peak(x, n === 'china' || n === 'crash' || n === 'hat' ? 0.8 : 0.95);      // pressed, as a kit in this music is
  }
  function tune(x, n, i, by, amp) {                        // the same string, lower or higher: read slower or faster
    var r = RAW[n], k, p, j; r = r[i % r.length];
    for (k = 0; k < x.length; k++) { p = k * by; j = p | 0; if (j + 1 >= r.length) break; x[k] += (r[j] + (r[j + 1] - r[j]) * (p - j)) * amp; }
    return x;
  }

  // ------------------------------------------------------------------ the sounds, made of numbers
  var seed = 1;
  function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2147483648 - 1; }
  // a filter over a whole buffer: 'lp', 'hp', 'pk' (g in dB)
  function filt(x, sr, type, f, q, g) {
    var w = 2 * PI * M.min(f, sr * 0.45) / sr, c = M.cos(w), al = M.sin(w) / (2 * q), a = M.pow(10, (g || 0) / 40), b0, b1, b2, a0, a1, a2, i, y, x1 = 0, x2 = 0, y1 = 0, y2 = 0;
    if (type === 'pk') { b0 = 1 + al * a; b1 = -2 * c; b2 = 1 - al * a; a0 = 1 + al / a; a1 = -2 * c; a2 = 1 - al / a; }
    else { b1 = type === 'lp' ? 1 - c : -1 - c; b0 = b2 = M.abs(b1) / 2; a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; }
    b0 /= a0; b1 /= a0; b2 /= a0; a1 /= a0; a2 /= a0;
    for (i = 0; i < x.length; i++) { y = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = y; x[i] = y; }
    return x;
  }
  function peak(x, to) { var i, p = 1e-9; for (i = 0; i < x.length; i++) p = M.max(p, M.abs(x[i])); for (i = 0; i < x.length; i++) x[i] *= to / p; return x; }
  // both ends of a sound closed, so that it never clicks
  function close(x, sr, out) { var n = M.min(x.length, sr * out | 0), i; for (i = 0; i < n; i++) x[x.length - 1 - i] *= i / n; return x; }
  // A plucked string. ring: seconds until it has gone; dark: 0..1, how much of its brightness each turn takes
  function string(x, sr, f, ring, dark, amp) {
    var n = sr / f - dark * 0.5, len = M.ceil(n) + 2, d = new Float32Array(len), fr = n - M.floor(n), g = M.pow(10, -3 / (f * ring)), i, k, last = 0, p, y, s, lp = 0, hold = M.round(n * 0.13);
    for (i = 0; i < len; i++) { lp += (rnd() - lp) * 0.62; d[i] = lp; }
    for (i = len - 1; i >= hold; i--) d[i] -= d[i - hold] * 0.9;                        // where the pick hits it, near the bridge
    for (i = 0, k = 0, p = M.floor(n); i < x.length; i++) {
      s = d[(k - p + len * 2) % len] * (1 - fr) + d[(k - p - 1 + len * 2) % len] * fr;
      y = g * (s * (1 - dark * 0.5) + last * dark * 0.5); last = s; d[k] = y; x[i] += y * amp; k = k + 1 === len ? 0 : k + 1;
    }
    return x;
  }
  function bend(v) { return v > 3 ? 1 : v < -3 ? -1 : v * (27 + v * v) / (27 + 9 * v * v); }      // close to tanh, and cheap
  // Amplifier and cabinet. The lows go before the gain and come back after it: that is what keeps a string this deep tight
  function amp(x, sr, gain, bass) {
    var i, j, y, v, p = 0, a = 0, b = 0, c = 0, e = 0, k = 1 - M.exp(-2 * PI * 7200 / (sr * 4)), dc = 0;
    filt(x, sr, 'hp', 115, 0.7); filt(x, sr, 'pk', 850, 0.7, 7); peak(x, 1);
    for (i = 0; i < x.length; i++) {
      v = x[i];
      for (j = 1; j <= 4; j++) {                                                        // four times as fine, so that the clipping does not fold back
        y = bend((p + (v - p) * j / 4) * gain + 0.12); a += (y - a) * k; dc += (a - dc) * 0.0006; y = bend((a - dc) * 4.5); b += (y - b) * k; c += (b - c) * k; e += (c - e) * k;
      }
      p = v; x[i] = e;
    }
    filt(x, sr, 'hp', 62, 0.8); filt(x, sr, 'pk', 135, 0.8, bass); filt(x, sr, 'pk', 260, 0.8, 6); filt(x, sr, 'pk', 850, 0.8, -4); filt(x, sr, 'pk', 2600, 1.2, 2);
    filt(x, sr, 'lp', 5200, 0.8); return filt(x, sr, 'lp', 6400, 0.7);
  }
  function fade(x, sr, t) { for (var i = 0, k = M.exp(-1 / (t * sr)), g = 1; i < x.length; i++) { x[i] *= g; g *= k; } return x; }
  function blank(sr, sec) { return new Float32Array(sr * sec | 0); }

  // The palm on the strings: a hard short stroke
  function chug(sr, f, k) {
    var x = blank(sr, 0.3), i, t;
    if (RAW && RAW.gm) { tune(x, 'gm', k, f / E2, 1); tune(x, 'gm', k + 3, f * 2.003 / E2, 0.4); }
    else { string(x, sr, f, 0.42, 0.62, 1); string(x, sr, f * 2.003, 0.2, 0.7, 0.35); for (i = 0; i < sr * 0.012; i++) x[i] += rnd() * 0.5 * (1 - i / (sr * 0.012)); }
    amp(x, sr, 26, 6); fade(x, sr, 0.085);
    for (i = 0; i < x.length; i++) { t = i / sr; x[i] += 0.55 * M.sin(2 * PI * (76 * t + 1.4 * (1 - M.exp(-t * 45)))) * M.exp(-t * 26); }      // the knock of the cabinet
    return peak(close(x, sr, 0.02), 0.9);
  }
  // Two strings let go, a fifth or something worse apart
  function open(sr, f, by, k) {
    var x = blank(sr, 2.2);
    if (RAW && RAW.gr) { tune(x, 'gr', k, f / E2, 1); tune(x, 'gr', k + 1, f * by / E2, 0.62); tune(x, 'gr', k, f * 2.004 / E2, 0.4); }
    else { string(x, sr, f, 5, 0.16, 1); string(x, sr, f * by, 4, 0.2, 0.62); string(x, sr, f * 2.004, 4, 0.2, 0.4); }
    return peak(close(fade(amp(x, sr, 34, 4), sr, 1.7), sr, 0.4), 0.8); }
  function bass(sr, f, sec, ring) {
    var x = blank(sr, sec), y, i, t; string(x, sr, f * 2, ring, 0.3, 1); y = filt(filt(x.slice(), sr, 'hp', 500, 0.7), sr, 'lp', 3400, 0.7); peak(x, 1); peak(y, 1);
    filt(x, sr, 'hp', 60, 0.7); filt(x, sr, 'pk', 165, 0.7, 6); filt(x, sr, 'lp', 520, 0.7); for (i = 0; i < x.length; i++) { t = i / sr; x[i] = bend(x[i] * 2.4 + 0.2 * M.sin(2 * PI * f * 2 * t) * M.exp(-t / ring * 2)) * 0.8 + bend(y[i] * 9) * 0.3; }
    return peak(close(fade(x, sr, ring * 0.5), sr, 0.03), 0.9);
  }
  // Far away, and clean enough to be worse
  function lead(sr, f) { var x = blank(sr, 2); string(x, sr, f, 3.4, 0.35, 1); string(x, sr, f * 1.006, 3.4, 0.35, 0.8); for (var i = 0; i < x.length; i++) x[i] = bend(x[i] * 3.2); filt(x, sr, 'hp', 220, 0.7); filt(x, sr, 'lp', 3000, 0.7); return peak(close(x, sr, 0.6), 0.7); }
  function kick(sr) {
    var x = blank(sr, 0.24), i, t, h = 0, n; for (i = 0; i < x.length; i++) { t = i / sr; h += (50 + 150 * M.exp(-t * 48)) / sr; n = rnd(); x[i] = M.sin(2 * PI * h) * M.exp(-t * 13) + n * 0.9 * M.exp(-t * 420) + 0.5 * M.sin(2 * PI * 3300 * t) * M.exp(-t * 260); }
    for (i = 0; i < x.length; i++) x[i] = bend(x[i] * 1.7); return peak(close(filt(x, sr, 'pk', 380, 0.9, -7), sr, 0.05), 0.95);
  }
  function snare(sr) {
    var x = blank(sr, 0.42), w = blank(sr, 0.42), i, t; for (i = 0; i < w.length; i++) w[i] = rnd(); filt(w, sr, 'hp', 1300, 0.7); filt(w, sr, 'pk', 4200, 0.8, 5);
    for (i = 0; i < x.length; i++) { t = i / sr; x[i] = 1.1 * M.sin(2 * PI * (188 * t + 1.1 * (1 - M.exp(-t * 60)))) * M.exp(-t * 20) + 0.5 * M.sin(2 * PI * 331 * t) * M.exp(-t * 28) + w[i] * (0.62 * M.exp(-t * 15) + 0.9 * M.exp(-t * 130)); x[i] = bend(x[i] * 1.9); }
    return peak(close(x, sr, 0.08), 0.95);
  }
  // Metal: many tones that have nothing to do with each other, and air. A bent plate: loud at once, trashy, and soon over
  function plate(sr, sec, lo, fall, air) {
    var x = blank(sr, sec), f = [1, 1.342, 1.713, 2.117, 2.539, 3.021, 3.633, 4.27], ph = f.map(function () { return M.abs(rnd()); }), i, k, s, t, v;
    for (i = 0; i < x.length; i++) { t = i / sr; for (k = 0, s = 0; k < 8; k++) { v = lo * f[k] * t + ph[k]; s += v - M.floor(v) < 0.5 ? 1 : -1; } x[i] = (s / 8 * (1 - air) + rnd() * air) * (0.35 * M.exp(-t / fall) + 0.65 * M.exp(-t / (fall * 0.22))); }
    filt(x, sr, 'hp', lo * 4, 0.8); filt(x, sr, 'lp', 11000, 0.7); return peak(close(x, sr, sec * 0.3), 0.8);
  }
  function tom(sr) { var x = blank(sr, 0.5), i, t, h = 0; for (i = 0; i < x.length; i++) { t = i / sr; h += (82 + 60 * M.exp(-t * 22)) / sr; x[i] = bend(1.8 * M.sin(2 * PI * h) * M.exp(-t * 8.5) + rnd() * 0.8 * M.exp(-t * 90)); } return peak(close(x, sr, 0.1), 0.95); }

  // name: how many takes. A guitar has takes for the left hand side (even) and the right one (odd), never the same stroke on both
  var MAKE = [
    ['kick', 1, function (sr) { return rec('kick', 0, sr) || kick(sr); }], ['snare', 2, function (sr, i) { return rec('snare', i, sr) || snare(sr); }], ['chug', 6, function (sr, i) { return chug(sr, LOW * (i & 1 ? 1.0022 : 0.9986), i); }], ['bs', 1, function (sr) { return bass(sr, LOW, 0.28, 0.3); }],
    ['china', 1, function (sr) { return rec('china', 0, sr) || plate(sr, 1.3, 465, 0.5, 0.45); }], ['hat', 2, function (sr, i) { return rec('hat', i, sr) || plate(sr, 0.16, 820, 0.06, 0.6); }], ['open', 2, function (sr, i) { return open(sr, LOW * (i ? 1.0025 : 0.9982), 1.4983, i); }],
    ['bl', 1, function (sr) { return bass(sr, LOW, 2, 2.4); }], ['sour', 2, function (sr, i) { return open(sr, LOW * st(6) * (i ? 1.002 : 0.998), 1.0595 * 2, i); }], ['tom', 1, function (sr) { return rec('tom', 0, sr) || tom(sr); }], ['crash', 1, function (sr) { return rec('crash', 0, sr) || plate(sr, 2.2, 395, 1, 0.7); }],
    ['lead', 1, function (sr) { return lead(sr, LOW * 8); }]
  ];
  function clock() { return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now(); }
  function make() {                                        // one slice of the work. True when all is there
    var c = K.ctx(), t = clock(), m, x, b; if (KIT && !work) return true; if (!load()) return false;
    if (!work) { KIT = {}; work = { i: 0, k: 0 }; seed = 7; }
    do {
      m = MAKE[work.i]; x = m[2](c.sampleRate, work.k); b = c.createBuffer(1, x.length, c.sampleRate); b.getChannelData(0).set(x); (KIT[m[0]] = KIT[m[0]] || []).push(b);
      if (++work.k >= m[1]) { work.k = 0; if (++work.i >= MAKE.length) { work = null; return true; } }
    } while (clock() - t < SLICE);
    return false;
  }

  // ------------------------------------------------------------------ the players
  function hit(b, t, vol, dst, rate, len, fall) {          // one stroke: a buffer through a gain, gone when it has ended
    var c = K.ctx(), s = c.createBufferSource(), g = c.createGain(); s.buffer = b; if (rate) s.playbackRate.setValueAtTime(rate, t); if (fall) s.playbackRate.linearRampToValueAtTime(rate * fall, t + len);
    g.gain.setValueAtTime(vol, t); if (len) { g.gain.setTargetAtTime(0.0001, t + len, 0.007); } s.connect(g); g.connect(dst);
    s.onended = function () { try { s.disconnect(); g.disconnect(); } catch (e) {} };
    s.start(t); s.stop(t + (len ? M.min(len + 0.06, b.duration / (rate || 1)) : b.duration / (rate || 1))); return g;
  }
  function pan(c, p, dst) { var x = K.ctx(), n; if (!x.createStereoPanner) return K.cg(c, 1, dst); n = x.createStereoPanner(); n.pan.value = p; n.connect(dst); c.n.push(n); return n; }

  // ------------------------------------------------------------------ the riffs
  // One sign is a sixteenth.  x  the palm, hard    o  the palm, only when he is near    a..p  let ring: a is the open string, each letter a half step more
  // A..P  the same, and it sinks    =  goes on ringing    h  two strokes in one step    .  nothing
  // Each line: [figure, bars, half steps up, what the drums do, the lead's phrase]. drums: 0 cymbal and snare   1 the cymbal alone   2 the kick runs through   3 all stop but the figure
  var PART = {
    1: { bpm: 120, form: [['x..xo.x.b==.xx.x..x.g=.', 8, 0, 1], ['x..xo.x.b==.xx.x..x.g=.', 8, 0, 0], ['xx.xx.b=.xx.d==.a', 4, 0, 0, 0], ['x..x..xo.B====..', 4, 1, 0, 0]] },
    2: { bpm: 124, form: [['xx.x.xx.b.xx.g==.', 8, 0, 0], ['xx.xoxx.b.xxog==.', 8, 0, 0, 1], ['a==.xx.x.b=.xh.', 8, 0, 2], ['g=.g=.xx.x.f==.', 4, 0, 0, 1], ['x.x.xx.x.x.xx', 4, -2, 2]] },
    3: { bpm: 116, form: [['A=====..x.xo.x.xb==', 8, 0, 0], ['x.xo.xG====.xx.', 8, 0, 0, 2], ['A=======..........x.x.xx', 6, 0, 3], ['xx.b==.xx.A====.x', 6, 1, 0, 2]] },
    4: { bpm: 84, form: [['a==.xx.a==.x.', 8, 0, 0], ['a=.a=.xx.B====.xoxo', 8, 0, 0], ['x..x..x.A=======', 4, 0, 3], ['xx.xx.g==f==a==', 4, 0, 0, 3], ['hhx.hhx.a==.x..', 8, 0, 2]] },
    5: { bpm: 130, form: [['hxxhx.hxxb=', 8, 0, 0], ['hxxhx.hxxhxxg=.', 8, 0, 0, 4], ['hxhxhxxhxb=c=', 8, 1, 2, 4], ['a==b==hxx.hxx.', 4, 0, 1], ['hxxhxxhx', 4, -2, 2, 4]] }
  };
  var SONG = [                                             // eighths, half steps over D: slow, and never where the riff is. null: nothing
    [12, null, null, 13, null, null, null, 18, null, null, 17, null, null, null, 13, null],
    [19, null, 18, null, null, 13, null, null, 12, null, null, 18, null, null, 20, null],
    [24, null, null, null, 23, null, null, null, 18, null, null, null, null, 17, null, null],
    [12, null, null, null, null, null, 18, null, null, null, 13, null, null, null, null, null],
    [24, 25, null, 18, null, 24, null, null, 30, null, 29, null, 25, null, 18, null]
  ];
  function read(s) {                                       // the figure, stroke by stroke: { k: 'x' | 'o' | 'h' | 'r', n: half steps, len: steps, dive }
    for (var i = 0, l = [], c, u, n; i < s.length; i++) {
      c = s[i]; u = null;
      if (c === 'x' || c === 'o' || c === 'h') u = { k: c, n: 0, len: 1 };
      else if (/[a-gA-G]/.test(c)) { n = 1; while (s[i + n] === '=') n++; u = { k: 'r', n: c.toLowerCase().charCodeAt(0) - 97, len: n, dive: c < 'a' }; }
      l.push(u);
    }
    return l;
  }
  Object.keys(PART).forEach(function (p) { PART[p].form.forEach(function (f) { f[0] = read(f[0]); }); });

  function begin(c, t, part) {
    var P = PART[part], e = 60 / P.bpm / 4, all = K.cg(c, 0.0001, c.out), far = K.cg(c, 1, null), gb = K.cg(c, 0.6, far), hp = K.cf(c, 'highpass', 30, 0.5, all), lp = K.cf(c, 'lowpass', 16000, 0.5, hp), low = K.cg(c, 0.3, far), dr = K.cg(c, 0.5, all),
      L = pan(c, -0.86, gb), D = pan(c, 0.86, gb), top = K.cg(c, 0, all), take = 0, ringing = null, at = -1, line = 0, pos = 0, was = -1, wet = K.cg(c, 0.3, c.send), dw = K.cg(c, 0.1, c.send), up = 0;
    far.connect(lp); top.connect(wet); c.t0 = t + 0.05; c.beat = e * 4;
    c.stagger = function () { var n = K.ctx().currentTime; far.gain.cancelScheduledValues(n); far.gain.setTargetAtTime(0.0001, n, 0.008); far.gain.setTargetAtTime(near === 0 && !beaten ? 0.0001 : 1, n + e * 4, 0.02); }; dr.connect(dw); c.hunt = true;
    function veil(t) { var f = near === 0 && !beaten; if (f === (was === 0)) return; was = f ? 0 : 1; lp.frequency.setTargetAtTime(f ? 1500 : 16000, t, f ? 0.25 : 0.05); hp.frequency.setTargetAtTime(f ? 240 : 30, t, 0.1); far.gain.setTargetAtTime(f ? 0.0001 : 1, t, f ? 0.3 : 0.04); }
    c.lvl = function (x, tt) { up = x; top.gain.setTargetAtTime(0.1 + 0.16 * x, tt, 0.4); }; c.lvl(K.level(), t); lp.frequency.value = 16000;
    function choke(t) { if (ringing) ringing.forEach(function (g) { g.gain.setTargetAtTime(0.0001, t, 0.006); }); ringing = null; }
    function mute(t, n, v) { take = (take + 1) % 3; choke(t); var r = st(n); hit(KIT.chug[take * 2], t, v, L, r); hit(KIT.chug[take * 2 + 1], t + 0.004, v, D, r); hit(KIT.bs[0], t, v * 0.9, low, r); }
    function ring(t, n, sec, dive) {
      var hi = n >= 6, b = hi ? KIT.sour : KIT.open, r = st(hi ? n - 6 : n), f = dive ? 0.72 : 0; choke(t);
      ringing = [hit(b[0], t, 0.95, L, r, sec, f), hit(b[1], t + 0.005, 0.95, D, r, sec, f), hit(KIT.bl[0], t, 0.85, low, st(n), sec, f)];
    }
    function drum(n, t, v, r) { var b = KIT[n]; hit(b[(b.k = (b.k | 0) + 1) % b.length], t, v, dr, r); }
    K.cseq(c, e, t + 0.05, function (i, tt) {
      var F, u, s, bar, d, m, k, last; if (!make()) return; if (at < 0) all.gain.setTargetAtTime(part === '5' ? 0.85 : 1, tt, 0.01); veil(tt);
      if (beaten) { if (at !== -2) { choke(tt); at = -2; } line = 0; pos = 0; if (!still && i % 16 === 0) hit(KIT.bl[0], tt, 0.4, low, 1, e * 15); return; }      // his blows play now (strike)
      at = i; F = P.form[line]; s = pos & 15; bar = pos >> 4; last = bar === F[1] - 1; d = F[3]; m = F[0][pos % F[0].length];
      if (last && s >= 12 && d !== 3) { choke(tt); m = null; drum(near && s < 15 ? 'tom' : 'snare', tt, 0.8, st(4 - (s - 12) * 3)); drum('kick', tt, 0.7); }      // round the drums, into the next line
      if (m && (m.k !== 'o' || near > 1)) {
        k = m.n + F[2]; if (m.k === 'r') ring(tt, k, M.min(m.len, F[1] * 16 - pos) * e * 0.96, m.dive); else mute(tt, F[2], m.k === 'o' ? 0.72 : 1);
        if (m.k === 'h') mute(tt + e / 2, F[2], 0.78);
        { drum('kick', tt, 0.8); if (m.k === 'h') drum('kick', tt + e / 2, 0.8); }
      } else if (!m && near > 2 && d !== 3 && F[0].length > 8 && !(last && s >= 12)) drum('kick', tt, 0.55);      // at your back: no gap is left to hide in
      else if (d === 2 && near && !m && !last) drum('kick', tt, 0.6);
      if (d === 3) { if (pos === 0) drum('crash', tt, 0.6); }
      else if (!(last && s >= 12)) {
        if (s === 8 && d !== 1 && near) drum('snare', tt, 1);
        if (!(s & 3)) { if (pos === 0) drum('crash', tt, 0.62); else if (near > 1) drum('china', tt, 0.42, s ? 1 : 0.94); else drum('hat', tt, near ? 0.5 : 0.8); } else if (near === 1 && !(s & 1)) drum('hat', tt, 0.24, 1.1);
      }
      if (near > 2 && s === 0 && !(bar & 1) && d !== 3) { hit(KIT.sour[0], tt, 0.3, L, st(7), e * 14); hit(KIT.sour[1], tt, 0.3, D, st(8), e * 14); }      // two notes that will not agree
      if (F[4] !== undefined && !(pos & 1) && near) {
        u = SONG[F[4]]; k = u[(pos >> 1) % u.length];
        if (k !== null) [[0, 1], [3, 0.45], [6, 0.22]].forEach(function (x) { hit(KIT.lead[0], tt + x[0] * e, x[1], top, st(k - 24)); });
      }
      if (++pos >= F[1] * 16) { pos = 0; line = (line + 1) % P.form.length; }
    });
    cur = c;
  }
  Object.keys(PART).forEach(function (p) { K.CUES['hunt' + p] = function (c, t) { begin(c, t, p); }; });

  // ------------------------------------------------------------------ he has you: his blows are the drummer
  // They sound past the hole that a blow tears into the music (impact.js), or nobody would hear them
  function strike(t, p, big) {
    var g = K.graph(), n, c; if (!g || work || !KIT) return; c = K.ctx();
    if (t - pitT < 0.07 && !big) return; pitT = t;
    if (!pits) { pits = [c.createGain(), null, null]; pits[0].gain.value = 0.34; pits[0].connect(g.loud); [1, 2].forEach(function (i) { var q = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); if (q.pan) q.pan.value = i === 1 ? -0.8 : 0.8; q.connect(pits[0]); pits[i] = q; }); pits.held = null; }
    if (pits.held) pits.held.forEach(function (h) { h.gain.setTargetAtTime(0.0001, t, 0.006); });
    n = st(clamp(M.round(12 * M.log(p) / M.LN2), big ? 0 : -3, 12)); pits.held = [hit(KIT.open[0], t, 0.9, pits[1], n, big ? 1.8 : 0.34, big ? 0.8 : 0), hit(KIT.open[1], t, 0.9, pits[2], n, big ? 1.8 : 0.34, big ? 0.8 : 0)];
    hit(KIT.chug[0], t, 0.8, pits[1], n); hit(KIT.chug[1], t, 0.8, pits[2], n); if (big) hit(KIT.crash[0], t, 0.5, pits[0]);
  }
  ['hit', 'final_blow', 'land', 'door_burst', 'stone', 'screen_cut'].forEach(function (name) {
    var own = K.S[name]; if (!own) return;
    K.S[name] = function (v, t, p, o) { own(v, t, p, o); if (beaten && cur) strike(t, name === 'hit' || name === 'final_blow' ? p : 1, name === 'final_blow'); };
  });

  var music = A.music;
  A.music = function (name, fade) {
    if (!name || String(name).indexOf('hunt') !== 0) { cur = null; beaten = false; if (pits) pits.forEach(function (n) { n.disconnect(); }); pits = null; }
    music(name, fade);
  };
  // The held breath would put a wall between you and the band each time you choose. Here he does not wait while you think, and neither does it
  var breath = A.breath;
  A.breath = function (on) { if (!on || !cur) breath(on); };
  A.prowl = function (n) { near = clamp(M.round(+n || 0), 0, 3); };
  A.pummel = function (on) { beaten = !!on; still = on === 2; };
  A.stagger = function () { if (cur && cur.stagger && !beaten) cur.stagger(); };      // your blow landed: the guitars miss one beat
  A._accents = A._accents || {};
  Object.keys(PART).forEach(function (p) { A._accents['hunt' + p] = function (now) { return cur && cur.beat ? cur.t0 + M.ceil(M.max(0, now - cur.t0) / cur.beat - 1e-6) * cur.beat : now; }; });
  A._hunt = { PART: PART, kit: function () { return work ? null : KIT; }, near: function () { return near; }, beaten: function () { return beaten; }, make: MAKE, recorded: function () { return !!RAW; }, load: load };
})(globalThis.RIVAL = globalThis.RIVAL || {});
