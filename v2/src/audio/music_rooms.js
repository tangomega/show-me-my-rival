// SHOW ME MY RIVAL 2.0 — the music of fights 1 to 6: one room, one instrument, one motif, and air. Load after audio/audio.js.
//   R.Audio.music('nave' | 'bell' | 'kiln' | 'wake' | 'feast' | 'moon')
//   R.Audio.intensity(x)        the break: from about 0.6 a second layer joins (it fades in between 0.5 and 0.7). Below that only the motif
//   R.Audio._accents.kiln(now)  audio time of the room's next strong beat at or after now; (now, true) gives the next step of its grid instead
//   R.Audio.music(null)         before the last blow. Every node of a cue hangs on the cue, so nothing is left behind
//
//   room   instrument                 pulse, metre     the motif (it loops)                                    the break adds
//   nave   one organ pipe             72, 3/2          D4 A4 G4 | F4 - | D4 A4 C5 | A4 -      (D Dorian)       a pedal pipe below: D3 . C3 | F3 | D3
//   bell   one bronze bell            76, 6/8          A4 . F4 D4 | . . . E4, and two bars later its echo      the great bell, D3, in the bars between
//   kiln   one anvil                  84, 4/4          D5 D5 a4 Eb5 | D5 D5 a4 C5 | D5 D5 a4 Eb5 | D5 -        the great hammer and the fire's hum on 1 and 3, the apprentice on 4
//   wake   the strap, one low string  70, 4/4          D3 Eb3 E3 F3, a bar each, long long short | - | D3 -    a second pair of hands: the same a fifth up, an eighth late
//   feast  one struck glass           80, 3/4          D5 . F#5 | A5 A5 . | G#5 . E5 | -      (D Lydian)       the bottle on one, lower each bar: D3 C#3 B2 A2
//   moon   one bowed string, off key  88, 5/4 (3+2)    D4 Ab4 | Eb4 - | D4 Ab4 | Db4 -, none of them in tune   his shadow: a plucked low D on 1 and 4
// Every motif sounds above 280 Hz (what a phone speaker plays); the low layers carry overtones up there.
(function (R) {
  'use strict';
  var A = R.Audio, K = A && A._kit;
  if (!K || !K.cseq || !K.mono) return;
  var CUES = K.CUES, st = K.st, clamp = K.clamp, D4 = K.D4, osc = K.osc, noise = K.noise, voice = K.voice, cg = K.cg, cf = K.cf, cbus = K.cbus, mono = K.mono, mnote = K.mnote;
  var CLK = {}, ROOMS = {};
  A._accents = A._accents || {};

  // ------------------------------------------------------------------ the instruments. A struck one is a voice of its own that ends by itself
  function anvil(dst, f, t, pk, dur) {                     // a free bar of iron: it has a pitch, and no key
    var v = voice(dst, 0, 1);
    osc(v, 'triangle', f, t, dur, pk, { a: 0.002 });
    osc(v, 'triangle', f * 2.76, t, dur * 0.55, pk * 0.5, { a: 0.002 });
    osc(v, 'sine', f * 5.4, t, dur * 0.25, pk * 0.3, { a: 0.001 });
    noise(v, t, 0.02, pk * 0.6, { ft: 'bandpass', f: 3000, q: 0.8, a: 0.001 });
  }
  function thud(dst, f, t, pk) {                           // a great weight: the knock sits at three times the drop, so a phone has it too
    var v = voice(dst, 0, 1);
    osc(v, 'sine', f, t, 0.3, pk * 0.6, { f1: f * 0.5, gt: 0.12, a: 0.003 });
    osc(v, 'triangle', f * 3, t, 0.2, pk, { f1: f * 1.8, gt: 0.1, a: 0.002 });
    noise(v, t, 0.1, pk * 2, { ft: 'bandpass', f: 650, q: 1.1, a: 0.001 });
    noise(v, t, 0.04, pk, { ft: 'bandpass', f: 1700, q: 1.2, a: 0.001 });
  }
  function pluck(dst, f, t, pk, dur, top) {                // a string under load: bright where it is let go, dull at once
    var v = voice(dst, 0, 1), lp = K.biq('lowpass', top, 1.5, v.o);
    v.n.push(lp);
    lp.frequency.setValueAtTime(top, t); lp.frequency.exponentialRampToValueAtTime(top * 0.3, t + dur * 0.5);
    osc(v, 'sawtooth', f, t, dur, pk * 0.8, { a: 0.006, s: dur * 0.12, d: lp });
    osc(v, 'pulse', f * 2.003, t, dur * 0.7, pk * 0.7, { a: 0.006, s: dur * 0.12, d: lp });
    osc(v, 'triangle', f * 3, t, dur * 0.5, pk * 0.3, { a: 0.004, d: lp });
    noise(v, t, 0.05, pk * 0.4, { ft: 'bandpass', f: 500, q: 1, a: 0.002 });
  }
  function glass(dst, f, t, pk, dur) {                     // a rim struck with a nail, and it trembles
    var v = voice(dst, 0, 1), g = K.trem(v, t, 6.5, dur + 0.05, 0.25);
    osc(v, 'sine', f, t, dur, pk, { a: 0.005, d: g });
    osc(v, 'sine', f * 2.32, t, dur * 0.5, pk * 0.22, { a: 0.004, d: g });
    osc(v, 'sine', f * 4.25, t, dur * 0.2, pk * 0.1, { a: 0.002, d: g });
    noise(v, t, 0.012, pk * 0.35, { ft: 'highpass', f: 5000, a: 0.001 });
  }
  function bottle(dst, f, t, pk, dur) {                    // blown across the neck. Mostly overtones: the ear puts the low note under them, a phone need not
    var v = voice(dst, 0, 1);
    osc(v, 'sine', f, t, dur, pk * 0.3, { a: 0.03 });
    osc(v, 'triangle', f * 2, t, dur, pk, { a: 0.03, s: dur * 0.4 });
    osc(v, 'sine', f * 3, t, dur * 0.8, pk * 0.6, { a: 0.04, s: dur * 0.3 });
    osc(v, 'sine', f * 4, t, dur * 0.6, pk * 0.35, { a: 0.04 });
    noise(v, t, dur * 0.5, pk * 0.5, { ft: 'bandpass', f: f * 4, q: 3, a: 0.02 });
  }
  function bell(dst, f, t, pk, dur) { K.fmBell(voice(dst, 0, 1), f, t, dur, pk, pk > 0.5 ? 1.2 : 0.5); }   // its echo comes back duller

  // ------------------------------------------------------------------ the rooms
  // P and Q: the motif and the break layer as [step, semitones from D4, weight, length in steps] four by four. make(c, motif bus, break bus) returns their two players.
  // mix: motif level and hall send, break level and send, and how far the motif steps back when the break is in.
  function gate(x) { var k = clamp((x - 0.5) / 0.2, 0, 1); return k * k * (3 - 2 * k); }
  function room(name, bpm, div, len, bars, acc, mix, P, Q, make) {
    var step = 60 / bpm / div, N = len * bars;
    ROOMS[name] = { bpm: bpm, step: step, bar: len, form: N, accents: acc, motif: P, layer: Q };
    function run(tab, fn, dst, s, tt) {
      for (var j = 0; j < tab.length; j += 4) if (tab[j] === s) fn(dst, D4 * st(tab[j + 1]), tt, tab[j + 2], tab[j + 3] * step);
    }
    CUES[name] = function (c, t) {
      var m = cbus(c, mix[0], mix[1]), lay = cg(c, gate(K.level()), cbus(c, mix[2], mix[3])), fn;
      c.x = K.level();
      m.gain.value = mix[0] * (1 - mix[4] * gate(c.x));
      c.lvl = function (x, tt) {
        c.x = x;
        lay.gain.setTargetAtTime(gate(x), tt, 0.35); m.gain.setTargetAtTime(mix[0] * (1 - mix[4] * gate(x)), tt, 0.35);
      };
      fn = make(c, m, lay);
      CLK[name] = t + 0.05;
      K.cseq(c, step, t + 0.05, function (i, tt) {
        run(P, fn[0], m, i % N, tt);
        if (c.x > 0.5) run(Q, fn[1], lay, i % N, tt);
      });
    };
    A._accents[name] = function (now, any) {
      var t0 = CLK[name], d, b, j, tt;
      if (typeof now !== 'number' || !isFinite(now)) now = K.ctx() ? K.ctx().currentTime : 0;
      if (t0 === undefined || (A._dbg && A._dbg().cue !== name)) return now;
      if (now <= t0) return t0;
      d = (now - 1e-4 - t0) / step;
      if (any) return Math.max(now, t0 + Math.ceil(d) * step);
      for (b = Math.floor(d / len); ; b++) for (j = 0; j < acc.length; j++) { tt = t0 + (b * len + acc[j]) * step; if (tt >= now - 1e-4) return Math.max(now, tt); }
    };
  }
  function struck(a, b) { return function () { return [a, b]; }; }

  // 1. the Nave. He is a door that learned to stand: one pipe, as slow as a man walking backwards
  room('nave', 72, 1, 6, 4, [0, 2, 4], [0.17, 0.5, 0.21, 0.4, 0],
    [0, 0, 1, 1.9, 2, 7, 0.9, 1.9, 4, 5, 0.8, 1.9, 6, 3, 1, 4.5, 12, 0, 1, 1.9, 14, 7, 0.9, 1.9, 16, 10, 0.85, 1.9, 18, 7, 1, 4.5],
    [0, -12, 1, 9.6, 10, -14, 0.8, 1.9, 12, -9, 1, 5.9, 18, -12, 1, 5],
    function (c, m, lay) {
      var pipe = mono(c, m, ['sine', 1, 0.8, 'triangle', 2, 0.3, 'sine', 3, 0.14, 'sine', 4, 0.06]),
        ped = mono(c, cf(c, 'lowpass', 1300, 1, lay), ['sawtooth', 1, 0.5, 'triangle', 2, 0.45, 'sine', 3, 0.25]);
      function blow(mn, a) {
        return function (dst, f, t, pk, dur) {
          mnote(mn, f, t, dur, pk, a, 0.75);
          noise(voice(dst, 0, 1), t, 0.09, pk * 0.25, { ft: 'bandpass', f: f * 3, q: 2, a: 0.01 });   // the pipe speaks
        };
      }
      return [blow(pipe, 0.05), blow(ped, 0.09)];
    });

  // 2. the Bell Tower. Every blow that lands rings again two exchanges later: the motif, and two bars later the motif in bronze
  room('bell', 76, 3, 6, 4, [0, 3], [0.3, 0.55, 0.42, 0.5, 0],
    [0, 7, 1, 9, 2, 3, 0.8, 9, 3, 0, 0.9, 10, 9, 2, 1, 11, 12, 7, 0.36, 8, 14, 3, 0.3, 8, 15, 0, 0.33, 8, 21, 2, 0.36, 9],
    [6, -12, 1, 14, 18, -12, 0.75, 14],
    struck(bell, function (dst, f, t, pk, dur) { K.fmBell(voice(dst, 0, 1), f, t, dur, pk, 1.7); }));

  // 3. the Kiln. Strike, strike, the hammer bounces, and the iron answers a half step off. Every fourth bar one blow and the fire
  room('kiln', 84, 2, 8, 4, [0, 4], [0.36, 0.3, 0.5, 0.2, 0],
    [0, 12, 1, 5, 2, 12, 0.7, 3, 3, 7, 0.45, 2, 4, 13, 0.85, 6, 8, 12, 1, 5, 10, 12, 0.7, 3, 11, 7, 0.45, 2, 12, 10, 0.85, 6,
      16, 12, 1, 5, 18, 12, 0.7, 3, 19, 7, 0.45, 2, 20, 13, 0.85, 6, 24, 12, 1, 12],
    [0, -17, 1, 3.6, 4, -17, 0.8, 3.6, 6, 5, 0.6, 3, 8, -17, 1, 3.6, 12, -17, 0.8, 3.6, 14, 5, 0.6, 3, 16, -17, 1, 3.6, 20, -17, 0.8, 3.6, 22, 5, 0.6, 3,
      24, -17, 1, 3.6, 26, 7, 0.5, 2, 27, 7, 0.4, 2, 28, 5, 0.6, 4, 28, -17, 0.8, 3.6],
    function (c, m, lay) {                                // under each blow of the great hammer the fire is blown up: a low D that opens and falls back
      var hum = mono(c, cf(c, 'lowpass', 1100, 1, lay), ['sawtooth', 1, 0.5, 'triangle', 2, 0.45, 'sine', 3, 0.25]);
      return [anvil, function (dst, f, t, pk, dur) {
        if (f > 200) return anvil(dst, f, t, pk, dur);
        thud(dst, f, t, pk * 0.8); mnote(hum, f * st(5), t, dur, pk * 0.5, 0.12, 0.6);
      }];
    });

  // 4. the Wake. The coffin gets heavier, so the strap climbs a half step a bar. Then somebody lets go: a bar of nothing, and the hit
  room('wake', 70, 2, 8, 6, [0, 4], [0.31, 0.3, 0.37, 0.3, 0],
    [0, -12, 1, 4, 4, -12, 0.8, 3, 7, -12, 0.55, 1.2, 8, -11, 1, 4, 12, -11, 0.8, 3, 15, -11, 0.55, 1.2, 16, -10, 1, 4, 20, -10, 0.8, 3, 23, -10, 0.55, 1.2,
      24, -9, 1, 4, 28, -9, 0.8, 3, 31, -9, 0.55, 1.2, 40, -12, 1.2, 6],
    [1, -5, 1, 4, 5, -5, 0.8, 3, 8, -5, 0.55, 1.2, 9, -4, 1, 4, 13, -4, 0.8, 3, 16, -4, 0.55, 1.2, 17, -3, 1, 4, 21, -3, 0.8, 3, 24, -3, 0.55, 1.2,
      25, -2, 1, 4, 29, -2, 0.8, 3, 32, -2, 0.55, 1.2, 41, -5, 1.2, 6],
    function (c, m, lay) {                                // most of a phone's share of this string is its overtones: the bottom is thinned for everybody
      var a = cf(c, 'highpass', 210, 0.7, m), b = cf(c, 'highpass', 210, 0.7, lay);
      return [function (dst, f, t, pk, dur) { pluck(a, f, t, pk, dur, 2600); }, function (dst, f, t, pk, dur) { pluck(b, f, t, pk, dur, 1900); }];
    });

  // 5. the Feast. A waltz for one glass. It is polite, and it stops on the wrong note
  room('feast', 80, 1, 3, 4, [0], [0.4, 0.45, 0.22, 0.3, 0],
    [0, 12, 1, 3, 2, 16, 0.8, 3, 3, 19, 1, 3, 4, 19, 0.6, 3, 6, 18, 0.9, 3, 8, 14, 0.8, 4],
    [0, -12, 1, 1.6, 3, -13, 1, 1.6, 6, -15, 1, 1.6, 9, -17, 1, 0.9, 10, -17, 0.7, 0.9, 11, -17, 0.8, 0.9],
    struck(glass, bottle));

  // 6. the Blood Moon. Three eyes, three notes, and no two of them agree on where D is. The second ending is the first one upside down
  room('moon', 88, 1, 5, 4, [0, 3], [0.36, 0.5, 0.45, 0.3, 0],
    [0, 0, 1, 1.9, 2, 6.3, 0.9, 2.9, 5, 0.65, 1, 3.6, 10, 0, 1, 1.9, 12, 6.3, 0.9, 2.9, 15, -1.3, 1, 3.6],
    [0, -11.8, 1, 2, 3, -11.8, 0.7, 2, 5, -11.8, 1, 2, 8, -11.8, 0.7, 2, 10, -11.8, 1, 2, 13, -11.8, 0.7, 2, 15, -11.8, 1, 2, 18, -11.8, 0.7, 2],
    function (c, m, lay) {
      var hp = cf(c, 'highpass', 210, 0.7, lay), bow = mono(c, cf(c, 'highpass', 500, 0.7, cf(c, 'lowpass', 2300, 1.5, m)), ['sawtooth', 1, 0.6, 'sawtooth', 1.004, 0.3, 'pulse', 2, 0.15]);   // bowed near the bridge: thin and nasal
      return [function (dst, f, t, pk, dur) {
        mnote(bow, f, t, dur, pk, 0.09, 0.8);
        noise(voice(dst, 0, 1), t, 0.12, pk * 0.2, { ft: 'bandpass', f: 2400, q: 1.5, a: 0.03 });      // the hair catches
      }, function (dst, f, t, pk, dur) { pluck(hp, f, t, pk, dur, 2200); }];
    });

  A._v2rooms = ROOMS;                                      // for v2/tools/render_rooms.js: what each cue means to play
})(globalThis.RIVAL = globalThis.RIVAL || {});
