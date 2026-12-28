// SHOW ME MY RIVAL 2.0 - the Sleeper: what you win there, the blows that meet, and the three that end it. Flags and tools as in _fort.js.
// A murder in whispers. Every blow is a pantomime: slow, huge, on the toes; then one crack, and both look at the ground.
//   T.hush(S, 1): everything holds its breath (o.hush), before each crack. T.ring: the crack is seen: a hump runs out through the hide.
//   What F.sleeper (sleeper_place.js) does not have yet is simply not called.
// Shared with the deeds (sleeper_deeds.js): R.Sleep7 = T: a quill, a fold that lies before the bodies, the finger, the looks.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Rig7 || !R.Grit) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, PR = R.Pal.R7, INK = PR.night[0], ID = 'sleeper', sfx = H.sfx, cl = H.cl, rad = H.rad, near = H.near;
  var VS = [1.42, 1.58], PS = [1.32, 1.42], T = R.Sleep7 = R.Sleep7 || {};

  // ================================================================ poses. Same units and letters as poses7.js
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function all(o, l) { return l.map(function (q) { return mix(o, q); }); }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  var L = { loop: true }, NO = { l: 0, in: 2, s: 205 };
  function lo(f) { return { loop: true, fast: f || 0.1 }; }
  // on the toes: the knee comes up to the chest, the foot is put down like an egg. Your sword is carried behind you with two fingers
  clip('yz_toe', [130, 120, 130, 120], lo(0.08), all({ a: [-13, 25], s: 172, e: 1, b: -1 }, [
    { h: [0, 17.6], n: [3, 28], f: [8, 11], g: [-1, 2], o: [7, 34], of: 1, r: -8 }, { h: [1, 15], n: [5, 25], f: [12, 1], g: [-5, 3], o: [7.6, 31], of: 1, r: -16 }, { h: [0, 17.6], n: [3, 28], g: [8, 11], f: [-1, 2], o: [7, 34], of: 1, r: 2 }, { h: [1, 15], n: [5, 25], g: [12, 1], f: [-5, 3], o: [7.6, 31], of: 1, r: -16 }]),
  all({ a: [-9.6, 17], s: 176, e: 1, b: -1, fg: 1 }, [
    { h: [0, 12.2], n: [2, 21], f: [7.6, 8.6], g: [-1, 1.6], o: [10, 20], r: -6 }, { h: [1, 10], n: [4, 18.4], f: [10, 1], g: [-5, 2], o: [12, 15], r: -14 }, { h: [0, 12.2], n: [2, 21], g: [7.6, 8.6], f: [-1, 1.6], o: [10.4, 21], r: 2 }, { h: [1, 10], n: [4, 18.4], g: [10, 1], f: [-5, 2], o: [12, 15], r: -14 }]));
  // both hands free, one to the mouth: how the two of you leave
  clip('yz_go', [150, 130, 150, 130], lo(0.09), V7.yz_toe.map(function (p, i) { return mix(p, { a: [-11, 22 + (i & 1) * 2], l: 0, o: [p.n[0] + 3.6, p.n[1] + 6.4], oe: -1 }); }), P7.yz_toe.map(function (p, i) { return mix(p, mix(NO, { a: [-8, 15 + (i & 1) * 2], o: [p.n[0] + 4.4, p.n[1] + 4.2], of: 1, fg: 0 })); }));
  // caught in a step: nothing moves but the eyes, and they look at the ground
  clip('yz_freeze', [90, 240, 240, 260], { loop: true, loopFrom: 1, fast: 0.03 }, all({ b: 1, fg: 1, g: [-7, 0], a: [-13, 24], s: 160, e: 1 }, [{ h: [0, 14], n: [0, 25], f: [8, 4], o: [13, 28], r: -10 }, { h: [0, 13], n: [2, 23.6], f: [8, 5], o: [14, 24], r: -44 }, { h: [0, 13], n: [2.4, 23.6], f: [8, 6], o: [14, 25], r: -48 }, { h: [0, 13.2], n: [2, 23.8], f: [8, 5], o: [14, 23.4], r: -42 }]),
    all({ b: 1, fg: 1, g: [-6, 0], a: [-10, 17], s: 158, e: 1 }, [{ h: [0, 9.6], n: [0, 18], f: [7, 3], o: [10, 20], r: -8 }, { h: [0, 8.8], n: [1.6, 17], f: [7, 4], o: [11, 17], r: -40 }, { h: [0, 8.8], n: [2, 17], f: [7, 5], o: [11, 18], r: -46 }, { h: [0, 9], n: [1.6, 17.2], f: [7, 4], o: [11, 16.6], r: -38 }]));
  // finger to the mouth. First the arm goes wide, so that it can be seen from the back row
  clip('yz_shush', [130, 90, 420, 420], { loop: true, loopFrom: 2, fast: 0.06 }, all({ h: [0, 16.4], f: [3, 0], g: [-4, 0], a: [-13, 24], s: 168, e: 1, of: 1 }, [{ n: [-1, 27.4], b: 1, o: [13, 38], oe: 1, r: 10 }, { n: [2, 27], o: [11, 32], r: -4 }, { n: [3.4, 26.6], b: -1, o: [6.4, 32.4], r: -10 }, { n: [4.4, 26], b: -1.4, o: [7, 31.6], r: -16 }]),
    all({ h: [0, 11.4], f: [3, 0], g: [-4, 0], a: [-9.6, 15], s: 172, e: 1, of: 1 }, [{ n: [-1, 20], b: 1, o: [10, 26], oe: 1, r: 10 }, { n: [1.6, 20], o: [9, 24], r: -4 }, { n: [2.6, 19.6], b: -1, o: [6.6, 24], r: -10 }, { n: [3.4, 19], b: -1.4, o: [7.2, 23.2], r: -18 }]));
  // you wind your cloak round the blade: hand over hand, along it
  clip('yz_wind', [100, 100, 100, 100], lo(0.06), null, all({ h: [-1, 9.8], n: [1, 18.4], b: -1, f: [5, 0], g: [-5, 0], a: [6, 11], s: 52, of: 1 }, [{ o: [8, 16], r: -20 }, { o: [12, 17], r: -10 }, { o: [13, 22], r: 2 }, { o: [8.6, 21], r: -6 }]));
  // nothing happened. He looks at where you hit him, then at you
  clip('yz_well', [90, 260, 260, 500], { fast: 0.03 }, [{ h: [-2, 15.4], n: [-1, 26], b: -1, f: [5, 0], g: [-6, 0], a: [-11, 22], s: 150, o: [12, 24], fg: 1, r: -10 }, { h: [-1, 15.6], n: [1, 26], b: -1.4, f: [5, 0], g: [-6, 0], a: [-11, 21], s: 150, o: [6, 20], of: 1, r: -44 }, { h: [-1, 15.8], n: [0, 26.8], f: [5, 0], g: [-6, 0], a: [-11, 21], s: 150, o: [7, 21], of: 1, r: 6 }, { h: [-1, 16], n: [-2, 27], b: 1.4, f: [5, 0], g: [-6, 0], a: [-12, 25], s: 140, o: [10, 27], of: 1, fg: 1, r: 16 }]);
  // a knee in the hide, an ear to the ground: something goes by under you
  clip('yz_listen', [200, 260, 260], { loop: true, loopFrom: 1, fast: 0.08 }, null, all({ h: [-3, 5], f: [4, 0], g: [-10, 0], a: [-10, 13], s: 160, e: 1, fg: 1 }, [{ n: [3, 13], b: -1, o: [9, 9], r: -24 }, { n: [5, 9.6], b: -2, o: [11, 1], r: -50 }, { n: [5.4, 9], b: -2, o: [11.4, 1], r: -56 }]));
  // out of the hide to the waist, pleased; then he sees where you are
  clip('yz_out', [90, 200, 160, 400], { fast: 0.03 }, all({ h: [0, 3], f: [4, -8], g: [-4, -8] }, [{ n: [0, 11], a: [-8, 14], s: 150, o: [7, 12], r: -10 }, { n: [1, 15], a: [-9, 26], s: 130, e: 1, o: [11, 21], fg: 1, r: 6 }, { n: [-1, 15], b: 1, a: [-11, 18], s: 160, o: [9, 24], fg: 1, r: 40 }, { n: [-1, 15], b: 1, a: [-11, 18], s: 160, o: [6, 23], of: 1, fg: 1, r: 50 }]));
  // the blade has to stop a hair above the hide. It takes all of him
  clip('yz_hair', [110, 90, 90, 90, 90], { loop: true, loopFrom: 1, contact: 0, fast: 0.03 }, all({ f: [5, 0], a: [17, 7], s: -22, l: 18, fg: 1 }, [{ h: [1, 14], n: [8, 22], b: -1, g: [-10, 3], o: [-8, 28], oe: 1, r: -10 }, { h: [2, 13.6], n: [11, 20], b: -2, g: [-13, 12], o: [-6, 31], oe: 1, r: -8 }, { h: [2, 13.4], n: [11.4, 19.6], b: -2, g: [-13, 14], o: [-4, 32], oe: 1, r: -4 }, { h: [2, 13.8], n: [10.6, 20.2], b: -1.8, g: [-13.4, 11], o: [-8, 30], oe: 1, r: -10 }, { h: [2, 13.5], n: [11.2, 19.8], b: -2, g: [-13, 13], o: [-5, 32], oe: 1, r: -5 }]));
  // all the air you have
  clip('yz_puff', [380, 90, 420], { contact: 1, snap: [0.4, 0, 0], fast: 0.1 }, null, all({ f: [5, 0], g: [-6, 0], a: [-9.6, 14], s: 172, e: 1, of: 1 }, [{ h: [-2, 11.4], n: [-4, 20], b: 2, o: [2, 21], r: 26 }, { h: [1, 10.6], n: [5, 18.6], b: -1.6, o: [7, 22], fg: 1, r: 0 }, { h: [1, 10.4], n: [5.6, 18], b: -1.8, o: [7.4, 21.6], fg: 1, r: -4 }]));
  // one finger
  clip('yz_poke', [240, 260, 90, 500], { contact: 2, snap: [0, 0.6, 0, 0], fast: 0.1 }, null, all({ f: [4, 0], g: [-5, 0], a: [-9, 14], s: 176, e: 1, of: 1 }, [{ h: [-1, 11.4], n: [-1.6, 20.4], b: 1, o: [3, 25], r: 4 }, { h: [-1, 11.4], n: [-2, 20.4], b: 1, o: [2, 24], r: -2 }, { h: [1, 11.6], n: [3, 20.4], o: [14.6, 21.4], r: -4 }, { h: [0, 11.6], n: [1, 20.8], b: 0.6, o: [13, 22], r: 6 }]));
  // stiff as a board, over his own toes
  clip('yz_plank', [120, 110, 80, 60, 300], { contact: 3, fast: 0.05 }, [0, -16, -40, -68, -84].map(function (a, i) { return G.turned({ h: [0, 16], n: [0.6, 27.6], b: i > 2 ? 1 : 0, f: [2, 0], g: [-2, 0], a: [4, 13], s: -80, l: 14, o: [-3, 14], fg: 1, r: i > 1 ? 26 : 0 }, a, VS, 4, 0); }));
  clip('yz_back', [120, 110, 80, 60, 300], { contact: 3, fast: 0.05 }, [0, 16, 40, 68, 86].map(function (a, i) { return G.turned({ h: [0, 16], n: [-0.6, 27.6], b: i > 2 ? -1 : 0, f: [2, 0], g: [-2, 0], a: [4, 13], s: -80, l: 14, o: [4, 14], of: 1, r: i > 1 ? -20 : 0 }, a, VS, -4, 0); }));
  // you have him in your arms. And he lies in them like a bride, finger to the mask
  clip('yz_carry', [140, 120, 140, 120], lo(0.07), null, all({ a: [15, 12], o: [17, 9.6], e: 1, of: 1, l: 0, in: 2, s: 205, b: 1.4 }, [{ h: [-2, 9.6], n: [-4, 18], f: [6, 6], g: [-2, 1], r: 6 }, { h: [-1, 8.4], n: [-3.4, 16.6], f: [8, 1], g: [-5, 1], r: -6 }, { h: [-2, 9.6], n: [-4, 18], g: [6, 6], f: [-2, 1], r: 6 }, { h: [-1, 8.4], n: [-3.4, 16.6], g: [8, 1], f: [-5, 1], r: -6 }]));
  clip('yz_open', [120, 300, 300], { loop: true, loopFrom: 1, fast: 0.06 }, null, all({ l: 0, in: 2, s: 205, of: 1, fg: 1 }, [{ h: [-1, 9], n: [0, 17.6], f: [6, 0], g: [-6, 0], a: [8, 20], e: 1, o: [9, 22], oe: 1, r: 20 }, { h: [-2, 7.6], n: [-2.4, 16], b: 1.4, f: [7, 0], g: [-7, 0], a: [9, 13], o: [10, 15], r: 24 }, { h: [-2, 7.4], n: [-2.6, 15.8], b: 1.4, f: [7, 0], g: [-7, 0], a: [9, 12.4], o: [10, 14.4], r: 28 }]));
  clip('yz_held', [70, 300, 300], { loop: true, loopFrom: 1, fast: 0.04 }, [{ h: [0, 8], n: [-11, 10], b: 1.6, f: [13, 14], g: [9, 9], a: [-13, 24], s: 60, l: 18, o: [-4, 22], fg: 1, r: 10 }, { h: [0, 6], n: [-11, 11], b: -1.4, f: [14, 6], g: [11, 3], a: [-14, 1], s: -90, l: 18, o: [-7, 15], of: 1, r: 50 }, { h: [0, 5.8], n: [-11, 11.4], b: -1.4, f: [14, 5], g: [11, 4], a: [-14, 1], s: -90, l: 18, o: [-6.6, 15.4], of: 1, r: 46 }]);
  // he sits, neat as a guest. Then something is under him
  clip('yz_sit', [300, 300], lo(0.08), all({ h: [-3, 3.4], f: [9, 0], g: [7, 0], a: [-10, 6], s: 176, l: 18, of: 1 }, [{ n: [-3, 14.6], o: [3, 20], r: -4 }, { n: [-2.6, 14.4], o: [3.4, 19.8], r: -10 }]));
  clip('yz_up', [60, 200, 200], { loop: true, loopFrom: 1, fast: 0.02 }, all({ fg: 1, e: 1, oe: 1 }, [{ h: [0, 13], n: [2, 24], b: 2, f: [7, 14], g: [5, 9], a: [-10, 32], s: 120, o: [11, 34], r: 34 }, { h: [0, 14], n: [1, 25], b: 3, f: [8, 7], g: [-5, 5], a: [-12, 34], s: 130, o: [12, 36], r: 44 }, { h: [0, 14], n: [1, 25], b: 3, f: [6, 9], g: [-7, 7], a: [-13, 32], s: 120, o: [13, 33], r: 38 }]));
  // you go down with it: on your back, the foot in his belly, and he goes over
  clip('yz_under', [90, 130, 130, 160, 500], { fast: 0.04 }, null, all({ l: 0, in: 2, s: 205, of: 1 }, [{ h: [0, 9], n: [-1, 17.6], f: [5, 0], g: [-5, 0], a: [11, 22], o: [12, 21], e: 1, r: 8 }, { h: [0, 5], n: [-6, 11], b: -2, f: [9, 8], g: [4, 0], a: [6, 19], o: [7, 18], r: 0 }, { h: [0, 2.6], n: [-9, 3.4], b: -1, f: [3, 14], g: [6, 2], a: [-5, 14], o: [-4, 13], e: 1, r: -8 }, { h: [0, 2.8], n: [-9, 2.6], f: [-3, 18], g: [6, 3], a: [-14, 12], o: [-13, 12], e: 1, oe: 1, r: 20 }, { h: [0, 2.4], n: [-9, 2.8], f: [5, 6], g: [7, 0], a: [-13, 8], o: [-12, 8], e: 1, r: 30 }]));
  // your sword over the quill. The mallet of a man who will strike twelve
  clip('yz_bell', [260, 300, 300], { loop: true, loopFrom: 1, fast: 0.1 }, null, all({ f: [4, 0], g: [-5, 0], of: 1 }, [{ h: [-1, 10.6], n: [0, 19.4], a: [4, 22], s: 80, o: [9, 14], r: 0 }, { h: [-1, 12], n: [-2, 20.8], b: 2, a: [-6, 29], s: 140, e: 1, o: [9, 25], oe: 1, fg: 1, r: 16 }, { h: [-1, 12.2], n: [-2.4, 21], b: 2, a: [-6.6, 29], s: 144, e: 1, o: [9, 26.6], oe: 1, fg: 1, r: 12 }]));
  clip('yz_dive', [90, 200], { fast: 0.04 }, [{ h: [-4, 12], n: [7, 18], f: [-14, 5], g: [-17, 10], a: [17, 23], l: 14, s: 10, o: [18, 20], of: 1, fg: 1, r: 10 }, { h: [-8, 12], n: [5, 14], b: 1, f: [-20, 10], g: [-22, 15], a: [17, 16], l: 14, s: 10, o: [18, 13], of: 1, fg: 1, r: 14 }]);
  clip('yz_hug', [90, 260, 260], { loop: true, loopFrom: 1, fast: 0.03 }, all({ of: 1, l: 14, s: 84 }, [{ h: [-5, 9], n: [2, 18], b: -1, f: [-6, 0], g: [-14, 0], a: [9, 20], o: [10, 26], r: 0 }, { h: [-6, 6], n: [1, 15], b: -1.6, f: [-3, 0], g: [-14, 0], a: [8, 11], o: [9, 22], r: -26 }, { h: [-6, 6], n: [1.4, 14.6], b: -1.6, f: [-3, 0], g: [-14, 0], a: [8, 10.6], o: [9, 21], r: -16 }]));
  clip('yz_hook', [180, 300, 400], { fast: 0.08 }, null, all({ g: [-6, 0], a: [-9, 13], s: 170, e: 1, of: 1 }, [{ h: [1, 12], n: [4, 21], f: [6, 0], o: [14, 28], oe: 1, r: 14 }, { h: [-2, 9.6], n: [-3, 17.6], b: 1, f: [8, 0], o: [7, 22], oe: 1, r: 8 }, { h: [-3, 9], n: [-5, 16.6], b: 1.4, f: [8, 0], o: [5, 20], oe: 1, r: 12 }]));
  // you stand on something red and have all the time in the world
  clip('yz_stand', [160, 400, 400], { loop: true, loopFrom: 1, fast: 0.06 }, null, all({ h: [0, 11.4], g: [-4, 0], a: [6, 14], s: 118, sb: 1, o: [3.4, 13.4], of: 1 }, [{ n: [-1, 20], f: [6, 5], r: -10 }, { n: [-1.4, 20.2], b: 1, f: [6, 0], r: 8 }, { n: [-1, 20], b: 0.8, f: [6, 0], r: 0 }]));
  clip('yz_yank', [60, 90, 140], { fast: 0.02 }, [{ h: [5, 15], n: [-3, 24], b: 3, f: [13, 6], g: [6, 1], a: [9, 34], s: 60, l: 16, e: 1, o: [12, 31], fg: 1, r: 30 }, { h: [5, 13], n: [-6, 18], b: 2, f: [15, 14], g: [12, 8], a: [6, 32], s: 90, l: 16, e: 1, o: [8, 33], fg: 1, r: 44 }, { h: [4, 9], n: [-8, 9], b: 1, f: [16, 18], g: [14, 12], a: [0, 25], s: 120, l: 16, e: 1, o: [3, 27], fg: 1, r: 50 }]);
  // no. no, no, no
  clip('yz_no', [130, 120, 130, 120], lo(0.05), all({ f: [6, 0], g: [-8, 0], fg: 1, of: 1, l: 0, in: 2, s: 205, e: 1, oe: 1, b: 1 }, [{ h: [-3, 14], n: [-3, 25], a: [12, 30], o: [6, 34], r: -4 }, { h: [-3, 13.6], n: [-3.4, 24.6], a: [8, 33], o: [12, 28], r: 6 }, { h: [-3, 14], n: [-3, 25], a: [13, 28], o: [7, 35], r: -6 }, { h: [-3, 13.6], n: [-2.6, 24.6], a: [7, 34], o: [13, 29], r: 4 }]));
  // hands over where ears would be
  clip('yz_ears', [90, 110, 110], { loop: true, loopFrom: 1, fast: 0.03 }, all({ f: [5, 0], g: [-6, 0], l: 0, in: 2, s: 205, of: 1, e: 1, oe: 1 }, [{ h: [-1, 15], n: [0, 25], a: [6, 30], o: [-6, 31], r: 0 }, { h: [-2, 11], n: [2, 20], b: -2, a: [6, 26.6], o: [-1, 28], r: -34 }, { h: [-2, 10.6], n: [2.6, 19.4], b: -2, a: [6.6, 26], o: [-0.4, 27.4], r: -40 }]));
  clip('yz_clap', [320, 260, 50, 420], { contact: 2, snap: [0, 0.7, 0, 0], fast: 0.12 }, null, all({ l: 0, in: 2, s: 205, of: 1, f: [4, 0], g: [-5, 0] }, [{ h: [-1, 11], n: [-1, 20], a: [3, 14], o: [2, 13], r: -6 }, { h: [-1, 12], n: [-1, 21], b: 1.6, a: [-3, 30], e: 1, o: [12, 14], fg: 1, r: 8 }, { h: [1, 11.6], n: [3, 20], a: [12, 23], o: [12.4, 22], r: -2 }, { h: [0, 11.6], n: [2, 20.4], a: [11, 22], o: [11.4, 21], r: 4 }]));
  // YOUR finger, on HIS mask. He has stopped in the middle of his blow
  clip('yz_touch', [160, 300, 420], { loop: true, loopFrom: 1, fast: 0.08 }, null, all({ f: [5, 0], g: [-6, 1], a: [-9, 14], s: 178, e: 1, of: 1 }, [{ h: [0, 11], n: [1, 20], o: [8, 21], r: 6 }, { h: [2, 13], n: [5, 22], o: [13.6, 28.6], oe: 1, r: 18 }, { h: [2, 13.2], n: [5.2, 22], o: [13.8, 28.8], oe: 1, r: 14 }]));
  clip('yz_still', [80, 500, 500], { loop: true, loopFrom: 1, fast: 0.04 }, all({ f: [7, 0], g: [-9, 0], e: 1 }, [{ h: [1, 14], n: [10, 23], a: [2, 37], s: 120, l: 20, o: [-6, 22], fg: 1, r: -4 }, { h: [0, 14], n: [9, 23], b: -1.4, a: [-2, 36], s: 134, l: 20, o: [-6, 18], r: -2 }, { h: [0, 13.8], n: [9.3, 22.7], b: -1.4, a: [-2, 35.6], s: 136, l: 20, o: [-8, 17], r: -10 }]));
  clip('yz_doze', [420, 380, 360, 300, 500], { fast: 0.16 }, [{ h: [-1, 13.6], n: [4, 23], b: -1, f: [6, 0], g: [-7, 0], a: [2, 14], s: -70, l: 18, o: [-6, 13], r: -20 }, { h: [-4, 8], n: [2, 17], b: -1.6, f: [5, 0], g: [-12, 0], a: [4, 6], s: -20, l: 18, o: [0, 8], r: -38 }, { h: [-7, 4], n: [2, 11], b: -2, f: [3, 0], g: [-15, 0], a: [9, 2], s: 0, l: 18, o: [5, 5], r: -40 }, { h: [-8, 2.6], n: [3, 4.6], b: -0.6, f: [-14, 2], g: [-18, 0], a: [13, 1], s: 0, l: 18, o: [9, 2], of: 1, r: -30 }, { h: [-8, 2.6], n: [3, 3.6], b: -0.4, f: [-15, 1], g: [-19, 0], a: [13, 1], s: 0, l: 18, o: [8, 1.6], of: 1, r: -66 }]);
  // a hand under a drop
  clip('yz_drop', [80, 220, 500], { fast: 0.03 }, [{ h: [-4, 9], n: [6, 14], f: [-10, 3], g: [-15, 5], a: [-6, 20], s: 170, l: 18, o: [16, 12], fg: 1, r: 0 }, { h: [-8, 4], n: [5, 6], b: 1, f: [-19, 2], g: [-21, 6], a: [-6, 13], s: 170, l: 18, o: [18, 2], fg: 1, r: 16 }, { h: [-8, 3], n: [5, 5], b: 1, f: [-20, 1], g: [-21, 3], a: [-6, 11], s: 170, l: 18, o: [18, 1.6], fg: 1, r: 24 }],
    [{ h: [-3, 7], n: [5, 11], f: [-8, 3], g: [-11, 4], a: [-6, 15], s: 172, o: [13, 9], fg: 1, r: 0 }, { h: [-6, 3.4], n: [4, 6], b: 1, f: [-14, 2], g: [-16, 5], a: [-6, 11], s: 172, o: [14, 2], fg: 1, r: 14 }, { h: [-6, 3], n: [4, 5], b: 1, f: [-15, 1], g: [-16, 2], a: [-6, 10], s: 172, o: [14, 1.8], fg: 1, r: 24 }]);
  // a very small stone, thrown from the elbow
  clip('yz_toss', [200, 70, 340], { contact: 1, snap: [0.5, 0, 0], fast: 0.1 }, all({ h: [0, 15.8], f: [5, 0], g: [-6, 0], a: [-12, 22], s: 170, l: 18, e: 1, of: 1 }, [{ n: [-2, 27], b: 1, o: [-5, 34], oe: 1, r: 8 }, { n: [3, 26.6], o: [14, 36], oe: 1, r: 10 }, { n: [4, 26], o: [12, 27], fg: 1, r: 14 }]), all({ h: [0, 11], f: [5, 0], g: [-5, 0], a: [-9, 14], s: 172, e: 1, of: 1 }, [{ n: [-2, 20], b: 1, o: [-4, 24], oe: 1, r: 8 }, { n: [2, 19.6], o: [10, 26], oe: 1, r: 10 }, { n: [3, 19], o: [9, 19], fg: 1, r: 14 }]));

  // ================================================================ brush. Nothing here is smooth: three drawings, dry at the ends
  T.fill = function (g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, M.max(0.5, M.round(w * 2) / 2), M.max(0.5, M.round(h * 2) / 2)); };
  T.seg = function (g, c, x0, y0, x1, y1, w, w1, dry) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i, u, q, b = R.Grit.beat(); for (i = 0; i <= n; i++) { u = i / n; if (dry && R.Grit.h(i >> 1, b, dry * 7) < 0.3) continue; q = w1 === undefined ? w : w + (w1 - w) * u; T.fill(g, c, x0 + (x1 - x0) * u - q / 2, y0 + (y1 - y0) * u - q / 2, q, q); } };
  T.hue = function (x) { return x !== undefined && F.sleeper ? F.sleeper.hue(x) : R.Grit.stain.k > 0.6 ? R.Grit.stain.hue : 0; };      // the flood reaches what stands at world x when it reaches x
  T.hues = function (x) { return R.Grit.stain.HUES[T.hue(x)]; };
  // a long bone quill out of the hide. q: { x, h, a: how it leans, v: how it still rings, y }
  T.quill = function (g, q, ox, fy, t) {
    if (!(q.h > 0.5)) return; var m = T.hues(q.x), i, e, n = 18, W = q.w || 1, px, py, x, y, u, a, w, b = R.Grit.beat(), l = q.h / n;
    for (e = 0; e < 2; e++) for (i = 0, px = q.x - ox, py = fy + 2 + (q.y || 0); i < n; i++, px = x, py = y) {
      u = i / n; a = (q.a || 0) * (0.5 + u) + (q.v || 0) * M.sin(t * 46 - i * 0.7) * 0.16 * u + 0.012 * i * (q.b || 1); w = 4.4 * W * (1 - u * 0.72) + (R.Grit.h(i, b, 3) - 0.5) * 0.8; x = px + M.sin(a) * l; y = py - M.cos(a) * l;
      if (!e) T.seg(g, INK, px, py, x, y, w + 2.4, w + 2); else { T.seg(g, W > 1.5 ? i % 4 === 3 ? 0 : m[u > 0.6 ? 4 : 5] : m[i % 6 === 5 ? 2 : 5], px, py, x, y, w * 0.85); if (R.Grit.h(i, b, 5) > 0.5) T.fill(g, m[3], px + w * 0.15, py - l, 1, l * 0.8); }
    }
    q.tx = px + ox; q.ty = py - fy; if (W > 1.5) T.fold(g, { x: q.x, w: 15, h: M.min(8, q.h * 0.4) }, ox, fy + 4);      // the hide stands up round its foot
  };
  // a fold of the hide, before the bodies. q: { x, w: half as wide, h, lean }
  var SK = null, SW = 130, SH = 96;
  T.skin = function (x) {
    var K = R.Grit.kit; if (!SK) SK = K.sheets(SW, SH, function (x, y, v) {
      var u = x - SW / 2, c = (u * (1 - y * 0.003) + 7 * M.sin(y * 0.05 + 1) + 5 * K.big(4, y, 17) + 400) / 36, f = c - M.floor(c), n = K.st(x * 2 + v * 17, y >> 2) * 0.55 + K.fl(x + v * 31, y + v * 9) * 0.45, e = (f < 0.6 ? M.sin(f / 0.6 * PI / 2) : 1 - (f - 0.6) * 2.9) + (n - 0.5) * 0.75 - y * 0.005;
      if (y < 2.4) return n > 0.3 ? 6 : n > 0.16 ? 3 : 0; if (y < 4) return 0; if (K.md(y + 6 * M.cos(c * PI * 2), 23) < 1.4 && n > 0.3) return 0; return e > 1 ? 4 : e > 0.84 ? 3 : e > 0.4 ? 1 : 0; });
    return SK[M.floor(R.Grit.beat()) % 3].get(T.hue(x));
  };
  T.fold = function (g, q, ox, fy) {
    if (!(q.h > 0.5)) return; var m = T.hues(q.x), t = T.skin(q.x), e = q.e || 1.7 - 0.85 * M.min(1, q.h / q.w), i, u, y, y1 = 0, X = M.round(q.x - ox), W = M.round(q.w);
    for (i = -W; i <= W; i++) {
      u = i / W; y = M.round(q.h * M.pow(M.max(0, 1 - M.pow(M.abs(u - (q.lean || 0) * (1 - u * u)), 1.8)), e) + ((R.Grit.kit.big(i + 90, 4, 6) - 0.5) * M.min(5, q.h * 0.15) + (R.Grit.kit.big(i + W * 7, 9, 19) - 0.5) * 0.24 * q.h) * (1 - u * u)); if (y < 1) { y1 = 0; continue; }
      g.fillStyle = R.Pal.hex[m[0]]; g.fillRect(X + i, fy - y - 1, 1, 1); g.drawImage(t, (SW * 1.5 + i | 0) % SW, 0, 1, M.min(SH, y + 2), X + i, fy - y, 1, y + 2); if (M.abs(y - y1) > 1) { g.fillStyle = R.Pal.hex[m[5]]; g.fillRect(X + i, fy - M.max(y, y1), 1, M.abs(y - y1)); } y1 = y;
    }
  };

  // ================================================================ words of this room
  function Z(n, a, b, c) { var z = F.sleeper; if (z && typeof z[n] === 'function') try { return z[n](a, b, c); } catch (e) { if (typeof console !== 'undefined') console.error('sleeper ' + n + ' ' + e); } }
  T.call = Z;
  T.tw = function (o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e); }; var tw = T.tw;
  T.hush = function (S, v, sec) { tw(S.o, 'hush', v, sec === undefined ? 0.2 : sec); if (v) sfx('silence', 1, 0.8); };
  T.ring = function (S, x, k) { Z('ring', S, x, k); };
  T.shiver = function (k) { Z('shiver', k); };
  T.dent = function (S, x, k) { Z('press', S, x, k); };                                                                    // the hide springs back by itself
  // the one loud thing: a hole of silence is before it, and the ground answers
  T.crack = function (S, x, k) { var q = S.kit; q.hold(0.05 + 0.03 * k); q.shake(2 + 2.4 * k); q.kick(0, 3 * k); sfx('crack', 0.7, 1); sfx('hit', 0.6, 1); T.ring(S, x, k); };
  T.quillnote = function (i, v) { sfx('glass_clink', 0.8 + i * 0.11, v || 0.5); };
  T.pt = function (a, i) { var s = G.stateOf(a); return { x: a.x + (a.flip ? -1 : 1) * s.P[i], y: a.y - s.P[i + 1] }; };      // 11 the sword hand, 16 the other, 2 the neck, 0 the hip, 5 7 the feet
  T.home = function (S, a) { return S.mid + (a === S.P ? -33 : 33); }; var home = T.home;
  T.toe = function (S, a, x, t, back) { S.kit.play(a, 'yz_toe'); a.haste = cl(M.abs(x - a.x) / t / 50, 0.7, 1.7); if (M.abs(x - a.x) > 1) a.flip = (x < a.x) !== !!back; S.kit.go(a, x, t, S.kit.eLin); };
  T.pad = function (n, t, p) { return function* () { for (var i = 0; i < n; i++) { sfx('step', (p || 1.5) + (i & 1) * 0.12, 0.22); yield t / n; } }; };
  T.puff = function (S, x, v) { var k = S.kit; k.puff(x - 9, -70 * v, v > 0.6); k.puff(x + 9, 70 * v, v > 0.6); };
  function fold(S, x, k, sec, e) { S.o.midX = x; tw(S.o, 'foldM', k, sec, e || 'out'); }
  function add(cell, id, who, flags, fn) {
    F.add(ID, cell, id, who, flags, function* (c, A, Lo, d, S) { d = Lo.x >= A.x ? 1 : -1; c.d = d; var o = S.o, set = S.settle; if (S.finish) S.settle = function* () { S.settle = set; S.over = 'p'; };      // after the last blow nobody walks back to his place
      try { yield* T.run(fn(c, A, Lo, d, S, S.kit, o), c, o, A, Lo, S); } finally { if (!(S.finish && o.end)) { tw(o, 'hush', 0, 0.3); } tw(o, 'foldM', 0, 0.3); A.haste = Lo.haste = 1; } });
  }
  // a blow that draws no blood: a finger, a clap
  function dry(c, S, d) { var X = R.Art.fx7, b = X && X.burst; if (b) X.burst = function (kind) { return kind === 'blood' ? true : b.apply(X, arguments); }; try { H.land(c, S, d); } finally { if (b) X.burst = b; } }

  // ================================================================ STRIKE against his FEINT

  // Your cloak is round the blade: the blow makes no sound at all. Both look at where it went in. THEN he goes
  add('S', 'muffled', 'p', '', function* (c, A, L, d, S, k) {
    near(S, 1.25); k.play(A, 'yz_wind'); T.toe(S, L, A.x + d * 58, 0.6); for (var i = 0; i < 3; i++) { sfx('curtain', 1.3 + i * 0.12, 0.3); yield 0.16; } S.fx.front.push(wrapped(A)); yield 0.1;
    k.play(L, 'yz_shush'); k.play(A, 'overback', 0.3, 0, 1); T.hush(S, 1); yield 0.3; k.cut(A, 'slash2', 0.09); k.go(A, L.x - d * 39, 0.09, k.eIn); near(S, 1.5, L.x - d * 16); yield 0.09;
    A.haste = 0.12; k.play(L, 'yz_well', 0.9); k.go(L, L.x + d * 3, 0.1); k.puff(L.x, d * 30, false); sfx('curtain', 0.6, 0.35); yield 0.78;      // nothing. He looks down, he looks at you
    A.haste = 1; H.land(c, S, d); T.crack(S, L.x, 0.7); k.line(L.x - d * 6, -30, L.x + d * 90, -46, 6, 0.2); near(S, 1, L.x + d * 26); k.play(L, 'flung'); k.hop(L, L.x + d * 64, 26, 0.36); L.trail = 0.3; k.play(A, 'stand', 0.2); yield 0.36;
    H.ground(L, k); k.play(L, 'slam', 0, 1); T.dent(S, L.x, 1); T.ring(S, L.x, 1); T.puff(S, L.x, 1); k.shake(3); sfx('land', 0.6); k.play(A, 'yz_freeze'); yield 0.3; k.play(L, 'crouchland', 0.24, 2, 4); k.hop(L, L.x - d * 14, 9, 0.24); yield 0.26;
  });
  function wrapped(a) { return function (g, ox, fy) { var s = G.stateOf(a), h = s.hist, u = h[2] * PI / 180, f = a.flip ? -1 : 1, i, x, y, m = [PR.wood[2], PR.wood[3], PR.wood[4]], b = R.Grit.beat(); if (!h || !h[3]) return; for (i = 3; i < h[3] - 1; i += 1.5) { x = a.x - ox + f * (h[0] + M.cos(u) * i); y = fy + a.y - h[1] - M.sin(u) * i; T.fill(g, INK, x - 3, y - 3, 6, 6); } for (i = 3; i < h[3] - 1; i += 1.5) { x = a.x - ox + f * (h[0] + M.cos(u) * i); y = fy + a.y - h[1] - M.sin(u) * i; T.fill(g, m[(i / 3 | 0) % 3], x - 2, y - 2 + (R.Grit.h(i | 0, b, 2) - 0.5), 4, 4); } }; }

  // He goes into the hide to come up behind you. You hear him pass under your feet, and wait where he will be
  add('S', 'mole', 'p', 'h', function* (c, A, L, d, S, k, o) {
    var x0 = L.x, y = { x: x0, w: 17, h: 0 }, to = A.x - d * 30, t; near(S, 1.1); k.play(L, 'yz_shush'); yield 0.28; S.fx.front.push(function (g, ox, fy) { T.fold(g, y, ox, fy); });
    tw(y, 'h', 15, 0.16); k.play(L, 'crouchland', 0.3, 0, 2); L.sink = true; tw(L, 'y', 44, 0.26, 'in'); sfx('curtain', 0.5, 0.5); yield 0.26; L.hidden = true; k.halt(L); near(S, 1.25, A.x + d * 12);
    k.play(A, 'yz_listen'); tw(y, 'x', A.x + d * 22, 0.42, 'in'); for (t = 0; t < 3; t++) { sfx('stone', 0.5 + t * 0.06, 0.22); yield 0.14; } k.play(A, 'yz_toe', 0.5, 0, 0); k.lift(A, -17, 0.2, k.eIO); tw(y, 'x', to, 0.42, 'lin'); yield 0.3; k.lift(A, 0, 0.16, k.eIn); A.flip = d > 0; k.play(A, 'overback', 0.24, 0, 1); T.hush(S, 1); yield 0.2;      // it lifts you as it goes by
    L.x = L.px = to; L.flip = d < 0; L.hidden = false; L.sink = true; L.y = 26; k.play(L, 'yz_out', 0.6); tw(L, 'y', 5, 0.14, 'out'); tw(y, 'h', 9, 0.14); sfx('leap', 0.9, 0.4); k.go(A, to + d * 36, 0.2); yield 0.42; k.ts(0.4); yield 0.05; k.ts(1);
    k.cut(A, 'axe', 0.07); yield 0.07; S.st.top = 'p'; H.land(c, S, -d); k.halt(L); k.play(L, 'yz_ears', 0.3, 0, 1); tw(L, 'y', 24, 0.07, 'in'); T.crack(S, to, 1); T.puff(S, to, 1); T.dent(S, to, 1); tw(y, 'h', 3, 0.06); near(S, 1, S.mid); yield 0.16;
    tw(L, 'y', 0, 0.12, 'out'); L.sink = false; k.play(L, 'flung', 0.4); L.y = 0; k.hop(L, A.x + d * 52, 78, 0.6); tw(y, 'h', 0, 0.3); k.play(A, 'crouchland', 0.3, 1, 3); yield 0.3; k.play(A, 'yz_freeze'); A.flip = d < 0; yield 0.3; H.ground(L, k); L.flip = d > 0; k.play(L, 'tumble', 0.3); T.puff(S, L.x, 0.7); sfx('land', 0.8, 0.6); k.shake(2); yield 0.2;      // out of the hide like a pip, over your head
  });

  // You come down with both feet. A wave goes through the hide; it takes him up, and you run up the back of it
  add('S', 'surf', 'p', 'h', function* (c, A, L, d, S, k) {
    var y = { x: A.x + d * 10, w: 26, h: 0, lean: -d * 0.12 }, i; S.fx.back.push(function (g, ox, fy) { T.fold(g, y, ox, fy); }); near(S, 1); T.toe(S, L, A.x + d * 72, 0.5); k.play(A, 'leap', 0.1); k.hop(A, A.x + d * 6, 42, 0.44); sfx('leap', 0.9, 0.5); T.hush(S, 1); yield 0.4; k.play(L, 'yz_no'); yield 0.04;
    H.ground(A, k); k.play(A, 'crouchland', 0.2, 1, 3); T.dent(S, A.x, 1, 0.05); T.crack(S, A.x, 0.8); T.puff(S, A.x, 1); y.x = A.x + d * 16; tw(y, 'h', 30, 0.16); tw(y, 'x', L.x, 0.42, 'io'); yield 0.18;
    k.play(A, 'sprint'); k.go(A, L.x - d * 40, 0.3, k.eLin); yield 0.1; k.play(L, 'yz_freeze'); k.lift(L, -30, 0.22, k.eOut); tw(y, 'h', 34, 0.2); sfx('stone', 0.4, 0.6); yield 0.12; k.lift(A, -24, 0.12, k.eOut); yield 0.11;
    k.play(L, 'yz_up'); k.lift(L, -52, 0.24, k.eOut); k.play(A, 'leap', 0.06); k.lift(A, -58, 0.16, k.eOut); near(S, 1.15); yield 0.14; k.play(A, 'overback', 0.2, 1, 1); k.ts(0.35); yield 0.06; k.ts(1); k.cut(A, 'spincut', 0.08); k.go(A, L.x - d * 33, 0.08); yield 0.08;
    H.land(c, S, d); k.slash(L.x - d * 10, L.y - 26, 34, rad(d, 0.3), d, 9, 0.8, 1); k.play(L, 'flung', 0.26); k.go(L, L.x + d * 34, 0.3); tw(L, 'y', 0, 0.28, 'in'); L.trail = 0.3; tw(y, 'h', 0, 0.34); tw(y, 'x', y.x + d * 40, 0.34, 'lin'); k.hop(A, home(S, A) + d * 12, 6, 0.36); A.land = 'crouchland'; yield 0.28; H.ground(L, k); k.play(L, 'slam', 0, 1); T.dent(S, L.x, 0.8); T.ring(S, L.x, 0.6); T.puff(S, L.x, 0.8); sfx('land', 0.5); k.shake(3); yield 0.34;
  });

  // ================================================================ GUARD against his STRIKE. Not a sound

  // He falls on you out of the air. You catch him a finger's width above the ground, carry him off, and sit him down on a quill
  add('G', 'bride', 'p', '', function* (c, A, L, d, S, k) {
    var q = { x: 0, h: 0, a: 0, v: 0 }, x; S.fx.front.push(function (g, ox, fy, t) { T.quill(g, q, ox, fy, t); });
    near(S, 1); k.play(L, 'leap', 0.12); k.hop(L, A.x + d * 24, 46, 0.5); sfx('leap', 0.8, 0.5); yield 0.18; k.play(L, 'air', 0.2); k.play(A, 'yz_open'); T.hush(S, 1); yield 0.3; S.st.top = 'p'; k.halt(L); L.airborne = false; near(S, 1.45, A.x + d * 18); k.play(L, 'yz_held'); tw(L, 'x', A.x + d * 27, 0.06); tw(L, 'y', -13, 0.06, 'in'); k.play(A, 'yz_carry', 0.4, 1, 1); k.shake(0.8); sfx('curtain', 0.7, 0.4); yield 0.44;      // a finger's width
    tw(L, 'y', -24, 0.24, 'out'); near(S, 1.25, A.x + d * 26); k.play(A, 'yz_carry'); x = A.x + d * 24; k.go(A, x, 0.62, k.eLin); tw(L, 'x', x + d * 27, 0.62, 'lin'); yield* T.pad(4, 0.62)(); k.play(A, 'yz_carry', 0.3, 1, 1); tw(L, 'y', 0, 0.22, 'io'); tw(L, 'x', L.x + d * 7, 0.22, 'io'); k.play(L, 'yz_sit'); yield 0.24;
    k.play(A, 'yz_shush'); k.go(A, L.x - d * 40, 0.4, k.eIO); q.x = L.x - d * 5; yield 0.42; tw(q, 'h', 58, 0.09, 'out'); q.v = 1; tw(q, 'v', 0, 0.9); H.land(c, S, d); S.st.top = 'r'; k.play(L, 'yz_up'); k.lift(L, -44, 0.12, k.eOut); sfx('glass_clink', 0.9, 0.9); sfx('string', 1.4, 0.6); T.shiver(0.7); near(S, 1, S.mid); k.shake(2); yield 0.42;
    k.play(L, 'flung', 0.4); k.hop(L, L.x + d * 34, 14, 0.36); tw(q, 'h', 0, 0.5, 'in'); k.play(A, 'stand', 0.3); yield 0.36; k.play(L, 'crouchland', 0.24, 1, 3); T.puff(S, L.x, 0.5); sfx('land', 1, 0.5); yield 0.2;
  });

  // His blade must stop a hair above the hide. He stands there on one leg and shakes. You blow on him
  add('G', 'onebreath', 'p', 'l', function* (c, A, L, d, S, k) {
    var i, w = {}; near(S, 1.1); T.toe(S, L, A.x + d * 72, 0.28); yield 0.26; k.play(L, 'tell_S', 0.16, 1, 3); yield 0.14; k.cut(L, 'strike', 0.09); k.go(L, A.x + d * 62, 0.1, k.eIn); sfx('whoosh_s', 0.7, 0.7); yield 0.05; k.play(A, 'dash', 0.2, 0, 1); A.flip = d < 0; k.go(A, A.x - d * 4, 0.12); yield 0.05;
    k.play(L, 'yz_hair'); k.halt(L); T.hush(S, 1, 0.05); T.puff(S, L.x - d * 40, 0.3); near(S, 1.5, L.x - d * 18); k.play(A, 'yz_freeze'); for (i = 0; i < 4; i++) { tw(L, 'x', L.x + (i & 1 ? -1.5 : 1.5), 0.06); sfx('tick', 1.6 + i * 0.1, 0.25); if (i === 2) k.play(A, 'yz_shush'); yield 0.15; }
    k.go(A, L.x - d * 58, 0.24, k.eIO); k.play(A, 'yz_puff'); near(S, 1.6, L.x - d * 16); sfx('gust', 1.8, 0.25); yield 0.44; w.on = S.st.clock; S.fx.front.push(function (g, ox, fy, t) { var i, u, r, x, y, m = PR.bone; u = (t - w.on) / 0.5; if (u > 1) return; for (i = 0; i < 15; i++) { r = R.Grit.h(i, 1, 5) - 0.5; y = fy - 25 + r * (3 + 30 * u); x = w.x - ox + d * (4 + 46 * M.min(1, u * 2.2) * (0.35 + 0.65 * R.Grit.h(i, 2, 5))); if (R.Grit.h(i, 4, 5) < u) continue; T.seg(g, m[i % 4 ? 5 : 3], x, y, x - d * 15 * (1 - u), y - r * 6, 1.6, 0.5, i + 1); } }); w.x = A.x + d * 8; sfx('gust', 1.2, 0.7); yield 0.12; H.land(c, S, d); L.white = 0; k.go(L, L.x + d * 3, 0.1); k.play(L, 'yz_back', 0.9); yield 0.3; near(S, 1.05, L.x - d * 12); sfx('string', 0.5, 0.4); yield 0.28;      // like a tree
    k.go(L, L.x + d * 6, 0.2); yield 0.12; H.ground(L, k); T.dent(S, L.x + d * 24, 1); T.puff(S, L.x + d * 24, 1); sfx('land', 0.45, 0.8); k.shake(2.4); T.shiver(0.4); k.play(A, 'yz_freeze'); yield 0.3; L.x += d * 22; L.px = L.x; k.play(L, 'crouchland', 0.3, 2, 4); yield 0.2;
  });

  // You do not stop the blow, you lie down under it. The hide gives like a bed, and his own weight takes him over
  add('G', 'mattress', 'p', 'h', function* (c, A, L, d, S, k) {
    var x = A.x; near(S, 1.05); k.play(L, 'dash', 0.3); k.go(L, x + d * 34, 0.26, k.eIn); L.trail = 0.2; yield 0.12; k.play(A, 'yz_under', 0.12, 0, 0); k.cut(L, 'strike', 0.14); yield 0.12; T.hush(S, 1, 0.05); near(S, 1.3, x + d * 8);
    k.play(A, 'yz_under', 0.5, 1, 3); T.dent(S, x - d * 4, 1, 0.3); tw(A, 'y', 6, 0.24, 'out'); A.sink = true; S.st.top = 'r'; k.play(L, 'yz_dive', 0.12); k.go(L, x + d * 20, 0.2, k.eLin); k.lift(L, -42, 0.2, k.eOut); sfx('curtain', 0.5, 0.6); yield 0.2; k.ts(0.45); k.play(L, 'flung', 0.8); k.go(L, x - d * 14, 0.3, k.eLin); k.lift(L, -70, 0.3, k.eOut); near(S, 1); yield 0.3; k.ts(1);      // slow at the top of it
    tw(A, 'y', 0, 0.1); k.go(L, x - d * 62, 0.26, k.eLin); tw(L, 'y', 0, 0.26, 'in'); near(S, 1, x - d * 34); yield 0.25; H.ground(L, k); L.flip = d > 0; S.st.top = 'p'; H.land(c, S, -d); k.play(L, 'slam', 0, 1); T.dent(S, L.x, 1.2, 0.06); T.puff(S, L.x, 1); sfx('land', 0.4, 0.9); sfx('curtain', 0.4, 0.7); k.shake(3); k.kick(0, 5); T.shiver(0.4); A.sink = false; yield 0.2;
    sfx('yank', 0.5, 0.6); k.play(L, 'flung', 0.44); k.hop(L, x + d * 42, 66, 0.52); near(S, 1, S.mid); yield 0.4; k.play(A, 'crouchland', 0.3, 2, 4); yield 0.11; H.ground(L, k); L.flip = d > 0; k.play(L, 'crouchland', 0.24, 1, 3); T.dent(S, L.x, 0.5); T.puff(S, L.x, 0.5); k.play(A, 'yz_shush'); yield 0.24;      // and it gives him back
  });

  // ================================================================ FEINT against his GUARD

  // You lift your sword over a quill, as if you would ring it. He throws himself on it with both arms. You were not going to
  add('F', 'twelve', 'p', '', function* (c, A, L, d, S, k) {
    var q = { x: A.x + d * 26, h: 0, a: 0, v: 0, w: 2.1 }; tw(S.o, 'duck', 1, 0.3); S.fx.back.push(function (g, ox, fy, t) { T.quill(g, q, ox, fy, t); });
    near(S, 1.2); tw(q, 'h', 50, 0.3, 'out'); q.v = 0.5; tw(q, 'v', 0.14, 0.7); q.a = -d * 0.16; sfx('string', 1.6, 0.25); k.play(A, 'yz_toe', 0.3, 0, 0); k.play(L, 'guard', 0.3); yield 0.24; k.play(A, 'yz_bell'); T.hush(S, 1); yield 0.3; k.play(L, 'yz_no'); yield 0.36;
    k.cut(A, 'axe', 0.5); A.haste = 0.5; k.play(L, 'yz_dive', 0.2); k.go(L, q.x + d * 13, 0.22, k.eIn); k.lift(L, -8, 0.12); L.trail = 0.2; near(S, 1.4, q.x); yield 0.2; k.lift(L, 0, 0.06); k.play(L, 'yz_hug'); k.halt(L); L.x = q.x + d * 14; q.a = -d * 0.12; tw(q, 'a', 0, 0.3); k.play(A, 'yz_bell', 0.2, 1, 1); A.haste = 1; sfx('curtain', 1, 0.5); T.puff(S, L.x, 0.3); yield 0.34;      // he has it. It is quiet. He looks up
    k.go(A, q.x - d * 22, 0.2); k.play(A, 'yz_hook', 0.5); sfx('string', 0.6, 0.7); tw(q, 'a', -d * 0.62, 0.42, 'io'); tw(q, 'h', 40, 0.4); tw(L, 'x', q.x + d * 9, 0.4, 'io'); yield 0.36; k.play(L, 'yz_no'); L.t = 0; yield 0.2;      // you bend it to you, with two fingers. And let go
    S.st.top = 'p'; k.play(A, 'yz_shush'); tw(q, 'a', d * 0.7, 0.05, 'in'); yield 0.05; H.land(c, S, d); q.v = 1.4; tw(q, 'v', 0, 1); tw(q, 'a', 0, 0.3, 'out'); tw(S.o, 'duck', 0, 0.8); sfx('glass_clink', 0.9, 1); sfx('string', 1.2, 1); sfx('hit', 0.8, 0.8); T.shiver(0.6); k.shake(3); k.line(L.x, -28, L.x + d * 70, -40, 5, 0.16); near(S, 1, S.mid + d * 10); k.play(L, 'flung', 0.36); L.trail = 0.3; k.hop(L, L.x + d * 52, 28, 0.38); yield 0.38; H.ground(L, k); k.play(L, 'skid', 0.3); k.go(L, L.x + d * 12, 0.26); L.skid = 0.24; k.play(A, 'yz_freeze'); tw(q, 'h', 0, 0.4, 'in'); yield 0.26;
  });

  // Both go away on their toes, in step. You stop: on his scarf. He does not
  add('F', 'instep', 'p', '', function* (c, A, L, d, S, k) {
    var s = { on: 0, x: 0, sag: 9 }, i, x1; S.fx.front.push(function (g, ox, fy) { if (!s.on) return; var n = T.pt(L, 2), x0 = s.x - ox, y0 = fy - 0.5, X = n.x - ox, Y = fy + n.y + 1, j, u, x, y, w, b = R.Grit.beat(); for (j = 0; j < 2; j++) for (i = 0; i <= 40; i++) { u = i / 40; x = x0 + (X - x0) * u; y = M.min(fy, y0 + (Y - y0) * u + M.sin(u * PI) * s.sag + M.sin(u * 11 + b * 2) * 1.3 * M.sin(u * PI)); w = 1.4 + 1.2 * M.abs(M.sin(u * 8 + 1)) + (u < 0.12 ? 1.4 : 0); T.fill(g, j ? PR.cloth[(i * 5 % 11) < 4 ? 2 : i % 7 < 3 ? 3 : 4] : INK, x - (j ? 1 : 2), y - w / 2 - (j ? 0 : 1), j ? 2.5 : 4.5, w + (j ? 0 : 2)); } });
    near(S, 1.15); k.play(L, 'guard', 0.2); k.play(A, 'yz_shush'); yield 0.36; k.play(L, 'yz_shush'); yield 0.3; L.flip = d < 0; T.toe(S, L, L.x + d * 34, 1); T.toe(S, A, A.x + d * 42, 0.8); A.haste = L.haste; near(S, 1.15, S.mid + d * 26); yield* T.pad(5, 0.72)();
    k.halt(A); k.play(A, 'yz_stand'); s.on = 1; s.x = A.x + d * 7; tw(s, 'sag', 2.5, 0.3); T.hush(S, 1, 0.1); sfx('tick', 0.7, 0.7); yield 0.28; k.halt(L); sfx('string', 0.6, 1); sfx('yank', 0.8, 0.6); k.play(L, 'yz_yank', 0.3); k.shake(1.6); k.go(L, L.x - d * 6, 0.16); near(S, 1.35, L.x - d * 12); yield 0.18;      // both his feet are in the air
    S.st.top = 'p'; k.lift(L, -10, 0.08); k.play(A, 'pommel', 0.14, 0, 1); k.ts(0.4); yield 0.06; k.ts(1); s.on = 0; k.cut(A, 'axe', 0.08); k.go(A, L.x - d * 36, 0.08); yield 0.08; L.y = 0; H.land(c, S, d); T.crack(S, L.x, 0.5); k.play(L, 'slam', 0, 1); T.dent(S, L.x, 0.9); T.puff(S, L.x, 0.8); near(S, 1, S.mid + d * 14); yield 0.14;
    k.play(A, 'flip', 0.34, 1, 5); k.hop(A, A.x - d * 34, 14, 0.34); yield 0.34; k.play(A, 'yz_freeze'); yield 0.12; L.flip = d > 0; k.play(L, 'crouchland', 0.3, 2, 4); yield 0.2;
  });

  // ================================================================ the same from both

  // SS: two crossed blades that must not scrape. A hair, and a hair. And then neither can bear it
  add('SS', 'hairbreadth', 'x', '', function* (c, A, L, d, S, k) {
    var m = (A.x + L.x) / 2, i; near(S, 1.2); k.cut(A, 'strike', 0.2); k.cut(L, 'strike', 0.2); k.go(A, m - d * 21, 0.2, k.eIn); k.go(L, m + d * 21, 0.2, k.eIn); yield 0.19; k.play(A, 'lock'); k.play(L, 'lock'); sfx('clang', 1.8, 0.35); k.spark(m, -32, 3, -PI / 2, 2, 60, 23, 22); T.hush(S, 1, 0.05); T.shiver(0.25); near(S, 1.7, m); yield 0.34;
    for (i = 0; i < 4; i++) { k.go(A, A.x - d * 1.6, 0.09, k.eOut); k.go(L, L.x + d * 1.6, 0.09, k.eOut); sfx('glass_clink', 1.8 + i * 0.12, 0.14); k.spark(m, -34 + i, 1, -PI / 2, 1, 40, 23, 22); yield 0.17 - i * 0.012; }
    k.play(A, 'yz_shush'); k.play(L, 'yz_shush'); k.go(A, m - d * 30, 0.3); k.go(L, m + d * 30, 0.3); near(S, 1.2); yield 0.5; k.play(A, 'overback', 0.1, 1, 1); k.play(L, 'overback', 0.1, 1, 1); yield 0.11; k.cut(L, 'strike', 0.13); k.cut(A, 'thrust', 0.08); k.go(A, L.x - d * (A === S.P ? 26 : 40), 0.08, k.eIn); yield 0.08;
    H.land(c, S, d); T.crack(S, L.x, 0.7); near(S, 1); k.play(L, 'launch', 0.3); k.hop(L, L.x + d * 40, 15, 0.32); L.land = 'crouchland'; k.go(A, A.x - d * 6, 0.3); yield 0.34; T.puff(S, L.x, 0.5); k.play(A, 'yz_freeze'); yield 0.3;
  });

  // GG: a bow, a shush, a louder shush. One drop of sweat. Both see it fall
  add('GG', 'sweat', 'x', '', function* (c, A, L, d, S, k) {
    var m = (A.x + L.x) / 2, q = { on: 0, x: m, y: -60, r: 0 }, i, big = A === S.V; S.fx.front.push(function (g, ox, fy) { if (!q.on) return; var x = q.x - ox, y = fy + q.y, w = PR.bone; [1, 1, 2, 3, 4, 5, 5, 5, 4, 2].forEach(function (n, i) { T.fill(g, INK, x - n / 2 - 1, y - 7 + i - 0.5, n + 2, 2); }); [1, 1, 2, 3, 4, 5, 5, 5, 4, 2].forEach(function (n, i) { T.fill(g, w[5], x - n / 2, y - 7 + i, n, 1); }); T.fill(g, w[3], x + 0.5, y + 1, 1.5, 1.5); });
    near(S, 1.2); k.play(A, 'bow', 0.3); k.play(L, 'bow', 0.3); k.go(A, m - d * 34, 0.3, k.eIO); k.go(L, m + d * 34, 0.3, k.eIO); yield 0.36; k.play(A, 'yz_shush'); yield 0.26; k.play(L, 'yz_shush'); sfx('gust', 2, 0.14); yield 0.3; k.play(A, 'yz_shush'); near(S, 1.5, m); yield 0.2;
    T.hush(S, 1); q.on = 1; q.x = m; q.y = -64; sfx('plash', 1.8, 0.2); k.play(A, 'yz_freeze'); k.play(L, 'yz_freeze'); tw(q, 'y', -40, 0.42, 'in'); yield 0.36;
    k.ts(0.5); k.play(A, 'yz_drop', 0.5); k.play(L, 'yz_drop', 0.5); k.go(A, m - d * (big ? 25 : 18), 0.2, k.eIn); k.go(L, m + d * (big ? 26 : 34), 0.24, k.eIn); tw(q, 'y', -4, 0.21, 'in'); near(S, 1.7, m); yield 0.2; k.ts(1); q.y = -5; sfx('plash', 1.3, 0.35); S.st.top = A === S.P ? 'p' : 'r'; yield 0.3;      // it is in the hand
    dry(c, S, d); S.st.fx.burst('dust', L.x, -4, 5, { dir: PI / 2, spread: 2, speed: 0.5 }); q.on = 0; k.play(A, 'uppercut', 0.18, 1, 2); k.go(A, m - d * 6, 0.12); sfx('hit', 1.1, 0.6); near(S, 1.05, S.mid); k.play(L, 'launch', 0.3); k.hop(L, L.x + d * 26, 26, 0.36); yield 0.34; k.play(L, 'yz_sit', 0.3); T.dent(S, L.x, 0.5); T.puff(S, L.x, 0.4); yield 0.24;
  });

  // FF: both throw a little stone behind the other. Both turn round. One of the stones is not behind anybody
  add('FF', 'pebbles', 'x', '', function* (c, A, L, d, S, k) {
    var a = { x: 0, y: 0, on: 0, s: 1 }, b = { x: 0, y: 0, on: 0, s: 1 }, bs = [a, b], t; S.fx.front.push(function (g, ox, fy) { bs.forEach(function (q) { if (!q.on) return; var x = q.x - ox, y = fy + q.y, n; if (q.lx !== undefined) for (n = 1; n < 5; n++) T.fill(g, PR.bone[n < 3 ? 4 : 2], x + (q.lx - x - ox) * n * 0.8, y + (q.ly - q.y) * n * 0.8 - 0.5, 2, 1); q.lx = q.x; q.ly = q.y; T.fill(g, INK, x - 4, y - 2.5, 8, 5); T.fill(g, INK, x - 2.5, y - 4, 5, 8); T.fill(g, PR.bone[5], x - 2.5, y - 2, 4.5, 3.5); T.fill(g, PR.bone[5], x - 1.5, y - 3, 2.5, 1); T.fill(g, PR.bone[3], x - 0.5, y + 0.5, 3, 2); }); });
    near(S, 1.1); k.cut(A, 'yz_toss', 0.24); k.cut(L, 'yz_toss', 0.24); yield 0.24; a.x = A.x + d * 14; b.x = L.x - d * 14; a.y = -44; b.y = -40; a.on = b.on = 1; sfx('whoosh_f', 1.8, 0.3); tw(b, 'x', A.x - d * 34, 0.5, 'lin'); tw(b, 'y', -88, 0.25, 'out'); tw(a, 'y', -150, 0.5, 'out'); tw(a, 'x', L.x - d * 5, 0.9, 'lin'); near(S, 1); yield 0.25; tw(b, 'y', -2, 0.25, 'in'); yield 0.24;
    sfx('stone', 1.6, 0.4); T.puff(S, b.x, 0.2); T.shiver(0.25); T.hush(S, 1); tw(b, 'y', -8, 0.1, 'out'); A.flip = d > 0; k.play(A, 'yz_freeze'); k.play(L, 'yz_poke', 0.3, 0, 1); yield 0.2; b.on = 0; k.play(L, 'yz_shush'); sfx('gust', 2, 0.12); yield 0.12; tw(a, 'y', L === S.V ? -58 : -42, 0.26, 'in'); near(S, 1.3, L.x - d * 12); yield 0.25;      // he laughs without a sound
    L.hurt = 0.09; sfx('stone', 1, 0.9); sfx('tick', 0.6, 0.9); k.hold(0.05); k.play(L, 'stagger', 0.3, 0, 1); tw(a, 'x', L.x - d * 26, 0.24, 'lin'); tw(a, 'y', -70, 0.12, 'out'); A.flip = d < 0; k.play(A, 'dash', 0.14); k.go(A, L.x - d * (A === S.P ? 32 : 44), 0.18, k.eIn); yield 0.17; k.cut(A, 'strike', 0.09); yield 0.09;
    a.on = 0; H.land(c, S, d); T.crack(S, L.x, 0.4); k.line(a.x, -60, L.x + d * 30, -10, 4, 0.14); near(S, 1); k.play(L, 'flung', 0.34); k.hop(L, L.x + d * 38, 20, 0.34); yield 0.34; H.ground(L, k); k.play(L, 'tumble', 0.3); T.puff(S, L.x, 0.5); yield 0.2;
  });

  // ================================================================ the last blow

  // Enough of whispering
  add('S', 'shout', 'p', 'z', function* (c, A, L, d, S, k, o) {
    var i, w = { on: 0 }; T.hush(S, 1, 0.5); near(S, 1.35); k.play(L, 'yz_shush'); k.play(A, 'yz_shush'); yield 0.5; k.play(A, 'stand', 0.3); yield 0.3; k.play(A, 'overback', 0.7, 0, 1); near(S, 1.6, S.mid); yield 0.4; k.play(L, 'yz_no'); k.go(L, L.x + d * 8, 0.5); yield 0.55; k.play(A, 'overback', 0.1, 1, 1); T.shiver(0.2); yield 0.2;
    k.cut(A, 'strike', 0.07); k.go(A, L.x - d * 42, 0.07, k.eIn); yield 0.07; S.P.tint = S.V.tint = INK; w.on = 1; S.fx.back.push(function (g, ox, fy, t) { if (!w.on) return; var x = (A.x + L.x) / 2 - ox, j, a, b = R.Grit.beat(), r; T.fill(g, PR.bone[5], 0, 0, 180, fy); for (j = 0; j < 34; j++) { a = -PI * (j + R.Grit.h(j, b, 1)) / 34; r = 34 + 30 * R.Grit.h(j, b, 2); T.seg(g, INK, x + M.cos(a) * r, fy - 30 + M.sin(a) * r, x + M.cos(a) * (r + 60 + 120 * R.Grit.h(j, b, 3)), fy - 30 + M.sin(a) * (r + 160), 1, 5, 1 + j); } });
    H.land(c, S, d); sfx('final_blow', 0.8); sfx('door_burst', 0.4); sfx('thunder', 0.7); T.ring(S, L.x, 1.6); T.shiver(1); k.shake(8); k.kick(d * 6, 6); k.hold(0.12); k.play(L, 'yz_up'); yield 0.14; w.on = 0; S.P.tint = S.V.tint = 0; i = { ring: 0, rx: 12 * d, p: { x: 90 - d * 14, flip: d < 0, pose: 1 }, r: { x: 90 + d * 14, flip: d > 0, y: 0, pose: 3 } }; tw(i, 'ring', 120, 0.6); tw(i.r, 'y', 34, 0.5, 'out'); tw(i.r, 'x', 90 + d * 34, 0.5, 'lin'); yield* F.sleeper.wide(S, i, 0.5); near(S, 1, L.x + d * 30); k.play(L, 'flung'); L.trail = 0.4; k.hop(L, L.x + d * 44, 46, 0.5); yield 0.5;
    H.ground(L, k); k.play(L, 'slam', 0, 1); T.dent(S, L.x, 1); T.puff(S, L.x, 1); sfx('land', 0.4); k.shake(4); T.hush(S, 1, 0.05); k.play(A, 'yz_freeze'); for (i = 0; i < 4; i++) { T.quillnote(i, 0.3); yield 0.12; }
  });

  // He is in the middle of his blow. You put YOUR finger to HIS mask
  add('G', 'finger', 'p', 'z', function* (c, A, L, d, S, k, o) {
    near(S, 1.1); k.play(L, 'tell_S', 0.3, 0, 3); k.go(L, A.x + d * 44, 0.3); yield 0.28; k.play(L, 'dash', 0.2); k.go(L, A.x + d * 42, 0.12, k.eIn); sfx('whoosh_s', 0.6, 0.6); yield 0.08; T.hush(S, 1, 0.04); k.play(L, 'yz_still'); k.play(A, 'yz_touch', 0.12, 0, 1); near(S, 1.9, A.x + d * 17); k.halt(L); L.x = A.x + d * 47; yield 0.14; k.play(A, 'yz_touch'); yield 1.0;      // that is all
    dry(c, S, d); k.halt(L); L.x = A.x + d * 47; k.play(L, 'yz_doze', 1.1); near(S, 1.4, A.x + d * 20); yield 0.36; k.play(A, 'yz_shush'); sfx('gust', 1.4, 0.2); yield 0.4; near(S, 1.1, S.mid); sfx('curtain', 0.5, 0.4); T.dent(S, L.x, 0.6); yield 0.3; if (o.end === 'wake' && !o.woke) yield* F.sleeper.wake(S, 'r'); else yield 0.3;      // if it has woken, the wave takes him in his sleep
  });

  // You clap your hands. Once
  add('F', 'clap', 'p', 'z', function* (c, A, L, d, S, k, o) {
    near(S, 1.2); k.play(L, 'guard', 0.3); T.toe(S, A, L.x - d * 38, 0.6); yield* T.pad(4, 0.6)(); k.play(A, 'yz_clap'); T.hush(S, 1, 0.3); near(S, 1.7, L.x - d * 18); yield 0.3; k.play(L, 'yz_no'); yield 0.27; A.haste = 1; yield 0.03;
    dry(c, S, d); sfx('crack', 1.1, 1); sfx('door_burst', 1.3, 0.6); T.ring(S, A.x + d * 16, 1.2); T.shiver(1); k.ring(A.x + d * 16, -31, 30, 1, 0.2, 23, 4); k.ring(A.x + d * 16, -31, 70, 1, 0.36, 23, 3); k.shake(5); k.play(L, 'yz_ears'); k.go(L, L.x + d * 14, 0.2); yield 0.5; for (var i = 0; i < 3; i++) { T.quillnote(i, 0.35); yield 0.1; } near(S, 1.15, L.x + d * 10); k.play(L, 'yz_plank', 0.9); L.flip = d < 0; k.play(A, 'yz_freeze'); yield 0.66; T.dent(S, L.x + d * 20, 1); T.puff(S, L.x + d * 20, 1); sfx('land', 0.4); k.shake(3); yield 0.45;
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
