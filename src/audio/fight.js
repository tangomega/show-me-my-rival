// SHOW ME MY RIVAL — the sound of the blows themselves. Load after audio/rooms2.js.
//
// audio.js has one recipe for each blow. Here every blow gets several (TAKES), and four things decide how it sounds:
//   the take    never one of the last ones heard, so two blows in a row are two sounds. The first take is always audio.js's own
//   the place   R.Audio.place(id): what the floor is made of (FLOOR), what his sword is made of (STEEL), and what the room
//               says after a heavy blow (ANSWER). id: a room of fights 1 to 6, or 1..12 for the places of the seventh
//   the weight  { dmg } where the caller gives it; a pitch below 1 says the same
//   the heat    blows that follow each other closely get brighter and gain a second edge; a pause cools them down (hot)
// Strike, Guard and Feint keep their families whatever the take: a cut is air rising, a guard is a low body with no edge, a
// feint is air that turns round. Who listens can still tell them apart.
// Nothing here touches the game's dice: a take is drawn with Math.random, like the noise it is made of.
(function (R) {
  'use strict';
  var A = R.Audio, K = A && A._kit;
  if (!K || !K.S) return;
  var S = K.S, M = K.M, def = K.def, osc = K.osc, noise = K.noise, trem = K.trem, metal = K.metal, blade = K.blade, iron = K.iron, great = K.great;
  var rnd = K.rnd, clamp = K.clamp;

  function num(x, d) { return typeof x === 'number' && isFinite(x) ? x : d; }
  function air(v, t, dur, pk, f, f1, q, a, gt) { return noise(v, t, dur, pk, { ft: 'bandpass', f: f, f1: f1, gt: gt || dur * 0.8, q: q || 1, a: a || 0.002 }); }
  function edge(v, t, pk, f) { noise(v, t, 0.01, pk, { ft: 'highpass', f: f || 3400, a: 0.0008 }); }
  function thud(v, t, f, f1, dur, pk) { osc(v, 'sine', f, t, dur, pk, { f1: f1, gt: dur * 0.5, a: 0.002 }); }
  function knock(v, t, f, f1, dur, pk) { osc(v, 'triangle', f, t, dur, pk, { f1: f1, gt: dur * 0.7, a: 0.002 }); }

  // ------------------------------------------------------------------ the places
  //        floor     his steel  what answers a heavy blow
  var PLACES = {
    nave:     ['stone', 'steel', 'dust'], vespers: ['stone', 'bell', 'hum'],   leak: ['water', 'wet', 'wave'],
    draught:  ['grit', 'steel', 'wind'],  wake:    ['ash', 'glass', 'sigh'],   moon: ['grit', 'bone', 'sigh'],
    kiln:     ['iron', 'iron', 'embers'], feast:   ['wood', 'steel', 'cups'],  stage: ['wood', 'wire', 'boards'],
    1: ['stone', 'bell', 'hum'], 2: ['wet', 'wet', 'wave'], 3: ['wood', 'shears', 'paper'], 4: ['water', 'glass', 'wave'], 5: ['iron', 'bell', 'hum'],
    6: ['wood', 'wire', 'boards'], 7: ['marble', 'glass', 'panes'], 8: ['ash', 'bone', 'drum'], 9: ['grass', 'steel', 'wind'], 10: ['marble', 'glass', 'cups'],
    11: ['wood', 'bell', 'beam'], 12: ['grit', 'steel', 'pencil']
  };
  var here = null, spot = null;
  function place(id) { here = id === undefined || id === null ? null : String(id); spot = here && Object.prototype.hasOwnProperty.call(PLACES, here) ? PLACES[here] : null; }

  // One foot. w: how hard it comes down (a step 0.6, a landing 1 and up)
  var FLOOR = {
    stone: function (v, t, p, w) { air(v, t, 0.07 + 0.05 * w, 1.6, 1050 * p, 600 * p, 0.9); knock(v, t, 330 * p, 170 * p, 0.06, 0.45); },
    marble: function (v, t, p, w) { edge(v, t, 0.6, 2600); knock(v, t, 760 * p, 610 * p, 0.05, 0.55); osc(v, 'sine', 1900 * p, t, 0.09, 0.14, { a: 0.001 }); air(v, t, 0.05 + 0.04 * w, 1, 1700 * p, 1100 * p, 1.4); },
    wood: function (v, t, p, w) {                          // a board, and the hollow under it
      osc(v, 'sine', 185 * p, t, 0.13 + 0.06 * w, 0.55, { f1: 140 * p, a: 0.002 }); knock(v, t, 420 * p, 300 * p, 0.07, 0.4); air(v, t, 0.05, 1.1, 820 * p, 520 * p, 2);
      if (rnd() < 0.3) osc(v, 'sawtooth', 310 * p, t + 0.07, 0.14, 0.07, { f1: 390 * p, a: 0.04 });      // it creaks, sometimes
    },
    iron: function (v, t, p, w) { iron(v, t, 205 * p, 0.22 + 0.2 * w, 0.42, 4); air(v, t, 0.04, 1, 1900 * p, 1200 * p, 2); },
    water: function (v, t, p, w) {
      air(v, t, 0.13 + 0.12 * w, 1.35, 1500 * p, 520 * p, 0.8, 0.006);
      for (var k = 0, n = w > 0.8 ? 4 : 2, f; k < n; k++) { f = (620 + rnd() * 800) * p; osc(v, 'sine', f, t + 0.05 + k * 0.045 + rnd() * 0.03, 0.055, 0.32, { f1: f * 1.8, gt: 0.045 }); }
    },
    wet: function (v, t, p, w) { FLOOR.stone(v, t, p, w); noise(v, t + 0.01, 0.12 + 0.1 * w, 0.5, { ft: 'highpass', f: 3200, a: 0.015 }); osc(v, 'sine', 900 * p, t + 0.05, 0.05, 0.2, { f1: 1700 * p, gt: 0.04 }); },
    grit: function (v, t, p, w) { FLOOR.stone(v, t, p * 0.9, w); for (var k = 0; k < 4; k++) noise(v, t + 0.02 + k * 0.022 + rnd() * 0.02, 0.018, 0.7 - k * 0.1, { ft: 'bandpass', f: 2200 + rnd() * 2400, q: 3 }); },
    ash: function (v, t, p, w) { noise(v, t, 0.12 + 0.08 * w, 1.5, { ft: 'lowpass', f: 1500 * p, f1: 500 * p, a: 0.012 }); air(v, t + 0.02, 0.1, 0.7, 2600 * p, 1500 * p, 0.8, 0.03); },
    grass: function (v, t, p, w) { air(v, t, 0.16 + 0.1 * w, 0.9, 3600 * p, 2300 * p, 0.8, 0.03); air(v, t + 0.05, 0.12, 0.6, 5200 * p, 3000 * p, 1.2, 0.03); noise(v, t, 0.09, 0.9, { ft: 'lowpass', f: 700 * p, a: 0.006 }); }
  };

  // What is left ringing where two blades met. f: the note (a D, unless the bind has climbed), w: how much of it
  var RING = {                                           // ratios, levels, length, how rough the attack is, what the overtones are drawn with
    steel: [[1, 1.504, 2.76, 4.07], [1, 0.5, 0.5, 0.25], 1, 1, 'sine'],
    iron: [[0.5, 0.92, 1.36, 1.97], [0.9, 0.9, 0.6, 0.4], 0.45, 1.3, 'triangle'],
    bell: [[0.5, 1, 1.2, 1.5, 2], [0.6, 0.7, 0.6, 0.35, 0.4], 1.2, 0.6, 'sine'],
    glass: [[2, 3.01, 4.73, 6.4], [0.6, 0.45, 0.3, 0.16], 0.8, 0.7, 'sine'],
    bone: [[0.75, 1.17, 1.9], [0.9, 0.7, 0.4], 0.13, 1.5, 'triangle'],
    wire: [[0.5, 1, 1.498, 2, 3], [0.4, 0.4, 0.3, 0.3, 0.16], 0.9, 0.8, 'sawtooth'],
    shears: [[1.5, 2.12, 3.18], [0.6, 0.6, 0.4], 0.3, 1.4, 'triangle'],
    wet: [[1, 1.504, 2.4], [0.8, 0.5, 0.25], 0.45, 0.8, 'sine']
  };
  var EVEN = { steel: 0.75, iron: 1.1, bell: 0.65, glass: 1.2, bone: 2.6, wire: 2.4, shears: 1.7, wet: 1.25 };      // so that no place is louder than the next
  function ring(v, t, kind, f, dur, pk) {
    var r = RING[kind], i, d, m = r[4] === 'sawtooth' ? 0.4 : 1;
    pk *= EVEN[kind];
    for (i = 0; i < r[0].length; i++) {
      d = dur * r[2] * (1 - i * 0.14);
      osc(v, r[4], f * r[0][i], t, d, pk * r[1][i] * m, { a: 0.0015, f1: kind === 'wire' ? f * r[0][i] * 1.03 : 0 });
      if (!i) osc(v, 'sine', f * r[0][i] * 1.0035, t, d * 0.85, pk * r[1][i] * 0.5, { a: 0.002 });
    }
    edge(v, t, pk * 1.6 * r[3], kind === 'bone' || kind === 'iron' ? 2000 : 4000);
    if (kind === 'bone') air(v, t, 0.06, pk * 2.6, 1300, 800, 1.5);
    if (kind === 'wet') air(v, t + 0.01, 0.2, pk, 2600, 900, 0.8, 0.01);
    if (kind === 'shears') { edge(v, t + 0.055, pk * 1.6, 3000); air(v, t, 0.06, pk * 1.6, 2600, 5200, 3, 0.03); }
  }
  function steel() { return spot ? spot[1] : 'steel'; }

  // What the place says when something heavy has happened in it. It comes after the blow and stays under it.
  var ANSWER = {
    dust: function (v, t, w) { noise(v, t + 0.09, 0.5, 0.5 * w, { ft: 'lowpass', f: 700, f1: 200, a: 0.05 }); for (var k = 0; k < 5; k++) air(v, t + 0.16 + k * 0.07 + rnd() * 0.05, 0.03, (0.55 - k * 0.08) * w, 1300 + rnd() * 1600, 900, 4); },
    hum: function (v, t, w) { great(v, t + 0.03, 146.83, 1.2, 0.24 * w, 3); },                     // the bronze has felt it
    wave: function (v, t, w) { air(v, t + 0.07, 0.6, 0.65 * w, 1700, 420, 0.7, 0.12); for (var k = 0, f; k < 5; k++) { f = 500 + rnd() * 1000; osc(v, 'sine', f, t + 0.3 + k * 0.09 + rnd() * 0.05, 0.06, 0.2 * w, { f1: f * 1.8, gt: 0.05 }); } },
    wind: function (v, t, w) { air(v, t + 0.05, 0.75, 0.75 * w, 380, 1300, 1, 0.2, 0.4); },
    sigh: function (v, t, w) { air(v, t + 0.12, 0.65, 0.6 * w, 1250, 430, 1.6, 0.18); osc(v, 'sine', 440, t + 0.12, 0.65, 0.09 * w, { a: 0.2, f1: 415.3 }); },
    embers: function (v, t, w) { for (var k = 0; k < 9; k++) noise(v, t + 0.06 + k * 0.05 + rnd() * 0.06, 0.014 + rnd() * 0.02, (0.9 - k * 0.06) * w, { ft: 'bandpass', f: 1500 + rnd() * 3500, q: 2 }); noise(v, t + 0.05, 0.5, 0.4 * w, { ft: 'highpass', f: 4200, a: 0.08 }); },
    cups: function (v, t, w) { for (var k = 0, f; k < 6; k++) { f = [2093, 2637, 2349, 3136, 2794, 3520][k] * (0.99 + rnd() * 0.02); osc(v, 'sine', f, t + 0.06 + k * 0.05 + rnd() * 0.04, 0.22, 0.17 * w, { a: 0.001 }); } },
    boards: function (v, t, w) { for (var k = 0; k < 3; k++) thud(v, t + 0.08 + k * 0.09, 150 - k * 14, 95, 0.12, (0.5 - k * 0.13) * w); osc(v, 'sawtooth', 240, t + 0.2, 0.32, 0.06 * w, { f1: 330, a: 0.1 }); },
    paper: function (v, t, w) { noise(v, t + 0.06, 0.4, 0.9 * w, { ft: 'bandpass', f: 3000, f1: 1700, q: 1.3, a: 0.04, d: trem(v, t + 0.06, 47, 0.45, 0.48) }); },
    panes: function (v, t, w) { for (var k = 0, f; k < 8; k++) { f = 2100 + rnd() * 3200; osc(v, 'sine', f, t + 0.05 + k * k * 0.009 + rnd() * 0.03, 0.09 + rnd() * 0.12, 0.17 * w, { a: 0.0015 }); } },
    beam: function (v, t, w) {                             // the whole length of it gives, and groans, and comes back
      thud(v, t + 0.07, 96, 58, 0.5, 0.8 * w); osc(v, 'sawtooth', 116, t + 0.12, 0.7, 0.13 * w, { a: 0.15, f1: 92 }); noise(v, t + 0.12, 0.7, 0.9 * w, { ft: 'bandpass', f: 420, f1: 300, q: 7, a: 0.12, d: trem(v, t + 0.12, 17, 0.75, 0.48) });
    },
    pencil: function (v, t, w) {                           // the lead snaps, and it goes on drawing
      edge(v, t + 0.07, 1.3 * w, 2400); knock(v, t + 0.07, 900, 600, 0.05, 0.6 * w);
      for (var k = 0; k < 3; k++) air(v, t + 0.17 + k * 0.13, 0.11, 0.9 * w, k & 1 ? 3400 : 2300, k & 1 ? 2300 : 3400, 1.8, 0.03);
    },
    drum: function (v, t, w) { thud(v, t + 0.14, 74, 48, 0.4, 0.8 * w); thud(v, t + 0.32, 66, 44, 0.45, 0.55 * w); knock(v, t + 0.14, 150, 96, 0.2, 0.35 * w); }
  };
  function answer(v, t, w) { if (spot && w > 0.05) ANSWER[spot[2]](v, t, w); }

  // ------------------------------------------------------------------ heat
  // Each contact adds to it, and it halves in about a second and a half. 0: the first blow after a pause. 1: the tenth of a flurry.
  var heat = 0, heatAt = -99;
  function hot(t, add) { heat *= Math.pow(0.5, Math.max(0, t - heatAt) / 1.6); heatAt = t; var h = heat; heat = Math.min(1, heat + (add || 0)); return h; }

  // ------------------------------------------------------------------ takes
  var last = Object.create(null), forced = null;
  // Any take but the most recent ones: with four or more the last two are out, with fewer only the last.
  function pick(name, n) {
    var l = last[name] || (last[name] = []), out = n > 3 ? 2 : 1, k;
    if (forced !== null) return forced % n;
    do k = rnd() * n | 0; while (n > 1 && l.indexOf(k) >= 0);
    l.push(k); if (l.length > out) l.shift();
    return k;
  }
  // add: what a contact adds to the heat. after(v, t, p, o, h): what every take gets on top
  // LEVEL: what brings each take to about the loudness of the first (measured: tools/render_audio.js takes)
  var TAKES = Object.create(null);
  var LEVEL = {
    whoosh_s: [1, 0.41, 0.65, 0.62, 0.9], whoosh_f: [1, 0.68, 0.9, 0.55], swing: [1, 0.7, 0.6], dash: [1, 1.1, 1.8], guard_up: [1, 1.25, 1.1, 1],
    clash: [1, 0.65, 1, 0.7, 1.05], parry: [1, 1.4, 1.3, 1], clang: [1, 0.6, 1.1, 0.85], clash_s: [1, 0.6, 1.25], clash_g: [1, 1, 1.25], clash_f: [1, 1.35, 1.1],
    hit: [1, 1.18, 1.18, 1.18, 1.18], cut_big: [1, 1, 0.95], guard_break: [1, 0.95, 0.8]
  };
  function takes(name, add, list, after) {
    var own = S[name], all = [own].concat(list), level = LEVEL[name];
    TAKES[name] = all.length;
    S[name] = function (v, t, p, o) {
      var h = hot(t, add), k = pick(name, all.length), g = v.o.gain, q = p * (0.975 + rnd() * 0.05);
      if (add) g.value *= 0.92 + 0.16 * h;
      g.value *= level[k];
      all[k](v, t, name === 'clash' || name === 'parry' ? p : q, o, h);      // those two climb a scale: they stay in tune
      if (after) after(v, t, p, o, h);
    };
  }
  function heavy(p, o) { return o.dmg > 0 ? clamp((o.dmg - 1) / 5, 0, 1) : clamp((1 - p) * 1.6, 0, 1); }

  // ---- air: a cut, a feint, a blade on its way
  takes('whoosh_s', 0, [
    function (v, t, p) { air(v, t, 0.24, 1.7, 220 * p, 1300 * p, 1.1, 0.07, 0.17); osc(v, 'sine', 85 * p, t, 0.2, 0.3, { f1: 150 * p, a: 0.08 }); },           // a heavy one, both hands
    function (v, t, p) { air(v, t, 0.1, 1.6, 900 * p, 5200 * p, 1.7, 0.03, 0.07); osc(v, 'sine', 2349 * p, t + 0.04, 0.16, 0.06, { a: 0.02 }); },            // from the wrist, and the steel sings
    function (v, t, p) { air(v, t, 0.13, 1.2, 500 * p, 2000 * p, 1.6, 0.03); air(v, t + 0.07, 0.13, 1.5, 700 * p, 3300 * p, 1.6, 0.03); },                 // round the head and down
    function (v, t, p) { noise(v, t, 0.2, 1.5, { ft: 'bandpass', f: 600 * p, f1: 2700 * p, gt: 0.16, q: 1.2, a: 0.05, d: trem(v, t, 34, 0.24, 0.42) }); }         // the cloak goes with it
  ]);
  takes('whoosh_f', 0, [
    function (v, t, p) { air(v, t, 0.1, 1.4, 2300 * p, 900 * p, 1.8, 0.02); air(v, t + 0.1, 0.13, 1.1, 800 * p, 2600 * p, 1.8, 0.03); },                     // there, and back
    function (v, t, p) { noise(v, t, 0.2, 1.7, { ft: 'bandpass', f: 1500 * p, f1: 800 * p, q: 1.1, a: 0.02, d: trem(v, t, 41, 0.24, 0.48) }); edge(v, t + 0.12, 0.3, 2600); },      // cloth snapping
    function (v, t, p) { air(v, t, 0.07, 1.2, 1500 * p, 2600 * p, 2, 0.02); knock(v, t + 0.085, 330 * p, 200 * p, 0.05, 0.5); air(v, t + 0.1, 0.12, 1.2, 2800 * p, 700 * p, 1.6, 0.02); }      // a foot in the middle of it
  ]);
  takes('swing', 0, [
    function (v, t, p, o) { var d = clamp(num(o.sec, 0.08), 0.03, 0.4); air(v, t, d + 0.1, 1.5, 260 * p, 1500 * p, 1.1, d, d); },
    function (v, t, p, o) { var d = clamp(num(o.sec, 0.08), 0.03, 0.4); air(v, t, d + 0.05, 1.5, 1100 * p, 5000 * p, 1.8, d, d); }
  ]);
  takes('dash', 0, [
    function (v, t, p) { air(v, t, 0.24, 1.6, 420 * p, 1700 * p, 0.9, 0.05); air(v, t + 0.1, 0.14, 0.7, 2600 * p, 900 * p, 1.4, 0.03); },
    function (v, t, p) { noise(v, t, 0.2, 1.9, { ft: 'bandpass', f: 1100 * p, f1: 2300 * p, q: 1.1, a: 0.015, d: trem(v, t, 37, 0.24, 0.45) }); }
  ], function (v, t, p) { if (spot) FLOOR[spot[0]](v, t, p, 0.5); });      // he pushes off from something

  // ---- feet: the place decides. Without a place, audio.js's own
  function foot(name, w) {
    var own = S[name];
    TAKES[name] = 1;
    S[name] = function (v, t, p, o) {
      if (!spot) { own(v, t, p, o); return; }
      var q = p * (0.92 + rnd() * 0.16), left = foot.l = !foot.l;
      if (left) q *= 0.94;                                 // two feet, not one
      FLOOR[spot[0]](v, t, q, w);
      thud(v, t, (w > 0.8 ? 105 : 70) * p, 38 * p, w > 0.8 ? 0.26 : 0.06, w > 0.8 ? 1 : 0.75);
      if (w > 0.8) knock(v, t, 180 * p, 70 * p, 0.12, 0.4);
    };
  }
  foot('step', 0.5); foot('land', 1);

  // ---- the guard goes up
  takes('guard_up', 0, [
    function (v, t, p) { knock(v, t, 196 * p, 165 * p, 0.12, 0.9); air(v, t, 0.09, 1, 900 * p, 600 * p, 1.4, 0.008); osc(v, 'triangle', 392 * p, t + 0.03, 0.14, 0.4, { a: 0.008 }); },      // leather, and a grip that tightens
    function (v, t, p) { osc(v, 'triangle', 147 * p, t, 0.15, 0.9, { a: 0.008 }); for (var k = 0; k < 3; k++) osc(v, 'triangle', (880 + k * 210) * p, t + k * 0.025, 0.06, 0.32, { a: 0.002 }); air(v, t, 0.08, 0.7, 1500 * p, 1000 * p, 1.2, 0.006); },      // rings of a mail shirt
    function (v, t, p) { thud(v, t, 120 * p, 74 * p, 0.14, 0.9); osc(v, 'triangle', 294 * p, t + 0.015, 0.14, 0.6, { a: 0.006 }); air(v, t, 0.1, 0.9, 700 * p, 420 * p, 1, 0.01); }      // he sets his feet
  ]);

  // ---- blade on blade
  takes('clash', 0.13, [
    function (v, t, p) { ring(v, t, steel(), 587.33 * p, 0.5, 0.6); knock(v, t, 294 * p, 196 * p, 0.1, 0.7); air(v, t, 0.07, 1.2, 2600 * p, 1600 * p, 1.3); },
    function (v, t, p) {                                  // they slide off each other
      metal(v, t, 1.1225 * p, 0.2, 0.7); noise(v, t + 0.02, 0.2, 1.6, { ft: 'bandpass', f: 2200 * p, f1: 4600 * p, q: 6, a: 0.02, d: trem(v, t, 53, 0.26, 0.4) }); ring(v, t + 0.15, steel(), 880 * p, 0.4, 0.3);
    },
    function (v, t, p) { edge(v, t, 1.4, 3000); ring(v, t, steel(), 587.33 * p, 0.22, 0.6); edge(v, t + 0.05, 1, 3600); ring(v, t + 0.05, steel(), 880 * p, 0.45, 0.42); thud(v, t, 165, 80, 0.1, 0.7); },      // twice, too fast to count
    function (v, t, p) { edge(v, t, 1.6, 2400); metal(v, t, 1.1225 * p, 0.12, 1.1); thud(v, t, 190, 80, 0.16, 1); air(v, t, 0.12, 1.5, 1500 * p, 700 * p, 1.1); }      // hilt to hilt: it cannot ring
  ], spark);
  takes('parry', 0.1, [
    function (v, t, p) { ring(v, t, steel(), 587.33 * p, 0.45, 0.5); edge(v, t, 1.2, 2600); air(v, t, 0.09, 1.5, 1700 * p, 2900 * p, 1.6); knock(v, t, 440 * p, 294 * p, 0.12, 0.7); thud(v, t, 200, 90, 0.13, 1); },      // beaten aside, short
    function (v, t, p) { noise(v, t, 0.16, 1.3, { ft: 'bandpass', f: 5200 * p, f1: 2400 * p, q: 5, a: 0.008 }); ring(v, t + 0.03, steel(), 1174.66 * p, 0.7, 0.45); thud(v, t, 180, 95, 0.1, 0.8); },      // led past him along the edge
    function (v, t, p) { blade(v, t, 880 * p, 0.7, 0.45, 3); ring(v, t + 0.045, steel(), 1174.66 * p, 0.8, 0.3); thud(v, t, 230, 110, 0.1, 0.8); }      // the turn, then the ring
  ], spark);
  takes('clang', 0.08, [
    function (v, t, p) { ring(v, t, steel(), 523 * p, 0.8, 0.7); metal(v, t, p, 0.16, 0.6); },
    function (v, t, p) { iron(v, t, 330 * p, 0.4, 0.6, 5); edge(v, t, 0.9); },
    function (v, t, p) { metal(v, t, 1.19 * p, 0.3, 0.6, 0.85); ring(v, t + 0.05, steel(), 784 * p, 0.6, 0.4); }
  ]);
  takes('clash_s', 0.12, [
    function (v, t, p) { ring(v, t, steel(), 440 * p, 0.5, 0.7); metal(v, t + 0.07, 0.9 * p, 0.45, 0.7); air(v, t, 0.09, 1, 1900 * p, 1200 * p, 1.2); },
    function (v, t, p) { metal(v, t, 0.8 * p, 0.2, 0.9); noise(v, t + 0.05, 0.4, 1.7, { ft: 'bandpass', f: 1700 * p, f1: 3000 * p, q: 6, a: 0.04, d: trem(v, t, 27, 0.5, 0.45) }); ring(v, t + 0.4, steel(), 587 * p, 0.4, 0.25); }      // they lean on it, and one lets go
  ], spark);
  takes('clash_g', 0.04, [
    function (v, t, p) { thud(v, t, 130 * p, 82 * p, 0.26, 1); air(v, t, 0.14, 1, 700 * p, 420 * p, 1, 0.012); osc(v, 'triangle', 196 * p, t + 0.02, 0.24, 0.5, { a: 0.02 }); },
    function (v, t, p) { osc(v, 'triangle', 98 * p, t, 0.3, 0.9, { a: 0.02 }); noise(v, t + 0.02, 0.26, 1, { ft: 'bandpass', f: 520 * p, f1: 760 * p, q: 5, a: 0.05, d: trem(v, t, 19, 0.32, 0.4) }); }
  ]);
  takes('clash_f', 0, [
    function (v, t, p) { air(v, t, 0.1, 0.9, 1800 * p, 3000 * p, 1.6, 0.02); air(v, t + 0.11, 0.1, 0.9, 3000 * p, 1500 * p, 1.6, 0.02); osc(v, 'triangle', 880 * p, t + 0.1, 0.09, 0.6, { f1: 660 * p, gt: 0.07 }); },      // two men miss each other
    function (v, t, p) { osc(v, 'triangle', 830 * p, t, 0.07, 0.8, { f1: 620 * p, gt: 0.06 }); osc(v, 'triangle', 930 * p, t + 0.08, 0.07, 0.8, { f1: 700 * p, gt: 0.06 }); osc(v, 'triangle', 1240 * p, t + 0.17, 0.1, 0.7, { f1: 1050 * p, gt: 0.08 }); }
  ]);
  // the hotter the exchange, the more flies off the steel
  function spark(v, t, p, o, h) {
    if (h < 0.35) return;
    noise(v, t + 0.01, 0.16 + 0.16 * h, 0.7 * h, { ft: 'highpass', f: 5200, a: 0.004 });
    if (h > 0.7) osc(v, 'sine', 2349.3 * p, t + 0.012, 0.5, 0.12 * h, { a: 0.003 });
  }

  // ---- what lands
  takes('hit', 0.16, [
    function (v, t, p, o) {                              // flat and deep: the breath goes out of him
      var w = heavy(p, o); p *= 1.05 - 0.25 * w;
      thud(v, t, 150 * p, 46 * p, 0.26 + 0.2 * w, 1.1 + 0.4 * w); knock(v, t, 400 * p, 150 * p, 0.2, 1); noise(v, t, 0.13, 1.7, { ft: 'lowpass', f: 1900 * p, f1: 500 * p }); air(v, t + 0.07, 0.24, 0.7, 900 * p, 420 * p, 1.6, 0.04);
    },
    function (v, t, p, o) {                              // through cloth, then through more
      var w = heavy(p, o); p *= 1.05 - 0.25 * w;
      edge(v, t, 1.2); air(v, t, 0.2 + 0.1 * w, 2, 3400 * p, 800 * p, 1, 0.002); knock(v, t + 0.012, 520 * p, 170 * p, 0.24, 0.9); thud(v, t + 0.01, 115 * p, 44 * p, 0.2 + 0.2 * w, 0.8 + 0.5 * w);
    },
    function (v, t, p, o) {                              // something in there breaks
      var w = heavy(p, o), k; p *= 1.05 - 0.25 * w;
      for (k = 0; k < 3; k++) air(v, t + k * 0.019 + rnd() * 0.006, 0.022, 1.9 - k * 0.4, (1500 + rnd() * 900) * p, 800 * p, 2.4); knock(v, t, 560 * p, 190 * p, 0.2, 0.9); thud(v, t, 130 * p, 46 * p, 0.24 + 0.2 * w, 1 + 0.4 * w); air(v, t + 0.05, 0.16, 1, 800 * p, 400 * p, 0.9, 0.008);
    },
    function (v, t, p, o) {                              // the edge finds the plate first
      var w = heavy(p, o); p *= 1.05 - 0.2 * w;
      metal(v, t, 1.05 * p, 0.14, 0.5, 0.8); air(v, t + 0.02, 0.18, 1.8, 1400 * p, 600 * p, 0.8, 0.004); knock(v, t + 0.02, 480 * p, 160 * p, 0.26, 1); thud(v, t + 0.02, 125 * p, 45 * p, 0.24 + 0.2 * w, 0.9 + 0.5 * w);
    }
  ], function (v, t, p, o) { var w = heavy(p, o); if (w > 0.35) answer(v, t, 0.3 + 0.7 * w); });
  takes('cut_big', 0.1, [
    function (v, t, p) { edge(v, t, 1.4, 3000); air(v, t, 0.42, 1.7, 1100 * p, 4600 * p, 1, 0.003, 0.3); ring(v, t, steel(), 784 * p, 0.6, 0.35); thud(v, t, 120 * p, 42 * p, 0.36, 1.1); },
    function (v, t, p) { edge(v, t, 1.2); air(v, t, 0.2, 1.5, 4800 * p, 900 * p, 0.9); air(v, t + 0.1, 0.36, 1.2, 3200 * p, 420 * p, 0.8, 0.02); metal(v, t, 1.05 * p, 0.3, 0.45, 0.75); thud(v, t, 140 * p, 38 * p, 0.45, 1.1); }
  ]);
  takes('guard_break', 0.2, [
    function (v, t, p) { iron(v, t, 165 * p, 0.7, 0.8, 6); noise(v, t, 0.35, 1.2, { ft: 'lowpass', f: 2600 * p, f1: 400 * p }); thud(v, t, 62 * p, 38 * p, 0.5, 1); for (var k = 0; k < 4; k++) edge(v, t + 0.05 + k * 0.045 + rnd() * 0.02, 0.7 - k * 0.12, 2500); },
    function (v, t, p) { metal(v, t, 0.84 * p, 0.35, 0.9, 0.6); ring(v, t + 0.09, steel(), 440 * p, 0.7, 0.5); noise(v, t, 0.5, 1, { ft: 'lowpass', f: 3400 * p, f1: 300 * p }); thud(v, t, 70 * p, 36 * p, 0.55, 1.1); }
  ], function (v, t) { answer(v, t, 0.7); });

  // The last blow of a fight keeps its shape (the music goes under with it): the place and his steel are added to it
  (function () {
    var own = S.final_blow;
    TAKES.final_blow = 1;
    S.final_blow = function (v, t, p, o) {
      hot(t, 0.3); own(v, t, p, o);
      if (!spot) return;
      ring(v, t + 0.02, steel(), 293.66 * p, 2, 0.35); answer(v, t + 0.12, 1);
    };
  })();

  // ------------------------------------------------------------------ how it was ended
  // { deep: 0..3 }: how far the run has gone down that road (R.Karma.depth). They go with final_blow, or after it: none has its first edge.
  function deepOf(o) { return clamp(num(o.deep, 0), 0, 3) / 3; }
  def('end_ruthless', 2, 0.46, 1, function (v, t, p, o) {    // it did not need the second one
    var d = deepOf(o), k, n = 1 + Math.round(3 * d), u = t;
    for (k = 0; k < n; k++) {
      thud(v, u, (130 - k * 9) * p, 40 * p, 0.34, 1.1); knock(v, u, 380 * p, 120 * p, 0.2, 0.8); air(v, u, 0.05, 1.8, 1700 * p, 900 * p, 2.4); air(v, u + 0.03, 0.05, 1.4, 1200 * p, 700 * p, 2.6); air(v, u + 0.05, 0.24, 1, 760 * p, 340 * p, 0.9, 0.01);
      u += 0.3 - k * 0.05;                                 // and they come quicker
    }
    thud(v, u, 58 * p, 34 * p, 1, 0.7 + 0.5 * d); noise(v, u, 0.9, 0.7 + 0.5 * d, { b: 1, ft: 'lowpass', f: 340, a: 0.05 });
    osc(v, 'sawtooth', 73.42 * p, u, 1.3, 0.12 + 0.2 * d, { a: 0.1, f1: 69.3 * p }); if (d > 0.5) osc(v, 'sawtooth', 77.78 * p, u, 1.3, 0.2 * d, { a: 0.15 });
  });
  def('end_merciful', 3, 0.3, 1, function (v, t, p, o) {     // stopped, put away, and one clear tone
    var d = deepOf(o), f = [293.66, 440, 587.33, 880], k;
    air(v, t, 0.16, 0.9, 2400 * p, 700 * p, 1.2, 0.01);
    noise(v, t + 0.22, 0.34, 1, { ft: 'bandpass', f: 1500 * p, f1: 3600 * p, q: 4, a: 0.1 }); knock(v, t + 0.56, 260 * p, 180 * p, 0.09, 0.9); edge(v, t + 0.56, 0.6, 2600);
    for (k = 0; k < 2 + Math.round(2 * d); k++) { osc(v, 'sine', f[k] * p, t + 0.62 + k * 0.09, 2.2 + d, 0.6 - k * 0.09, { a: 0.03 }); osc(v, 'sine', f[k] * 1.003 * p, t + 0.62 + k * 0.09, 1.9 + d, 0.3, { a: 0.05 }); }
  });
  def('end_deceitful', 2, 0.4, 1, function (v, t, p, o) {    // the ring of a parry that did not happen; then the blow, late and close
    var d = deepOf(o), u = t + 0.26 + 0.12 * d, k;
    osc(v, 'sine', 1174.66 * p, t, 0.24 + 0.1 * d, 0.5, { a: 0.002 }); osc(v, 'sine', 1766 * p, t, 0.2, 0.25, { a: 0.002 }); edge(v, t, 0.6);
    air(v, u - 0.08, 0.1, 1.2, 700 * p, 2600 * p, 2, 0.07); air(v, u, 0.1, 2, 1900 * p, 700 * p, 1.6); knock(v, u, 300 * p, 140 * p, 0.2, 0.9); thud(v, u, 105 * p, 44 * p, 0.3, 1);
    osc(v, 'triangle', 311.13 * p, u + 0.1, 1.4, 0.3, { a: 0.12, f1: 293.66 * p, gt: 1.1 }); osc(v, 'triangle', 415.3 * p, u + 0.1, 1.2, 0.22, { a: 0.12 });      // it means well, a quarter off
    for (k = 0; k < Math.round(3 * d); k++) osc(v, 'triangle', [932.33, 880, 830.6][k] * p, u + 0.34 + k * 0.13, 0.1, 0.4, { f1: [1100, 1020, 700][k] * p, gt: 0.06 });      // somebody laughs, not loudly
  });

  // The fire, the title and the end have floors of their own: a cue that belongs to none of the fights takes the place away.
  var music = A.music;
  A.music = function (name, fade) { if (typeof name === 'string' && !/^(altar|room_|boss|hunt)/.test(name)) place(null); return music(name, fade); };

  A.place = place;                                         // (id|null)  safe before init()
  A._fight = { TAKES: TAKES, PLACES: PLACES, force: function (k) { forced = k; }, heat: function () { return heat; }, here: function () { return here; }, last: last };
})(globalThis.RIVAL = globalThis.RIVAL || {});
