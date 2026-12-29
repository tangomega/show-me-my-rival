// SHOW ME MY RIVAL 2.0 - the finales of the night on the theme of the rooms, for the recorded orchestra. Load after night_score.js, which holds the theme, the players and the hall.
//   'duel_night' 'duel' 'duel_noon' 'duel_light'   the four hours of the Duel: a flute over the floor; strings in a slow bar; the whole orchestra at a gallop; a violin and a low voice that answers it, no drums. R.Audio.intensity adds players
//   'liar'                                         the same theme in major, sweet, on harp and flute, over a bass that stays in minor. Every third time it forgets itself and plays the true one. R.Audio.lie(): the next bar ends half a step wrong
//   R.Audio._score.hunt(c, me)                     for thehunt/hunt_sound.js: horns and strings over the Hunt's band. -> { bar(time, bar, line, half steps, how loud), hush(time) }
(function (R) {
  'use strict';
  var A = R.Audio, K = A && A._kit, H = A && A._score && A._score.hand; if (!H) return;
  var M = Math, TH = H.TH, ALL = H.ALL, CH = H.CH, sing = H.sing, note = H.note, hit = H.hit, cur = {}, wrong = 0;
  function bars(c, u, t, fn) { cur = { name: c.name, t0: t, bar: 6 * u }; K.cseq(c, 6 * u, t, function (i, tt) { fn(i, tt, K.level()); }); }
  var O = { a: 0.06, r: 0.5 }, NOON = { k: 0, run: H.RUN, who: 'sp' };

  H.piece('duel_night', function (c, t) {
    var S = H.room(c, 0.95), u = 0.56; bars(c, u, t + 0.1, function (i, tt, v) {
      var b = i % 16, q = b % 4; if (!(i & 1)) H.floor(S, tt, 0, 12 * u, 1); if (b < 2 || b > 7 && b < 10) sing(S, 'fl', TH[b % 8 + (b > 7 ? 2 : 0)], tt, u, 0.62, 0, null, O); if (b === 4 || b === 12) sing(S, 'vn', TH[b === 4 ? 4 : 5], tt, u, 0.42, 0, null, O);
      if (q === 3) hit(S, 'go', tt, 0.4); if (v > 0.35 && !(i & 1)) { hit(S, 'bd', tt, 0.5); hit(S, 'bd', tt + 0.6 * u, 0.3); } if (v > 0.6) sing(S, 'str', TH[b % 8].length > 1 ? TH[b % 8] : [74, 74, 74], tt, u, 0.4, -12, null, O);
    });
  });
  H.piece('duel', function (c, t) {
    var S = H.room(c, 0.95), u = 0.42; bars(c, u, t + 0.1, function (i, tt, v) {
      var b = i % 8, all = v > 0.4 || i % 16 > 7; note(S, 'low', H.low(CH[b][0]), tt, 6 * u, 0.75, { a: 0.1, r: 0.5 }); H.pad(S, b, 0, tt, 6 * u, 0.24, { a: 0.2, r: 0.5, lp: 2400 }); sing(S, 'str', TH[b], tt, u, 0.8, 0, null, O); sing(S, 'str', TH[b], tt, u, 0.5, -12, null, O);
      if (all) sing(S, 'hn', TH[b], tt, u, 0.9, -12, null, O); if (i % 16 > 7 && b < 7) sing(S, 'vn', [TH[b][2] + 5, TH[b][2] + 3, TH[b][2]].map(tone), tt, u, 0.42, 0, [3, 1, 2], O); hit(S, 'ti', tt, all ? 0.8 : 0.45); hit(S, 'gi', tt, all ? 0.6 : 0.25, 1); if (v > 0.55) { hit(S, 'gi', tt + 4 * u, 0.5, 1); hit(S, 'ti', tt + 5 * u, 0.5); }
    });
  });
  H.piece('duel_noon', function (c, t) {
    var S = H.room(c, 1), u = 0.295; bars(c, u, t + 0.05, function (i, tt, v) {
      var n = i % 12, pass = i / 12 | 0, all = v > 0.45 || n > 3 && pass > 0, j; H.gallop(S, NOON, n, tt, u, 1); note(S, 'low', H.low(CH[n][0]), tt, 6 * u, 0.9, { a: 0.03 }); H.pad(S, n, 0, tt, 6 * u, 0.28); note(S, 'tb', H.low(CH[n][0]) + 12, tt, 5.8 * u, all ? 0.65 : 0.4, { a: 0.03 });
      sing(S, 'hn', ALL[n], tt, u, 1.15, -12, null, { a: 0.03 }); if (all) { sing(S, 'tp', ALL[n], tt, u, 0.75, 0, null, { a: 0.03 }); sing(S, 'str', ALL[n], tt, u, 0.85, 0, null, O); }
      hit(S, 'gi', tt, 1, 0); hit(S, 'bd', tt, 1); hit(S, 'gi', tt + 2 * u, 0.4, 1); hit(S, 'gi', tt + 3 * u, 0.65, 1); hit(S, 'gi', tt + 5 * u, 0.45, 1); for (j = 1; j < 6; j += 1.5) hit(S, 'sk', tt + j * u, 0.7); if (all && !(n % 4)) hit(S, 'cl', tt, 0.7); if ((n & 3) === 3) for (j = 6; j < 12; j++) hit(S, 'gi', tt + j * u / 2, 0.2 + 0.07 * (j - 6), 1);
    });
  });
  H.piece('duel_light', function (c, t) {
    var S = H.room(c, 1), u = 0.46; bars(c, u, t + 0.2, function (i, tt, v) {
      var b = i % 8; sing(S, 'vn', TH[b], tt, u, 0.8, 0, null, O); if (i) sing(S, 'str', TH[(b + 7) % 8], tt, u, 0.5 + 0.25 * v, -12, null, { a: 0.1, r: 0.6 }); note(S, 'low', H.low(CH[b][0]), tt, 6 * u, 0.5, { a: 0.3, r: 0.8, lp: 1500 });
      if (v > 0.35) H.pad(S, b, 0, tt, 6 * u, 0.2, { a: 0.4, r: 0.8, lp: 2000 }); if (v > 0.7) sing(S, 'hn', TH[b], tt, u, 0.7, -12, null, O); note(S, 'hp', 50, tt, 2, 0.5, { a: 0.002 }); note(S, 'hp', CH[b][3] + 12, tt + 3 * u, 1.6, 0.35, { a: 0.002 });
    });
  });
  // into the scale of the theme, downwards
  function tone(k) { while ([0, 2, 4, 5, 7, 9, 10].indexOf((k % 12 + 10) % 12) < 0) k--; return k; }

  var SWEET = [[62, 64, 69], [71, 69, 66], [67, 69, 74], [73, 69, 67], [62, 64, 69], [71, 74, 78], [76, 74, 73], [75]], SC = [[38, 57, 62, 66], [35, 59, 62, 66], [31, 59, 62, 67], [33, 57, 61, 64], [38, 57, 62, 66], [35, 59, 62, 66], [33, 57, 61, 64], [38, 57, 62, 66]];
  H.piece('liar', function (c, t) {
    var S = H.room(c, 0.95), u = 0.32; bars(c, u, t + 0.05, function (i, tt, v) {
      var b = i % 8, p = (i / 8 | 0) % 3, q = SC[b], line = SWEET[b].slice(), j;
      if (p === 2 && !wrong) {                              // it forgets itself
        H.gallop(S, NOON, b, tt, u, 0.9); note(S, 'low', H.low(CH[b][0]), tt, 6 * u, 0.9, { a: 0.03 }); H.pad(S, b, 0, tt, 6 * u, 0.3); sing(S, 'hn', TH[b], tt, u, 1.1, -12, null, { a: 0.03 }); sing(S, 'str', TH[b], tt, u, 0.9, 0, null, O); hit(S, 'gi', tt, 0.9, 0); hit(S, 'bd', tt, 0.9); hit(S, 'gi', tt + 3 * u, 0.5, 1); return;
      }
      if (wrong) { wrong = 0; line[line.length - 1]++; }
      note(S, 'low', b === 1 || b === 5 ? 34 + 12 : H.low(q[0]), tt, 6 * u, 0.42, { a: 0.2, r: 0.5, lp: 1200 });      // B flat, where the harp says B
      for (j = 0; j < 6; j++) note(S, 'hp', q[[1, 2, 3, 2, 3, 2][j]] + 12, tt + j * u, 1.2, j ? 0.5 : 0.75, { a: 0.002 }); note(S, 'sp', H.low(q[0]) + 12, tt, 0.3, 0.7, { a: 0.002 }); note(S, 'sp', q[2], tt + 2 * u, 0.3, 0.45, { a: 0.002 }); note(S, 'sp', q[3], tt + 4 * u, 0.3, 0.45, { a: 0.002 });
      if (line.length === 1) { note(S, 'fl', line[0], tt, 3.4 * u, 0.6, O); note(S, 'fl', 74, tt + 3.5 * u, 2.4 * u, 0.55, O); } else sing(S, 'fl', line, tt, u, 0.7, 0, null, O); if (p === 1) sing(S, 'vn', line, tt + 0.03, u, 0.5, 0, null, O);
    });
  });
  ['duel_night', 'duel', 'duel_noon', 'duel_light', 'liar'].forEach(function (n) { A._accents = A._accents || {}; A._accents[n] = function (t) { return cur.name !== n ? t : cur.t0 + M.max(0, M.ceil((t - cur.t0) / (cur.bar / 2) - 1e-9)) * cur.bar / 2; }; });
  var windup = A.windup, lie = A.lie;
  A.windup = function (yes) { var n = A._dbg().cue; if (!H.bad() && (n === 'duel' || n === 'liar')) A.still(yes ? 0 : 1, yes ? 0.012 : 0.05); else if (windup) windup(yes); };
  A.lie = function () { wrong = 1; if (H.bad() && lie) lie(); };

  // ------------------------------------------------------------------ the Hunt. Its band keeps the time and the low D; a bar of it is a bar of the theme, long, short, longer as its drums count: 6, 2, 8
  var HARD = [2.25, 0.75, 3];
  A._score.hunt = function (c, me) {
    H.load(); if (H.bad()) return null; c.hall = K.cg(c, 0.7); c.hall.connect(H.hall()); var S = null;
    return {
      hush: function (t) { if (!S) return; S.dead = true; [S.out, S.hall].forEach(function (g) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.008); }); S = null; },
      bar: function (t, bar, line, up, g, solo) {
        var b = bar % 8, id = me.id, u = me.e * 16 / 6, n = TH[b], j; if (!S) S = H.room(c, id === 4 ? 0.9 : 1.1);
        if (id === 4) { if (bar % 4 === 0) H.floor(S, t, 0, 24 * u, 0.9); if (bar % 8 < 2) sing(S, bar & 8 ? 'fl' : 'vn', n, t, u, 0.4, 0, null, { a: 0.15, r: 1 }); return; }
        if (solo) { H.pad(S, 8 + bar % 2, up, t, 6 * u, 0.4); return; }
        if (id === 1 && line === 0) { sing(S, 'str', n, t, u, 0.55 + 0.3 * g, up - 12, HARD, { a: 0.06 }); if (b > 3) H.pad(S, b, up, t, 6 * u, 0.22); return; }
        if (id === 2 && line === 1) { if (b > 3) for (j = 1; j < 4; j++) note(S, 'tb', CH[b][j] + up, t, 2 * u, 0.6, { a: 0.02 }); return; }      // one line belongs to the band
        H.pad(S, b, up, t, 6 * u, 0.36); sing(S, 'hn', n, t, u, 1.3, up - 12, HARD, { a: 0.02 }); sing(S, 'tb', n, t, u, 0.7, up - 12, HARD, { a: 0.02 }); sing(S, 'str', n, t, u, 0.95, up, HARD, { a: 0.04 }); if (id === 5 || b > 3) sing(S, 'tp', n, t, u, 0.8, up, HARD, { a: 0.02 }); if (id === 5) sing(S, 'str', n, t, u, 0.55, up + 12, HARD, { a: 0.04 }); if (!b) hit(S, 'gi', t, 0.8, 0);
      }
    };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
