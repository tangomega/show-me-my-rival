// SHOW ME MY RIVAL 2.0 - the Kiln: he is beaten and kneels at his own anvil, and you do one of three things. Coroutines on the stage S (R.Fort.on).
//   kneel   he lifts his hammer once more, and it lifts him: it flies over the anvil and stands on its head before you. He goes down, a hand on the anvil, his mask beside it. Over it the great hammer
//   wait    the great hammer comes down its chain, a link at a time. He does not look up
//   break   red.    Your sword nails his sleeve to the anvil, his own hammer does the rest. The fire goes flat and the red comes out of the coals
//   letup   gold.   The chain gives. You wedge the great hammer with your sword and haul him out by the scarf; it hits nothing. He sits down at the fire, his back to you
//   betray  violet. You lay the end of the shaft in the fire and hold it out to him. He takes it. The fire goes out
// What is drawn here besides the bodies (his hammer out of his hands, your sword, his fingers, the scarf you pull) hangs on st.behind and st.front: hang(S).
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.stain || !R.Grit.kit || !R.Rig7.BODY.forge) return;
  var M = Math, PI = M.PI, RAD = PI / 180, F = R.Fort, H = F.H, ST = R.Grit.stain, G = R.Rig7, K = R.Grit.kit, PR = R.Pal.R7, INK = PR.night[0], E = PR.ember, P7 = G.POSE.player, HIS = G.BODY.forge.over, AX = 90, KX = 122;
  var FIRE = [E[1], E[2], E[3], E[4], PR.gold[5]];
  function sfx(n, p, v) { H.sfx(n, p, v); }
  function hush(sec) { try { R.Audio.sfx('silence', { sec: sec }); } catch (e) { /* no sound is not a fault */ } }
  function music(n, s) { try { R.Audio.music(n, s); } catch (e) { /* the same */ } }
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e || 'io'); }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }

  // ================================================================ bodies that only this file needs
  function his(n, dur, o, list) { o.quiet = true; G.clip(n, dur, o); HIS[n] = o.asis ? list : list.map(cross); }
  function cross(p) { return mix(p, { a: p.o, o: p.a, e: p.oe, oe: p.e }); }      // it is his FAR hand that lies on the anvil, so that nothing is before the mask. In the lists below a is that hand all the same
  function yours(n, dur, o, list) { o.quiet = true; G.clip(n, dur, o); P7[n] = list.map(function (p) { return mix({ l: 0, in: 1, s: 205 }, p); }); }
  // he, on both knees at the anvil. a: the hand that lies on it, 21 before him, o: the other
  var KN = { h: [-6, 11], n: [8, 25.4], b: -2.4, f: [-19, 0], g: [-23, 0], a: [21, 17], e: 1, o: [7, 3], oe: -1, of: 1, r: -34, q: [2, 0], y: 0, l: 0, s: 160, u: [0, 6] };
  function kn(p) { return mix(KN, p); }
  his('kd_lose', [150, 170, 150, 240], { fast: 0.06 }, [      // it has gone out of his hands, over the anvil; he looks after it, and there is nothing to hold him up
    kn({ h: [-2, 20], n: [6, 39], b: -1, f: [11, 0], g: [-11, 0], a: [20, 40], o: [18, 37], of: 1, r: 6 }), kn({ h: [-3, 18], n: [7, 36], b: -1.6, f: [9, 0], g: [-12, 0], a: [23, 31], o: [20, 28], r: 0 }),
    kn({ h: [-5, 13], n: [6, 32], b: -1, f: [-6, 0], g: [-18, 0], a: [20, 24], o: [14, 20], r: 6 }), kn({ n: [5, 28.6], a: [20, 20], o: [15, 9], r: -4 })]);
  his('kd_fall', [120, 140, 260], { fast: 0.05 }, [kn({ n: [9, 23], b: -3.4, r: -50 }), kn({ n: [7.6, 26], b: -2, r: -34 }), kn({})]);
  his('kd_lay', [1100, 900, 1100, 900], { loop: true, fast: 0.24 }, [kn({}), kn({ n: [7.6, 26.4], b: -2, r: -34 }), kn({}), kn({ n: [8.2, 25], b: -2.8, r: -42 })]);
  his('kd_flinch', [90, 200, 400], { fast: 0.04 }, [kn({ n: [9.4, 23], b: -3.6, r: -54 }), kn({ n: [9, 23.6], b: -3.2, r: -50 }), kn({})]);
  // break: nailed. He pulls, he pulls, he looks up at what is coming, and he turns the mask away
  his('kd_nailed', [70, 260], { fast: 0.03 }, [kn({ h: [-8, 12], n: [1, 30], b: 1, r: 22, o: [16, 26], fg: 1 }), kn({ h: [-8, 12], n: [2, 29], r: 8, o: [18, 20], fg: 1 })]);
  his('kd_tug', [150, 130, 170, 150, 130, 260], { fast: 0.06, loop: true }, [kn({ h: [-9, 11], n: [-1, 28.6], b: 1, r: 6, o: [19, 18] }), kn({ h: [-11, 11], n: [-5, 28.6], b: 2, r: 16, o: [19, 18] }), kn({ h: [-8, 11], n: [2, 28], r: -4, o: [19, 18] }), kn({ h: [-10, 11], n: [-3, 28.6], b: 1.4, r: 10, o: [19, 18] }), kn({ h: [-11.6, 11], n: [-6, 28.4], b: 2, r: 20, o: [19, 18] }), kn({ h: [-8, 11], n: [1, 28.4], r: 0, o: [19, 18] })]);
  his('kd_await', [240, 500], { fast: 0.14 }, [kn({ h: [-8, 11], n: [2, 29.6], r: 26, o: [12, 5] }), kn({ h: [-9, 11], n: [0, 28.6], b: -1, r: -16, y: -50, t: -30, o: [9, 5] })]);
  his('kd_crushed', [60, 200, 260, 300], { fast: 0.02, snap: [0.3, 0, 0, 0] }, [kn({ h: [-6, 11], n: [4, 31], b: 3, r: 44, o: [6, 34], oe: 1, fg: 1, a: [21, 14] }), kn({ h: [-7, 11], n: [5, 27], b: -1, r: 20, o: [10, 25], fg: 1, a: [21, 14] }), kn({ n: [8, 22.6], b: -3.4, r: -52, o: [19, 17], a: [20, 14] }), kn({ n: [7, 24], b: -3, r: -44, o: [18, 16], a: [18, 15] })]);
  his('kd_nurse', [300, 700, 800], { loop: true, loopFrom: 1, fast: 0.3 }, [kn({ h: [-8, 10.6], n: [0, 26.6], b: -3, a: [9, 14], o: [10, 13], e: -1, oe: -1, r: -40 }), kn({ h: [-8.4, 10.4], n: [1.6, 25], b: -3.6, a: [8, 12.6], o: [9, 12], e: -1, oe: -1, r: -50 }), kn({ h: [-8.4, 10.4], n: [0.6, 26], b: -3.2, a: [8, 13.4], o: [9, 13], e: -1, oe: -1, r: -44 })]);
  // letup: he hears the chain and only shuts himself; he sees you; hauled out backwards, on his seat; and at the fire
  his('kd_shut', [160, 600], { fast: 0.08 }, [kn({ n: [9, 23.6], b: -3.4, r: -52 }), kn({ n: [9.6, 22.6], b: -3.8, r: -56, a: [19, 17] })]);
  his('kd_see', [200, 700], { fast: 0.12 }, [kn({ n: [7, 27], b: -1.4, r: 0 }), kn({ n: [5.6, 28.4], b: -0.6, r: 26, o: [15, 8] })]);
  his('kd_hauled', [90, 160, 160, 400], { asis: true, fast: 0.06 }, [kn({ h: [-8, 11], n: [-6, 30], b: 2.6, r: 26, a: [18, 30], o: [16, 36], e: 1, oe: 1, fg: 2, f: [-8, 0], g: [-16, 0] }), kn({ h: [-7, 9], n: [-15, 26.6], b: 2, r: 20, a: [10, 34], o: [6, 38], e: 1, oe: 1, fg: 2, f: [9, 1], g: [3, 0] }),
    kn({ h: [-5, 7.6], n: [-14, 25], b: 1.4, r: 14, a: [8, 26], o: [4, 30], e: 1, oe: 1, fg: 2, f: [15, 2], g: [10, 0] }), kn({ h: [-4, 7.4], n: [-12, 25.6], b: 0.6, r: 4, a: [-20, 3.6], o: [-10, 4], e: -1, f: [16, 0], g: [12, 0] })]);
  his('kd_seat', [800, 700], { asis: true, loop: true, fast: 0.2 }, [kn({ h: [-4, 7.4], n: [-12, 25.6], b: 0.4, r: -2, a: [-20, 3.6], o: [-10, 4], e: -1, f: [16, 0], g: [12, 0] }), kn({ h: [-4, 7.4], n: [-11.6, 26.4], b: 0.8, r: 2, a: [-20, 3.6], o: [-10, 4], e: -1, f: [16, 0], g: [12, 0] })]);
  his('kd_shy', [80, 300], { asis: true, fast: 0.03 }, [kn({ h: [-6, 7.6], n: [-17, 23], b: 2, r: 30, a: [2, 30], o: [4, 33], e: 1, oe: 1, fg: 2, f: [17, 7], g: [12, 4] }), kn({ h: [-5, 7.4], n: [-14, 24.6], b: 1, r: 8, a: [-18, 4], o: [6, 24], e: -1, oe: 1, f: [16, 2], g: [12, 0] })]);
  his('kd_turn', [260, 900], { asis: true, fast: 0.2 }, [kn({ h: [-4, 7.4], n: [-10, 26.6], b: 0, r: 4, y: 40, t: 40, a: [-18, 4], o: [6, 12], f: [15, 0], g: [11, 0] }), kn({ h: [-4, 7.4], n: [-9, 27], b: 0, r: 2, y: 80, t: 70, a: [-17, 4], o: [6, 12], f: [15, 0], g: [11, 0] })]);
  var SIT = kn({ h: [-2, 7.4], n: [1.6, 26.6], b: -1.6, f: [13, 0], g: [9, 0], a: [13, 14], o: [18, 17], of: 1, oe: -1, e: -1, r: -10, y: 74 });
  his('kd_sit', [320, 420, 1000, 1000], { asis: true, loop: true, loopFrom: 2, fast: 0.3 }, [mix(SIT, { h: [-1, 11], n: [7, 27], f: [6, 0], g: [-12, 0], a: [16, 4], o: [16, 6], y: 40, r: -20 }), mix(SIT, { n: [3, 25], b: -2.4, r: -22 }), SIT, mix(SIT, { n: [1.8, 27.2], b: -1.2, r: -6, o: [18, 18] })]);
  // betray: he looks up, he cannot believe it, he opens his hand
  his('kd_raise', [340, 460, 420], { fast: 0.2 }, [kn({ n: [6, 28], b: -1.2, r: -6, a: [18, 17] }), kn({ n: [4, 29.4], b: -0.4, r: 16, a: [13, 19], of: 1 }), kn({ n: [5, 29], b: -0.8, r: 8, a: [17, 22], fg: 2, o: [13, 9] })]);
  his('kd_take', [160, 400], { fast: 0.12 }, [kn({ n: [6, 28.4], b: -1, r: 4, a: [19.4, 23.4], o: [13, 10] }), kn({ n: [6, 28.2], b: -1.2, r: 0, a: [19.4, 23.4], o: [14, 14] })]);
  his('kd_burn', [60, 220, 160, 160, 160], { fast: 0.02, snap: [0.3, 0, 0, 0, 0] }, [kn({ h: [-8, 11], n: [-4, 30], b: 3.4, r: 46, a: [19, 25], o: [2, 38], oe: 1, fg: 1 }), kn({ h: [-9, 11], n: [-6, 29], b: 2.6, r: 36, a: [18, 25], o: [13, 25], fg: 0 }), kn({ h: [-8, 11], n: [-3, 28.6], b: 1, r: 20, a: [18, 24], o: [15, 24] }), kn({ h: [-9, 11], n: [-6, 28.6], b: 2, r: 30, a: [17, 25], o: [14, 25] }), kn({ h: [-8, 11], n: [-1, 27.4], b: -1, r: 0, a: [16, 22], o: [13, 21] })]);
  his('kd_closed', [260, 800, 700], { loop: true, loopFrom: 1, fast: 0.24 }, [kn({ h: [-8, 10.6], n: [2, 26], b: -2.6, r: -34, a: [14, 17], o: [9, 15], e: -1 }), kn({ h: [-8, 10.6], n: [2, 26.6], b: -2.4, r: -26, a: [14, 17.4], o: [9, 15], e: -1 }), kn({ h: [-8, 10.6], n: [2.6, 25.8], b: -2.8, r: -32, a: [14, 16.8], o: [9.4, 14.4], e: -1 })]);
  his('kd_ask', [300, 900], { fast: 0.24 }, [kn({ h: [-8, 10.8], n: [1, 28], b: -1, r: -4, a: [15, 18], o: [10, 13], e: -1 }), kn({ h: [-8, 10.8], n: [0, 29], b: -0.4, r: 16, a: [16, 19], o: [10, 12], e: -1 })]);

  // you. Where a hammer is carried, a is the hand it hangs from (Q.iron.hold)
  yours('kd_pin', [110, 90, 60, 500], { contact: 2, snap: [0.3, 0.5, 0, 0], fast: 0.05 }, [
    { h: [-1, 9], n: [-2, 17.6], b: 1, f: [4, 1], g: [-4, 0], a: [3, 26], s: -76, l: 17, o: [2, 27.4], of: 1, r: 6 }, { h: [-0.6, 11.6], n: [0, 20.6], b: 1, f: [3, 0], g: [-4, 1], a: [5, 28.6], s: -76, l: 17, o: [4, 30], of: 1, r: -10 },
    { h: [-0.4, 8.6], n: [3.6, 16.6], b: -1, f: [4.4, 0], g: [-6, 0], a: [8, 14.4], s: -68, l: 17, o: [7.4, 16], of: 1, r: -30 }, { h: [-0.6, 9], n: [3, 17], b: -0.8, f: [4.4, 0], g: [-6, 0], a: [8, 14.4], s: -68, l: 17, o: [7.4, 16], of: 1, r: -22 }]);
  yours('kd_grip', [160, 200], { fast: 0.08 }, [{ h: [0, 11], n: [2, 19.6], b: -0.4, f: [4, 0], g: [-5, 0], a: [6, 22], o: [6, 18.6], of: 1, r: 0 }, { h: [-3, 10], n: [-1.6, 18.6], b: 0.6, f: [4, 0], g: [-6, 0], a: [6, 21.4], o: [6, 18], of: 1, r: 6 }]);
  yours('kd_tug', [200, 170, 240], { fast: 0.06 }, [{ h: [-7, 8], n: [-7, 16.6], b: 1.6, f: [3, 0], g: [-8, 0], a: [4, 19.4], o: [4.6, 16], of: 1, r: 20 }, { h: [-4, 9.6], n: [-2.6, 18], b: 0, f: [4, 0], g: [-6, 0], a: [5.4, 21], o: [5.6, 17.6], of: 1, r: 0 }, { h: [-9, 7], n: [-10, 15], b: 2, f: [2, 0], g: [-10, 0], a: [2, 17], o: [3, 14], of: 1, r: 26 }]);
  yours('kd_heave', [240, 220, 240, 300], { fast: 0.1 }, [
    { h: [-6, 7.6], n: [-3, 15.4], b: -0.6, f: [3, 0], g: [-9, 0], a: [4, 10], o: [7, 8.6], of: 1, r: -12 }, { h: [-4, 9.6], n: [-4.4, 18.2], b: 1, f: [4, 0], g: [-7, 0], a: [5, 18.6], o: [8, 19], of: 1, r: 4 },
    { h: [-1, 11.4], n: [-2.6, 20.4], b: 1.4, f: [4, 0], g: [-6, 0], a: [0, 29.4], e: 1, o: [0.4, 31.6], oe: 1, of: 1, r: 10 }, { h: [0.6, 11], n: [-3.6, 19.2], b: 2.2, f: [5, 0], g: [-6, 0], a: [-5, 29], e: 1, o: [-6, 31], oe: 1, of: 1, r: 14 }]);
  yours('kd_totter', [170, 170], { fast: 0.06, loop: true }, [{ h: [-0.4, 10.6], n: [-5, 18.8], b: 2.4, f: [3, 0], g: [-8, 1.6], a: [-6, 28.4], e: 1, o: [-7, 30.4], oe: 1, of: 1, r: 18 }, { h: [0.6, 11], n: [-3.4, 19.4], b: 2, f: [4, 1.4], g: [-6, 0], a: [-4.6, 29], e: 1, o: [-5.6, 31], oe: 1, of: 1, r: 12 }]);
  yours('kd_smash', [60, 60, 70, 700], { contact: 2, snap: [0.2, 0, 0, 0], fast: 0.03 }, [
    { h: [1, 12], n: [-1, 21], b: 1.6, f: [5, 1], g: [-6, 1], a: [-2, 31], e: 1, o: [-1, 33], oe: 1, of: 1, r: 8 }, { h: [3, 12], n: [4, 21], b: 0, f: [7, 2], g: [-6, 3], a: [7, 28], e: 1, o: [9, 28.6], oe: 1, of: 1, r: -6 },
    { h: [3.4, 9], n: [8, 16.4], b: -1.2, f: [8, 0], g: [-8, 0], a: [12, 13.4], o: [15, 13.6], of: 1, r: -26 }, { h: [3, 8.8], n: [7.4, 16], b: -1.2, f: [8, 0], g: [-8, 0], a: [12, 13.4], o: [15, 13.6], of: 1, r: -34 }]);
  function lay(n, src, over_) { var d = G.EXTRA[src]; yours(n, d.dur.slice(), { loop: d.loop, even: d.even, feet: d.feet, fast: 0.16, go: d.go || [0, 0] }, P7[src].map(function (p) { return mix(p, over_(p)); })); }
  lay('kd_walk', 'walk', function (p) { return { l: 0, in: 1, a: p.a }; }); lay('kd_stand', 'stand', function () { return { a: [-3, 9.4], o: [3.6, 9.6], l: 0, in: 1 }; });
  lay('kd_carry', 'walk', function () { return { l: 0, in: 2, a: [8, 13], o: [4, 14], of: 1 }; });
  yours('kd_brace', [90, 300, 260, 300], { loop: true, loopFrom: 1, fast: 0.04 }, [{ h: [-2, 7], n: [3, 14.6], b: -1.4, f: [2, 0], g: [-7, 0], a: [9, 5.4], o: [9, 9], of: 1, r: -20 }, { h: [-2.4, 8], n: [2.6, 16], b: -1, f: [2, 0], g: [-7, 0], a: [9, 5.4], o: [9, 9.4], of: 1, r: -6 }, { h: [-2.4, 7.4], n: [3, 15.2], b: -1.2, f: [2, 0], g: [-7, 0], a: [9, 5.4], o: [9, 9.4], of: 1, r: -14 }, { h: [-2.4, 7.8], n: [2.6, 15.8], b: -1, f: [2, 0], g: [-7, 0], a: [9, 5.4], o: [9, 9.4], of: 1, r: 4 }]);
  yours('kd_grab', [90, 160, 170, 240], { fast: 0.05 }, [{ h: [1, 9], n: [5, 17], b: -0.4, f: [5, 0], g: [-5, 0], a: [13, 17], o: [13, 14.6], of: 1, r: -6 }, { h: [-4, 8.6], n: [-3, 17], b: 0.8, f: [5, 0], g: [-6, 0], a: [8, 16], o: [9.6, 14.6], of: 1, r: 8 }, { h: [-8, 7], n: [-10, 15], b: 1.6, f: [4, 0], g: [-9, 0], a: [1, 15], o: [3, 14], of: 1, r: 18 }, { h: [-10, 5.6], n: [-14, 13], b: 2, f: [3, 1], g: [-9, 0], a: [-4, 14], o: [-2, 13], of: 1, r: 24 }]);
  yours('kd_seat', [140, 700], { fast: 0.06 }, [{ h: [-6, 4], n: [-10, 12], b: 1, f: [6, 3], g: [4, 1], a: [-14, 2], o: [-6, 3], r: 14 }, { h: [-5, 3.4], n: [-7, 12.4], b: 0.4, f: [6, 0], g: [3, 0], a: [-13, 1.4], o: [-5, 1.6], r: 0 }]);
  yours('kd_feed', [260, 700], { fast: 0.14 }, [{ h: [-3, 8], n: [1, 16], b: -1, f: [4, 0], g: [-8, 0], a: [8, 8], o: [4, 9], of: 1, r: -16, in: 2 }, { h: [-3, 6.6], n: [2, 14.2], b: -1.2, f: [4, 0], g: [-9, 0], a: [9, 5.4], o: [4.4, 6], of: 1, r: -22, in: 2 }]);
  yours('kd_peek', [200, 500], { fast: 0.12 }, [{ h: [-3, 6.6], n: [2, 14.4], b: -1.1, f: [4, 0], g: [-9, 0], a: [9, 5.4], o: [4.4, 6], of: 1, r: 4, in: 2 }, { h: [-3, 6.6], n: [1.8, 14.6], b: -1, f: [4, 0], g: [-9, 0], a: [9, 5.4], o: [4.4, 6], of: 1, r: 12, in: 2 }]);
  yours('kd_offer', [300, 700], { fast: 0.16 }, [{ h: [-0.6, 11], n: [1.6, 19.8], b: -0.4, f: [4, 0], g: [-4, 0], a: [8, 13], o: [4, 14], of: 1, r: 0, in: 2 }, { h: [0, 10.8], n: [2.6, 19.4], b: -0.6, f: [5, 0], g: [-4, 0], a: [9, 13.4], o: [5, 14.2], of: 1, r: -4, in: 2 }]);
  yours('kd_letgo', [130, 400], { fast: 0.06 }, [{ h: [-2, 11], n: [-1.6, 19.8], b: 0.4, f: [4, 0], g: [-5, 0], a: [7, 15], o: [6, 17], fg: 1, r: 4, in: 2 }, { h: [-1, 11.2], n: [0, 20.2], b: 0, f: [3, 0], g: [-4, 0], a: [2, 10], o: [4, 10], r: -10, in: 2 }]);

  // ================================================================ what is drawn besides the bodies
  function rig(a) { return G.stateOf(a); }
  function pt(a, i) { var s = rig(a); return { x: a.x + (a.flip ? -1 : 1) * s.P[i], y: -a.y + s.P[i + 1] }; }      // y UP here. 11 the near hand, 16 the far one, 2 the neck
  function dens() { var q = R.Lens7.state(); return q.gl && !q.dead && q.sw > 0 ? 180 / q.sw : 1; }
  var D = 1;
  function fill(g, c, x, y, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * D) / D, M.round(y * D) / D, M.max(1, M.round(w * D)) / D, M.max(1, M.round(q * D)) / D); }
  function seg(g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)) * D)), i; for (i = 0; i <= n; i++) fill(g, c, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w); }
  // his hammer by itself, the same as in his hands: x, y the middle of the head (y up), a from the butt to the head. hot: how much of the butt glows, 0..1
  var LEN = 36;
  function iron(g, q, ox, fy) {
    var e = 1 / D, m = ST.ramp(), c = M.cos(q.a), s = M.sin(q.a), bx = q.x - c * LEN, by = q.y - s * LEN, x0 = M.min(q.x - 14, bx - 3), x1 = M.max(q.x + 14, bx + 3), y0 = M.min(q.y - 14, by - 3), y1 = M.max(q.y + 14, by + 3), X, Y, u, v, au, av, k, run, rx, t = M.floor(R.Grit.beat()) * 29, lit = c < 0 ? 1 : -1, hot = 14 * q.hot;
    var F_ = ST.hue && ST.k > 0.04 ? [ST.HUES[ST.hue][2], ST.HUES[ST.hue][3], ST.HUES[ST.hue][4], ST.HUES[ST.hue][5], ST.HUES[ST.hue][6]] : FIRE;
    x0 = M.floor((x0 - ox) * D); x1 = M.ceil((x1 - ox) * D); y0 = M.floor(-y1 * D); y1 = M.ceil(-M.max(-1, M.min(q.y - 14, by - 3)) * D);
    for (Y = y0; Y <= y1; Y++) {
      run = 0; for (X = x0; X <= x1 + 1; X++) {
        k = 0; if (X <= x1) {
          u = ((X + 0.5) * e + ox - q.x) * c + (-(Y + 0.5) * e - q.y) * s; v = -((X + 0.5) * e + ox - q.x) * s + (-(Y + 0.5) * e - q.y) * c; au = M.abs(u); av = M.abs(v);
          if (au < 6.8 && av < 11.4 && au + av < 16.6) { rx = K.st(X + t, Y + 40); k = au > 6 || av > 10.6 || au + av > 15.8 ? INK : av > 6.6 && av < 7.6 ? m[1] : (au > 4.8 ? u * s : av > 9.4 ? v * c : 0) > 0.5 ? m[6] : (au > 4.8 ? -u * s : av > 9.4 ? -v * c : 0) > 0.5 ? m[2] : rx > 0.9 ? m[2] : rx > 0.62 ? m[3] : m[4]; }
          else if (u < -6 && u > -LEN - 0.4 && av < 2.4) { rx = u + LEN; if (hot > 0 && rx < hot) k = av < 1.5 ? (rx < hot * 0.4 ? F_[4] : rx < hot * 0.7 ? F_[3] : F_[2]) : F_[rx < hot * 0.6 ? 2 : 1]; else k = av > 1.5 ? INK : v * lit > 0.2 ? m[4] : m[3]; if (rx < 2.6 && !(hot > 0) && av < 2) k = m[5]; if (u > -9.6) k = av < 1.8 ? m[2] : INK; }
        }
        if (k !== run) { if (run) { g.fillStyle = R.Pal.hex[run]; g.fillRect(rx0 * e, fy + Y * e, (X - rx0) * e, e); } run = k; rx0 = X; }
      }
    }
  }
  var rx0 = 0;
  function carried(S, q) { var p, c, s; if (!q || !q.hold) return; p = pt(S.P, 11); c = M.cos(q.a); s = M.sin(q.a); q.x = p.x + c * q.d; q.y = M.max(q.y0 === undefined ? 6.6 : q.y0, p.y + s * q.d); }
  function sword(g, q, ox, fy) { var m = ST.ramp(), c = M.cos(q.a), s = -M.sin(q.a), x = q.x - ox, y = fy - q.y, i, n = 12, b = q.bow || 0, x0 = x, y0 = y, x1, y1; for (i = 1; i <= n; i++) { x1 = x + c * 25 * i / n + M.sin(i / n * PI) * b * s; y1 = y + s * 25 * i / n - M.sin(i / n * PI) * b * c; seg(g, INK, x0, y0, x1, y1, 3.4); x0 = x1; y0 = y1; } x0 = x; y0 = y; for (i = 1; i <= n; i++) { x1 = x + c * 25 * i / n + M.sin(i / n * PI) * b * s; y1 = y + s * 25 * i / n - M.sin(i / n * PI) * b * c; seg(g, i % 5 === 4 ? m[4] : m[6], x0, y0, x1, y1, 1.6); x0 = x1; y0 = y1; } seg(g, INK, x, y, x - c * 7, y - s * 7, 3); seg(g, m[3], x, y, x - c * 7, y - s * 7, 1.4); seg(g, m[5], x - s * 3.4, y + c * 3.4, x + s * 3.4, y - c * 3.4, 1.4); }
  // white fingers, so that at any size you see what the hand does. open 1 flat and spread, 0 a fist. dir: where they point
  function hand(g, x, y, dir, open, c0, c1) { var i, j, a, L; x -= 0; seg(g, INK, x, y, x + M.cos(dir) * 2, y - M.sin(dir) * 2, 6.4); if (open < 0.3) { seg(g, c0, x - 1.4, y, x + 1.4, y, 4.4); for (i = 0; i < 4; i++) fill(g, i & 1 ? c0 : c1, x - 2.6 + i * 1.4, y - 2, 1, 3.6); return; } for (j = 0; j < 2; j++) for (i = 0; i < 4; i++) { a = dir + (i - 1.5) * 0.34 * open; L = 3 + 4.6 * open - M.abs(i - 1.4) * 0.7; seg(g, j ? c1 : INK, x, y, x + M.cos(a) * L, y - M.sin(a) * L, j ? 1.2 : 2.8); } seg(g, c0, x - M.cos(dir), y + M.sin(dir), x + M.cos(dir) * 1.6, y - M.sin(dir) * 1.6, 3.8); }

  // The colour on the wall: this wall is nearly black, so what a deed pours over it is laid on in broad dry strokes of its own, out of the mouth of the fire and up.
  var S0 = null, WASH = {}, WW = 300, WH = 340;
  function wash(hue, v) {
    var c = WASH[hue * 3 + v], g, d, u, X, Y, x, y, r, a, i, w, b, s, n, m; if (c) return c; c = WASH[hue * 3 + v] = document.createElement('canvas'); c.width = WW; c.height = WH; g = c.getContext('2d'); d = g.createImageData(WW, WH); u = new Uint32Array(d.data.buffer);
    m = ST.HUES[hue].map(function (q) { q = R.Pal.rgb[q]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; });
    for (Y = 0; Y < WH; Y++) for (X = 0; X < WW; X++) {
      x = X - WW / 2; y = WH - Y; r = M.sqrt(x * x + y * y); if (r < 70 + (K.big(X, Y, 7) - 0.5) * 12) continue; s = K.st(X + v * 23, Y + v * 31); a = M.atan2(y, x) / PI * 15 + (K.big(X, Y, 30) - 0.5) * 1.6; i = M.floor(a); w = a - i; if (w < 0.1) continue;
      n = 90 + K.h(i, 1, 71) * 250; b = 1 - (r - 60) / n; if (b < 0) continue; if (s < 0.28 + (1 - b) * 0.42) continue; u[Y * WW + X] = m[b > 0.66 ? (s > 0.86 ? 5 : 4) : b > 0.3 ? (s > 0.94 ? 4 : 3) : 2];
    }
    g.putImageData(d, 0, 0); return c;
  }
  function pour(g, Q, ox, fy) {
    var u = Q.wash, c, v, z, y, x = AX - ox, i, w; if (!(u > 0) || !ST.hue) return; c = wash(ST.hue, M.floor(R.Grit.beat()) % 3); g.save(); if (u < 1) { K.torn(g, ST.x - ox, fy + ST.y, u * 340 / D); g.clip(); }
    v = S0.o.great; z = (1 - v) / D + v; y = fy - 132 / D * (1 - v) - 15 * v; g.beginPath(); g.rect(x - 300, fy - 500, 600, 520);      // the great hammer and its chain hang before the wall: they are left out
    for (i = 0; i < 4; i++) { w = [21, 21, 18, 11][i]; g.rect(x - w * z - 1, y - [6, 25, 29, 34][i] * z, w * 2 * z + 2, [7, 19, 4, 5][i] * z); } g.rect(x - 2.6 / D, fy - 500, 5.2 / D, y - 34 * z - fy + 500); g.clip('evenodd');
    g.imageSmoothingEnabled = false; g.drawImage(c, M.round(x * D - WW / 2) / D, fy - WH / D, WW / D, WH / D); g.restore();
  }
  function hang(S) {
    var st = S.st, Q = S.kd; if (Q && st.behind === Q.b) return Q;
    Q = S.kd = { iron: null, sword: null, gy: null, hand: null, scarf: 0, flow: null, wash: 0, t: st.clock };
    Q.b = st.behind = function (g, ox, fy) { D = dens(); back(S, Q, g, ox, fy); }; st.front = function (g, ox, fy) { D = dens(); front(S, Q, g, ox, fy); }; return Q;
  }
  function back(S, Q, g, ox, fy) {
    var q, i, k, t = S.st.clock, m, w, u, y;
    if (Q.gy !== null) { u = 132 / D; S.o.great = (u - Q.gy) / (u - 15); }                                  // its face is so many units over the floor, whatever the eye does
    if ((q = Q.flow)) {                                               // out of the mouth and over the floor, in broken strokes, wider and wider
      u = cl((t - q.t) / q.sec); u = 1 - (1 - u) * (1 - u); m = ST.HUES[q.hue]; for (i = 0; i < 18; i++) { y = 1 + i * i * 0.16; w = (34 + (q.w + i * 5) * u) * (0.45 + 0.55 * K.h(i, 4, 61)); k = (K.h(i, 5, 61) - 0.5) * 30 * u; fill(g, m[2 + (K.h(i, 6, 61) * 3 | 0)], q.x + k - w - ox, fy + y, w * 2 * cl(u * 3), i % 3 ? 1 : 2); if (i < 8) fill(g, m[5], q.x + k - w * 0.3 - ox, fy + y, w * 0.5, 0.6); }
    }
    S0 = S; pour(g, Q, ox, fy);
    if (Q.iron && Q.iron.under) { carried(S, Q.iron); iron(g, Q.iron, ox, fy); }
    if (Q.sword && Q.sword.under) sword(g, Q.sword, ox, fy);
  }
  function front(S, Q, g, ox, fy) {
    var q, p, w, i, n, t = S.st.clock, dt = M.min(0.05, M.max(0, t - Q.t)), m, x, y; Q.t = t;
    if ((q = Q.sword) && !q.under) { if (q.vy !== undefined) { q.vy -= 420 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt; if (q.vy < 0 && q.y < q.y1) { q.y = q.y1; q.a = q.a1; q.vy = undefined; sfx('clang', 1.4, 0.7); S.kit.spark(q.x, -2, 8, -PI / 2, 2, 130, 23, 20); } } sword(g, q, ox, fy); }
    if ((q = Q.hand) && !S.V.hidden) { p = pt(S.V, 16); m = q.hue ? ST.HUES[q.hue] : null; w = pt(S.V, 2); x = w.x - p.x; y = w.y - 7 - p.y; n = M.sqrt(x * x + y * y) || 1; x /= n; y /= n; seg(g, INK, p.x - ox, fy - p.y, p.x + x * 9 - ox, fy - p.y - y * 9, 6); seg(g, PR.steel[1], p.x + x * 2 - ox, fy - p.y, p.x + x * 9 - ox, fy - p.y - y * 9, 3); seg(g, PR.bone[4], p.x + x * 2 - y * 2.6 - ox, fy - p.y - 2.6 * x, p.x + x * 9 - y * 2.6 - ox, fy - p.y - y * 9 - 2.6 * x, 0.8); hand(g, p.x - ox, fy - p.y, q.dir === undefined ? PI : q.dir, q.open, m ? m[5] : PR.bone[4], m ? m[6] : PR.bone[5]); }
    if (Q.scarf) {                                                    // the scarf from his neck to your two hands, tight
      p = pt(S.V, 2); w = pt(S.P, 11); for (n = 0; n < 2; n++) for (i = 0; i < 14; i++) { x = p.x + (w.x - p.x) * i / 13; y = p.y - 2 + (w.y - p.y + 2) * i / 13 - M.sin(i / 13 * PI) * (1.4 + M.sin(t * 40) * 0.8); if (n) fill(g, PR.cloth[i % 4 === 3 ? 3 : 4], x - ox - 2, fy - y - 1.2, 4, 2.4); else fill(g, INK, x - ox - 2.6, fy - y - 2.2, 5.2, 4.4); }
    }
    if ((q = Q.iron) && !q.under) { if (q.fly) { q.t += dt; w = cl(q.t / q.sec); q.x = q.x0 + (q.x1 - q.x0) * w; q.y = q.y00 + (q.y1 - q.y00) * w + M.sin(w * PI) * q.h; q.a = q.a0 + (q.a1 - q.a0) * w; if (w >= 1) q.fly = false; } carried(S, q); iron(g, q, ox, fy); if (q.hold) { p = pt(S.P, 11); w = pt(S.P, 16); fill(g, PR.bone[4], p.x - ox - 1.4, fy - p.y - 1.4, 2.8, 2.8); fill(g, PR.bone[3], w.x - ox - 1.4, fy - w.y - 1.4, 2.8, 2.8); } }
  }
  // the colour comes out of one point and goes as far as it is told (1: the whole picture)
  function dye(deed, x, y, k, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', k, sec, 'out'); }
  function eye(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 4; }
  function jump(S, z, x) { H.jump(S, z, x); }
  function start(S) { var k = S.kit; S.busy = true; S.pace = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; S.P.free = S.V.free = true; k.halt(S.P); k.halt(S.V); S.P.y = S.V.y = 0; S.P.airborne = S.V.airborne = false; }
  function walk(S, a, x, sp, name) { var t = M.abs(x - a.x) / sp; S.kit.play(a, name || 'walk'); a.haste = sp / (a === S.P ? 40 : 24); a.flip = x < a.x; S.kit.go(a, x, t, S.kit.eLin); return t; }
  function rest(q, x, y, a, sec, e) { q.hold = false; tw(q, 'x', x, sec, e || 'in'); tw(q, 'y', y, sec, e || 'in'); tw(q, 'a', a, sec, e || 'in'); }
  function link(S, v) { sfx('clank', 0.7 + M.random() * 0.2, 0.4 * v); sfx('string', 0.45, 0.3 * v); S.kit.spark(AX, -96, 3, PI / 2, 1.4, 90, 22, 20); }
  // a new fight has his hammer in his hands again, and no scene of this one
  function clean() { R.Art.smithBare7 = false; }

  // ================================================================ he goes down
  function* kneel(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, A = o.anvil, SM = R.Art.smith7, Q, t, h, lying = V.down || /tumble|slam|death|sink|launch/.test(V.clip); k.reset(); start(S); clean(); S.kd = null; S.st.behind = S.st.front = null; Q = hang(S); ST.set('', 0); ST.k = 0; SM.heat = 0;
    P.hidden = V.hidden = false; A.gone = false; tw(A, 'x', AX, 0.4); tw(A, 'y', 0, 0.3); tw(A, 'tip', 0, 0.3); tw(A, 'hot', 0, 0.8); tw(o, 'fire', 0.5, 0.8); tw(o, 'coals', M.min(o.coals, 0.2), 1.5); tw(o, 'mist', 0, 1);
    if (o.greatOn === false) { o.greatOn = true; o.great = -0.6; } tw(o, 'great', 0, 0.9);
    // up again, on the hammer
    if (lying) { k.play(V, 'kneel', 0.4); yield 0.42; } P.flip = P.x > V.x; t = M.min(0.85, M.max(0.4, M.abs(P.x - 40) / 90)); k.play(P, 'dash', 0.14); k.go(P, 40, t, k.eIO); eye(S, 1.24, 88, 5);
    t = M.max(0.3, M.min(0.9, M.abs(V.x - KX) / 60)); if (M.abs(V.x - KX) > 5) walk(S, V, KX, M.abs(V.x - KX) / t, 'smithWalk'); else if (lying) k.play(V, 'rise', t); sfx('step', 0.45, 0.8); yield t * 0.6; sfx('step', 0.42, 0.8); yield t * 0.4; k.halt(V); V.x = V.px = KX; V.flip = true; k.play(P, 'guard', 0.2, 0, 1); P.flip = false;
    // once more over his head. It goes; he does not
    k.play(V, 'smithHeavy', 0.62, 1, 3); SM.heat = 0.5; sfx('hunt_breath', 0.5, 0.6); sfx('shove', 0.5, 0.7); yield 0.56; h = R.Art.smithHead7(V); R.Art.smithBare7 = true; SM.heat = 0; Q.iron = { x: V.x - h[0], y: h[1], a: 60 * RAD, hot: 0, fly: true, t: 0, sec: 0.44, x0: V.x - h[0], y00: h[1], x1: 58, y1: 6.6, h: 20, a0: 60 * RAD, a1: 274 * RAD }; k.play(V, 'kd_lose'); sfx('whoosh_s', 0.4); 
    yield 0.2; k.play(P, 'dash', 0.12); k.hop(P, 30, 8, 0.24); yield 0.24;
    k.ring(58, 0, 40, 0.22, 0.4, 21, 4); k.hit.dust(58, 0, 0.7); k.spark(58, -3, 16, -PI / 2, 2.2, 230, 22, 20); k.shake(5); k.kick(0, 5); k.hold(0.06); sfx('land', 0.5); sfx('clang', 0.45, 0.9); if (S.jolt) S.jolt(0.7); k.play(P, 'land', 0.2); P.y = 0;
    for (t = o.fallen.length - 1; t >= 0; t--) if (o.fallen[t].x > 14 && o.fallen[t].x < 150) { k.spark(o.fallen[t].x, -8, 6, -PI / 2, 2, 150, 22, 20); H.stone(S, o.fallen[t].x, -14, 5, o.fallen[t].x < 58 ? -1 : 1); sfx('clank', 1.2 - t * 0.1, 0.5); R.KilnRoom.pull(S, o.fallen[t]); }      // the blades that stood in the floor fall over: from here on there is only this
    yield 0.2;
    // and so he comes down where everything he made has lain
    k.play(V, 'kd_fall'); Q.hand = { open: 1 }; k.shake(3); k.puff(V.x + 12, 50, true); k.puff(V.x - 6, -50, true); sfx('land', 0.6, 0.8); sfx('clang', 0.8, 0.5); tw(o, 'fire', 0.42, 1.1); yield 0.45; k.play(V, 'kd_lay'); k.play(P, 'stand'); eye(S, 1.34, 82, 2.6); yield 0.35;
    // what hangs over it has noticed
    for (t = 1; t < 3; t++) { link(S, 1); tw(o, 'great', t * 0.05, 0.12, 'out'); k.shake(0.5); yield 0.2; } S.kdT = 0; S.kdN = 0; yield 0.2;
  }
  // while you read: near, his mask; he tries to get up on the one hand and it does not carry him; far, the great hammer comes three links lower; your point comes up. Then it only waits
  var ACT = [
    [0.1, function (S) { eye(S, 1.9, 104, 1.6); }],
    [1.5, function (S) { S.kit.play(S.V, 'kd_see', 0.7); sfx('hunt_breath', 0.5, 0.5); sfx('stone', 0.6, 0.3); tw(S.V, 'y', -4, 0.7); }],
    [2.4, function (S) { tw(S.V, 'y', 0, 0.12, 'in'); S.kit.play(S.V, 'kd_fall'); S.V.next = 'kd_lay'; S.V.nextT = 0.5; }],
    [2.52, function (S) { var k = S.kit; k.shake(4); k.kick(0, 4); k.puff(S.V.x + 8, 50, true); k.puff(S.V.x - 8, -50, true); sfx('land', 0.55, 0.9); sfx('clang', 0.7, 0.5); if (S.flare) S.flare(0.5, 0.5); k.spark(104, -15, 9, -PI / 2, 2, 140, 22, 20); }],
    [3.5, function (S) { jump(S, 1, 88); }],
    [3.8, function (S) { fall3(S, 0.2); }], [4.4, function (S) { fall3(S, 0.26); }], [5.1, function (S) { fall3(S, 0.33); S.kit.play(S.V, 'kd_flinch'); S.V.next = 'kd_lay'; S.V.nextT = 0.66; }],
    [6.1, function (S) { eye(S, 1.34, 82, 2.6); S.kit.play(S.P, 'tell_S', 0.5, 0, 1); sfx('draw', 0.8, 0.4); }],
    [7.4, function (S) { S.kit.play(S.P, 'stand', 0.4); sfx('step', 0.7, 0.4); }]];
  function fall3(S, v) { tw(S.o, 'great', v, 0.1, 'in'); link(S, 1.3); S.kit.shake(2.4); if (S.jolt) S.jolt(0.8); S.kit.burst('ash', AX, -90, 5, PI / 2, 1.4, 1); }
  function wait(S, dt) {
    var Q = S.kd, t0 = S.kdT || 0, i; S.kdT = t0 + dt; for (i = 0; i < ACT.length; i++) if (ACT[i][0] > t0 && ACT[i][0] <= S.kdT) ACT[i][1](S);
    if (S.kdT < 9.4) return; S.kdT = 8; S.kdN = (S.kdN || 0) + 1; link(S, 0.4); if (S.flare) S.flare(0.3, 0.6); S.kit.burst('ember', AX, -20, 5, -PI / 2, 1.2, 1.2); if (S.kdN % 2 && Q) { S.kit.play(S.V, 'kd_flinch'); S.V.next = 'kd_lay'; S.V.nextT = 0.66; }
  }

  // ================================================================ BREAK: red
  function* breaks(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q, q, i; start(S); Q = hang(S); S.st.top = 'p'; q = Q.iron;
    // over his hammer, on to the anvil, and the sword goes down through the sleeve
    eye(S, 1.3, 88, 6); k.play(P, 'dash', 0.12); k.go(P, 42, 0.14, k.eIn); yield 0.14; k.play(P, 'leap', 0.14); k.hop(P, 84, 30, 0.34, -15); P.airborne = true; sfx('leap', 1, 0.7); q.under = true; yield 0.2; k.cut(P, 'kd_pin', 0.15); yield 0.15;
    k.halt(P); P.x = P.px = 84; P.y = -15; P.airborne = false; sfx('cut_big', 0.9, 0.7); sfx('clang', 1.1, 0.8); k.spark(104, -15, 14, -PI / 2, 2.4, 220, 23, 21); k.shake(3); k.kick(1, 4); k.hold(0.07); k.play(V, 'kd_nailed'); sfx('hit', 0.6, 0.5); yield 0.34;
    // you leave it there. He pulls; it holds
    Q.sword = { x: 94.6, y: 35.4, a: -68 * RAD, bow: 0 }; k.play(P, 'flip', 0.36); k.hop(P, 47, 12, 0.36); sfx('whoosh_f', 0.8, 0.5); k.play(V, 'kd_tug'); yield 0.2; for (i = 0; i < 2; i++) { sfx('clank', 1.2 - i * 0.2, 0.5); tw(Q.sword, 'bow', 2.4, 0.08, 'out'); k.spark(104, -15, 3, -PI / 2, 1, 80, 22, 20); yield 0.09; tw(Q.sword, 'bow', 0, 0.12, 'io'); yield 0.09; }
    // his hammer. It does not want to be yours either
    P.y = 0; P.flip = false; q.under = false; k.play(P, 'kd_grip'); k.go(P, 47, 0.08); sfx('grit', 1, 0.5); yield 0.24; eye(S, 1.24, 78, 4); q.hold = true; q.d = 25; q.a = -84 * RAD; k.play(P, 'kd_tug'); tw(q, 'a', -68 * RAD, 0.3); sfx('shove', 0.6, 0.6); yield 0.2; sfx('hunt_breath', 1.3, 0.4); yield 0.2; tw(q, 'a', -52 * RAD, 0.2); k.go(P, 42, 0.24, k.eOut); sfx('stone', 0.6, 0.8); k.spark(60, -2, 8, 0, 1, 120, 22, 20); k.shake(1.4); yield 0.24;
    k.play(P, 'kd_heave', 0.86); k.play(V, 'kd_await', 1.1); tw(q, 'a', -30 * RAD, 0.22); yield 0.22; tw(q, 'a', 28 * RAD, 0.22, 'in'); sfx('shove', 0.8, 0.5); yield 0.22; tw(q, 'a', 96 * RAD, 0.22, 'lin'); yield 0.2; tw(q, 'a', 134 * RAD, 0.26, 'out'); sfx('whoosh_s', 0.5, 0.5); yield 0.2;
    // it stands over you, and for a moment it is not certain which way
    k.play(P, 'kd_totter'); k.go(P, 33, 0.42, k.eIO); sfx('step', 0.6, 0.6); eye(S, 1.1, 80, 3); hush(0.7); music(null, 0.3); tw(q, 'a', 142 * RAD, 0.3); yield 0.2; sfx('step', 0.7, 0.6); yield 0.3; k.go(P, 40, 0.18, k.eIn); yield 0.12;
    k.cut(P, 'kd_smash', 0.17); k.hop(P, 58.6, 9, 0.17); tw(q, 'a', 78 * RAD, 0.09, 'in'); sfx('whoosh_s', 0.36, 1); yield 0.09; tw(q, 'a', 7 * RAD, 0.08, 'lin'); yield 0.08;
    k.halt(P); P.y = 0; P.airborne = false; P.x = P.px = 58.6; q.a = 7 * RAD; q.y0 = 0; Q.hand = null; Q.sword.a = -96 * RAD; Q.sword.vx = 60; Q.sword.vy = 190; Q.sword.va = -13; Q.sword.y1 = 23; Q.sword.a1 = -76 * RAD; k.play(V, 'kd_crushed'); V.white = 40; V.hurt = 0.2; tw(o.anvil, 'split', M.min(1, (o.anvil.split || 0) + 0.7), 0.1, 'out');
    k.hold(0.2); k.shake(9); k.kick(4, 9); k.punch(0.08); k.ring(98, -15, 60, 1, 0.24, 23, 5); k.spark(98, -15, 30, -PI / 2, 2.8, 330, 23, 21); H.stone(S, 98, -12, 10, 1); H.stone(S, 92, -12, 8, -1); k.hit.dust(98, 0, 1); if (S.jolt) S.jolt(1); sfx('final_blow', 0.7, 0.8); sfx('guard_break', 0.45); sfx('clang', 0.4); sfx('land', 0.4); dye('break', 98, -14, 0.05, 0.3); yield 0.5;
    // the fire lies down; what was red in it comes out over the floor
    eye(S, 1.18, 88, 2); tw(o, 'fire', 0.02, 0.6); sfx('gust', 0.4, 0.8); sfx('ember', 0.5, 0.7); yield 0.35; Q.flow = { hue: 1, x: AX, w: 80, sec: 2.6, t: S.st.clock }; ST.x = AX; ST.y = -8; tw(ST, 'k', 0.32, 1.4); tw(o, 'fire', 0.5, 2.4, 'in'); k.play(V, 'kd_nurse'); yield 0.55;
    k.play(P, 'kd_letgo'); rest(q, 98, 23, 37 * RAD, 0.22); yield 0.2; sfx('clank', 0.6, 0.8); k.shake(1.4); k.play(P, 'kd_stand'); yield 0.5; tw(ST, 'k', 1, 1.9); tw(Q, 'wash', 1, 2, 'io'); sfx('step', 0.6, 0.5); walk(S, P, 37, 18, 'kd_walk'); eye(S, 1.1, 86, 1.4); yield 0.6; sfx('step', 0.66, 0.4); yield 0.55; k.play(P, 'kd_stand'); P.flip = true; yield 0.75; ST.set('break', 1);
  }

  // ================================================================ LETUP: gold
  function* letup(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q, i, s; start(S); Q = hang(S); S.st.top = 'p'; Q.iron.under = true;
    // a link opens. He hears it, and makes himself small
    eye(S, 1, 88, 5); Q.gy = (132 / dens()) * (1 - o.great) + 15 * o.great; tw(Q, 'gy', 88, 0.3); link(S, 1.4); sfx('crack', 0.7, 0.8); k.shake(1.6); k.play(P, 'guard', 0.14, 0, 1); yield 0.2; k.play(V, 'kd_shut'); sfx('string', 0.35, 0.8); k.spark(AX, -122, 12, PI / 2, 2, 160, 23, 21); yield 0.24;
    k.play(P, 'dash', 0.12); k.go(P, 44, 0.12, k.eIn); sfx('crack', 0.5); yield 0.1; k.play(P, 'leap', 0.16); k.hop(P, 82, 16, 0.26, -15); sfx('leap', 1, 0.8); tw(Q, 'gy', 47.5, 0.28, 'in'); sfx('whoosh_s', 0.32, 1); yield 0.26;
    // under it, on the anvil, with one sword
    k.halt(P); P.x = P.px = 82; P.y = -15; P.airborne = false; P.flip = false; k.play(P, 'kd_brace'); s = Q.sword = { x: 94.4, y: 22, a: PI / 2, bow: 5 }; Q.gy = 47; tw(s, 'bow', 1.6, 0.25, 'out'); k.hold(0.16); k.shake(8); k.kick(0, 9); k.ring(94, -47, 44, 1, 0.22, 23, 5); k.spark(94, -47, 26, PI / 2, 3, 280, 23, 21); k.spark(94, -15, 10, -PI / 2, 2.6, 160, 23, 21); sfx('big_bell', 0.6, 0.9); sfx('clang', 0.5); sfx('land', 0.45); if (S.jolt) S.jolt(0.9); dye('letup', 94, -40, 0.05, 0.4); H.stone(S, 80, -80, 6, -1); H.stone(S, 104, -80, 6, 1); yield 0.34;
    eye(S, 1.3, 98, 5); k.play(V, 'kd_see'); for (i = 0; i < 3; i++) { sfx('string', 0.5 - i * 0.06, 0.6); tw(s, 'bow', 2 + i * 1.2, 0.1, 'out'); tw(Q, 'gy', 46.4 - i * 0.9, 0.1, 'out'); k.shake(1.2); k.spark(94, -46, 5, PI / 2, 2, 110, 22, 20); yield 0.24; }
    // off the anvil, over him, both hands in his scarf
    k.play(P, 'flip', 0.38); k.hop(P, 152, 22, 0.38); sfx('leap', 0.9, 0.8); eye(S, 1.14, 112, 5); yield 0.38; P.y = 0; P.flip = true; k.play(P, 'kd_grab', 0.7); Q.scarf = 1; sfx('yank', 0.8); tw(s, 'bow', 7, 0.6); tw(Q, 'gy', 41, 0.6); yield 0.14;
    k.play(V, 'kd_hauled', 0.62); Q.hand = null; k.go(V, 146, 0.52, k.eIO); k.go(P, 176, 0.52, k.eIO); sfx('shove', 0.7, 0.9); sfx('clank', 0.5, 0.6); for (i = 0; i < 4; i++) { k.puff(V.x + 4, -40, true); k.shake(1); yield 0.12; }
    // and it goes
    Q.scarf = 0; s.bow = 0; s.vx = 74; s.vy = 215; s.va = -12.4; s.y1 = 23; s.a1 = -80 * RAD; tw(Q, 'gy', 15, 0.09, 'in'); sfx('draw', 1.4, 0.9); k.play(P, 'kd_seat'); yield 0.09;
    k.play(V, 'kd_shy'); tw(o.anvil, 'split', 1, 0.12, 'out'); tw(Q, 'gy', 7, 0.12, 'out'); k.hold(0.16); k.shake(10); k.kick(0, 11); k.ring(AX, 0, 90, 0.24, 0.45, 23, 5); k.spark(AX, -14, 34, -PI / 2, 3, 340, 22, 20); k.hit.slabs(AX, 0, 1.2); k.hit.dust(AX, 0, 1.2); if (S.jolt) S.jolt(1); if (S.flare) S.flare(0.8, 0.8); sfx('door_burst', 0.45); sfx('big_bell', 0.45); sfx('slam', 0.5); sfx('land', 0.35); hush(1.4); music(null, 0.2); yield 0.55;
    // nobody was there. He looks at the place, and then round at you
    k.play(V, 'kd_seat'); eye(S, 1.2, 126, 2); yield 0.55; k.play(V, 'kd_turn'); yield 0.75;
    // the chain takes it up again, slowly; it is only iron. He turns to the fire
    tw(Q, 'gy', 150, 2.8, 'io'); sfx('string', 0.6, 0.3); tw(o, 'fire', 0.8, 2.4); ST.x = AX; ST.y = -10; tw(ST, 'k', 0.2, 2, 'io'); k.play(V, 'kd_sit'); k.go(V, 128, 0.7, k.eIO); sfx('step', 0.5, 0.4); yield 0.45; k.play(P, 'rise', 0.5); yield 0.5; k.play(P, 'kd_stand'); music('bonfire', 2); eye(S, 1.1, 112, 1.4); yield 0.35;
    // your sword is yours again. He does not look round
    if (s.vy !== undefined) yield 0.2; walk(S, P, s.x + 9, 30, 'kd_walk'); P.flip = true; yield M.max(0.1, M.abs(P.x - s.x - 9) / 30); P.flip = true; k.play(P, 'kd_grip', 0.2); tw(ST, 'k', 1, 2.2, 'io'); tw(Q, 'wash', 1, 2, 'io'); yield 0.24; Q.sword = null; k.play(P, 'sheathe7', 0.9, 1, 4); sfx('sheathe', 1, 0.6); yield 1.5; ST.set('letup', 1);
  }

  // ================================================================ BETRAY: violet
  function* betray(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q, q, i; start(S); Q = hang(S); S.st.top = 'p'; q = Q.iron; tw(o, 'great', 0, 1.6); sfx('string', 0.6, 0.3);
    // the sword goes away; you take his hammer, low, and lay the end of it where it is hottest
    k.play(P, 'sheathe7', 0.6, 0, 4); sfx('sheathe', 1.1, 0.6); eye(S, 1.34, 76, 4); yield 0.6; k.play(P, 'kd_carry'); k.go(P, 47, 0.3, k.eIO); yield 0.26; k.play(P, 'kd_grip'); sfx('clank', 0.8, 0.5); yield 0.2; k.play(P, 'kd_feed'); k.go(P, 46, 0.4, k.eIO); q.a = 274 * RAD; rest(q, 47, 8.4, 184 * RAD, 0.4, 'io'); sfx('stone', 0.8, 0.5); yield 0.42;
    q.hold = true; q.d = 10.6; q.y0 = 6.6; sfx('ember', 0.8, 0.8); tw(o, 'fire', 0.75, 0.7); if (S.flare) S.flare(0.35, 0.5); k.spark(82, -5, 8, -PI / 2, 1.8, 90, 22, 20); yield 0.35; tw(q, 'hot', 1, 0.9, 'in'); k.play(P, 'kd_peek'); yield 0.5; sfx('ember', 1.1, 0.6); k.spark(82, -5, 6, -PI / 2, 1.8, 90, 22, 20); yield 0.45;
    // over the anvil, the handle first, as one gives a thing back
    k.play(P, 'kd_offer'); tw(q, 'a', 188 * RAD, 0.4); k.go(P, 64, 0.6, k.eIO); tw(o, 'fire', 0.5, 1); sfx('step', 0.7, 0.5); eye(S, 1.44, 90, 3); yield 0.3; sfx('step', 0.76, 0.4); k.play(V, 'kd_raise'); Q.hand = { open: 0.7, dir: PI }; yield 0.95; tw(Q.hand, 'open', 1, 0.3); yield 0.4;
    // he believes you
    k.play(V, 'kd_take'); hush(0.5); music(null, 0.2); yield 0.16; Q.hand.open = 0; sfx('hit', 1.3, 0.2); yield 0.42;
    Q.hand.hue = 3; k.play(V, 'kd_burn'); V.white = 40; V.hurt = 0.2; k.hold(0.18); k.shake(5); k.kick(4, 0); k.punch(0.08); dye('betray', 102, -23, 0.12, 0.35); k.ring(102, -23, 40, 1, 0.3, 28, 4); k.spark(102, -23, 22, -PI / 2, 5, 230, 28, 23); k.burst('ash', 102, -26, 14, -PI / 2, 1.6, 1.4); sfx('hit', 0.45); sfx('ember', 0.4, 1); sfx('gust', 1.4, 0.8); sfx('deathblow', 0.7, 0.6); o.mist = 0.5; tw(o, 'mist', 0, 2.4); tw(o, 'fire', 0.12, 0.35, 'out'); yield 0.3;
    // you let go; he cannot
    k.play(P, 'kd_letgo'); k.go(P, 58, 0.3, k.eOut); rest(q, 62, 6.8, 199.4 * RAD, 0.24); q.hot = 0.6; tw(q, 'hot', 0, 1.5); yield 0.24; sfx('clang', 0.5, 0.9); sfx('land', 0.6, 0.7); k.shake(3); k.puff(62, -40, true); yield 0.35;
    eye(S, 1.24, 92, 2); k.play(V, 'kd_closed'); k.play(P, 'kd_stand'); tw(o, 'fire', 0, 1.2); sfx('candle_out', 0.5, 0.9); Q.flow = { hue: 3, x: 106, w: 60, sec: 3, t: S.st.clock }; tw(ST, 'k', 0.36, 1.2); yield 1; music('bonfire', 2.5); tw(o, 'fire', 0.4, 2, 'in');
    // it does not open again. He holds it out to you, as if you could
    k.play(V, 'kd_ask'); tw(ST, 'k', 1, 2, 'io'); tw(Q, 'wash', 1, 2, 'io'); yield 1; sfx('step', 0.6, 0.5); walk(S, P, 36, 20, 'walk'); eye(S, 1.12, 88, 1.4); yield 0.55; sfx('step', 0.66, 0.4); k.play(V, 'kd_closed'); yield 0.55; k.play(P, 'stand'); P.flip = true; yield 0.7; ST.set('betray', 1);
  }

  F.on('kiln', { kneel: kneel, wait: wait, break: breaks, letup: letup, betray: betray, ready: clean });
})(globalThis.RIVAL = globalThis.RIVAL || {});
