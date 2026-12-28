// SHOW ME MY RIVAL — the music of three forms of the seventh fight (2.0). Load after audio/audio.js.
//   R.Audio.music('duel')    the fair duel: a drum and low strings in a slow three (72 to the minute, D, sixteen bars)
//   R.Audio.windup(on)       true: silence within 60 ms, the held breath before a blow. false: the music comes back on the next beat,
//                            and that beat is the first of a new bar (the phrase goes on with its next bar, never from the middle of one)
//   R.Audio.music('liar')    the liar: a waltz for a music box and a violin that is too sweet (138 to the minute, D major, sixteen bars)
//   R.Audio.lie()            the next bar loses its third beat, once
//   R.Audio.music('cruel')   the Cruel: almost nothing. Air, and four tones that agree
//   R.Audio.sour(n)          0..10: each pair of tones further apart, one tone that drifts, and from 4 on one that does not belong. Kept, like intensity:
//                            a cue that starts later opens with the last n, so call sour(0) when the fight begins
//   R.Audio._accents.duel|liar|cruel(now)   the time of the next first beat at or after now (cruel: now)
// R.Audio.intensity thickens duel and liar. The calls do nothing while their cue is not the one that plays.
(function (R) {
  'use strict';
  var A = R.Audio, K = A && A._kit;
  if (!K || !K.cseq || !K.mono) return;
  var M = Math, st = K.st, clamp = K.clamp, cg = K.cg, cf = K.cf, cbus = K.cbus, cosc = K.cosc, mono = K.mono, mnote = K.mnote, H = K.H, X = K.X, D2 = K.D2, D3 = K.D3, D4 = K.D4;
  var duel = null, liar = null, cruel = null, sourN = 0;
  function on(name) { return A._dbg().cue === name; }
  function now() { return K.ctx().currentTime; }
  function sm(x, a, b) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  function run(row, q, most) { var n = 1; while (q + n < most && row[q + n] === H) n++; return n; }
  // a bowed voice: two saws a little apart, it glides and never clicks
  function str(c, dst, det, vib) { var m = mono(c, dst, ['sawtooth', 1, 0.6, 'sawtooth', 1, 0.4]); m.o[1].detune.value = det; K.clfo(c, vib || 4.8, 7, m.o[0].detune); return m; }
  function bow(m, f, t, dur, pk, a) {
    for (var i = 0; i < m.o.length; i++) m.o[i].frequency.setTargetAtTime(f * m.k[i], t, 0.008);
    m.g.gain.setTargetAtTime(pk, t, a); m.g.gain.setTargetAtTime(pk * 0.72, t + M.min(dur * 0.45, a * 5), dur * 0.35); m.g.gain.setTargetAtTime(0.0001, t + dur * 0.93, M.min(0.12, dur * 0.1));
  }
  // a drum of oscillators that stay: skin (with two tones over 280 Hz, for small speakers), and air
  function drum(c, dst, band) { var d = { k: mono(c, dst, ['sine', 1, 1, 'triangle', 2.4, 0.5, 'triangle', 3.7, 0.3]), n: cg(c, 0.0001, dst) }; K.cnoise(c, K.white(), cf(c, 'bandpass', band, 0.8, d.n)); return d; }
  function boom(d, t, f, len, pk) { mnote(d.k, f, t, len, pk, 0.003, 0, f * 0.62, 0.14); K.env(d.n.gain, t, 0.002, len * 0.45, pk * 0.7); }
  function tick(g, t, len, pk) { K.env(g.gain, t, 0.002, len, pk); }

  // ------------------------------------------------------------------ the duel
  // Tones are half steps over D. Three to a bar; H holds. The second eight bars say the first again an octave up, and close over B flat and C.
  var DM = [0, H, 7, 5, H, 4, 5, H, 9, 7, H, H, 10, H, 7, 9, H, 12, 14, H, 12, 11, H, H,
      12, H, 19, 17, H, 16, 17, H, 21, 19, H, H, 15, H, 12, 14, H, 17, 19, H, 16, 12, H, H],
    DC = 'ddgdcgaaddgdbcdd', DT = { d: [0, 4, 7], g: [0, 5, 9], c: [-2, 2, 5], a: [-1, 2, 7], b: [0, 3, 8] }, DR = { d: 0, g: 5, c: -2, a: -5, b: -4 }, COMB = [0.0297, 0.0371, 0.0411, 0.0437];
  K.CUES.duel = function (c, t) {
    var x = K.ctx(), e = 60 / 72 / 2, gate = cg(c, 0.42, c.out), rin = cg(c, 1), fb = [], envs = [], k, d, p,
      S = { held: false, rel: false, pos: 0, bar: -1, barT: t + 0.05, at: t + 0.05, mute: 0, e: e };
    function bus(lvl, snd) { var g = cg(c, lvl, gate); if (snd) g.connect(cg(c, snd, rin)); return g; }
    for (k = 0; k < 4; k++) {                              // its own hall, four echoes that feed themselves: the engine's hall could not be made silent in time
      d = x.createDelay(0.1); d.delayTime.value = COMB[k]; c.n.push(d); rin.connect(d); fb.push(cg(c, 0.84, cf(c, 'lowpass', 3000, 0.5, d))); d.connect(fb[k]);
      if (x.createStereoPanner) { p = x.createStereoPanner(); p.pan.value = k & 1 ? 0.7 : -0.7; c.n.push(p); d.connect(p); p.connect(cg(c, 0.2, gate)); } else d.connect(cg(c, 0.2, gate));
    }
    var lowB = bus(0.3, 0.3), melB = bus(0.36, 0.55), padB = bus(0, 0.6), upB = bus(0, 0.6), drB = bus(0.62, 0.22), snB = bus(0, 0.3),
      bass = str(c, cf(c, 'lowpass', 520, 2, lowB), 9), mel = str(c, cf(c, 'lowpass', 1500, 1.2, melB), -8), up = str(c, cf(c, 'lowpass', 2300, 1, upB), 7, 5.3),
      padG = cg(c, 0.0001, cf(c, 'lowpass', 950, 1, padB)), pads = [], dr = drum(c, drB, 620), sn = cg(c, 0.0001, snB);
    for (k = 0; k < 6; k++) pads.push(cosc(c, 'sawtooth', D3, k & 1 ? 7 : -7, 0.3, padG));
    K.cnoise(c, K.white(), cf(c, 'bandpass', 2300, 0.7, sn));
    envs = [bass.g.gain, mel.g.gain, up.g.gain, padG.gain, dr.k.g.gain, dr.n.gain, sn.gain];
    S.hush = function (tt) {                               // the gate shuts; behind it every voice is put out, so that nothing is still sounding when it opens
      S.mute = tt + 0.08; gate.gain.cancelScheduledValues(tt); gate.gain.setTargetAtTime(0, tt, 0.007);
      for (k = 0; k < envs.length; k++) { envs[k].cancelScheduledValues(S.mute); envs[k].setTargetAtTime(0.0001, S.mute, 0.01); }
      for (k = 0; k < 4; k++) fb[k].gain.setTargetAtTime(0, tt, 0.005);
    };
    function open(tt) { var a = M.max(tt - 0.02, S.mute); gate.gain.cancelScheduledValues(a); gate.gain.setTargetAtTime(0.42, a, 0.003); for (k = 0; k < 4; k++) fb[k].gain.setTargetAtTime(0.84, a, 0.003); }
    K.cseq(c, e, t + 0.05, function (i, tt) {
      var s, bar, ch, q, n, len, v = K.level();
      S.at = tt; S.was = S.pos;
      if (S.held) {
        if (!S.rel || (S.pos & 1) || tt < S.mute + 0.05) { S.pos = (S.pos + 1) % 6; return; }
        S.held = S.rel = false; S.pos = 0; open(tt);
      }
      s = S.pos; S.pos = (s + 1) % 6;
      if (!s) {
        bar = S.bar = (S.bar + 1) % 16; S.barT = tt; ch = DC[bar];
        padB.gain.setTargetAtTime(0.17 * sm(v, 0.15, 0.6), tt, 0.3); upB.gain.setTargetAtTime(0.2 * sm(v, 0.45, 0.9), tt, 0.3); snB.gain.setTargetAtTime(0.3 * sm(v, 0.5, 0.85), tt, 0.3);
        lowB.gain.setTargetAtTime(0.26 + 0.1 * v, tt, 0.3); melB.gain.setTargetAtTime(0.3 + 0.14 * v, tt, 0.3);
        for (k = 0; k < 6; k++) pads[k].frequency.setTargetAtTime(D3 * st(DT[ch][k >> 1]), tt, 0.05);
        bow(bass, D2 * st(DR[ch]), tt, e * 5.8, 0.85, 0.09);
      }
      bar = S.bar; q = s >> 1;
      if (!(s & 1)) {
        padG.gain.setTargetAtTime(q ? 0.8 : 1, tt, 0.06); padG.gain.setTargetAtTime(0.55, tt + 0.25, 0.3);      // the chord breathes in three
        n = DM[bar * 3 + q];
        if (n > X) { len = run(DM, bar * 3 + q, bar * 3 + 3) * 2 * e; bow(mel, D3 * st(n), tt, len, 0.85, 0.07); bow(up, D4 * st(n), tt, len, 0.8, 0.09); }
      }
      // the drum: one, and a lighter three; with more at stake the step before the bar, a side drum, and a roll into the ninth and the first bar
      if (!s) boom(dr, tt, 98, 0.7, 1);
      else if ((bar & 7) === 7 && s > 3 && v > 0.6) { boom(dr, tt, 104, 0.2, 0.45 + 0.15 * (s - 4)); boom(dr, tt + e / 2, 110, 0.2, 0.55 + 0.15 * (s - 4)); }
      else if (s === 4 && v > 0.2) boom(dr, tt, 120, 0.4, 0.5);
      else if (s === 5 && v > 0.5) boom(dr, tt, 120, 0.3, 0.36);
      if (s > 1) tick(sn, tt, 0.09, s & 1 ? 0.5 : 0.8);
    });
    duel = S;
  };
  A.windup = function (yes) {
    var S = duel; if (!S || !on('duel')) return;
    if (yes) { if (!S.held) S.hush(now()); S.held = true; S.rel = false; } else if (S.held) S.rel = true;
  };

  // ------------------------------------------------------------------ the liar
  // Six eighths to a bar. The fifteenth bar ends the tune a half step too high, and holds it; the sixteenth puts it right as if nothing had been.
  var LM = [4, H, 7, H, 12, H, 9, H, H, H, 7, H, 5, H, 2, H, 11, H, 9, H, H, H, H, H, 2, H, 5, H, 11, H, 14, H, H, H, 11, H, 12, H, 11, 12, 16, H, 7, H, H, H, X, X,
      9, H, 12, H, 17, H, 8, H, 12, H, 17, H, 16, H, H, H, 14, 12, 13, H, H, H, 16, H, 14, H, 17, H, 21, H, 19, H, 17, H, 11, H, 13, H, H, H, H, H, 12, H, H, X, X, X],
    LC = 'ddaaaaddgmdbeadd',                               // d D with its sixth   a A7   g G with its seventh   m G minor with its sixth   b B7   e E minor seventh
    LT = { d: [-5, -3, 0, 4], a: [-5, -1, 2, 5], g: [-7, -3, 0, 4], m: [-7, -4, 0, 2], b: [-5, -3, 1, 4], e: [-5, -3, 0, 2] },
    LR = { d: [0, -5], a: [-5, 2], g: [-7, 0], m: [-7, 0], b: [-3, 4], e: [2, -3] };
  K.CUES.liar = function (c, t) {
    var e = 60 / 138 / 2, k, basB = cbus(c, 0.27, 0.1), chB = cbus(c, 0.16, 0.25), boxB = cbus(c, 0.24, 0.5), vioB = cbus(c, 0, 0.5), tamB = cbus(c, 0, 0.3),
      bass = mono(c, cf(c, 'lowpass', 1100, 1.5, basB), ['triangle', 1, 1, 'sawtooth', 1, 0.35, 'sawtooth', 2, 0.2]),
      chG = cg(c, 0.0001, cf(c, 'lowpass', 2100, 0.8, chB)), chs = [],
      box = mono(c, boxB, ['sine', 1, 1, 'triangle', 2, 0.3, 'sine', 4, 0.16]), vio = str(c, cf(c, 'lowpass', 2700, 1.5, vioB), -11, 5.8), tam = cg(c, 0.0001, tamB),
      S = { bar: -1, pos: 0, len: 6, barT: t + 0.05, pend: 0, e: e };
    for (k = 0; k < 4; k++) chs.push(cosc(c, k & 1 ? 'triangle' : 'pulse', D4, k & 1 ? 5 : -5, k & 1 ? 0.4 : 0.2, chG));
    box.o[1].detune.value = 13;                            // the octave of the box a little sharp: sweeter than it should be
    K.clfo(c, 5.8, 13, vio.o[1].detune);                   // and she leans on every note
    K.cnoise(c, K.white(), cf(c, 'highpass', 6500, 0.7, tam));
    function pah(tt, pk) { K.env(chG.gain, tt, 0.006, e * 1.1, pk); }
    K.cseq(c, e, t + 0.05, function (i, tt) {
      var s = S.pos, bar, ch, n, len, v = K.level(), two;
      if (!s) {
        bar = S.bar = (S.bar + 1) % 16; S.barT = tt; S.len = S.pend ? 4 : 6; if (S.pend) S.pend--;
        ch = LC[bar];
        vioB.gain.setTargetAtTime(0.15 * sm(v, 0.35, 0.8), tt, 0.3); tamB.gain.setTargetAtTime(0.13 * sm(v, 0.55, 0.9), tt, 0.3); chB.gain.setTargetAtTime(0.13 + 0.06 * v, tt, 0.3);
        for (k = 0; k < 4; k++) chs[k].frequency.setTargetAtTime(D4 * st(LT[ch][k]), tt, 0.004);
        n = LR[ch][bar && LC[bar - 1] === ch ? 1 : 0];
        mnote(bass, D3 * st(n), tt, e * 2.6, 0.95, 0.005, 0.3);
      }
      bar = S.bar; two = S.len === 4;
      if (s === 1) pah(tt + e * 0.8, 0.8);                 // the second beat comes a little early, as in Vienna
      if (s === 4) pah(tt, 0.65);
      if (s === 3 && v > 0.7) mnote(bass, D3 * st(LR[LC[bar]][0] + 12), tt + e, e * 1.2, 0.4, 0.005, 0.3);
      if (s === 2 || s === 4) tick(tam, tt, 0.05, s === 2 ? 0.9 : 0.6);
      n = LM[bar * 6 + s];
      if (n > X) {
        len = M.min(run(LM, bar * 6 + s, bar * 6 + 6), S.len - s) * e;
        mnote(box, D4 * 2 * st(n), tt, M.max(len * 1.5, 0.5), 0.9, 0.003, 0.2);
        for (k = 0; k < 2; k++) vio.o[k].frequency.setTargetAtTime(D4 * st(n), tt, 0.035);      // she slides
        vio.g.gain.setTargetAtTime(0.85, tt, 0.05); vio.g.gain.setTargetAtTime(0.0001, tt + len * 0.92, 0.06);
      }
      S.pos = s + 1 >= S.len ? 0 : s + 1;
    });
    liar = S;
  };
  A.lie = function () { if (liar && on('liar') && liar.pend < 1) liar.pend = 1; };

  // ------------------------------------------------------------------ the Cruel
  // D, D, A, D: every tone twice. At 0 the two are one. Each step pulls them apart by a share of its own, so that no two pairs beat alike
  var CP = [[D3, 0.5, -3.1], [D4, 1, 4.3], [D4 * 1.5, 0.7, -5.9], [D4 * 2, 0.45, 7.7]];
  K.CUES.cruel = function (c, t) {
    var out = cbus(c, 0.5, 0.5), tone = cg(c, 0.02, out), S = { tw: [], set: null }, k, o, air = cg(c, 0.017, out);
    for (k = 0; k < 4; k++) { o = cosc(c, 'sine', CP[k][0], 0, CP[k][1], tone); if (k === 2) S.a = o; S.tw.push(cosc(c, 'sine', CP[k][0], 0, CP[k][1], tone)); }
    S.drift = K.clfo(c, 0.113, 0, S.a.detune);             // the fifth wanders, slower than breath
    S.odd = cg(c, 0, tone); o = cosc(c, 'sine', D4 * 2 * st(1.37), 0, 1, S.odd); K.clfo(c, 0.071, 9, o.detune);      // not E flat either
    K.cnoise(c, K.brown(), cf(c, 'lowpass', 420, 0.7, air)); K.cnoise(c, K.white(), cf(c, 'bandpass', 1300, 0.5, cg(c, 0.05, air)));
    S.set = function (n, tt, tc) {
      for (k = 0; k < 4; k++) S.tw[k].detune.setTargetAtTime(n * CP[k][2], tt, tc);
      S.drift.gain.setTargetAtTime(n * 5, tt, tc); tone.gain.setTargetAtTime(0.02 + 0.008 * M.min(n, 1), tt, tc);      // two that are one are louder than two
      S.odd.gain.setTargetAtTime(n > 3 ? (n - 3) * 0.09 : 0, tt, tc);
    };
    S.set(sourN, t, 0.01); cruel = S;
  };
  A.sour = function (n) { n = +n; sourN = n >= 0 ? clamp(n, 0, 10) : 0; if (cruel && on('cruel')) cruel.set(sourN, now(), 0.5); };

  // ------------------------------------------------------------------ where a blow can land
  A._accents = A._accents || {};
  A._accents.duel = function (t) {
    var S = duel, k; t = +t || 0; if (!S || !on('duel')) return t;
    if (!S.held) return S.barT >= t ? S.barT : S.barT + M.ceil((t - S.barT) / (6 * S.e) - 1e-9) * 6 * S.e;
    k = S.was & 1 ? 1 : 2; k += 2 * M.max(0, M.ceil((M.max(t, S.mute + 0.05) - S.at - k * S.e) / (2 * S.e) - 1e-9)); return S.at + k * S.e;      // were it let go now
  };
  A._accents.liar = function (t) {
    var S = liar, at, len, p; t = +t || 0; if (!S || !on('liar')) return t;
    for (at = S.barT, len = S.len, p = S.pend; at < t - 1e-9;) { at += len * S.e; len = p ? 4 : 6; if (p) p--; }
    return at;
  };
  A._accents.cruel = function (t) { return +t || 0; };
  A._v2b = { duel: function () { return duel; }, liar: function () { return liar; }, sour: function () { return sourN; }, hand: { str: str, bow: bow, drum: drum, boom: boom, tick: tick, sm: sm } };
})(globalThis.RIVAL = globalThis.RIVAL || {});
