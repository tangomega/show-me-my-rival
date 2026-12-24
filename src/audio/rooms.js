// SHOW ME MY RIVAL — the six rooms' music and sounds (ROOMS.md §4). Load after audio/audio.js.
// Each cue is a form of 24 to 72 bars. R.Audio.intensity(0..1) fades its extra layers in and opens its filters.
// Most rooms quote the boss motif (D Eb F Eb, D, A) in their own mode, so the seventh fight sounds like a memory.
(function (R) {
  'use strict';

  var K = R.Audio && R.Audio._kit;
  if (!K) return;
  var CUES = K.CUES, def = K.def, H = K.H, X = K.X, D2 = K.D2, D3 = K.D3, D4 = K.D4, st = K.st, rnd = K.rnd;
  var osc = K.osc, noise = K.noise, voice = K.voice, fmBell = K.fmBell, env = K.env;
  var cg = K.cg, cf = K.cf, cosc = K.cosc, clfo = K.clfo, cseq = K.cseq, mono = K.mono, mnote = K.mnote;

  // ------------------------------------------------------------------ intensity plumbing
  // A gate moves one AudioParam from lo to hi while intensity travels from a to b.
  function gateAt(g, x) { var k = K.clamp((x - g[3]) / (g[4] - g[3]), 0, 1); return g[1] + (g[2] - g[1]) * k * k * (3 - 2 * k); }
  // bal: decibels at intensity 0.25, 0.5, 0.75 and 0.9 that level the six rooms with each other
  var AT = [0.25, 0.5, 0.75, 0.9];
  function balAt(b, x) {
    var i = x < AT[1] ? 0 : x < AT[2] ? 1 : 2;
    return Math.pow(10, (b[i] + (b[i + 1] - b[i]) * K.clamp((x - AT[i]) / (AT[i + 1] - AT[i]), 0, 1)) / 20);
  }
  function begin(c, trim, bal) {
    c.trim = trim; c.gates = []; c.x = K.level();
    c.dry = cg(c, balAt(bal, c.x), c.out); c.wet = cg(c, balAt(bal, c.x), c.send);
    c.lvl = function (x, t) {
      c.x = x;
      c.dry.gain.setTargetAtTime(balAt(bal, x), t, 0.7); c.wet.gain.setTargetAtTime(balAt(bal, x), t, 0.7);
      for (var i = 0; i < c.gates.length; i++) c.gates[i][0].setTargetAtTime(gateAt(c.gates[i], x), t, 0.7);
    };
  }
  function open(c, param, lo, hi, a, b) {
    var g = [param, lo, hi, a || 0, b || 1];
    param.value = gateAt(g, c.x); c.gates.push(g);
  }
  // a bus that is always there, or (with a, b) one that intensity lets in
  function layer(c, lvl, snd, a, b) {
    var g = cg(c, lvl * c.trim, c.dry);
    if (snd) g.connect(cg(c, snd, c.wet));
    if (b) open(c, g.gain, 0, lvl * c.trim, a, b);
    return g;
  }
  function pan(c, dst, p) {
    var x = K.ctx(), n;
    if (!x.createStereoPanner) return dst;
    n = x.createStereoPanner(); n.pan.value = p; n.connect(dst); c.n.push(n);
    return n;
  }

  // The last tenth is its own state, not one more layer: each room breaks the habit it has kept until then.
  function crest(c, lvl, snd) { return layer(c, lvl, snd, 0.8, 0.9); }
  function hot(c) { return c.x > 0.89; }

  // ------------------------------------------------------------------ parts
  // n voices of oscillators; spec = type, frequency multiple, detune, level (repeating)
  function pad(c, dst, n, spec) {
    var p = [], i, k, v;
    for (i = 0; i < n; i++) {
      v = []; p.push(v);
      for (k = 0; k < spec.length; k += 4) v.push([cosc(c, spec[k], D3 * spec[k + 1], (i & 1 ? -1 : 1) * spec[k + 2], spec[k + 3], dst), spec[k + 1]]);
    }
    return p;
  }
  function chord(p, row, base, t, tc) {
    for (var i = 0; i < p.length; i++) for (var k = 0; k < p[i].length; k++) p[i][k][0].frequency.setTargetAtTime(base * st(row[i]) * p[i][k][1], t, tc);
  }
  function breathe(g, t, lo, hi, tc) { g.setTargetAtTime(lo, t, 0.04); g.setTargetAtTime(hi, t + 0.1, tc); }
  // how many steps the note at ph[k] lasts, or 0 when nothing starts there
  function held(ph, k) {
    if (!(ph[k] > X)) return 0;
    var n = 1;
    while (k + n < ph.length && ph[k + n] === H) n++;
    return n;
  }
  // legato: pitch glides, the gain swells and sinks; never restarts from zero, so slow lines do not pluck
  function sing(m, f, t, dur, pk, a, gl) {
    for (var i = 0; i < m.o.length; i++) m.o[i].frequency.setTargetAtTime(f * m.k[i], t, gl);
    m.g.gain.setTargetAtTime(pk, t, a);
    m.g.gain.setTargetAtTime(0.0001, t + dur * 0.82, a);
  }
  function vibrato(c, m, f, cents) { var l = clfo(c, f, cents), i; for (i = 0; i < m.o.length; i++) l.connect(m.o[i].detune); }
  function drum(c, dst) { return mono(c, dst, ['sine', 1, 1, 'triangle', 2, 0.35]); }
  function thump(d, f, t, dur, pk) { mnote(d, f, t, dur, pk, 0.003, 0, f * 0.42, dur * 0.45); }
  function hiss(c, dst, type, f, q) { var g = cg(c, 0.0001, dst); K.cnoise(c, K.white(), cf(c, type, f, q, g)); return g.gain; }

  // ================================================================== 1. nave: processional, D Dorian, 72, 32 bars
  // voicings from D3, pedals from D2
  var N = {
    d: [0, 7, 12, 15, 0], c: [2, 5, 10, 14, -2], f: [3, 7, 10, 15, 3], g: [5, 9, 12, 17, 5], a: [2, 7, 10, 14, -5],
    b: [3, 8, 12, 15, -4], m: [0, 5, 8, 12, 5], D: [4, 7, 12, 16, 0]
  };
  var NAVE = 'dcfgdabc' + 'fcmdbfcc' + 'dmdabmcc' + 'dcfgbcDD';
  var NAVE_L = [
    0, 2, 3, 2, -2, H, 2, H, 3, 5, 7, 10, 9, H, 5, H, 7, 5, 3, 5, 2, H, -5, H, 3, H, 0, 3, 2, H, H, X,
    10, H, 7, 3, 5, H, 2, H, 8, H, 5, 0, 3, H, 0, H, 0, 3, 8, 12, 10, H, 7, H, 5, 7, 5, 2, 2, H, H, X,
    X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X, X,
    0, 2, 3, 2, -2, H, 2, H, 3, 5, 7, 10, 12, H, 9, H, 8, H, 12, 15, 14, H, 10, H, 12, H, H, H, 16, H, H, X];
  var DOR = [0, 2, 3, 5, 7, 9, 10];
  function near(n, dir) { do n += dir; while (DOR.indexOf(((n % 12) + 12) % 12) < 0); return n; }

  CUES.room_nave = function (c, t) {
    begin(c, 1, [-0.5, -0.3, 0, -0.8]);
    var q = 60 / 72, org = cg(c, 0.0001, layer(c, 0.2, 0.55)), orgLP = cf(c, 'lowpass', 900, 1, org),
      foot = layer(c, 0.24, 0.12), step = layer(c, 0.24, 0.25),
      flute = layer(c, 0.24, 0.5, 0.05, 0.3), march = layer(c, 0.55, 0.3, 0.4, 0.7), mix = layer(c, 0.17, 0.5, 0.45, 0.85), top = crest(c, 0.2, 0.5),
      pipes = pad(c, orgLP, 4, ['triangle', 1, 3, 0.3, 'sawtooth', 1, -5, 0.13]),
      reeds = pad(c, cf(c, 'lowpass', 2600, 1, mix), 4, ['sawtooth', 2, 6, 0.3]),
      pedal = mono(c, foot, ['sine', 1, 1, 'triangle', 2, 0.3]),
      walk = mono(c, cf(c, 'lowpass', 700, 2, step), ['triangle', 1, 1, 'sawtooth', 2, 0.25]),
      tune = mono(c, flute, ['triangle', 1, 1, 'sine', 2, 0.25, 'sine', 3, 0.08]),
      brass = mono(c, cf(c, 'lowpass', 2000, 2, mix), ['sawtooth', 1, 1, 'sawtooth', 1.005, 0.7]),
      kick = drum(c, march), sn = hiss(c, march, 'bandpass', 1500, 0.8),
      call = mono(c, cf(c, 'lowpass', 3400, 2, top), ['sawtooth', 1, 0.7, 'sawtooth', 2.004, 0.35]);
    open(c, orgLP.frequency, 1500, 3200);
    vibrato(c, tune, 4.8, 7);
    cseq(c, q, t + 0.05, function (i, tt) {
      var s = i & 3, bar = (i >> 2) & 31, ch = N[NAVE.charAt(bar)], nx = N[NAVE.charAt((bar + 1) & 31)], r = ch[4], sec = bar >> 3, k = i & 127, n;
      if (!s) {
        chord(pipes, ch, D3, tt, 0.012); chord(reeds, ch, D3, tt, 0.012);
        breathe(org.gain, tt, 0.45, 1, 0.22);
        mnote(pedal, D2 * st(r), tt, q * 3.85, 0.8, 0.05, 0.6);
        if (!(bar & 7) && c.x > 0.05) fmBell(voice(flute, 0, 1), D4, tt, 3.5, 0.35, 1.3);
      }
      n = s === 0 ? r : s === 1 ? r + 7 : s === 2 ? r + 12 : near(nx[4], r > nx[4] ? 1 : -1);   // each bar walks into the next
      mnote(walk, D2 * 2 * st(n), tt, q * 0.75, s ? 0.55 : 0.8, 0.006, 0.4);
      if (hot(c)) {                                        // the procession breaks into a run: drums in eighths, brass on the tune, a bell to every bar
        thump(kick, 100, tt + q / 2, 0.15, 0.7);
        if (s & 1) thump(kick, 100, tt, 0.2, 0.8);
        if (!s) fmBell(voice(top, 0, 1), D4 * 2 * st(r), tt, 2.4, 0.6, 1.5);
        n = held(NAVE_L, k);
        if (n) mnote(call, D4 * st(NAVE_L[k]), tt, (n - 0.08) * q, 0.8, 0.02, 0.7);
        else if (sec === 2) { mnote(call, D4 * st(ch[3 - (s & 1)]), tt, q * 0.45, 0.8, 0.015, 0.6); mnote(call, D4 * st(ch[2 - (s & 1)]), tt + q / 2, q * 0.45, 0.6, 0.015, 0.6); }
      }
      if (c.x > 0.05) {
        n = held(NAVE_L, k);
        if (n) mnote(tune, D4 * (sec === 3 ? 2 : 1) * st(NAVE_L[k]), tt, (n - 0.08) * q, sec === 3 ? 0.7 : 0.85, 0.03, 0.65);
        if (sec === 2 && s !== 3) osc(voice(flute, 0, 1), 'triangle', D4 * st(ch[s + 1]), tt, q * 1.6, 0.4, { a: 0.01 });   // the tune rests, the chord is spelled
      }
      if (c.x > 0.45 && (bar & 1)) {                        // a fanfare climbs the chord in every answering bar
        if (s === 0 || s === 2) mnote(brass, D4 * st(ch[s ? 3 : 1]), tt, q * (s ? 1.9 : 1.4), 0.9, 0.02, 0.6);
        if (s === 1) mnote(brass, D4 * st(ch[2]), tt + q / 2, q * 0.45, 0.8, 0.015, 0.6);
      }
      if (c.x > 0.4) {
        if (!(s & 1)) thump(kick, 100, tt, 0.24, s ? 0.6 : 0.9);
        if (s === 1 || s === 3) env(sn, tt, 0.003, 0.16, s === 3 ? 0.5 : 0.32);
        if (s === 3 && (bar & 3) === 3) { env(sn, tt + q / 2, 0.003, 0.1, 0.3); env(sn, tt + q * 0.75, 0.003, 0.1, 0.45); }
      }
    });
  };

  // ================================================================== 2. vespers: 3/4 at 96, the bell on every third beat, 48 bars
  // The bell holds one note while the harmony turns around it: F through Dm, Bbm, Db; then A through F, F#m, Dm.
  var VCH = [[0, 3, 7, 0], [0, 3, 7, -2], [-4, -1, 3, -4], [-4, -1, 3, -6], [-1, 3, 6, -1], [-1, 3, 6, -4], [-4, -1, 3, 3], [-5, -1, 5, -5]];
  var VCB = [[3, 7, 10, 3], [3, 7, 10, 2], [4, 7, 11, 4], [4, 7, 11, -1], [0, 3, 7, 0], [0, 3, 7, -4], [-1, 2, 7, -5], [-5, -1, 5, -5]];
  var VLA = [7, H, 5, 3, H, 2, -1, H, 3, 8, H, H, 6, H, 8, 6, 3, -1, 8, H, 11, 7, H, H];
  var VLB = [10, H, 7, 3, H, 5, 11, H, 7, 4, H, 6, 0, 3, 7, 12, H, 10, 11, H, 7, 2, H, -1];
  var VFORM = [0, 0, 1, 2, 0, 1];                          // 2 = the empty belfry
  CUES.room_vespers = function (c, t) {
    begin(c, 1, [0, 0.3, 0.5, -1.2]);
    var q = 60 / 96, bell = layer(c, 0.4, 0.8), low = layer(c, 0.3, 0.15), padB = layer(c, 0.17, 0.5),
      tick = layer(c, 0.24, 0.4, 0.12, 0.4), str = layer(c, 0.2, 0.5, 0.35, 0.65), rush = layer(c, 0.34, 0.3, 0.62, 1), peal = crest(c, 0.42, 0.7),
      pg = cg(c, 0.0001, padB), plp = cf(c, 'lowpass', 700, 2, pg), pads = pad(c, plp, 3, ['sawtooth', 1, 8, 0.3, 'sawtooth', 1.003, -6, 0.3]),
      bass = mono(c, low, ['sine', 1, 1, 'triangle', 2, 0.4]),
      pizz = mono(c, tick, ['triangle', 1, 1, 'pulse', 1, 0.25]),
      viol = mono(c, cf(c, 'lowpass', 2300, 2, str), ['sawtooth', 1, 0.7, 'sawtooth', 1.004, 0.5]),
      saw = mono(c, cf(c, 'lowpass', 900, 4, rush), ['sawtooth', 1, 0.7, 'sawtooth', 2, 0.25]), kick = drum(c, rush);
    open(c, plp.frequency, 420, 1500);
    clfo(c, 0.11, 120, plp.frequency);
    vibrato(c, viol, 5.4, 11);
    cseq(c, q, t + 0.05, function (i, tt) {
      var s = i % 3, bar = (i / 3 | 0) % 48, sec = bar >> 3, b8 = bar & 7, f = VFORM[sec], ch = (f === 1 ? VCB : VCH)[b8], bn = f === 1 ? 7 : 3,
        ln = f === 1 ? VLB : VLA, k = b8 * 3 + s, up = hot(c), n;
      if (up && f === 2) f = 0;                            // nobody leaves the belfry empty now
      if (!s) {
        chord(pads, ch, D3, tt, 0.03);
        breathe(pg.gain, tt, 0.25, f === 2 ? 0.45 : 1, 0.35);
        if (f !== 2 || !(b8 & 1)) mnote(bass, D2 * st(ch[3]), tt, q * 2.7, 0.8, 0.02, 0.5);
      }
      if (s === 2) {                                       // always; everything else in the room is arranged around it
        fmBell(voice(bell, 0, 1), D4 * st(bn), tt, 2.6, 0.55, 1.7);
        if (bar % 3 === 2) fmBell(voice(bell, 0, 1), D3 * st(bn), tt, 3.6, 0.5, 1.2);    // every third bar the great bell answers
      }
      if (up) for (n = 0; n < 2; n++) {                    // the one bell becomes a full peal, falling down the chord in eighths
        var pv = voice(peal, 0, 1), pf = D4 * 2 * st([ch[0] + 12, ch[2], ch[1], ch[0], ch[2] - 12, ch[1]][s * 2 + n]);
        osc(pv, 'triangle', pf, tt + n * q / 2, 0.8, n ? 0.6 : 0.85, { a: 0.003 });
        osc(pv, 'sine', pf * 2.76, tt + n * q / 2, 0.25, 0.4, { a: 0.002 });
      }
      if (c.x > 0.12 && f !== 2) {
        mnote(pizz, D4 * st(ch[s]), tt, q * 0.45, s === 2 ? 0.45 : 0.8, 0.004);
        if (s === 1) mnote(pizz, D4 * st(ch[2]), tt + q / 2, q * 0.4, 0.5, 0.004);
      }
      if (c.x > 0.35 && f !== 2 && (n = held(ln, k))) sing(viol, D4 * (sec > 3 ? 2 : 1) * st(ln[k]), tt, n * q, sec > 3 ? 0.55 : 0.75, 0.07, 0.03);
      if (c.x > 0.62) {
        n = bar % 3 === 2 && s < 2 ? 4 : 2;                // the flurry: the third bar runs into its bell in sixteenths
        for (var j = 0; j < n; j++) mnote(saw, D2 * 2 * st(ch[3] + (j & 1 ? 12 : 0) + (n === 4 && s ? j : 0)), tt + j * q / n, q / n * 0.85, j ? 0.55 : 0.85, 0.004, 0.4);
        if (s === 0 || (s === 1 && bar % 3 === 2)) thump(kick, 95, tt, 0.26, 0.85);
      }
    });
  };

  // ================================================================== 3. leak: a phrase and its reflection, D Dorian, 58, 32 bars
  // Dorian is its own mirror: every interval turned upside down stays in the mode, melody and harmony alike.
  var LP = [[0, H, 3, 5, 7, H, H, X], [7, H, 10, 9, 5, H, 2, X], [3, H, 7, 10, 9, H, 7, X], [0, 2, 5, H, 7, H, 0, X]];
  var LC = [[0, 3, 7, 14], [-5, 2, 5, 10], [3, 7, 10, 14], [0, 5, 7, 12]], LB = [0, -5, 3, 0];
  var DRIP = [1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0], ARP = [0, 1, 2, 3, 2, 1, 3, 2];
  function drip(b, t, f, pk) {
    var v = voice(b, 0, 1);
    osc(v, 'sine', f, t, 0.13, pk, { f1: f * 1.7, gt: 0.06, a: 0.002 });
    osc(v, 'sine', f * 2.3, t + 0.05, 0.06, pk * 0.3, { a: 0.002 });
  }
  CUES.room_leak = function (c, t) {
    begin(c, 1.15, [-0.4, -0.4, -0.6, -2]);
    var q = 60 / 58, x = K.ctx(), wet = cg(c, 0.9, c.wet), echo = x.createDelay(1), fb = cg(c, 0.42), eo = cg(c, 0.45, c.dry),
      above = layer(c, 0.17, 0.9), below = layer(c, 0.19, 1.1), deep = layer(c, 0.17, 0.4), glassy = layer(c, 0.12, 0.9),
      drops = layer(c, 0.36, 1, 0.1, 0.4), rip = layer(c, 0.3, 0.9, 0.35, 0.7), tide = layer(c, 0.46, 0.5, 0.62, 1), both = crest(c, 0.24, 0.8),
      call = mono(c, pan(c, above, -0.35), ['triangle', 1, 0.9, 'sine', 2, 0.2]),
      refl = mono(c, cf(c, 'lowpass', 900, 1, pan(c, below, 0.35)), ['triangle', 1, 1, 'sine', 1.006, 0.4]),
      bass = mono(c, deep, ['sine', 1, 1, 'triangle', 2, 0.35]),
      pg = cg(c, 0.0001, glassy), lp = cf(c, 'lowpass', 600, 1, pg), pads = pad(c, lp, 4, ['triangle', 1, 7, 0.4, 'sawtooth', 1, -7, 0.1]),
      dl = pan(c, drops, -0.6), dr = pan(c, drops, 0.6), rl = mono(c, pan(c, rip, -0.7), ['triangle', 1, 1]), rr = mono(c, pan(c, rip, 0.7), ['triangle', 1, 1]), kick = drum(c, tide),
      twin = mono(c, cf(c, 'lowpass', 2600, 1, both), ['sawtooth', 1, 0.5, 'triangle', 1.005, 0.8]);
    echo.delayTime.value = q * 0.75; c.n.push(echo);
    above.connect(echo); below.connect(echo); drops.connect(echo); rip.connect(echo); echo.connect(fb); fb.connect(echo); echo.connect(eo); echo.connect(wet);
    open(c, lp.frequency, 480, 2400);
    vibrato(c, refl, 0.7, 16);                             // the surface moves
    cseq(c, q, t + 0.05, function (i, tt) {
      var b = i & 127, turned = b >= 64, ph = (b >> 4) & 3, k = b & 7, ans = (b >> 3) & 1, inv = ans !== (turned ? 1 : 0), sg = inv ? -1 : 1,
        row = LC[ph], n = held(LP[ph], k), j, a;
      if (!k) {
        chord(pads, row.map(function (z) { return inv ? 12 - z : z; }), D3, tt, 0.25);
        breathe(pg.gain, tt, 0.4, 1, 0.9);
        mnote(bass, D2 * st(sg * LB[ph]), tt, q * 7.4, 0.7, 0.25, 0.6);
      }
      if (n) {                                             // second half: the reflection speaks first, and from above
        if (inv) sing(refl, D4 * (turned ? 2 : 1) * st(-LP[ph][k]), tt, n * q, 0.8, 0.12, 0.05);
        else sing(call, D4 * (turned ? 0.5 : 1) * st(LP[ph][k]), tt, n * q, 0.8, 0.1, 0.04);
      }
      if (hot(c)) {                                        // no more turns: the phrase and its mirror speak at once, and the water beats
        if (n) sing(twin, D4 * (inv ? 1 : 2) * st(sg * -LP[ph][k]), tt, n * q, 0.8, 0.05, 0.03);
        for (j = 0; j < 3; j++) thump(kick, j ? 120 : 80, tt + j * q / 3, 0.22, j ? 0.4 : 0.7);
      }
      if (c.x > 0.1) for (j = 0; j < 2; j++) if (DRIP[(i * 2 + j) % 11]) drip((i + j) & 1 ? dl : dr, tt + j * q / 2, D4 * 4 * st(DOR[(i * 5 + j * 3) % 7]), 0.6);
      if (c.x > 0.35) for (j = 0; j < 2; j++) {            // ripples: the chord and its mirror, in contrary motion, left and right
        a = row[ARP[(i * 2 + j) & 7]];
        mnote(rl, D4 * st(a), tt + j * q / 2, q * 0.48, 0.6, 0.01, 0.4);
        mnote(rr, D4 * 2 * st(-a), tt + j * q / 2, q * 0.48, 0.45, 0.01, 0.4);
      }
      if (c.x > 0.62) {
        if (!(b & 3)) thump(kick, 80, tt, 0.5, 0.85);
        if ((b & 7) === 6) thump(kick, 80, tt + q / 2, 0.4, 0.55);
        if (!k) fmBell(voice(tide, 0, 1), D4 * st(inv ? 5 : 0), tt, 4, 0.22, 0.9);
      }
    });
  };

  // ================================================================== 4. draught: 3/4 at 168, three-bar gusts, D minor, 72 bars
  var DT = { d: [0, 3, 7, 0], b: [-4, 0, 3, -4], g: [0, 5, 8, 5], a: [-1, 2, 7, -5], f: [-2, 3, 7, 3], e: [1, 5, 8, 1], c: [-2, 2, 5, -2] };
  var DFORM = ['dbga', 'dfea', 'gdbf', 'dded', 'dbga', 'bcda'];   // the fourth section is the held breath
  var DO = [[0, 0, 12, 0, 0, 7], [0, 0, 12, 0, 0, 7], [0, 12, 0, 7, 0, 12]], DA = [[1, 0.5, 0.7, 1, 0.5, 0.7], [1, 0.5, 0.7, 1, 0.5, 0.7], [1, 0.5, 1, 0.5, 1, 0.6]];
  var DA1 = [7, H, H, H, H, 5, 3, H, 5, 8, H, H, H, H, 7, 3, H, H, 5, H, H, H, H, 7, 8, H, 10, 7, H, H, H, H, H, 11, H, H];
  var DA2 = [12, H, H, H, H, 10, 7, H, 10, 10, H, H, H, H, 7, 3, H, 7, 8, H, H, 5, H, H, 1, H, H, 2, H, H, -1, H, H, -5, H, H];
  var DB = [0, H, 5, H, 8, H, 12, H, H, 12, H, 10, H, 7, H, 3, H, H, 3, H, 8, H, 12, H, 15, H, H, 15, H, 14, H, 10, H, 7, H, H];
  var DD = [12, H, H, H, H, H, 15, H, 12, 14, H, H, H, H, H, 10, H, 14, 15, H, H, 12, H, H, 7, H, H, 11, H, H, H, H, H, 7, H, X];
  var DL = [DA1, DA2, DB, null, DA1, DD];
  CUES.room_draught = function (c, t) {
    begin(c, 1, [0.1, 0.3, 0.1, -1.4]);
    var e = 30 / 168, low = layer(c, 0.45, 0.12), air = layer(c, 0.42, 0.45), whB = layer(c, 1.2, 0.5), warm = layer(c, 0.17, 0.4),
      spic = layer(c, 0.17, 0.3, 0.12, 0.4), horn = layer(c, 0.17, 0.45, 0.35, 0.65), war = layer(c, 0.5, 0.25, 0.6, 1), gale = crest(c, 0.26, 0.4),
      lowLP = cf(c, 'lowpass', 500, 4, low), str = mono(c, lowLP, ['sawtooth', 1, 0.8, 'sawtooth', 2.006, 0.45]),
      gust = cg(c, 0.05, air), gbp = cf(c, 'bandpass', 500, 0.8, gust), wh = cg(c, 0.0001, whB), wbp = cf(c, 'bandpass', 880, 28, wh),
      plp = cf(c, 'lowpass', 900, 1, warm), pads = pad(c, plp, 3, ['sawtooth', 1, 9, 0.35]),
      vio = mono(c, cf(c, 'lowpass', 2600, 2, spic), ['sawtooth', 1, 0.6, 'pulse', 1.004, 0.4]),
      hn = mono(c, cf(c, 'lowpass', 1500, 2, horn), ['sawtooth', 1, 0.7, 'triangle', 1, 0.6]),
      kick = drum(c, war), sn = hiss(c, war, 'bandpass', 2200, 0.8),
      cry = mono(c, cf(c, 'lowpass', 3600, 2, gale), ['sawtooth', 1, 0.7, 'sawtooth', 1.005, 0.5]);
    K.cnoise(c, K.white(), gbp); K.cnoise(c, K.white(), wbp);
    open(c, lowLP.frequency, 380, 1300); open(c, plp.frequency, 600, 2000);
    vibrato(c, hn, 5.2, 8);
    cseq(c, e, t + 0.05, function (i, tt) {
      var s = i % 6, bar = (i / 6 | 0) % 72, sec = bar / 12 | 0, b3 = bar % 3, ch = DT[DFORM[sec].charAt((bar % 12) / 3 | 0)], up = hot(c), hold = sec === 3 && !up, ln = DL[sec], k, n;
      if (!s) {                                            // the wind fills for three bars, breaks, and draws back
        if (!b3) chord(pads, ch, D3, tt, 0.03);
        gust.gain.setTargetAtTime([0.16, 0.45, 1][b3], tt, [0.12, 0.6, 0.35][b3]);
        gbp.frequency.setTargetAtTime([420, 800, 1700][b3], tt, 0.5);
        wbp.frequency.setTargetAtTime(D4 * 2 * st(ch[b3]), tt, 0.09);      // and it whistles the chord
        wh.gain.setTargetAtTime(hold ? 1 : [0.3, 0.6, 0.9][b3], tt, 0.25);
        if (b3 === 2 && !up) { gust.gain.setTargetAtTime(0.06, tt + e * 5, 0.05); wh.gain.setTargetAtTime(0.05, tt + e * 5, 0.05); }
      }
      if (!hold || (s === 0 || s === 1) || (b3 === 2 && bar % 12 > 8))      // the held breath: only a heartbeat of strings, then all of it
        mnote(str, D2 * st(ch[3] + (hold ? 0 : DO[b3][s])), tt, e * 0.88, DA[b3][s] * (hold ? 0.7 : 0.95), 0.005, 0.45);
      if (c.x > 0.12 && !hold && (b3 === 2 ? s & 1 : s % 3)) mnote(vio, D4 * st(ch[s % 3]), tt, e * 0.6, 0.7, 0.004, 0.4);
      if (up) {                                            // the storm stops drawing breath: no hold, no break, a gallop and the horn's line torn upwards
        if (s % 3) thump(kick, 130, tt, 0.1, 0.4);
        k = (bar % 12) * 3 + (s >> 1); n = !ln || s & 1 ? 0 : held(ln, k);
        if (n) sing(cry, D4 * 2 * st(ln[k]), tt, n * e * 2, 0.8, 0.03, 0.015);
        if (!ln && s % 3 === 0) mnote(cry, D4 * 2 * st(ch[(bar + s / 3) % 3]), tt, e * 2.8, 0.7, 0.01, 0.5);
      }
      if (c.x > 0.35 && ln && !(s & 1)) {
        k = (bar % 12) * 3 + (s >> 1); n = held(ln, k);
        if (n) sing(hn, D4 * st(ln[k]), tt, n * e * 2, 0.8, 0.05, 0.02);
      }
      if (c.x > 0.6 && !hold) {
        if (b3 < 2 ? s % 3 === 0 : !(s & 1)) thump(kick, s ? 120 : 92, tt, 0.17, s ? 0.6 : 0.95);
        if (b3 === 2) env(sn, tt, 0.003, e * 0.85, 0.12 + s * 0.09); else if (s === 3) env(sn, tt, 0.003, 0.14, 0.4);
      }
    });
  };

  // ================================================================== 5. wake: a chromatic lament over an eight-bar ground, 3/4 at 63, 40 bars
  // D C# C B Bb A G A. In the fourth round the ground is taken away and the voices hang without it.
  var WC = [[0, 3, 7, 12, 0], [-1, 2, 7, 11, -1], [-2, 3, 7, 10, -2], [0, 5, 9, 12, -3], [0, 3, 7, 12, -4], [0, 2, 7, 12, -5], [0, 5, 8, 12, -7], [-1, 2, 7, 11, -5]];
  var W1 = [7, H, 8, 7, H, H, X, 7, 10, 9, H, 5, 7, H, 3, 2, H, H, X, 0, 3, 2, H, -1];
  var W2 = [15, H, 12, 14, H, 11, 15, H, 10, 12, H, 9, 8, H, 12, 7, H, 11, 12, 10, 8, 7, H, H];
  var W3 = [3, H, H, 2, H, X, 3, H, H, 5, H, 0, 3, H, H, 0, H, 2, 0, H, H, -1, H, H];
  var WL = [null, W1, W2, W1, W2], WS = [null, null, W3, W3, W3];
  CUES.room_wake = function (c, t) {
    begin(c, 1, [0.4, 0, 0, -1.2]);
    var q = 60 / 63, choir = layer(c, 0.5, 0.6), ground = layer(c, 0.19, 0.25), solo = layer(c, 0.21, 0.7, 0.12, 0.42),
      second = layer(c, 0.2, 0.6, 0.38, 0.7), toll = layer(c, 0.36, 0.6, 0.65, 1), wail = crest(c, 0.13, 0.7),
      pg = cg(c, 0.0001, choir), f1 = cf(c, 'bandpass', 380, 4, pg), f2 = cf(c, 'bandpass', 800, 6, pg), f3 = cf(c, 'bandpass', 2500, 7, cg(c, 0.35, pg)),
      into = cg(c, 1, f1), body = cf(c, 'lowpass', 420, 0.7, cg(c, 0.25, pg)),
      pads = pad(c, into, 4, ['sawtooth', 1, 9, 0.28, 'sawtooth', 1, -6, 0.28]),
      bass = mono(c, ground, ['sine', 1, 1, 'triangle', 2, 0.4, 'sine', 3, 0.12]),
      vox = mono(c, solo, ['triangle', 1, 0.9, 'sine', 2, 0.2]),
      alto = mono(c, cf(c, 'lowpass', 1100, 1, second), ['sawtooth', 1, 0.5, 'triangle', 1, 0.6]), kick = drum(c, toll),
      cry = mono(c, cf(c, 'lowpass', 2800, 2, wail), ['sawtooth', 1, 0.6, 'triangle', 1, 0.7]), sway = clfo(c, 4.6, 5), k;
    into.connect(f2); into.connect(f3); into.connect(body);
    for (k = 0; k < 4; k++) sway.connect(pads[k][0][0].detune);
    open(c, f1.frequency, 340, 700); open(c, f2.frequency, 760, 1150);     // the mouths open: "oo" to "ah"
    vibrato(c, vox, 5, 12); vibrato(c, alto, 4.4, 8); vibrato(c, cry, 5.6, 26);
    cseq(c, q, t + 0.05, function (i, tt) {
      var s = i % 3, bar = (i / 3 | 0) % 40, r = bar >> 3, b8 = bar & 7, ch = WC[b8], up = hot(c), gone = r === 3 && !up, p = b8 * 3 + s, n;
      if (!s) {
        chord(pads, ch, D3, tt, 0.09);
        breathe(pg.gain, tt, 0.6, gone ? 0.7 : 1, 0.6);
        if (!gone) sing(bass, D2 * st(ch[4]), tt, q * 3, 0.8, 0.1, 0.05);
      }
      if (up) {                                            // the lament becomes a cry: one high voice pushed up into every bar, over a heart that will not slow
        if (!s) sing(cry, D4 * 2 * st(ch[2]), tt, q * 1.9, 0.85, 0.05, 0.12);
        if (s === 2) sing(cry, D4 * 2 * st(ch[1]), tt, q, 0.7, 0.05, 0.05);
        thump(kick, 84, tt, 0.25, 0.75); thump(kick, 84, tt + q / 3, 0.2, 0.45);
      }
      if (c.x > 0.12 && WL[r] && (n = held(WL[r], p))) sing(vox, D4 * st(WL[r][p]), tt, n * q, 0.8, 0.13, 0.06);
      if (c.x > 0.12 && !r && !s && !(b8 & 1)) fmBell(voice(solo, 0, 1), D4 * st(7), tt + q, 3.5, 0.3, 0.8);
      if (c.x > 0.38 && WS[r] && (n = held(WS[r], p))) sing(alto, D3 * st(WS[r][p]), tt, n * q, 0.75, 0.15, 0.06);
      if (c.x > 0.65) {
        if (!s && !gone) { thump(kick, 72, tt, 0.45, 0.7); thump(kick, 72, tt + q * 2.5, 0.35, 0.35); }
        if (!s && !(b8 & 3)) fmBell(voice(toll, 0, 1), D3 * st(gone ? 7 : 0), tt, 4.5, 0.3, 1.1);
      }
    });
  };

  // ================================================================== 6. moon: 7/8, D against A flat, 48 bars
  // It repeats a pattern three times and then breaks it. The bars marked 3 are one blow and then nothing at all.
  var MO = [[0, X, 0, 6, X, 1, X], [0, X, 0, 6, X, X, 7], [0, 0, X, 6, 7, 6, 1], [0, X, X, X, X, X, X], [0, X, 6, X, 0, X, 5], [0, 6, 0, 6, 1, 7, 1]];
  var MA = [0, 0, 0, 1, 0, 0, 2, 3], MB = [4, 4, 4, 3, 4, 4, 5, 3], MF = [MA, MA, MB, MA, MB, MB], MT = [0, 0, 0, 1, 6, 0];
  var MACC = [1, 0.45, 0.6, 0.5, 1, 0.4, 0.55, 0.9, 0.5, 0.45, 0.7];       // eleven accents over seven steps: they never line up
  var MGA = [[0, 3, 0, 8], [2, 0, 1, 5], [2, 5, 0, 7], [4, 3, 6, 8], [6, 0, 5, 3], [6, 3, 1, 4]];
  var MGB = [[0, 0, 6, 7], [1, 3, 7, 4], [2, 0, 6, 6], [4, 0, 12, 6], [5, 3, 11, 4], [6, 0, 6, 6]];
  CUES.room_moon = function (c, t) {
    begin(c, 1, [1.5, -1.2, -1, -0.8]);
    var e = 0.23, prowl = layer(c, 0.5, 0.25), under = layer(c, 0.18, 0.25), eye = layer(c, 0.2, 0.9), growl = layer(c, 0.3, 0.4, 0.2, 0.55),
      claw = layer(c, 0.64, 0.4, 0, 0.2), hunt = layer(c, 0.5, 0.25, 0.6, 1), jaws = crest(c, 0.2, 0.5),
      plp = cf(c, 'lowpass', 420, 8, prowl), ost = mono(c, plp, ['sawtooth', 1, 0.8, 'pulse', 2, 0.35]),
      ug = cg(c, 0.0001, under), ulp = cf(c, 'lowpass', 260, 3, ug), uo = pad(c, ulp, 3, ['sawtooth', 0.5, 7, 0.5]),
      br = mono(c, K.grit(c, 2, cf(c, 'lowpass', 1100, 3, growl)), ['sawtooth', 1, 0.6, 'sawtooth', 1.008, 0.5]),
      tk = mono(c, claw, ['pulse', 1, 0.6, 'triangle', 1, 0.6]), kick = drum(c, hunt), sn = hiss(c, hunt, 'bandpass', 4200, 0.8),
      howl = mono(c, cf(c, 'lowpass', 3000, 3, jaws), ['sawtooth', 1, 0.6, 'sawtooth', 1.007, 0.5]);
    open(c, plp.frequency, 1300, 1900); open(c, ulp.frequency, 480, 700);
    clfo(c, 0.13, 60, ulp.frequency);
    cseq(c, e, t + 0.05, function (i, tt) {
      var s = i % 7, bar = (i / 7 | 0) % 48, sec = bar >> 3, b8 = bar & 7, pt = MF[sec][b8], tr = MT[sec], n = MO[pt][s], hole = pt === 3, ac = MACC[i % 11], up = hot(c), g, j, v;
      if (!s) {
        chord(uo, [0, 6, 12].map(function (z) { return z + tr; }), D3, tt, 0.05);
        ug.gain.setTargetAtTime(hole ? 0.0001 : 1, tt, hole ? 0.05 : 0.5);
        if (hole) {
          thump(kick, 90, tt, 0.4, 1);
          v = voice(eye, 0, 1);                            // something looks at you from the gap
          osc(v, 'sine', D4 * 2 * st(6 + tr), tt + e * 3, e * 5, 0.28, { a: e * 2, f1: D4 * 2 * st(7 + tr) });
          osc(v, 'sine', D4 * 2 * st(7 + tr), tt + e * 3, e * 5, 0.22, { a: e * 2, f1: D4 * 2 * st(6 + tr) });
        }
      }
      if (n > X) mnote(ost, D2 * st(n + tr), tt, e * (hole ? 1.6 : 0.8), 0.35 + ac * 0.6, 0.005, 0.35);
      if (up) {                                            // it stops playing with you: the gaps are filled, and it howls through them
        if (!s) sing(howl, D4 * 2 * st((b8 & 1 ? 1 : 0) + tr), tt, e * (hole ? 6 : 3), 0.8, 0.04, 0.05);
        if (s === 3) sing(howl, D4 * 2 * st((b8 & 1 ? 7 : 6) + tr), tt, e * 4, 0.8, 0.04, 0.09);
        if (hole && s) { thump(kick, 105, tt, 0.18, 0.55 + s * 0.06); env(sn, tt, 0.002, 0.08, 0.2 + s * 0.06); mnote(tk, D4 * st((s & 1 ? 7 : 6) + tr), tt, e * 0.4, 0.7, 0.003); }
      }
      if (hole) return;                                    // silence: every other layer obeys it
      if ((ac > 0.45 || b8 === 6)) mnote(tk, D4 * st([0, 6, 1, 7][(i * 3) & 3] + tr), tt, e * 0.4, ac * 0.8, 0.003);
      if (c.x > 0.2) {
        g = MF[sec] === MA ? MGA : MGB;
        for (j = 0; j < g.length; j++) if (g[j][0] === b8 && g[j][1] === s) mnote(br, D3 * st(g[j][2] + tr), tt, g[j][3] * e * 0.95, 0.8, 0.05, 0.7);
      }
      if (c.x > 0.6) {
        if (n > X && (s === 0 || ac > 0.85)) thump(kick, 105, tt, 0.2, 0.9);
        if (n <= X || b8 === 6) env(sn, tt, 0.002, 0.07, ac * 0.5);
      }
    });
  };

  // ------------------------------------------------------------------ sfx: (name, bus 0..3 = drier..wetter, trim, critical, fn)
  function sweep(v, t, p, dur, f0, f1, f2, pk, a) {        // air that rises and falls
    var fl = noise(v, t, dur, pk, { ft: 'bandpass', f: f0 * p, f1: f1 * p, gt: a, q: 1.1, a: a });
    fl.frequency.exponentialRampToValueAtTime(Math.max(20, Math.min(18000, f2 * p)), t + dur);
  }
  def('door_burst', 2, 0.55, 1, function (v, t, p) {
    osc(v, 'sine', 75 * p, t, 0.9, 1, { f1: 32 * p, gt: 0.6 });
    osc(v, 'triangle', 150 * p, t, 0.5, 0.5, { f1: 60 * p, gt: 0.35 });
    noise(v, t, 0.3, 1.2, { ft: 'lowpass', f: 2600 * p, f1: 300 * p });
    for (var k = 0; k < 5; k++) noise(v, t + 0.02 + k * 0.05 + rnd() * 0.03, 0.05, 0.9 - k * 0.12, { ft: 'bandpass', f: (500 + rnd() * 900) * p, q: 4 });
    sweep(v, t + 0.12, p, 1.6, 300, 1400, 350, 0.7, 0.35);
  });
  def('big_bell', 3, 0.24, 1, function (v, t, p) {         // hum, prime, minor third, fifth, nominal
    fmBell(v, 146.83 * p, t, 4.2, 0.6, 1.6);
    osc(v, 'sine', 73.42 * p, t, 4.5, 0.45); osc(v, 'sine', 176.2 * p, t, 3, 0.3); osc(v, 'sine', 220.9 * p, t, 2, 0.2);
    noise(v, t, 0.03, 0.6, { ft: 'bandpass', f: 1800 * p, q: 1 });
  });
  def('water_rise', 3, 0.4, 0, function (v, t, p) {
    noise(v, t, 1.5, 1.1, { b: 1, ft: 'lowpass', f: 180 * p, f1: 1100 * p, a: 0.7 });
    for (var k = 0; k < 7; k++) { var f = (260 + k * 70 + rnd() * 90) * p; osc(v, 'sine', f, t + 0.15 + k * 0.16 + rnd() * 0.06, 0.1, 0.35, { f1: f * 1.8, a: 0.01 }); }
  });
  def('plash', 3, 0.36, 0, function (v, t, p) {
    noise(v, t, 0.4, 1.3, { ft: 'bandpass', f: 2600 * p, f1: 600 * p, q: 0.7, a: 0.008 });
    osc(v, 'sine', 160 * p, t, 0.16, 0.7, { f1: 60 * p });
    for (var k = 0; k < 4; k++) { var f = (700 + rnd() * 900) * p; osc(v, 'sine', f, t + 0.14 + k * 0.07, 0.07, 0.3, { f1: f * 1.6 }); }
  });
  def('gust', 2, 0.32, 0, function (v, t, p) {
    sweep(v, t, p, 1.2, 300, 1900, 400, 1.6, 0.45);
    noise(v, t, 1.1, 0.9, { b: 1, ft: 'lowpass', f: 400 * p, a: 0.4 });
    noise(v, t + 0.1, 0.9, 1.2, { ft: 'bandpass', f: 740 * p, f1: 1100 * p, q: 14, a: 0.35 });
  });
  def('wind_turn', 2, 0.4, 0, function (v, t, p) {         // the draught changes its mind: across, and back up
    var x = K.ctx(), d = v.o;
    if (x.createStereoPanner) { d = x.createStereoPanner(); d.connect(v.o); v.n.push(d); d.pan.setValueAtTime(-0.8, t); d.pan.linearRampToValueAtTime(0.8, t + 0.6); }
    var fl = noise(v, t, 0.75, 1.8, { ft: 'bandpass', f: 1500 * p, f1: 420 * p, gt: 0.3, q: 1.6, a: 0.12, s: 0.2, d: d });
    fl.frequency.exponentialRampToValueAtTime(Math.min(18000, 1900 * p), t + 0.7);
  });
  def('ghost_rest', 3, 0.3, 1, function (v, t, p) {        // a sigh that settles on the open fifth
    osc(v, 'triangle', 440 * p, t, 1.8, 0.6, { f1: 293.66 * p, gt: 0.9, a: 0.15 });
    osc(v, 'sine', 698.46 * p, t, 1.4, 0.35, { f1: 440 * p, gt: 0.9, a: 0.2 });
    osc(v, 'sine', 146.83 * p, t + 0.7, 1.7, 0.6, { a: 0.2 });
    noise(v, t, 1.2, 0.5, { ft: 'bandpass', f: 1600 * p, f1: 500 * p, q: 1.5, a: 0.25 });
  });
  def('eye_open', 2, 0.36, 0, function (v, t, p) {         // wet lid, then a tritone that stares
    noise(v, t, 0.16, 1.2, { ft: 'bandpass', f: 350 * p, f1: 1500 * p, q: 5, a: 0.02 });
    osc(v, 'sine', 90 * p, t, 0.2, 0.7, { f1: 180 * p });
    osc(v, 'triangle', 293.66 * p, t + 0.1, 0.9, 0.55, { a: 0.12 });
    osc(v, 'triangle', 415.3 * p, t + 0.16, 0.9, 0.5, { a: 0.12 });
  });
  def('eye_shut', 2, 0.36, 0, function (v, t, p) {
    noise(v, t, 0.14, 1.2, { ft: 'bandpass', f: 1400 * p, f1: 300 * p, q: 5 });
    osc(v, 'triangle', 415.3 * p, t, 0.28, 0.5, { f1: 146.83 * p });
    osc(v, 'sine', 170 * p, t + 0.06, 0.2, 0.9, { f1: 60 * p });
  });
  def('eclipse', 3, 0.22, 1, function (v, t, p) {
    var lp = K.biq('lowpass', 1400 * p, 3, v.o);
    v.n.push(lp); lp.frequency.setValueAtTime(Math.min(18000, 1400 * p), t); lp.frequency.exponentialRampToValueAtTime(Math.max(20, 120 * p), t + 2.6);
    osc(v, 'sawtooth', 146.83 * p, t, 2.8, 0.5, { f1: 73.42 * p, gt: 2, a: 0.2, s: 0.8, c: -6, d: lp });
    osc(v, 'sawtooth', 207.65 * p, t, 2.8, 0.45, { f1: 103.83 * p, gt: 2, a: 0.2, s: 0.8, c: 6, d: lp });
    osc(v, 'sine', 110 * p, t, 2.4, 0.8, { f1: 36.7 * p, gt: 1.8, a: 0.05 });
    noise(v, t, 2.2, 0.8, { ft: 'bandpass', f: 2200 * p, f1: 150 * p, q: 1, a: 0.5 });
  });
  def('ring_out', 2, 0.5, 1, function (v, t, p) {          // thrown through the doors: the blow, the fall, the ground far below
    osc(v, 'sine', 130 * p, t, 0.25, 1, { f1: 45 * p });
    noise(v, t, 0.1, 1, { ft: 'lowpass', f: 1500 * p });
    noise(v, t + 0.05, 0.95, 1.2, { ft: 'bandpass', f: 2400 * p, f1: 260 * p, q: 1.6, a: 0.08 });
    osc(v, 'triangle', 520 * p, t + 0.08, 0.9, 0.22, { f1: 120 * p, a: 0.05 });
    osc(v, 'sine', 62 * p, t + 1.05, 0.5, 0.8, { f1: 34 * p });
    noise(v, t + 1.05, 0.2, 0.6, { b: 1, ft: 'lowpass', f: 500 * p });
  });
  def('tide', 2, 0.42, 1, function (v, t, p) {             // it gathers, it breaks, it runs back
    noise(v, t, 0.5, 1, { b: 1, ft: 'lowpass', f: 300 * p, f1: 900 * p, a: 0.2 });
    noise(v, t + 0.08, 0.8, 1.7, { ft: 'bandpass', f: 500 * p, f1: 1700 * p, gt: 0.16, q: 0.7, a: 0.14 }).frequency.exponentialRampToValueAtTime(Math.max(20, 450 * p), t + 0.85);
    noise(v, t + 0.2, 0.7, 0.4, { ft: 'highpass', f: Math.min(9000, 3200 * p), a: 0.04 });
    osc(v, 'sine', 95 * p, t + 0.18, 0.4, 0.9, { f1: 42 * p, a: 0.02 });
    for (var k = 0; k < 4; k++) { var f = (500 + rnd() * 700) * p; osc(v, 'sine', f, t + 0.45 + k * 0.09, 0.08, 0.25, { f1: f * 1.7 }); }
  });
  def('stone', 2, 0.42, 1, function (v, t, p) {            // the pillar takes a body, then lets go of its own
    osc(v, 'sine', 90 * p, t, 0.35, 1, { f1: 38 * p, gt: 0.2, a: 0.003 });
    osc(v, 'triangle', 520 * p, t, 0.24, 1, { f1: 110 * p, gt: 0.16, a: 0.003 });
    noise(v, t, 0.2, 2, { ft: 'bandpass', f: 1400 * p, f1: 450 * p, q: 0.7 });
    for (var k = 0; k < 7; k++) noise(v, t + 0.1 + k * 0.07 + rnd() * 0.03, 0.05 + rnd() * 0.04, 2.4 - k * 0.25, { ft: 'bandpass', f: (450 + rnd() * 1300) * p, q: 3.5 });
    noise(v, t + 0.12, 0.55, 0.22, { ft: 'highpass', f: 2600, a: 0.05 });
  });
  def('candle_out', 1, 0.36, 0, function (v, t, p) {        // a short breath, and the wick
    noise(v, t, 0.15, 1.4, { ft: 'bandpass', f: 1500 * p, f1: 520 * p, q: 1, a: 0.03 });
    noise(v, t + 0.11, 0.13, 0.3, { ft: 'highpass', f: Math.min(9000, 3500 * p), a: 0.015 });
  });
  def('wind_spend', 2, 0.36, 1, function (v, t, p) {       // everything the storm had, at once; gust swells, this one bursts
    noise(v, t, 0.95, 2, { ft: 'bandpass', f: 2400 * p, f1: 380 * p, gt: 0.8, q: 0.8, a: 0.012 });
    noise(v, t, 0.7, 1.4, { ft: 'bandpass', f: 1650 * p, f1: 620 * p, q: 12, a: 0.03 });
    noise(v, t, 0.6, 1, { b: 1, ft: 'lowpass', f: 500 * p, a: 0.01 });
    osc(v, 'sine', 100 * p, t, 0.45, 0.9, { f1: 38 * p, a: 0.004 });
  });
  def('trust', 3, 0.26, 0, function (v, t, p) {            // two notes, a fourth up, home
    for (var k = 0; k < 2; k++) {
      osc(v, 'triangle', D4 * (k ? 2 : 1.5) * p, t + k * 0.13, k ? 0.36 : 0.22, 0.7, { a: 0.02 });
      osc(v, 'sine', D4 * (k ? 1 : 0.75) * p, t + k * 0.13, k ? 0.36 : 0.22, 0.4, { a: 0.02 });
    }
  });
  def('charge', 1, 0.42, 0, function (v, t, p) {           // an edge dragged along the floor, and boots closing in
    noise(v, t, 0.5, 1.5, { ft: 'bandpass', f: 1300 * p, f1: 3200 * p, q: 5, a: 0.3, d: K.trem(v, t, 37, 0.55, 0.35) });
    noise(v, t, 0.5, 1.1, { ft: 'bandpass', f: 450 * p, f1: 1300 * p, q: 1.3, a: 0.34 });
    osc(v, 'triangle', 146.83 * p, t, 0.5, 0.3, { f1: 293.66 * p, a: 0.35 });
    for (var k = 0; k < 4; k++) {                          // each step sooner than the last
      osc(v, 'triangle', 190 * p, t + [0, 0.17, 0.31, 0.42][k], 0.07, 0.5 + k * 0.12, { f1: 80 * p });
      noise(v, t + [0, 0.17, 0.31, 0.42][k], 0.05, 0.7 + k * 0.15, { ft: 'bandpass', f: 800 * p, q: 1.2 });
    }
  });
  def('shove', 1, 0.42, 0, function (v, t, p) {
    osc(v, 'sine', 105 * p, t, 0.16, 1, { f1: 48 * p });
    osc(v, 'triangle', 210 * p, t, 0.08, 0.35, { f1: 110 * p });
    noise(v, t + 0.04, 0.26, 0.9, { ft: 'bandpass', f: 900 * p, f1: 350 * p, q: 1.2, a: 0.04 });   // boots dragged over stone
  });

  // for audio/rooms2.js
  var OUT = { begin: begin, open: open, layer: layer, crest: crest, hot: hot, pan: pan, pad: pad, chord: chord, breathe: breathe, held: held,
    sing: sing, vibrato: vibrato, drum: drum, thump: thump, hiss: hiss, sweep: sweep };
  for (var ok in OUT) K[ok] = OUT[ok];
})(globalThis.RIVAL = globalThis.RIVAL || {});
