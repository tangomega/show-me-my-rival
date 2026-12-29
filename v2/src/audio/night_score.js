// SHOW ME MY RIVAL 2.0 - the music of the night, for the recorded orchestra (audio/orchestra.js). One theme; every room says it in its own way, and the music follows the fight.
//   R.Audio.music('kiln' | 'nave' | 'scales' | 'quarry' | 'oath' | 'bell' | 'moon' | 'ice')       a room      'bonfire'  the way, the fire, the pages: a floor of low strings, and now and then a few notes of the theme      'title'  the theme, slow
//   R.Audio.fight({ p, r, hit, tide, start })     the fight tells the music where it stands: p, r: health left (0..1); hit: 'p' (you hit him) | 'r'; tide: 'lull' | 'surge' | 'open'; start: a fight begins
// STAND   he waits: low strings, a piece of the theme far off.        PRESS   you hit him first: the gallop, quietly.        LOSE    he hits you: the bass sinks, a limping drum
// WAIT    he lets you breathe while you lose: one held note, a heart.  DRIVE   the turn: the whole theme, from its first note, on the very blow that turned the fight. A lull inside it takes the drums away, your next blow brings them back
// A section begins on the blow that causes it, not on the next bar. Nothing is known in advance here, so nothing swells towards a blow: the blow opens it.
// Until the recordings are read (a moment after the page opens) notes are left out; where they cannot be read at all, the older pieces play (music_rooms.js, audio.js).
(function (R) {
  'use strict';
  var A = R.Audio, K = A && A._kit; if (!K || !K.graph || !K.cseq) return;
  var M = Math, st = K.st, clamp = K.clamp, cg = K.cg, CUES = K.CUES, seed = 9, RAW = null, bad = false, hallIn = null, cur = null;
  function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
  function now() { return K.ctx().currentTime; }

  // ------------------------------------------------------------------ the recordings
  function load() {
    var S = A._orchestra, c = K.ctx(); if (RAW || bad) return; if (!S || !c || !c.decodeAudioData || typeof atob !== 'function') { bad = true; return; }
    RAW = {}; Object.keys(S).forEach(function (n) {
      var row = RAW[n] = []; S[n].forEach(function (z) {
        var bin = atob(z[3]), u = new Uint8Array(bin.length), k, p, no = function () { bad = true; }; for (k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k);
        try { p = c.decodeAudioData(u.buffer, function (b) { var d = b.getChannelData(0), i = 0, m = 0, j; for (j = 0; j < d.length; j += 7) m = M.max(m, M.abs(d[j])); while (i < d.length && M.abs(d[i]) < m * 0.02) i++; row.push({ key: z[0], a: z[1], b: z[2], buf: b, skip: M.max(0, i / b.sampleRate - 0.002) }); row.sort(function (x, y) { return x.key - y.key; }); }, no); if (p && p.catch) p.catch(function () {}); } catch (e) { no(); }
      });
    });
  }
  A._score = { load: load, ready: function () { if (!RAW) return bad; return bad || Object.keys(RAW).every(function (n) { return RAW[n].length === A._orchestra[n].length; }); }, state: function () { return cur && cur.st; } };
  // A hall of nearly three seconds, dark, made of numbers. One for all pieces; it hangs behind the music's own volume, so a tail dies by itself
  function hall() {
    if (hallIn) return hallIn; var c = K.ctx(), sr = c.sampleRate, n = sr * 2.7 | 0, b = c.createBuffer(2, n, sr), k, i, d, a, l, x, t, v = c.createConvolver(), g = c.createGain(), hp = c.createBiquadFilter();
    for (k = 0; k < 2; k++) { d = b.getChannelData(k); a = l = 0; for (i = 0; i < n; i++) { t = i / sr; x = rnd() * 2 - 1; a += (x - a) * (0.42 - 0.3 * M.min(1, t / 1.6)); l += (a - l) * 0.012; d[i] = (a - l) * M.exp(-2.55 * t) * M.min(1, 0.25 + t * 28) * M.min(1, (n - i) / 2000); } }
    v.buffer = b; g.gain.value = 1; hp.type = 'highpass'; hp.frequency.value = 170; g.connect(hp); hp.connect(v); v.connect(K.graph().mus); return hallIn = g;
  }

  // ------------------------------------------------------------------ playing
  //        level, seat (-1 left .. 1 right), share of the hall
  var SEAT = { low: [0.8, 0, 0.3], str: [0.62, -0.2, 0.6], hn: [1.05, 0.12, 0.6], tb: [0.62, 0.25, 0.45], tp: [0.52, 0.2, 0.6], vn: [0.62, -0.1, 0.8], fl: [0.62, 0.15, 0.9], sp: [0.5, 0.15, 0.35], hp: [0.42, 0.3, 0.7], gi: [0.62, 0, 0.45], bd: [0.62, 0, 0.35], sk: [0.24, 0.3, 0.4], ti: [0.42, -0.1, 0.5], cl: [0.2, -0.2, 0.4], go: [0.3, 0.1, 0.9] };
  function room(c, lvl) { return { c: c, bus: {}, out: cg(c, lvl, c.out), hall: cg(c, lvl, c.hall) }; }
  function seat(S, n) {
    var b = S.bus[n], q = SEAT[n], x = K.ctx(), p; if (b) return b; b = S.bus[n] = cg(S.c, q[0]); p = b;
    if (x.createStereoPanner && q[1]) { p = x.createStereoPanner(); p.pan.value = q[1]; S.c.n.push(p); b.connect(p); } p.connect(S.out); b.connect(cg(S.c, q[2] * 0.16, S.hall)); return b;
  }
  function kill() { try { this.disconnect(); this.g.disconnect(); if (this.f) this.f.disconnect(); } catch (e) { /* gone */ } }
  // One note. key: 60 is middle C. o: a: seconds to rise, r: seconds to go, lp: darker
  function note(S, n, key, t, dur, v, o) {
    var row = RAW && RAW[n], z, i, x = K.ctx(), s, g, r, e; if (!row || !row.length || S.dead) return; o = o || {}; z = row[0]; for (i = 1; i < row.length; i++) if (M.abs(row[i].key - key + 0.2) < M.abs(z.key - key + 0.2)) z = row[i]; if (n === 'gi' || n === 'sk') z = row[key % row.length];
    s = x.createBufferSource(); g = x.createGain(); s.g = g; s.buffer = z.buf; r = s.playbackRate.value = SOLID[n] ? 1 : M.pow(2, (key - z.key) / 12); r = o.a === undefined ? 0.02 : o.a; e = o.r === undefined ? 0.25 : o.r; t = M.max(t + (o.sure ? 0 : (rnd() - 0.5) * 0.016), x.currentTime);
    if (z.b) { s.loop = true; s.loopStart = z.a + z.skip; s.loopEnd = z.b + z.skip; } v *= 0.94 + rnd() * 0.12;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + r); g.gain.setTargetAtTime(0, t + M.max(r, dur), e / 4);
    s.connect(g); if (o.lp) { s.f = K.biq('lowpass', o.lp, 0.6, seat(S, n)); g.connect(s.f); } else g.connect(seat(S, n)); s.onended = kill; s.start(t, z.skip); s.stop(t + M.max(r, dur) + e * 1.6);
  }
  var SOLID = { gi: 1, bd: 1, sk: 1, cl: 1, go: 1, ti: 1 };
  function hit(S, n, t, v, k) { note(S, n, k === undefined ? (rnd() * 4 | 0) : k, t, 3, v, { a: 0.001 }); }

  // ------------------------------------------------------------------ the theme, in D. Eight bars, three notes to a bar: long, short, longer. The last bar is one tone
  var TH = [[62, 64, 69], [70, 69, 65], [67, 69, 74], [72, 69, 67], [62, 64, 69], [70, 72, 77], [76, 74, 72], [74]], UP = [[70, 72, 77], [67, 72, 76], [74, 76, 81], [81, 79, 76]],
    CH = [[38, 57, 62, 65], [34, 58, 62, 65], [31, 58, 62, 67], [36, 55, 60, 64], [38, 57, 62, 65], [34, 58, 62, 65], [36, 60, 64, 67], [31, 59, 62, 67], [34, 58, 62, 65], [36, 60, 64, 67], [33, 57, 62, 64], [33, 57, 61, 64]],
    ALL = TH.concat(UP);
  function sing(S, n, bar, t, u, v, tr, rh, o) {           // one bar of the theme; u: a sixth of a bar
    var p = 0, i, l; if (bar.length === 1) { note(S, n, bar[0] + tr, t, 6 * u, v, o); return; } rh = rh || [2, 1, 3]; for (i = 0; i < 3; i++) { l = rh[i] * u; note(S, n, bar[i] + tr, t + p, l * 1.03, i === 1 ? v * 0.9 : v, o); p += l; }
  }
  function low(r) { return r < 33 ? r + 12 : r; }
  //  k: half steps from D   u: seconds, a sixth of a bar   rh: the rhythm of the theme   solo: who has it while he waits   lead: who sings when the fight turns, [name, octave, level]   top: who joins from the fifth bar
  //  run: the gallop: 12 steps to a bar, 0 the root, 1..3 the chord, -1 none; who: its instrument   dr: drums, [step of 12, name, level]   bell: a bell on the bar
  var RUN = [0, 1, 2, 1, 3, 1, 0, 1, 2, 1, 3, 2], WAR = [[0, 'bd', 1], [0, 'gi', 1], [4, 'gi', 0.36], [6, 'gi', 0.62], [10, 'gi', 0.42], [2, 'sk', 1], [5, 'sk', 0.7], [8, 'sk', 1], [9, 'sk', 0.7], [11, 'sk', 0.9]],
    ROOMS = {
      kiln: { k: 0, u: 0.302, solo: ['hn', -12], lead: [['hn', -12, 1.2], ['str', 0, 0.95]], top: [['tp', 0, 0.8], ['str', 12, 0.5]], run: RUN, who: 'sp', dr: WAR },
      nave: { k: -2, u: 0.35, solo: ['vn', 0], lead: [['str', 0, 1], ['str', -12, 0.8], ['hn', -12, 0.7]], top: [['hn', -12, 0.7], ['str', 12, 0.55]], run: [0, -1, 2, 1, -1, 3, 0, -1, 2, 1, -1, 3], who: 'sp', dr: [[0, 'bd', 0.9], [0, 'ti', 0.8], [6, 'gi', 0.6], [9, 'gi', 0.3]] },
      scales: { k: 3, u: 0.33, solo: ['hp', 0], round: 1, lead: [['str', 0, 1]], top: [['hn', -12, 1.1]], run: [0, 1, 2, 3, 2, 1, 0, 1, 2, 3, 2, 1], who: 'hp', dr: [[0, 'gi', 0.9], [6, 'bd', 0.9], [3, 'sk', 0.6], [9, 'sk', 0.6]] },
      quarry: { k: -4, u: 0.38, solo: ['hn', -12], lead: [['hn', -12, 1.3], ['tb', -12, 0.8]], top: [['str', 0, 1], ['tp', 0, 0.6]], run: [0, -1, -1, 0, -1, -1, 0, -1, 0, 0, -1, 0], who: 'sp', heavy: 1, dr: [[0, 'gi', 1], [0, 'bd', 1], [3, 'gi', 0.5], [6, 'gi', 0.85], [6, 'bd', 0.7], [9, 'gi', 0.5], [10, 'gi', 0.6], [11, 'gi', 0.75]] },
      oath: { k: -5, u: 0.32, rh: [3, 1, 2], solo: ['tp', 0], lead: [['tp', 0, 0.9], ['hn', 0, 0.9], ['tb', -12, 0.8]], top: [['str', 12, 0.6], ['str', 0, 0.7]], run: [0, -1, 0, 0, -1, 1, 0, -1, 0, 0, -1, 2], who: 'sp', dr: [[0, 'ti', 1], [0, 'bd', 0.9], [6, 'ti', 0.8], [9, 'ti', 0.5], [10.5, 'ti', 0.5], [4, 'sk', 0.8], [5, 'sk', 0.6], [8, 'sk', 0.9], [11, 'sk', 0.7]] },
      bell: { k: 2, u: 0.31, solo: ['fl', 0], bell: 1, lead: [['str', 0, 1], ['hn', -12, 0.8]], top: [['fl', 12, 0.6], ['tp', 0, 0.7]], run: [2, 1, 3, 1, 2, 1, 3, 1, 2, 1, 3, 1], who: 'hp', also: [0, -1, -1, 0, -1, -1, 0, -1, -1, 0, -1, -1], dr: [[0, 'gi', 1], [0, 'go', 0.7], [6, 'bd', 0.8], [9, 'gi', 0.35]] },
      moon: { k: -1, u: 0.36, turn: 1, solo: ['vn', 0], lead: [['vn', 0, 1], ['str', 0, 0.7], ['str', -12, 0.7]], top: [['hn', -12, 1.1], ['str', 0, 0.6]], run: [0, -1, 1, 2, -1, 1, 0, -1, 1, 3, -1, 1], who: 'sp', dr: [[0, 'bd', 1], [2, 'bd', 0.5], [6, 'bd', 0.8], [8, 'bd', 0.4], [0, 'gi', 0.7]] },
      ice: { k: 5, u: 0.29, solo: ['fl', 0], lead: [['fl', 0, 0.8], ['vn', 0, 0.8], ['hn', -12, 0.8]], top: [['str', 0, 0.9], ['tp', 0, 0.5]], run: [3, 2, 1, 2, 3, 2, 1, 2, 3, 1, 2, 1], who: 'hp', also: RUN, soft: 0.6, dr: [[0, 'gi', 0.9], [0, 'bd', 0.7], [5, 'sk', 0.7], [6, 'gi', 0.5], [11, 'sk', 0.8]] }
    }, FALL = [[62, 60, 57], [58, 60, 65], [67, 65, 62], [64, 65, 67]];      // the Blood Moon says the first half upside down
  function tune(d, b) { return d.turn && b < 4 ? FALL[b] : ALL[b]; }
  function bellAt(S, t, key, v) { var b = S.bells || (S.bells = K.mono(S.c, cg(S.c, 0.2, S.out), ['sine', 1, 0.8, 'sine', 2.76, 0.4, 'sine', 5.4, 0.12])); K.mnote(b, 440 * st(key - 69), t, 3, 0.6 * v, 0.003); }
  function pad(S, b, k, t, l, v, o) { for (var j = 1; j < 4; j++) note(S, 'str', CH[b][j] + k, t, l, v, o || { a: 0.07, r: 0.3, lp: 2600 }); }

  var PART = {
    stand: { at: 0.98, bar: 2, go: function (S, d, i, t, u) {                      // i: bar, u: a sixth of it
      var b = i % 8, s = d.solo; if (!(i % 2)) { note(S, 'low', 38 + d.k, t, 12 * u, 0.62, { a: 1.1, r: 1.2, lp: 1500 }); note(S, 'low', 45 + d.k, t, 12 * u, 0.45, { a: 1.3, r: 1.2, lp: 1500 }); note(S, 'str', 50 + d.k, t, 12 * u, 0.26, { a: 1.5, r: 1.2, lp: 1500 }); }
      if (b === 0 || b === 1 || b === 4 || b === 5) sing(S, s[0], tune(d, b > 1 ? b - 2 : b), t, u, 0.5, s[1] + d.k, d.rh, { a: 0.06, r: 0.7 });
      if (b === 3 || b === 7) hit(S, 'go', t, 0.4); if (d.bell && !(b & 1)) bellAt(S, t, 74 + d.k, 0.5);
    } },
    press: { at: 0.8, bar: 1, go: function (S, d, i, t, u) {
      var b = i % 8; gallop(S, d, b, t, u, 0.62); note(S, 'low', low(CH[b][0] + d.k), t, 6 * u, 0.7, { a: 0.04 }); if (i % 2 === 0) { hit(S, 'gi', t, 0.55); hit(S, 'bd', t, 0.5); } hit(S, 'gi', t + 3 * u, 0.2);
      pad(S, b, d.k, t, 6 * u, 0.2); if (i > 1) sing(S, 'str', tune(d, b), t, u, 0.6, d.k - 12, d.rh, { a: 0.05 });
    } },
    lose: { at: 1.05, bar: 2, go: function (S, d, i, t, u) {                      // the bass goes down: D, C, B flat, A, and again
      var b = i % 4, r = [38, 36, 34, 33][b], c = [[57, 62, 65], [55, 60, 63], [53, 58, 62], [52, 57, 61]][b], m = [[69, 65], [67, 63], [65, 62], [64, 61]][b], j; note(S, 'low', r + d.k, t, 6 * u, 0.85, { a: 0.05, r: 0.5 }); note(S, 'low', r + 7 + d.k, t, 6 * u, 0.35, { a: 0.2, r: 0.5 });
      for (j = 0; j < 3; j++) note(S, 'str', c[j] + d.k, t, 6 * u, 0.3, { a: 0.35, r: 0.6, lp: 2200 }); note(S, 'str', m[0] + d.k - 12, t + u, 2 * u, 0.62, { a: 0.1, r: 0.4 }); note(S, 'str', m[1] + d.k - 12, t + 3 * u, 3 * u, 0.62, { a: 0.1, r: 0.6 });
      hit(S, 'bd', t, 0.8); hit(S, 'bd', t + 0.5 * u, 0.4); hit(S, 'bd', t + 3 * u, 0.6); hit(S, 'bd', t + 3.5 * u, 0.3); if (!i) hit(S, 'gi', t, 0.8, 0); if (i > 1) note(S, d.solo[0], c[2] + d.k + (d.solo[1] || 0), t + 2 * u, 4 * u, 0.4, { a: 0.2, r: 0.7 });
    } },
    wait: { at: 0.9, bar: 2, go: function (S, d, i, t, u) { if (!(i % 2)) note(S, 'str', 69 + d.k, t, 12 * u, 0.2, { a: 0.9, r: 0.5, lp: 2200 }); var q; for (q = 0; q < 6; q += 1.7) { hit(S, 'bd', t + q * u, 0.5); hit(S, 'bd', t + q * u + 0.26, 0.32); } if (i > 0) note(S, 'low', 38 + d.k, t, 6 * u, 0.3, { a: 1, r: 1 }); } },
    drive: { at: 1, bar: 1, go: function (S, d, i, t, u) {
      var n = i % 12, pass = S.pass + (i / 12 | 0), all = n > 3 || pass > 0, thin = S.thin, j, q, v = d.soft || 1; if (n === 0 && i) hit(S, 'cl', t, 0.6);
      note(S, 'low', low(CH[n][0] + d.k), t, 6 * u, 0.9, { a: 0.03 }); pad(S, n, d.k, t, 6 * u, all ? 0.32 : 0.26, { a: 0.06, r: 0.3 });
      if (!thin) {
        gallop(S, d, n, t, u, 1); note(S, 'tb', low(CH[n][0] + d.k) + 12, t, 5.8 * u, 0.6 * v, { a: 0.03 }); note(S, 'tb', CH[n][1] + d.k, t, 5.8 * u, 0.42 * v, { a: 0.03 });
        for (j = 0; j < d.dr.length; j++) { q = d.dr[j]; hit(S, q[1], t + q[0] * u / 2, q[2] * (all ? 1 : 0.85), q[1] === 'gi' ? (q[2] > 0.7 ? 0 : 1) : undefined); } if (n === 4 || n === 10) hit(S, 'cl', t, 0.8);
        if (n === 3 || n === 7 || n === 11) for (j = 6; j < 12; j++) hit(S, 'gi', t + j * u / 2, 0.2 + 0.07 * (j - 6), 1);
      }
      if (d.bell) bellAt(S, t, (n & 1 ? 81 : 74) + d.k, 0.8);
      for (j = 0; j < d.lead.length; j++) { q = d.lead[j]; sing(S, q[0], tune(d, n), t, u, q[2] * (thin ? 0.7 : 1), q[1] + d.k, d.rh, { a: 0.03 }); }
      if (all) for (j = 0; j < d.top.length; j++) { q = d.top[j]; if (n > 7 && q[1] > 0) continue; sing(S, q[0], tune(d, n), t, u, q[2] * (thin ? 0.6 : 1), q[1] + d.k, d.rh, { a: 0.03 }); }
      if (d.round && n > 0 && n < 8) sing(S, 'str', tune(d, n - 1), t, u, 0.75, d.k - 12, d.rh, { a: 0.05 });      // the Weigh House: what one side says, the other says a bar later, lower
    } }
  };
  function gallop(S, d, n, t, u, v) {
    var j, c = CH[n], m, w; for (j = 0; j < 12; j++) {
      w = (j % 6 === 0 ? 1 : j % 3 === 0 ? 0.8 : 0.55) * v; m = d.run[j];
      if (m >= 0) { if (d.who === 'hp') note(S, 'hp', c[m || 1] + d.k + (m ? 12 : 0), t + j * u / 2, 1.2, 0.75 * w, { a: 0.002, r: 0.3 }); else { note(S, 'sp', low(c[0] + d.k) + [12, 19, 24, 19][m], t + j * u / 2, 0.3, 0.95 * w, { a: 0.002 }); if (!d.heavy) note(S, 'sp', c[m || 1] + d.k, t + j * u / 2, 0.3, 0.7 * w, { a: 0.002 }); else note(S, 'sp', low(c[0] + d.k), t + j * u / 2, 0.3, w, { a: 0.002 }); } }
      m = d.also ? d.also[j] : -1; if (m >= 0) note(S, 'sp', low(c[0] + d.k) + [12, 19, 24, 19][m], t + j * u / 2, 0.3, 0.7 * w, { a: 0.002 });
    }
  }

  // ------------------------------------------------------------------ a room: which part plays
  function part(c, name, t, thin) {
    var q = c.sec, P = PART[name], d = c.def, S, u = d.u * (P.bar === 2 ? 1.85 : 1); if (q) { q.dead = true; [q.out, q.hall].forEach(function (g) { g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, name === 'stand' || name === 'wait' ? 0.25 : 0.035); }); }
    S = c.sec = room(c, P.at); S.thin = thin; if (name === 'drive') { S.pass = c.pass++; hit(S, 'gi', t, 1, 0); hit(S, 'cl', t, 0.9); } c.st = name; c.seq.length = 0; c.bar = 6 * u; c.t0 = t;
    K.cseq(c, 6 * u, t, function (i, tt) { P.go(S, d, i, tt, u); });
  }
  function fight(c, o) {
    var t = now() + 0.012, s = c.st, h = o.hit; c.heard = true;
    if (o.start) { c.run = 0; c.pass = 0; if (s !== 'stand') part(c, 'stand', t); return; }
    if (h === 'p') {
      c.run = c.run > 0 ? c.run + 1 : 1; if (s === 'drive') { if (c.sec.thin) { c.sec.thin = false; hit(c.sec, 'gi', t, 1, 0); hit(c.sec, 'bd', t, 0.9); hit(c.sec, 'cl', t, 0.7); } } else if (s === 'lose' || s === 'wait' || c.run > 1 || o.r <= 0.5) part(c, 'drive', t); else if (s === 'stand') part(c, 'press', t);
    } else if (h === 'r') { c.run = c.run < 0 ? c.run - 1 : -1; if (s !== 'lose' && (s !== 'drive' || c.run < -1 || o.p <= 0.25)) part(c, 'lose', t); }
    if (o.tide && !h) { if (o.tide === 'lull' && s === 'lose' && t - c.t0 > 2) part(c, 'wait', t); else if (s === 'drive') c.sec.thin = o.tide === 'lull'; }
  }
  A.fight = function (o) { try { if (cur && A._dbg().cue === cur.name && cur.def) fight(cur, o || {}); } catch (e) { if (A.onerror) A.onerror(e); } };
  // The way into the hall closes with the piece that stops
  var music = A.music; A.music = function (n, fade) { var was = cur, on = was && A._dbg().cue === was.name; music(n, fade); if (on && A._dbg().cue !== was.name && was.hall) was.hall.gain.setTargetAtTime(0, now(), M.max(0.02, (fade === undefined ? 1 : fade) / 4)); };
  function piece(name, open) {
    var older = CUES[name]; CUES[name] = function (c, t) { load(); if (bad && older) { older(c, t); return; } c.hall = cg(c, 0.9); c.hall.connect(hall()); c.heard = false; c.run = c.pass = 0; cur = c; open(c, t); };
  }
  Object.keys(ROOMS).forEach(function (n) {
    piece(n, function (c, t) {
      c.def = ROOMS[n]; part(c, 'stand', t + 0.05);
      // a page whose fights do not speak to the music (the older builds) still has its dial: R.Audio.intensity
      c.lvl = function (x, tt) { if (!c.heard) { if (x > 0.6 && c.st !== 'drive') part(c, 'drive', tt + 0.02); else if (x <= 0.6 && x > 0.45 && c.st !== 'press') part(c, 'press', tt + 0.02); } }; if (K.level() > 0.45) c.lvl(K.level(), t);
    });
    A._accents = A._accents || {}; A._accents[n] = function (t) { var c = cur; return c && c.bar && c.name === n ? c.t0 + M.max(0, M.ceil((t - c.t0) / (c.bar / 2) - 1e-9)) * c.bar / 2 : t; };
  });

  // ------------------------------------------------------------------ between the fights
  function floor(S, t, k, l, v) { note(S, 'low', 38 + k, t, l, 0.6 * v, { a: 2, r: 2.4, lp: 1100 }); note(S, 'low', 45 + k, t, l, 0.42 * v, { a: 2.4, r: 2.4, lp: 1100 }); note(S, 'str', 50 + k, t, l, 0.24 * v, { a: 2.8, r: 2.4, lp: 1300 }); note(S, 'str', 57 + k, t + 1, l - 1, 0.15 * v, { a: 3, r: 2.4, lp: 1500 }); }
  // First the theme alone over him who lies there; then only the floor, and every half minute or so somebody remembers a piece of it
  piece('bonfire', function (c, t) {
    var S = room(c, 0.92), who = ['vn', 'fl', 'hp', 'hn'], u = 0.6, n = 0;
    K.cseq(c, 8, t + 0.05, function (i, tt) { floor(S, tt, [0, 0, -4, -2][i % 4], 8.2, 1); if (i % 4 === 2) hit(S, 'go', tt + 3, 0.3); });
    K.cseq(c, 1, t + 1.3, function (i, tt) { if (i % 28 === 0) { var w = who[n % 4], b = (n * 2) % 8, tr = w === 'hn' ? -12 : 0, o = { a: 0.12, r: 0.9 }; if (b === 6) b = 4; sing(S, w, TH[b], tt, u, 0.5, tr, null, o); note(S, w, TH[b + 1][0] + tr, tt + 6 * u, 2 * u, 0.44, o); note(S, w, TH[b + 1][1] + tr, tt + 8 * u, 5 * u, 0.4, { a: 0.12, r: 1.8 }); n++; } });
  });
  // The title: the theme at half its pace. Horns alone, then strings, then everybody, and the floor again
  piece('title', function (c, t) {
    var S = room(c, 0.8), u = 0.5, d = { k: 0 };
    K.cseq(c, 6 * u, t + 0.1, function (i, tt) {
      var q = i % 28 - 2, b = q % 8, p = q / 8 | 0; if (q < 0 || q > 23) { if (!(i % 2)) floor(S, tt, 0, 12 * u, 1.1); if (q === -2) hit(S, 'go', tt, 0.6); return; }
      note(S, 'low', low(CH[b][0]), tt, 6 * u, 0.8, { a: 0.15, r: 0.5 }); pad(S, b, 0, tt, 6 * u, 0.2 + 0.06 * p, { a: 0.4, r: 0.6, lp: 2400 });
      sing(S, 'hn', TH[b], tt, u, p === 1 ? 0.6 : 0.95, -12, null, { a: 0.05, r: 0.4 }); if (p) sing(S, 'str', TH[b], tt, u, 0.75, 0, null, { a: 0.08, r: 0.4 }); if (p > 1) { sing(S, 'str', TH[b], tt, u, 0.42, 12, null, { a: 0.1, r: 0.4, lp: 4000 }); sing(S, 'tp', TH[b], tt, u, 0.5, 0, null, { a: 0.04, r: 0.4 }); note(S, 'tb', low(CH[b][0]) + 12, tt, 5.8 * u, 0.5, { a: 0.05 }); }
      if (p) { hit(S, 'gi', tt, 0.45 + 0.25 * p, 0); hit(S, 'bd', tt, 0.4 * p); if (p > 1) hit(S, 'gi', tt + 3 * u, 0.45, 1); } if (p > 1 && !(b % 4)) hit(S, 'cl', tt, 0.5);
    });
  });
  A._score.hand = { room: room, note: note, sing: sing, hit: hit, piece: piece, floor: floor, pad: pad, gallop: gallop, low: low, bell: bellAt, TH: TH, UP: UP, ALL: ALL, CH: CH, RUN: RUN, load: load, bad: function () { return bad; }, hall: hall };
})(globalThis.RIVAL = globalThis.RIVAL || {});
