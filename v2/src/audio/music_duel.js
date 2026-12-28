// SHOW ME MY RIVAL 2.0 - the hours of the Duel read from his body, each with a music of its own out of ONE tune (music('duel') in music_bosses.js, which is the second hour). Load after it.
//   R.Audio.music('duel_night')   before day: a low tone, one flute a long way off that plays half a line and waits, and a hand drum that hurries by itself and stops
//   R.Audio.music('duel')         sunrise: the tune as it is, a slow three
//   R.Audio.music('duel_noon')    noon: six quick beats to the bar, great drums, a low figure that never lets go, and the tune over it in horns, four times as broad
//   R.Audio.music('duel_light')   last light: no drums. A string has the tune high up, a second one answers it from below, and a bell counts
// R.Audio.intensity thickens noon, and lets the second string in at last light.
(function (R) {
  'use strict';
  var A = R.Audio, K = A && A._kit, T = A && A._v2b && A._v2b.hand; if (!K || !T) return;
  var M = Math, st = K.st, cg = K.cg, cf = K.cf, cosc = K.cosc, H = K.H, X = K.X, D2 = K.D2, D3 = K.D3, D4 = K.D4, str = T.str, bow = T.bow, drum = T.drum, boom = T.boom, tick = T.tick, sm = T.sm;
  var DM = [0, H, 7, 5, H, 4, 5, H, 9, 7, H, H, 10, H, 7, 9, H, 12, 14, H, 12, 11, H, H], N = DM.length;      // the first eight bars of the tune, half steps over D
  var LOUD = { duel_night: 0.48, duel_noon: 0.7, duel_light: 0.58 };      // as loud as the second hour, noon a little more: the blows must stay above it
  function cbus(c, lvl, snd) { return K.cbus(c, lvl * LOUD[c.name], snd); }
  function held(i, most) { var n = 1; while (n < most && DM[(i + n) % N] === H) n++; return n; }

  K.CUES.duel_night = function (c, t) {
    var e = 60 / 50 / 2, low = cbus(c, 0.3, 0.5), fl = cbus(c, 0.34, 1), dr = drum(c, cbus(c, 0.5, 0.6), 900), wood = K.mono(c, cbus(c, 0.3, 0.9), ['triangle', 1, 1, 'sine', 2.7, 0.5]), g = cg(c, 0.5, cf(c, 'lowpass', 260, 1, low)), air = cg(c, 0.0001, cf(c, 'bandpass', 1900, 1.4, fl)),
      flute = K.mono(c, fl, ['triangle', 1, 0.8, 'sine', 2, 0.25]), next = 2, k;
    [D2, D2 * st(7), D3].forEach(function (f, i) { cosc(c, 'sawtooth', f, i ? 6 : -5, i === 2 ? 0.14 : 0.3, g); }); K.clfo(c, 0.07, 0.18, g.gain); K.clfo(c, 4.4, 6, flute.o[0].detune); K.cnoise(c, K.white(), air);
    K.cseq(c, e, t + 0.4, function (i, tt) {
      var s = i % 48, bar = M.floor(i / 48) % 2, n, l;      // four bars of tune, four of nothing: he listens
      if (s < 24) { n = DM[(s >> 1) + bar * 12]; if (!(s & 1) && n > X) { l = held((s >> 1) + bar * 12, 12 - (s >> 1)) * 2 * e; bow(flute, D4 * st(n), tt, l, 0.7, 0.12); K.env(air.gain, tt, 0.03, 0.3, 0.05); } }
      if (s === 26) { for (k = 0, n = tt, l = 0.85; k < 13; k++) { boom(dr, n, 150 + k, 0.16, 0.24 + 0.03 * k); n += l; l *= 0.8; } }      // the drum that hurries
      if (s === 40) boom(dr, tt, 92, 0.9, 1);
      if (s === next) { K.mnote(wood, 1180, tt, 0.07, 0.55, 0.001); next = [2, 14, 34, 46][(i * 7 + 3 >> 2) % 4]; }
    });
  };

  K.CUES.duel_noon = function (c, t) {
    var e = 60 / 126 / 3, low = cbus(c, 0.26, 0.12), horn = cbus(c, 0.0, 0.5), big = drum(c, cbus(c, 0.62, 0.3), 480), mid = drum(c, cbus(c, 0.4, 0.2), 900), rim = cg(c, 0.0001, cbus(c, 0.24, 0.25)), padB = cbus(c, 0.1, 0.6),
      fig = str(c, cf(c, 'lowpass', 900, 3, low), 8), h1 = str(c, cf(c, 'lowpass', 1300, 1.4, horn), -7), h2 = str(c, cf(c, 'lowpass', 1100, 1.4, horn), 6), pad = cg(c, 0.4, cf(c, 'lowpass', 1200, 1, padB)), pads = [],
      FIG = [0, 0, 7, 0, 5, 4, 0, 0, 7, 0, 9, 7], ROOT = [0, 0, -2, 5, -4, -2, -5, -5], TRI = [[0, 7, 12], [0, 7, 15], [-2, 5, 10], [5, 9, 12], [-4, 3, 8], [-2, 5, 10], [-5, 2, 7], [-5, 2, 11]];
    K.cnoise(c, K.white(), cf(c, 'bandpass', 2600, 1.2, rim)); K.clfo(c, 4.2, 0.12, pad.gain); for (var j = 0; j < 3; j++) pads.push(cosc(c, 'sawtooth', D3, 7 * (j - 1), 0.32, pad));
    K.cseq(c, e, t + 0.05, function (i, tt) {
      var s = i % 6, b = M.floor(i / 6), v = K.level(), r = (b >> 1) % 8, k = i % 12, n, l, u = M.floor(i / 6);
      if (!(i % 12)) { horn.gain.setTargetAtTime(LOUD.duel_noon * (0.16 + 0.2 * sm(v, 0.1, 0.7)), tt, 0.2); padB.gain.setTargetAtTime(LOUD.duel_noon * (0.06 + 0.1 * v), tt, 0.3); for (j = 0; j < 3; j++) pads[j].frequency.setTargetAtTime(D3 * st(TRI[r][j]), tt, 0.03); }
      K.mnote(fig, D2 * st(ROOT[r] + FIG[k]) * (ROOT[r] < 0 ? 2 : 1), tt, e * 0.86, k % 6 === 0 ? 0.95 : 0.6, 0.006, 0.4);
      // the great drums: one, the push before four, four; and every fourth bar all hands at once
      if ((b & 3) === 3 && s > 1) boom(big, tt, 82 + 5 * s, 0.22, 0.5 + 0.09 * s); else if (s === 0) boom(big, tt, 74, 0.6, 1); else if (s === 3 && b & 1) boom(big, tt, 80, 0.4, 0.75); else if (s === 2 && !(b & 1)) boom(big, tt, 78, 0.3, 0.6);
      if (s === 3 || s === 5 && v > 0.35 || s === 4 && b & 2) boom(mid, tt, 170, 0.14, s === 3 ? 0.55 : 0.35);
      tick(rim, tt, s === 0 ? 0.07 : 0.035, s % 3 === 0 ? 0.8 : 0.4 + 0.2 * v);
      if (!s) { n = DM[u % N]; if (n > X) { l = held(u % N, 6) * 6 * e; bow(h1, D3 * st(n), tt, l, 0.85, 0.05); bow(h2, D3 * st(n - 12), tt, l, 0.7, 0.05); } }
    });
  };

  K.CUES.duel_light = function (c, t) {
    var e = 60 / 58, hi = cbus(c, 0.27, 0.9), lo = cbus(c, 0, 0.8), base = cbus(c, 0.24, 0.5), bell = K.mono(c, cbus(c, 0.2, 1), ['sine', 1, 0.8, 'sine', 2.76, 0.35, 'sine', 5.4, 0.12]), one = str(c, cf(c, 'lowpass', 2600, 0.8, hi), 5, 5.1), two = str(c, cf(c, 'lowpass', 1500, 0.9, lo), -6, 4.5), b2 = str(c, cf(c, 'lowpass', 420, 1, base), 8), skin = drum(c, cbus(c, 0.4, 0.5), 300),
      ROOT = [0, 0, 5, 0, -2, 5, -5, -5];
    K.cseq(c, e, t + 0.6, function (i, tt) {
      var s = i % N, bar = s / 3 | 0, q = s % 3, v = K.level(), n = DM[s], m = DM[(s + N - 3) % N];
      if (!q) { lo.gain.setTargetAtTime(LOUD.duel_light * 0.3 * sm(v, 0.05, 0.5), tt, 0.8); bow(b2, D2 * st(ROOT[bar]), tt, 3 * e, 0.8, 0.25); }
      if (n > X) bow(one, D4 * st(n), tt, held(s, 3 - q) * e, 0.8, 0.16);
      if (m > X) bow(two, D3 * st(m), tt, held((s + N - 3) % N, 3 - q) * e, 0.8, 0.16);      // the other one says it a bar later and lower: a round for two
      if (!q && !(bar & 1)) K.mnote(bell, D4 * 2 * st(bar === 4 ? 5 : 0), tt, 3.4, 0.5, 0.003);
      if (!q && v > 0.55) boom(skin, tt, 66, 0.5, 0.6);
    });
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
