// SHOW ME MY RIVAL — music and sounds of the Kiln, the Feast and the Stage. Load after audio/rooms.js.
// Same plumbing as rooms.js: a long form, layers that R.Audio.intensity lets in, and a last tenth that breaks the room's habit.
(function (R) {
  'use strict';
  var K = R.Audio && R.Audio._kit;
  if (!K || !K.begin) return;
  var CUES = K.CUES, def = K.def, H = K.H, X = K.X, D2 = K.D2, D3 = K.D3, D4 = K.D4, st = K.st, rnd = K.rnd;
  var osc = K.osc, noise = K.noise, voice = K.voice, fmBell = K.fmBell, env = K.env;
  var cg = K.cg, cf = K.cf, clfo = K.clfo, cseq = K.cseq, mono = K.mono, mnote = K.mnote;
  var begin = K.begin, open = K.open, layer = K.layer, crest = K.crest, hot = K.hot, pan = K.pan, pad = K.pad, chord = K.chord, breathe = K.breathe,
    held = K.held, sing = K.sing, vibrato = K.vibrato, drum = K.drum, thump = K.thump, hiss = K.hiss, sweep = K.sweep;

  // a struck bar of iron: partials of a free bar, so it has a pitch but no key
  function strike(dst, f, t, dur, pk) {
    var v = voice(dst, 0, 1);
    osc(v, 'triangle', f, t, dur, pk, { a: 0.002 });
    osc(v, 'triangle', f * 2.76, t, dur * 0.6, pk * 0.55, { a: 0.002 });
    osc(v, 'sine', f * 5.4, t, dur * 0.3, pk * 0.35, { a: 0.001 });
    noise(v, t, 0.02, pk * 0.7, { ft: 'bandpass', f: 3200, q: 0.8, a: 0.001 });
  }

  // ================================================================== 7. kiln: 5/4 in 3+3+2+2, D Phrygian dominant, 96, 32 bars
  // Each bar is one breath of the bellows. The third section turns the hammers round (2+2+3+3). The fourth opens with
  // the iron in the water: two bars of steam, then the motif at half speed.
  var KC = {
    D: [0, 7, 12, 16, 0], E: [1, 8, 13, 17, 1], C: [-2, 5, 10, 13, -2], G: [0, 5, 8, 12, 5], B: [0, 4, 8, 12, -4],
    A: [1, 7, 10, 13, -5], F: [4, 7, 10, 16, 4]
  };
  var KILN = 'DDEDDCED' + 'GGDDEEBB' + 'CCGGAAEE' + 'DDDFDAED';
  var KG = [0, 3, 6, 8, 10], KR = [0, 2, 4, 7, 10];
  var KL = [                                               // four notes to a bar, one for each group
    0, 1, 4, 1, 0, H, -5, H, 1, 5, 8, 5, 7, H, 4, X, 7, 8, 10, 8, 5, H, 1, -2, 1, H, 5, 1, 0, H, H, X,
    12, H, 10, 8, 5, H, 8, H, 7, 8, 4, 5, 7, H, H, X, 13, 12, 10, 8, 8, H, 5, H, 4, H, 8, H, 12, H, H, X,
    10, H, H, 13, 12, H, 10, H, 8, H, H, 12, 10, H, 8, H, 7, H, H, 10, 13, H, 10, H, 8, H, 7, H, 5, H, 1, H,
    X, X, X, X, X, X, 7, 8, 12, H, 13, H, 16, H, 13, H, 12, H, H, H, 7, H, H, 10, 8, H, 5, 1, 0, H, H, X];
  CUES.room_kiln = function (c, t) {
    begin(c, 1, [-0.2, -0.6, -0.4, -0.9]);
    var e = 30 / 96, air = layer(c, 0.27, 0.2), low = layer(c, 0.17, 0.12), swell = layer(c, 0.21, 0.35), ham = layer(c, 0.5, 0.15), anv = layer(c, 0.26, 0.45),
      horn = layer(c, 0.34, 0.4, 0.1, 0.35), chug = layer(c, 0.2, 0.15, 0.35, 0.65), ring = layer(c, 0.27, 0.6, 0.55, 0.9), top = crest(c, 0.2, 0.5),
      bg = cg(c, 0.0001, air), bbp = cf(c, 'bandpass', 400, 0.9, bg),
      drone = mono(c, low, ['sine', 1, 1, 'triangle', 2, 0.45]),
      pg = cg(c, 0.0001, swell), glp = cf(c, 'lowpass', 900, 1, pg), slp = cf(c, 'lowpass', 400, 2, glp), pads = pad(c, slp, 4, ['sawtooth', 1, 7, 0.3]),
      kick = drum(c, ham), hit = hiss(c, ham, 'bandpass', 950, 0.9), hn = mono(c, cf(c, 'lowpass', 1500, 2, horn), ['sawtooth', 1, 0.6, 'sawtooth', 1.006, 0.5, 'triangle', 0.5, 0.5]),
      saw = mono(c, K.grit(c, 2, cf(c, 'lowpass', 900, 3, chug)), ['sawtooth', 1, 0.6, 'pulse', 2, 0.25]),
      il = mono(c, pan(c, ring, -0.5), ['triangle', 1, 0.8, 'triangle', 2.76, 0.4]), ir = mono(c, pan(c, ring, 0.5), ['triangle', 1, 0.8, 'triangle', 2.76, 0.4]),
      blare = mono(c, cf(c, 'lowpass', 3200, 2, top), ['sawtooth', 1, 0.6, 'sawtooth', 1.007, 0.5]);
    K.cnoise(c, K.white(), bbp);
    open(c, glp.frequency, 1100, 3400);
    vibrato(c, hn, 4.6, 6);
    cseq(c, e, t + 0.05, function (i, tt) {
      var s = i % 10, bar = (i / 10 | 0) % 32, sec = bar >> 3, b8 = bar & 7, ch = KC[KILN.charAt(bar)], G = sec === 2 ? KR : KG, g = G.indexOf(s), up = hot(c),
        cold = sec === 3 && b8 < 2 && !up, k = bar * 4 + g, n, len, j, v;
      if (!s) {
        chord(pads, ch, D3, tt, 0.03);
        breathe(pg.gain, tt, 0.35, cold ? 0.6 : 1, 0.35);
        slp.frequency.setTargetAtTime(300, tt, 0.05); slp.frequency.setTargetAtTime(cold ? 500 : 1900, tt + 0.12, 0.7);     // brass opens as it is blown
        mnote(drone, D2 * st(ch[4]), tt, e * 9.7, 0.85, 0.06, 0.6);
        bg.gain.setTargetAtTime(cold ? 0.5 : 1, tt, e * 2); bbp.frequency.setTargetAtTime(cold ? 2600 : 1250, tt, e * 2.5);
        if (cold && !b8) {                                 // the quench
          v = voice(air, 0, 1);
          noise(v, tt, 5, 1.3, { ft: 'bandpass', f: 5200, f1: 900, q: 0.6, a: 0.03 });
          strike(anv, D4 * 1.06, tt, 3, 1); thump(kick, 73.42, tt, 0.6, 1);
        }
      }
      if (s === 6) { bg.gain.setTargetAtTime(0.12, tt, e * 1.1); bbp.frequency.setTargetAtTime(330, tt, e * 1.4); slp.frequency.setTargetAtTime(420, tt, 0.4); }
      if (cold) {                                          // only the cooling iron ticks
        if (s === 3 || (s === 8 && b8)) strike(anv, D4 * 4.3, tt, 0.4, 0.4);
        if (b8 && g >= 2 && c.x > 0.1) mnote(hn, D3 * st(KL[k]), tt, e * 1.8, 0.7, 0.02, 0.6);
        return;
      }
      if (g >= 0) {                                        // the smith strikes, the apprentice answers one eighth later
        thump(kick, g ? 110 : 73.42, tt, g === 2 ? 0.15 : 0.28, g ? 0.65 : 1); env(hit, tt, 0.002, 0.09, g ? 0.8 : 1.2);
        if (g === 1 || g === 3 || (!g && !(b8 & 3))) strike(anv, D4 * (g === 3 ? 3.17 : 2.12), tt, up ? 2.2 : 0.9, g ? 0.75 : 1);
        if (c.x > 0.1 && KL[k] !== H) {
          n = held(KL.slice(bar * 4 - bar % 8 * 4, (bar - bar % 8 + 8) * 4), b8 * 4 + g);
          if (n) {
            for (len = 0, j = 0; j < n; j++) len += G[(g + j) % 4 + 1] - G[(g + j) % 4];
            mnote(hn, D3 * st(KL[k]), tt, len * e * 0.94, 0.85, 0.035, 0.7);
            if (up) mnote(blare, D4 * st(KL[k]), tt, len * e * 0.94, 0.85, 0.02, 0.75);
          }
        }
      }
      if (c.x > 0.35) mnote(saw, D2 * st(g >= 0 ? ch[4] : s & 1 ? ch[4] + 12 : ch[1]), tt, e * 0.8, g >= 0 ? 0.9 : 0.5, 0.005, 0.4);
      if (c.x > 0.55) {                                    // the metal rings: the chord hammered left and right, never on the same foot twice
        mnote(i & 1 ? il : ir, D4 * 2 * st(ch[(i * 3) % 4]), tt, e * 1.7, g >= 0 ? 0.8 : 0.5, 0.002);
        if (g === 2) mnote(kick, 196, tt + e / 2, e * 0.4, 0.45, 0.003, 0, 90, 0.05);
      }
      if (up) {                                            // no water now: every eighth is struck twice, and the plates hum
        if (g < 0) { thump(kick, 116.54, tt, 0.13, 0.6); thump(kick, 146.83, tt + e / 2, 0.1, 0.4); }
        if (!s) { v = voice(top, 0, 1); osc(v, 'triangle', D4 * 2 * st(ch[2] - 12), tt, 2.8, 0.6, { a: 0.004 }); osc(v, 'sine', D4 * 2 * st(ch[1]) * 2.76, tt, 1.8, 0.4, { a: 0.004 }); }
      }
    });
  };

  // ================================================================== 8. feast: a sarabande at 84, D major, 48 bars; the weight is on the second beat
  // The only room in a major key. Sober, it bows and stays in D. Past 0.6 every half phrase slides somewhere else and the beat lurches.
  var FC = {
    d: [0, 4, 7, 0], a: [-1, 2, 7, -5], b: [-3, 0, 4, -3], f: [-1, 4, 7, 4], g: [0, 5, 9, 5], e: [2, 5, 9, 2],
    m: [0, 3, 7, 0], B: [-4, 0, 3, -4], h: [0, 5, 8, 5], E: [1, 5, 8, 1], A: [-1, 5, 7, -5]
  };
  var FFORM = ['dabfgdea', 'dabfgead', 'mBhEmBAA', 'dbgaEEhA', 'dabfgead', 'mBhEgead'];
  var FA = [0, H, 2, H, H, 4, 2, H, 0, H, -5, H, 4, H, 7, H, H, 9, 7, H, 4, H, H, X], FA1 = [5, H, 9, H, H, 12, 9, H, 7, H, 4, H, 5, H, 4, H, H, 2, 2, H, -1, H, H, X],
    FA2 = [5, H, 9, H, H, 12, 14, H, 12, H, 9, H, 7, H, 2, H, H, -1, 0, H, H, H, H, X];
  var FB = [12, H, 15, H, H, 14, 12, H, 8, H, H, 7, 8, H, 12, H, H, 10, 8, H, 5, H, 1, H], FB1 = [12, H, 15, H, H, 14, 12, H, 8, H, 3, H, 7, H, 8, H, H, 7, 11, H, H, H, 7, X];
  var FT = [12, H, H, H, 14, H, 16, H, H, H, 14, H, 12, H, H, H, H, H, 7, H, H, H, H, X, 13, H, H, H, 15, H, 17, H, H, H, 15, H, 12, H, H, H, H, H, 11, H, H, H, 7, X];
  var FL = [FA.concat(FA1), FA.concat(FA2), FB.concat(FB1), FT, FA.concat(FA2), FB.concat(FA2)];
  var FTR = [0, 0, 0, 1, 1, 1, 3, 2, 6, 5, 1, 0];          // where the drunk keys go, a half phrase at a time
  var LURCH = [-0.8, -0.5, 0.9, 0.7, 0.2, -0.5];           // the second beat comes too soon and then sits down
  CUES.room_feast = function (c, t) {
    begin(c, 1, [2.6, 3.4, 2.7, 0.7]);
    var e = 30 / 84, tr = 0, harp = layer(c, 0.2, 0.3), bassL = layer(c, 0.24, 0.2), glass = layer(c, 0.16, 0.9), table = layer(c, 0.13, 0.4, 0.08, 0.3),
      party = layer(c, 0.24, 0.25, 0.4, 0.75), feet = layer(c, 0.42, 0.2, 0.5, 0.85), riot = crest(c, 0.14, 0.5),
      hlp = cf(c, 'lowpass', 3000, 1, harp), rh = mono(c, hlp, ['pulse', 2, 0.55, 'sawtooth', 2.017, 0.3, 'pulse', 4, 0.14]), lh = [0, 1, 2].map(function () { return mono(c, hlp, ['pulse', 1, 0.42, 'sawtooth', 2.012, 0.16]); }),
      bass = mono(c, bassL, ['pulse', 1, 0.6, 'triangle', 0.5, 0.8]),
      g1 = mono(c, pan(c, glass, 0.4), ['sine', 1, 1, 'sine', 2.003, 0.22]), g2 = mono(c, pan(c, glass, -0.4), ['sine', 1, 0.8, 'triangle', 1.004, 0.3]),
      fork = mono(c, table, ['triangle', 1, 0.7, 'sine', 2.76, 0.6]),
      tuba = mono(c, cf(c, 'lowpass', 1000, 3, party), ['sawtooth', 1, 0.8, 'triangle', 1, 0.5]), kick = drum(c, feet),
      run = mono(c, cf(c, 'lowpass', 4200, 1, riot), ['pulse', 1, 0.7, 'sawtooth', 1.013, 0.5]), cry = mono(c, riot, ['sine', 1, 0.9, 'triangle', 1.009, 0.5]),
      sag = clfo(c, 0.37, 5), sag2 = clfo(c, 0.23, 4);
    open(c, hlp.frequency, 2600, 5200);
    open(c, sag.gain, 4, 34, 0.3, 1); open(c, sag2.gain, 3, 26, 0.3, 1);         // the tuning goes with the wine
    [rh, bass, g1, tuba].forEach(function (m) { m.o.forEach(function (o) { sag.connect(o.detune); }); });
    lh.concat([g2, run, cry]).forEach(function (m) { m.o.forEach(function (o) { sag2.connect(o.detune); }); });
    vibrato(c, g1, 5.1, 9); vibrato(c, g2, 4.3, 9);
    cseq(c, 0, t + 0.05, function (i, tt) {
      var s = i % 6, bar = (i / 6 | 0) % 48, sec = bar >> 3, b8 = bar & 7, trio = sec === 3, up = hot(c), dr = K.clamp((c.x - 0.5) / 0.4, 0, 1), dur = e * (1 + 0.2 * dr * LURCH[s]),
        ch = FC[FFORM[sec].charAt(b8)], ln = FL[sec], k = b8 * 6 + s, n = held(ln, k), j, f, v;
      if (!s && !(b8 & 3)) tr = c.x > 0.6 ? FTR[sec * 2 + (b8 >> 2)] : 0;
      if (!s) mnote(bass, D3 * st(ch[3] + tr), tt, e * (trio ? 3.6 : 1.5), 0.85, 0.004, 0.3);
      if (s === 4 && !trio) mnote(bass, D3 * st((b8 & 1 ? ch[1] : ch[0]) + tr), tt, e * 1.5, 0.6, 0.004, 0.3);
      if (s === 2 && (!trio || up)) for (j = 0; j < 3; j++) mnote(lh[j], D4 * st(ch[j] + tr), tt + j * 0.028, e * 1.5, 0.95, 0.003, 0.3);      // the bow, spread from below
      if ((s === 4 || s === 5) && !trio) mnote(lh[s === 4 ? 1 : 2], D4 * st(ch[s === 4 ? 1 : 2] + tr), tt, e * 0.72, 0.5, 0.003);
      if (trio) {                                          // the dance stops; a wet finger goes round a rim
        if (n) { sing(g1, D4 * 2 * st(ln[k] + tr), tt, n * e, 0.95, 0.09, 0.04); sing(g2, D4 * st(ch[b8 & 1 ? 1 : 2] + 12 + tr), tt, n * e, 0.7, 0.14, 0.05); }
        if (s === 3 || s === 5) mnote(rh, D4 * st(ch[(bar + s) % 3] + tr), tt, e * 0.75, 0.4, 0.003);
      } else if (n) {
        f = D4 * st(ln[k] + tr);
        if (s === 2 && n > 2) {                            // the long note is graced, once more when the glasses have been filled
          v = c.x > 0.45 ? 4 : 2;
          for (j = 0; j < v; j++) mnote(rh, f * (j & 1 ? 1 : st(sec === 2 || (ln[k] + 12) % 12 === 4 || (ln[k] + 12) % 12 === 11 ? 1 : 2)), tt + j * 0.055, 0.05, 0.75, 0.003);
          mnote(rh, f, tt + v * 0.055, n * e * 0.8 - v * 0.055, 1, 0.003, 0.35);
        } else mnote(rh, f, tt, n * e * 0.8, 0.9, 0.003, 0.4);
        if (c.x > 0.12 && n > 1) sing(g1, f * (sec & 1 ? 2 : 1), tt, n * e, 0.6, 0.12, 0.05);
      }
      if (c.x > 0.12 && !s && !trio) sing(g2, D4 * 2 * st(ch[b8 & 1 ? 0 : 1] + tr), tt, e * 6, 0.55, 0.3, 0.08);
      if (c.x > 0.08) {                                    // knives, forks, and now and then a chair
        if (s === 2 || (s === 5 && b8 & 1) || (s === 3 && dr > 0.3)) mnote(fork, D4 * [9.3, 7.1, 11.7][(i * 5 + bar) % 3], tt, e * 0.7, s === 2 ? 0.9 : 0.5, 0.001);
        if (s === 4 && b8 % 4 === 3) {
          v = voice(table, 0, 1);
          noise(v, tt, 0.42, 3.2, { ft: 'bandpass', f: 520, f1: 900, q: 6, a: 0.05, d: K.trem(v, tt, 31, 0.46, 0.45) });
          noise(v, tt + 0.4, 0.05, 2.5, { ft: 'bandpass', f: 700, q: 1.5 });
        }
      }
      if (c.x > 0.4) {                                     // a bass that has had enough: oom, pah, and a pah that forgets itself
        if (!s) mnote(tuba, D2 * st(ch[3] + tr), tt, e * 1.5, 1, 0.02, 0.5);
        if (s === 2 || s === 4) mnote(tuba, D3 * st(ch[s === 2 ? 1 : 2] + tr), tt, e * (s === 2 ? 1.5 : 0.9), 0.6, 0.02, 0.5);
      }
      if (c.x > 0.5) {
        if (!s) thump(kick, 90, tt, 0.26, 0.6);
        if (s === 2) thump(kick, 118, tt, 0.24, 1);
        if (s === 5 && b8 & 1) thump(kick, 150, tt, 0.12, 0.5);
      }
      if (up) {                                            // everybody sings something else: runs in sixteenths, and the tune again a tritone away
        for (j = 0; j < 2; j++) mnote(run, D4 * 2 * st(ch[(s * 2 + j) % 3] + (((s * 2 + j) / 3 | 0) & 1 ? 12 : 0) + tr), tt + j * dur / 2, dur * 0.42, 0.75, 0.003);
        if (n) sing(cry, D4 * 2 * st(ln[k] + 6 + tr), tt, n * e, 0.8, 0.05, 0.09);
        if (s === 4) thump(kick, 100, tt, 0.2, 0.8);
      }
      return dur;
    });
  };

  // ================================================================== 9. stage: a tango for a pit band of the dead, 4/4 at 116, D Hungarian minor, 48 bars
  // Music box, tune, bridge; then a big finish with bows, which is a lie: the box is still turning, and the band comes back for the encore.
  var SC = { m: [0, 3, 7, 0], x: [0, 3, 6, -4], g: [0, 5, 8, 5], A: [-1, 5, 7, -5], D: [-2, 0, 4, 0], E: [1, 5, 8, 1] };
  var SFORM = ['mmxAgmAm', 'mmxAgmAm', 'DgAmDgxA', 'gAmmmmxA', 'mmxAgmAm', 'mmEEgAxA'];
  var SA = [0, H, 2, 3, H, 2, 0, H, -5, H, H, H, X, X, 6, 7, 8, H, 7, 6, H, 3, 6, H, 7, H, H, H, X, 11, 12, 14,
    15, H, 14, 12, H, 8, 12, H, 7, H, H, 6, 7, H, 3, H, 5, H, 2, -1, H, 2, 5, H, 3, 2, 0, H, H, X, X, X];
  var SB = [12, H, 10, 4, H, 7, 10, H, 8, H, 7, 5, H, H, X, X, 11, H, 8, 7, H, 5, 2, H, 3, H, 2, 0, H, H, X, X,
    16, H, 12, 10, H, 12, 16, H, 17, H, 15, 12, H, H, 8, 7, 6, H, 3, 0, H, 3, 6, 8, 7, H, H, H, 11, H, 14, H];
  var SE = [15, H, 12, H, 8, H, 12, H, 11, 12, 14, 12, 11, H, 7, H, 12, X, 7, 7, 8, X, 7, X, X, X, 11, X, 12, H, X, X,
    X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, 7, 8, 11];
  var SD = [12, H, 14, 15, H, 14, 12, H, 7, H, H, H, 6, 7, 8, 11, 13, H, 12, 13, H, 17, 13, H, 8, H, H, X, 5, 8, 13, 12,
    12, H, 8, 5, H, 8, 12, H, 11, H, H, 7, 11, H, 14, H, 15, H, 12, 8, H, 6, 8, H, 7, H, 5, 2, H, -1, 2, X];
  var SL = [SA, SA, SB, SE, SA, SD], BONE = [0, 1, 2, 1, 3, 2, 1, 2];
  CUES.room_stage = function (c, t) {
    begin(c, 1, [2.6, 0.7, 1.3, -0.2]);
    var e = 30 / 116, pit = layer(c, 0.36, 0.15), boxL = layer(c, 0.29, 0.5), reed = layer(c, 0.19, 0.35, 0.06, 0.3), lead = layer(c, 0.5, 0.35, 0.12, 0.4),
      bones = layer(c, 0.3, 0.35, 0.35, 0.65), brush = layer(c, 0.48, 0.2, 0.5, 0.85), house = layer(c, 0.3, 0.5, 0.55, 0.9), solo = crest(c, 0.17, 0.45),
      bass = mono(c, cf(c, 'lowpass', 1300, 2, pit), ['triangle', 1, 1, 'pulse', 1, 0.3, 'sine', 2, 0.3]),
      box = mono(c, boxL, ['triangle', 1, 0.8, 'sine', 4.02, 0.2]), box2 = mono(c, boxL, ['triangle', 1, 0.6, 'sine', 4.02, 0.12]),
      sq = [0, 1, 2].map(function () { return mono(c, cf(c, 'lowpass', 2400, 1, reed), ['sawtooth', 1, 0.5, 'pulse', 1.008, 0.4]); }),
      wah = cf(c, 'bandpass', 1100, 2.2, lead), tp = mono(c, wah, ['sawtooth', 1, 0.9, 'pulse', 1, 0.5]), body = cg(c, 0.22, lead),
      xyl = mono(c, bones, ['triangle', 1, 1, 'sine', 3.93, 0.45]), kick = drum(c, brush), sn = hiss(c, brush, 'bandpass', 2600, 0.7),
      clapL = hiss(c, pan(c, house, -0.5), 'bandpass', 1250, 1.4), clapR = hiss(c, pan(c, house, 0.5), 'bandpass', 1750, 1.4), wash = hiss(c, house, 'bandpass', 1500, 0.5),
      dead = mono(c, cf(c, 'bandpass', 1500, 1, solo), ['sawtooth', 1, 1, 'sawtooth', 1.011, 0.8]);
    tp.g.connect(body);
    vibrato(c, tp, 5.8, 14); vibrato(c, dead, 6.3, 30);
    function claps(tt, a, b) {                             // two hands of the house, never together
      for (var j = 0; j < 4; j++) { env(clapL, tt + (j + rnd() * 0.3) * e / 4, 0.002, e * 0.16, a * (0.5 + rnd() * 0.5)); env(clapR, tt + (j + 0.1 + rnd() * 0.3) * e / 4, 0.002, e * 0.14, b * (0.5 + rnd() * 0.5)); }
    }
    cseq(c, e, t + 0.05, function (i, tt) {
      var s = i & 7, bar = (i >> 3) % 48, sec = bar >> 3, b8 = bar & 7, up = hot(c), ch = SC[SFORM[sec].charAt(b8)], ln = SL[sec], k = b8 * 8 + s, n = held(ln, k),
        end = sec === 3, bow = end && b8 > 3 && !up, tag = end && (b8 === 2 || b8 === 3) && !up, hall = bow && b8 < 6, r = ch[3], j, f, a, t0 = tt;
      if (s & 1) tt += e * 0.14;                           // sly: the off beats drag
      if (!s) wash.setTargetAtTime(hall ? 0.8 : up ? (b8 & 3) === 3 ? 0.9 : 0.35 : sec === 5 && b8 > 5 ? 0.4 : 0.0001, tt, hall ? 0.12 : 0.6);
      if (hall) { a = b8 === 4 ? 1 : 1 - s * 0.1; if (c.x > 0.55) claps(t0, a, a); }
      else if (up && (b8 & 3) === 3) claps(t0, 0.3 + s * 0.1, 0.3 + s * 0.1);
      else if (c.x > 0.55 && !bow && (s === 2 || s === 6)) { env(clapL, tt, 0.002, 0.09, 0.8); env(clapR, tt + 0.013, 0.002, 0.08, 0.8); }

      if (tag) {                                           // five knocks, a wait, two more. Everyone knows this one
        if (n) {
          f = ln[k];
          mnote(bass, D2 * st(f === 12 ? 0 : f - 12), tt, e * 0.85, 1, 0.004, 0.4); mnote(box, D4 * 2 * st(f), tt, e * 0.85, 0.9, 0.002);
          if (c.x > 0.06) for (j = 0; j < 3; j++) mnote(sq[j], D4 * st(SC[f === 11 ? 'A' : 'm'][j]), tt, e * 0.7, 0.8, 0.005, 0.5);
          if (c.x > 0.12) mnote(tp, D4 * st(f), tt, e * (n > 1 ? 1.8 : 0.8), 1, 0.012, 0.7);
          if (c.x > 0.5) { thump(kick, 95, tt, 0.2, 1); env(sn, tt, 0.002, 0.12, 0.8); }
        }
        return;
      }
      if (bow) {                                           // an empty stage. The box has not noticed
        if (s === 0 || s === 3 || s === 6) mnote(box, D4 * 2 * st(ch[s / 3] + (b8 & 1 ? 12 : 0)), tt, e * 1.7, 0.95, 0.002);
        if (s === 4) mnote(box2, D4 * 4 * st([0, 3, 6, 5][b8 - 4]), tt, e * 3, 0.8, 0.002);
        if (!s) mnote(bass, D2 * st(r), tt, e * 3, 0.7, 0.004, 0.4);
        if (s === 4 && b8 & 1) mnote(bass, D2 * st(r + 6), tt, e * 2, 0.6, 0.004, 0.4);
        if (b8 > 5 && c.x > 0.5) { env(sn, tt, 0.002, e * 0.45, 0.1 + (k - 48) * 0.035); env(sn, tt + e / 2, 0.002, e * 0.3, 0.08 + (k - 48) * 0.035); }
        if (n && c.x > 0.12) mnote(tp, D4 * st(ln[k]), tt, e * 0.85, 0.7, 0.01, 0.7);
        return;
      }
      j = [0, X, X, 7, 12, X, 7, X][s];                    // habanera
      if (s === 7 && b8 & 1) j = -1 + ((SC[SFORM[b8 === 7 ? (sec + 1) % 6 : sec].charAt((b8 + 1) & 7)][3] - r + 12) % 12);           // leans on the next root
      if (j > X) mnote(bass, D2 * st(r + (j === 7 ? ch[s === 3 ? 1 : 2] - r + (ch[1] < r ? 12 : 0) : j)), tt, e * (s === 4 ? 1.6 : 0.85), s ? 0.75 : 1, 0.004, 0.45);
      if (!sec) { if (n) mnote(box, D4 * 2 * st(ln[k]), tt, (n - 0.16) * e, 0.95, 0.002, 0.3); if (s === 4) mnote(box2, D4 * st(ch[1] + 12), tt, e * 3, 0.6, 0.002); }
      else if (s % 3 === 0 && (b8 & 1 || c.x < 0.12)) mnote(box, D4 * 4 * st(ch[(s / 3 + b8) % 3]), tt, e * 1.7, 0.6, 0.002);
      if (c.x > 0.06 && (s === 2 || s === 5 || s === 6)) for (j = 0; j < 3; j++) mnote(sq[j], D4 * st(ch[j]), tt, e * (s === 5 ? 0.7 : 0.5), s === 5 ? 0.6 : 0.9, 0.008, 0.6);
      if (c.x > 0.12 && n && (sec || c.x > 0.45)) {        // the mute opens a little on every note
        mnote(tp, D4 * st(ln[k]), tt, (n - 0.16) * e, 0.95, 0.018, 0.7);
        wah.frequency.setTargetAtTime(750, tt, 0.01); wah.frequency.setTargetAtTime(1100 + 500 * Math.min(3, n), tt + 0.03, 0.09);
      }
      if (c.x > 0.35 && sec) {                             // xylophone, or ribs
        f = ch[BONE[(s + bar) & 7] % 3] + (BONE[(s + bar) & 7] === 3 ? 12 : 0);
        if (b8 & 1 || !(s & 1)) mnote(xyl, D4 * 2 * st(f), tt, e * 0.7, s % 3 ? 0.55 : 0.9, 0.001);
      }
      if (c.x > 0.5) {
        if (s === 0 || s === 3 || s === 4) thump(kick, s ? 110 : 88, tt, 0.2, s === 3 ? 0.5 : 0.9);
        if (s === 6 || s === 2) env(sn, tt, 0.002, 0.12, s === 6 ? 0.6 : 0.4);
        if (b8 === 7 && s > 3) env(sn, tt + e / 2, 0.002, 0.08, 0.5);
      }
      if (up) {                                            // the dead man in the first chair stands up, and there is no false ending left to believe
        f = n ? ln[k] : ln[k] === X ? ch[(i * 2) % 3] + 12 : X;
        if (f > X) sing(dead, D4 * 2 * st(f), tt, (n || 1) * e, 0.9, 0.02, 0.03);
        if (s & 1 && s !== 3) thump(kick, 130, tt, 0.1, 0.5);
      }
    });
  };

  // ------------------------------------------------------------------ sfx: (name, bus 0..3 = drier..wetter, trim, critical, fn)
  def('quench', 2, 0.42, 1, function (v, t, p) {           // white iron into water: the slap, the scream of steam, the boil
    noise(v, t, 0.09, 1.6, { ft: 'bandpass', f: 900 * p, q: 0.8 });
    osc(v, 'sine', 150 * p, t, 0.22, 0.9, { f1: 55 * p });
    noise(v, t + 0.02, 1.7, 1.5, { ft: 'bandpass', f: 5200 * p, f1: 700 * p, q: 0.8, a: 0.03, s: 0.12 });
    noise(v, t + 0.02, 1.1, 0.8, { ft: 'bandpass', f: 2600 * p, f1: 1100 * p, q: 5, a: 0.05, d: K.trem(v, t, 23, 1.2, 0.4) });
    for (var k = 0; k < 6; k++) { var f = (420 + rnd() * 500) * p; osc(v, 'sine', f, t + 0.25 + k * 0.11 + rnd() * 0.04, 0.08, 0.3, { f1: f * 1.7, a: 0.004 }); }
  });
  def('iron_glow', 2, 0.3, 0, function (v, t, p) {         // one step hotter: play it at pitch 1, 1.2, 1.5
    osc(v, 'sawtooth', 146.83 * p, t, 0.85, 0.4, { f1: 293.66 * p, gt: 0.6, a: 0.4, c: -7, d: K.trem(v, t, 17, 0.9, 0.25) });
    osc(v, 'triangle', 293.66 * p, t, 0.9, 0.8, { f1: 587.33 * p, gt: 0.6, a: 0.42 });
    osc(v, 'sine', 810 * p, t, 0.95, 0.35, { f1: 1621 * p, gt: 0.6, a: 0.5 });
    noise(v, t, 0.8, 0.9, { ft: 'bandpass', f: 600 * p, f1: 2400 * p, gt: 0.6, q: 1.4, a: 0.45 });
  });
  function clink(v, t, f, pk, dur) {
    osc(v, 'sine', f, t, dur, pk, { a: 0.001 }); osc(v, 'sine', f * 1.012, t, dur * 0.8, pk * 0.6, { a: 0.001 });
    osc(v, 'sine', f * 2.32, t, dur * 0.5, pk * 0.45, { a: 0.001 }); osc(v, 'triangle', f * 0.5, t, 0.05, pk * 0.4, { a: 0.001 });
  }
  def('glass_clink', 2, 0.3, 0, function (v, t, p) {
    noise(v, t, 0.012, 0.9, { ft: 'bandpass', f: 4000, q: 0.8, a: 0.001 });
    clink(v, t, 1760 * p, 0.8, 0.7); clink(v, t + 0.045, 2093 * p, 0.55, 0.6);
  });
  def('cup_pour', 1, 0.42, 0, function (v, t, p) {         // the note climbs as the cup fills
    noise(v, t, 0.85, 1.6, { ft: 'bandpass', f: 520 * p, f1: 1350 * p, q: 5, a: 0.06, s: 0.45 });
    noise(v, t, 0.8, 0.5, { ft: 'bandpass', f: 2400 * p, q: 0.8, a: 0.05, s: 0.4 });
    for (var k = 0; k < 9; k++) { var f = (430 + k * 75 + rnd() * 120) * p; osc(v, 'sine', f, t + 0.05 + k * 0.08 + rnd() * 0.03, 0.07, 0.55, { f1: f * 1.6, a: 0.004 }); }
  });
  def('toast', 3, 0.34, 1, function (v, t, p) {            // every glass in the hall, and what lies under the table
    osc(v, 'sine', 73.42 * p, t + 0.12, 2.8, 0.9, { a: 0.02 }); osc(v, 'triangle', 155.6 * p, t + 0.12, 2.2, 0.5, { a: 0.03, f1: 146.83 * p });
    osc(v, 'triangle', 415.3 * p, t + 0.12, 1.6, 0.3, { a: 0.08 }); noise(v, t + 0.12, 0.5, 0.7, { ft: 'bandpass', f: 500 * p, q: 1, a: 0.01 });
    for (var k = 0; k < 7; k++) { clink(v, t + [0, 0.03, 0.07, 0.1, 0.16, 0.21, 0.29][k], [1568, 1760, 1397, 2093, 1865, 1175, 2349][k] * p, 0.42, 0.55 + k * 0.05); }
    noise(v, t, 0.3, 0.6, { ft: 'bandpass', f: 3400, q: 0.7 });
  });
  def('lamp_on', 2, 0.42, 1, function (v, t, p) {          // the switch, the gas, the light: play it at pitch 1, 1.12, 1.33
    noise(v, t, 0.05, 2, { ft: 'bandpass', f: 1300, q: 1.2, a: 0.001 }); osc(v, 'triangle', 240 * p, t, 0.12, 1.1, { f1: 95 * p, a: 0.002 });
    noise(v, t + 0.07, 0.03, 1, { ft: 'bandpass', f: 2600, q: 1.5, a: 0.001 });
    noise(v, t + 0.1, 0.5, 0.7, { ft: 'bandpass', f: 700 * p, f1: 2800 * p, gt: 0.35, q: 0.9, a: 0.22 });
    osc(v, 'triangle', D4 * p, t + 0.1, 1.1, 0.55, { f1: D4 * 1.5 * p, gt: 0.18, a: 0.2 }); osc(v, 'triangle', D4 * 2 * p, t + 0.2, 1, 0.45, { a: 0.18 });
    osc(v, 'sine', D4 * 3 * p, t + 0.28, 0.9, 0.3, { a: 0.15 });
  });
  def('lamp_off', 2, 0.5, 0, function (v, t, p) {
    noise(v, t, 0.045, 2, { ft: 'bandpass', f: 1000, q: 1.2, a: 0.001 }); osc(v, 'triangle', 200 * p, t, 0.14, 1.2, { f1: 70 * p, a: 0.002 });
    osc(v, 'triangle', D4 * 2 * p, t + 0.03, 0.55, 0.6, { f1: D4 * 0.75 * p, gt: 0.45, a: 0.01 });
    noise(v, t + 0.04, 0.4, 0.5, { ft: 'bandpass', f: 2400 * p, f1: 450 * p, q: 1, a: 0.01 });
  });
  // `curtain` is the seventh fight's: rings on a rail. This one falls.
  def('curtain_fall', 2, 0.48, 1, function (v, t, p) {
    noise(v, t, 0.35, 1.1, { ft: 'bandpass', f: 1500 * p, f1: 2600 * p, q: 7, a: 0.03, d: K.trem(v, t, 41, 0.4, 0.45) });                    // the rope runs through the block
    sweep(v, t + 0.05, p, 0.72, 1900, 1300, 420, 1.2, 0.3);
    noise(v, t + 0.1, 0.62, 1, { b: 1, ft: 'lowpass', f: 700 * p, a: 0.4 });
    osc(v, 'sine', 95 * p, t + 0.68, 0.7, 1.1, { f1: 36 * p, gt: 0.35, a: 0.004 }); osc(v, 'triangle', 210 * p, t + 0.68, 0.3, 0.7, { f1: 75 * p, a: 0.003 });
    noise(v, t + 0.68, 0.22, 1.7, { ft: 'bandpass', f: 800 * p, f1: 350 * p, q: 0.7 });
    noise(v, t + 0.74, 0.7, 0.45, { ft: 'bandpass', f: 1500 * p, f1: 600 * p, q: 0.7, a: 0.05 });
  });
  def('applause', 0, 0.68, 0, function (v, t, p) {          // a few dozen dry palms, too even, and they all stop at once
    noise(v, t, 0.98, 0.45, { ft: 'bandpass', f: 1500 * p, q: 0.7, a: 0.1, s: 0.8 });
    for (var k = 0; k < 22; k++) noise(v, t + k * 0.043 + rnd() * 0.02, 0.028, 1.3 + rnd() * 1.2, { ft: 'bandpass', f: (800 + rnd() * 1500) * p, q: 2, a: 0.001 });
    noise(v, t + 1.32, 0.035, 2.2, { ft: 'bandpass', f: 1050 * p, q: 2, a: 0.001 });                      // all but one
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
