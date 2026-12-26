// SHOW ME MY RIVAL 2.0 - the Cruel: everything that is not a blow. Coroutines on the stage S. See cruel_FIGHT.md. How it becomes the next form: cruel_3_changes.js
//   enter     he takes his own mask off, and there is nothing under it but the door behind him. Then it stands up out of him, one joint for each of your six endings
//   kneel     the light goes, only the ring is left. Near: a hand with the mask comes out of the dark, shakes, sinks; the other holds it up.   wait: all of that, then slowly wide, the doors come; later the arm gets longer
//   break     red.    You knock it out from under its own head, joint after joint. The ring rolls to you, and stays on; and the rest comes after it, and kneels round you
//   letup     gold.   The mask fits. The Rival is there again, a little too tall, and gives you your sword back without bending down
//   betray    violet. You put the mask on and turn your back on it. It walks when you walk; it kneels behind you and lays its hand on your shoulder
//   lost      it does not strike. It puts you right, three times, and away among the doors, and shuts them; and then you stand where you stood, twice as high, with the ring in your hood
//   R.Pale.X  the tools of these scenes: cruel_3_changes.js
(function (R) {
  'use strict';
  if (!R.Pale || !R.Pale.X) return;
  var A = R.Pale, O = R.Art.pale7, H = R.Fort.H, G = R.Rig7, K = R.Grit.kit, ST = R.Grit.stain, M = Math, RAD = M.PI / 180, PR = R.Pal.R7, INK = PR.night[0], B5 = PR.bone[5], B4 = PR.bone[4], B2 = PR.bone[2], CL = PR.cloth, X = A.X, V7 = G.POSE.rival, P7 = G.POSE.player;
  var sfx = X.sfx, cl = X.cl, tw = X.tw, mix = X.mix, ease = X.ease, span = X.span;

  // ================================================================ the Rival you know, with nothing where his face should be. Two of him: 'cr1' as he is, 'cr2' as it makes him (a little too tall, an arm that reaches the floor)
  var FACE = { on: 0, x: 0, y: 0, a: 0 }, r1 = G.BODY.r1;
  function rival(id, q) { var d = mix(r1, q), dr = r1.draw; d.scale = q.scale || r1.scale.slice(); d.draw = function (C, k) { dr.call(this, C, k); var v = G.visage.V; FACE.x = v.x; FACE.y = v.y; FACE.a = v.a; if (id === 'cr1' && FACE.on) { C.next(); C.poly([-3.9, 5.6, 0, 6.6, 3.9, 5.6, 4.4, 0, 3, -4.4, 0, -6.6, -3, -4.4, -4.4, 0], INK, v.x, v.y, v.a); } }; G.body(id, d); }
  rival('cr1', {}); rival('cr2', { scale: [1.5, 2.02], arm: [23, 25], leg: [17, 17], blade: 25 });
  X.FACE = FACE;
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  X.cl7 = clip;
  var BARE = { l: 0, in: 0, s: 205 };
  // both hands empty. One goes up to his chin, finds the edge, and takes it off as you would a lid
  clip('d_mask', [380, 400, 340, 380, 380, 420, 900, 900], { fast: 0.2, loop: true, loopFrom: 6 }, [
    mix(BARE, { h: [-0.6, 16.6], n: [0.6, 27.8], f: [3.4, 0], g: [-3.4, 0], a: [-3.6, 14.4], o: [4, 15], r: 0 }),
    mix(BARE, { h: [-0.6, 16.6], n: [0.4, 27.8], f: [3.4, 0], g: [-3.4, 0], a: [-3.6, 14.4], o: [9.4, 26], of: 1, oe: -1, r: -6 }),
    mix(BARE, { h: [-0.6, 16.6], n: [0.4, 27.8], f: [3.4, 0], g: [-3.4, 0], a: [-3.6, 14.4], o: [8, 29], of: 1, oe: -1, r: -8 }),
    mix(BARE, { h: [-0.6, 16.6], n: [0, 27.8], f: [3.4, 0], g: [-3.4, 0], a: [-3.6, 14.4], o: [8.4, 28.8], of: 1, oe: -1, r: 2 }),
    mix(BARE, { h: [-0.6, 16.6], n: [0, 27.8], f: [3.4, 0], g: [-3.4, 0], a: [-3.6, 14.4], o: [13, 27], of: 1, oe: -1, r: 4 }),
    mix(BARE, { h: [-0.6, 16.6], n: [0.2, 27.8], f: [3.4, 0], g: [-3.4, 0], a: [-3.6, 14.4], o: [12, 19], of: 1, oe: -1, r: 0 }),
    mix(BARE, { h: [-0.6, 16.6], n: [0.2, 27.8], f: [3.4, 0], g: [-3.4, 0], a: [-3.6, 14.4], o: [10, 17], of: 1, oe: -1, r: 0 }),
    mix(BARE, { h: [-0.6, 16.6], n: [0.4, 27.6], f: [3.4, 0], g: [-3.4, 0], a: [-3.6, 14.2], o: [10, 16.8], of: 1, oe: -1, r: 0 })]);
  // something stands up inside him: pushed from below, hung on it, off it
  clip('d_coat', [90, 300, 90, 260, 300, 240, 900], { fast: 0.05 }, [
    mix(BARE, { h: [-0.6, 18], n: [-2, 28.6], b: 1.4, f: [3, 0], g: [-3, 0], a: [-7, 16], o: [8, 15], fg: 1, r: 16 }),
    mix(BARE, { h: [-0.6, 17], n: [1.4, 26.4], b: -1.6, f: [3, 0], g: [-3, 0], a: [-4, 12], o: [5, 12], fg: 1, r: -26 }),
    mix(BARE, { h: [-0.6, 22], n: [-1.6, 33], b: 1.6, f: [2, 4], g: [-2, 3], a: [-8, 20], o: [8, 20], fg: 1, r: 24 }),
    mix(BARE, { h: [-0.6, 21], n: [2.4, 30], b: -2.4, f: [2, 3], g: [-2, 2], a: [-3, 15], o: [6, 14], fg: 1, r: -44 }),
    mix(BARE, { h: [-1, 14], n: [4, 22], b: -3, f: [4, 0], g: [-6, 0], a: [2, 8], o: [9, 9], fg: 1, r: -60 }),
    mix(BARE, { h: [-3, 6], n: [6, 10], b: -3, f: [6, 0], g: [-9, 0], a: [6, 1.6], o: [12, 1.6], fg: 1, r: -80 }),
    mix(BARE, { h: [-3, 3], n: [7, 4], b: -2, f: [6, 0], g: [-10, 0], a: [10, 1.4], o: [14, 1.4], fg: 1, r: -86 })]);

  // its own
  var p = O.p, mv = O.mv, STILL = O.STILL;
  O.clip('d_tall', [600, 1400], { loop: true, loopFrom: 1, fast: 0.12 }, [p([-3, 42], [-3, 71], [8, 0], [-9, 0], [-14, 40], -96, [10, 40], { b: 1.4, fg: 0.6, r: 6 }), p([-3, 42], [-3, 71.4], [8, 0], [-9, 0], [-14, 39.6], -96, [10, 39.6], { b: 1.4, fg: 0.6, r: 5 })]);
  // it picks him up off the floor (1), up past its face (3), and hangs him on its back (4)
  O.clip('d_dress', [460, 320, 300, 520, 420, 700], { contact: 1, fast: 0.12 }, [
    p([-9, 34], [10, 52], [11, 0], [-15, 0], [26, 5], -70, [4, 20], { b: -6, fg: 1, r: -40 }), p([-9, 33], [10, 50], [11, 0], [-15, 0], [25, 3], -70, [4, 18], { b: -6, fg: 0.1, r: -46 }),
    p([-6, 38], [2, 64], [10, 0], [-13, 0], [34, 52], 60, [2, 24], { b: -1, fg: 0.1, r: -10 }), p([-5, 40], [-1, 68], [9, 0], [-11, 0], [27, 74], 80, [4, 26], { b: 0, fg: 0.1, r: 2 }),
    p([-6, 40], [-3, 67], [9, 0], [-11, 0], [-20, 82], 170, [6, 24], { b: 1, fg: 0.2, r: -6 }), STILL]);

  // ================================================================ THE UNMASKING
  var SND = { S: ['guard_break', 0.62], G: ['stone', 0.42], F: ['clash_f', 0.5] }, WHICH = [4, 1, 5, 0, 3, 2];
  function* enter(S) {
    var k = S.kit, P = S.P, V = S.V, Q = X.on(S), o = S.o, x = S.mid + 54, h = k.actor('cr1', x, true), m = { on: 0, w: 1, a: 0, dx: 0, dy: 0 }, i, q, z, dz, near, go, sh = -13;
    // the mask as a thing, and the hole
    V.hidden = true; O.riv = 'none'; O.up = 0; V.x = V.px = x; h.free = true; Q.acts.push(h); FACE.on = 0; k.play(h, 'd_mask', 0, 0, 0); P.x = P.px = S.mid - 96; P.flip = false; X.cutTo(S, 1, S.mid);
    Q.back.push(function (g, ox, fy) { if (!h.gone) k.drawShadow(g, h, fy); });
    Q.front.push(function (g, ox, fy) {
      if (h.gone) return; k.drawActor(g, h, fy, false); var fx = h.x - FACE.x - ox, y = fy + h.y - FACE.y, n, w, r, c;
      if (FACE.on === 1) { g.save(); g.beginPath(); r = X.fine(); for (n = -6; n < 6; n += r) { w = 4.2 * M.sqrt(M.max(0, 1 - M.pow(M.abs(n + 0.6) / 6.2, 2.4))); g.rect(M.round((fx - w) / r) * r, M.round((y + n) / r) * r, M.round(w * 2 / r) * r, r); } g.clip(); X.see(S, g, ox, fy); g.restore(); c = X.pt(h, 16); }
      if (m.on) { c = X.pt(h, 16); if (m.on === 1) X.mask(g, fx + m.dx, y + m.dy, m.w, m.a); else X.mask(g, c.x - ox - 1.6 + m.dx, fy + c.y - 3 + m.dy, m.w, m.a); }
    });
    // six doors, all of them in the picture; at the end the eye goes in, and they stand as far apart as in the fight
    dz = [0, 1, 2, 3, 4, 5].map(function (i) { return { lit: 1, x: 0, w: 0, h: 0 }; }); near = 0; go = 0;
    Q.paint = function (p) { var i, d, u = ease(go), w; for (i = 0; i < 6; i++) { d = dz[i]; w = near ? 178 + (i - 4) * 62 - (p.cx - 134) * 0.5 - near : 15 + i * 30; d.x = w + (X.doorX(i, p.cx) - w) * u; if (i === 4) d.x += near ? sh : 0; d.w = near ? i === 4 && sh < -15 ? 60 : 44 : 19 + 13 * u; d.h = near ? X.doorH(i) + 40 : X.doorH(i) * (0.86 + 0.14 * u); } X.hall(p, dz, [0, 1, 2, 3].map(function (i) { var a = i * 60 + 0.5; return a + ((i - 1) * 108 + 60 - p.cx * 0.8 - a) * u; }).slice(0, near ? 0 : 4)); };
    k.play(P, 'walk'); k.go(P, S.mid - 54, 0.7, k.eLin); for (i = 0; i < 2; i++) { sfx('step', 0.62 + (i & 1) * 0.05, 0.5); yield 0.35; } k.play(P, 'stand', 0.3); yield 0.6;
    // near. His hand goes up; he takes his time
    near = 60; X.cutTo(S, 1.7, 224); k.play(h, 'd_mask'); yield 0.36; sfx('step', 1.5, 0.12); yield 0.5; sfx('tick', 0.6, 0.5); yield 0.24;
    // off: it tilts out at the chin, and what is behind it is the door that stands behind him
    m.on = 1; FACE.on = 1; sfx('mask_off', 0.7, 0.8); sfx('seal', 0.6, 0.4); tw(m, 'dx', -3.4, 0.5, 'in'); tw(m, 'w', 0.5, 0.45); tw(m, 'a', -10, 0.5); yield 0.5;
    z = X.pt(h, 16); m.dx = h.x - FACE.x - 3.4 - (z.x - 1.6); m.dy = -FACE.y - (z.y - 3); m.on = 2; tw(m, 'dx', 0, 0.5); tw(m, 'dy', 0, 0.5); tw(m, 'w', 1, 0.9); tw(m, 'a', 8, 0.9); sfx('gust', 0.5, 0.35); yield 0.8;
    // proof: the light goes out behind him, and his face goes out
    sfx('stone', 0.32, 0.5); tw(dz[4], 'lit', 0, 0.85, 'io'); yield 0.8; sfx('land', 0.4, 0.5); for (i = 0; i < 6; i++) if (i !== 4) tw(dz[i], 'lit', 0, 0.2 + i * 0.08); yield 0.6;
    // it stands up in him. Every joint opens its door again: a kill only by a crack, a betrayal half, a mercy all of it
    FACE.on = 2; sh = -20; V.hidden = false; k.play(V, 'd_tall', 0, 0, 0); q = O.rec; X.cam(S, 1.7, 230);
    for (i = 0; i < 6; i++) {
      z = q.charAt(i); sfx(SND[z][0], SND[z][1] + i * 0.05, 0.9); sfx('stone', 0.4 + i * 0.06, 0.4); k.shake(1.4 + i * 0.3); tw(O, 'up', i + 1, z === 'G' ? 0.34 : 0.13, z === 'G' ? 'io' : 'out');
      tw(dz[WHICH[i]], 'lit', i ? z === 'S' ? 0.24 : z === 'F' ? 0.6 : 1 : 1, 0.12, 'out');
      if (i === 0) { k.play(h, 'd_coat', 0.4, 0, 1); m.dy = 0; } else if (i === 1) k.play(h, 'd_coat', 0.36, 2, 3);
      else if (i === 2) { k.play(h, 'd_coat', 0.7, 4, 6); tw(m, 'on', 0, 0.01); sfx('land', 0.7, 0.4); k.puff(h.x, -30, true); } yield [0.5, 0.45, 0.5, 0.36, 0.3, 0.55][i];
      if (i === 5) { yield 0.25; yield* X.black(S, function () { near = 0; X.cutTo(S, 1, S.mid); }); k.play(P, 'guard', 0.4, 0, 1); k.go(P, P.x - 7, 0.4); }
    }
    O.up = 7; sfx('whoosh_h', 0.5, 0.5); k.play(V, 'd_dress', 0.6, 0, 0); yield 0.5;
    k.play(V, 'd_dress', 0.2, 1, 1); sfx('tick', 0.7, 0.4); yield 0.16; O.riv = 'hold'; h.sink = true; k.lift(h, 12, 0.5, k.eIn); k.play(V, 'd_dress', 0.9, 2, 4); sfx('whoosh_f', 0.6, 0.4); yield 0.45; h.gone = true; yield 0.38; O.riv = 'cling'; sfx('seal', 0.5, 0.6);
    // down on its hand; and then nothing, for a while. Only the doors come nearer
    k.play(V, 'idle', 0.4); yield 0.4; sfx('land', 0.45, 0.7); k.shake(2); k.puff(V.x - 30, -20, false); yield 0.5; yield* X.during(1.1, function (u) { go = u; for (var i = 0; i < 6; i++) dz[i].lit = M.max(dz[i].lit, u); }); sfx('big_bell', 0.42, 0.7); k.play(P, 'idle', 0.3); yield 0.5;
    X.off(S); O.up = 7;
  }

  // ================================================================ ON ITS KNEES
  // its own: the mask held out; upright and without arms; the head bowed to be reached; sitting behind you with a hand on you
  var OFFER = p([-8, 17], [4, 41], [13, 0], [-20, 0], [46, 22], 14, [8, 3], { b: -5, fg: 0.5, r: -16, e: -1 });
  O.clip('d_offer', [1300, 1300], { loop: true, fast: 0.3 }, [OFFER, mv(OFFER, { n: [4, 40.6], a: [46, 21.4] })]);
  // round you, its head on yours: the hand on the floor before you; before your face; open
  var RND = p([-18, 24], [2, 19], [4, 0], [-30, 0], [52, 2], -4, [-10, 3], { b: 6, fg: 0.6, r: 0, e: 1 });
  O.clip('d_round', [400, 400, 600], { fast: 0.4 }, [RND, mv(RND, { a: [50, 18], s: 50, fg: 0.1, e: -1 }), mv(RND, { a: [50, 22], s: 80, fg: 1, e: -1 })]);
  O.clip('d_sit', [160, 1400], { loop: true, loopFrom: 1, fast: 0.1 }, [mv(OFFER, { n: [-6, 40], r: 14, b: 2 }), mv(OFFER, { h: [-4, 16], n: [-3, 42], b: 0, r: 0 })]);
  O.clip('d_bowhead', [900, 1400], { loop: true, loopFrom: 1, fast: 0.3 }, [OFFER, mv(OFFER, { n: [13, 31], a: [32, 2], s: -8, r: -20, b: -8 })]);
  var LAID = p([-8, 17], [2, 42], [13, 0], [-20, 0], [33, 38], -20, [6, 3], { b: -2, fg: 0.4, r: -14 });
  O.clip('d_creep', [300, 300, 300, 300], { loop: true, even: 1, fast: 0.2 }, [mv(LAID, { h: [-6, 30], n: [6, 54], f: [10, 0], g: [-14, 0], a: [28, 2], s: -8 }), mv(LAID, { h: [-6, 31], n: [6, 55], f: [2, 0], g: [-4, 6], a: [22, 2], s: -8 }), mv(LAID, { h: [-6, 30], n: [6, 54], f: [-10, 0], g: [8, 0], a: [16, 2], s: -8 }), mv(LAID, { h: [-6, 31], n: [6, 55], f: [-2, 6], g: [2, 0], a: [30, 12], s: -8 })]);
  O.clip('d_rest', [500, 900, 1400], { loop: true, loopFrom: 2, fast: 0.12 }, [mv(LAID, { a: [50, 52], fg: 1, n: [6, 41] }), mv(LAID, { a: [53, 35], n: [6, 41] }), mv(LAID, { a: [53, 34.6], r: -30, n: [7, 40] })]);
  // you: the sword laid down; a hand held out for something, holding it, lifting it to a face, to your own face; on one knee with your head down
  var YB = { l: 0, in: 0, s: 205 }, YS = mix(P7.stand[0], YB);
  clip('d_lay', [260, 420, 260, 340], { fast: 0.12 }, null, [mix(P7.stand[0], { a: [7, 9], s: -14 }), { h: [-3, 6.4], n: [3.6, 14.6], b: -2, f: [6, 0], g: [-9, 0], a: [10, 1.6], s: 0, o: [2, 6], r: -24 }, mix(YB, { h: [-3, 6.4], n: [3, 15.4], b: -1.6, f: [6, 0], g: [-9, 0], a: [9, 3.4], o: [2, 6], r: -14 }), YS]);
  clip('d_take', [380, 700], { fast: 0.16 }, null, [mix(YS, { o: [7, 13], of: 1 }), mix(YS, { h: [0.4, 10.6], n: [2.4, 19], b: -0.5, f: [6, 0], g: [-5, 0], o: [13.4, 14.4], of: 1, r: -8 })]);
  clip('d_hold', [500, 900, 900], { loop: true, loopFrom: 1, fast: 0.16 }, null, [mix(YS, { o: [10, 14], of: 1, r: -10 }), mix(YS, { o: [9, 14.6], of: 1, r: -14 }), mix(YS, { o: [9, 14.2], of: 1, r: -14 })]);
  clip('d_give', [420, 500, 900], { fast: 0.16 }, null, [mix(YS, { o: [10, 18], of: 1, r: -2 }), mix(YS, { h: [1, 11.4], n: [3, 20.6], b: -0.4, f: [6, 0], g: [-5, 0], o: [14, 25], of: 1, r: 10 }), mix(YS, { h: [1, 11.4], n: [3, 20.6], b: -0.4, f: [6, 0], g: [-5, 0], o: [13.4, 24.4], of: 1, r: 12 })]);
  clip('d_wear', [700, 260, 500, 900], { fast: 0.14 }, null, [mix(YS, { o: [9, 18], of: 1, r: -8 }), mix(YS, { o: [6.4, 23], of: 1, r: -4 }), mix(YS, { o: [5.6, 23.6], of: 1, r: -14 }), mix(YS, { o: [2, 9], of: 1, r: 0 })]);
  clip('d_worn', [900, 900], { loop: true, fast: 0.2 }, null, [mix(YS, { r: 0 }), mix(YS, { r: 0, n: [YS.n[0], YS.n[1] - 0.3] })]);
  clip('d_wornwalk', [167, 166, 167, 167, 166, 167], { loop: true, even: 1, feet: 1, fast: 0.14, go: [40, 0] }, null, P7.walk.map(function (q) { return mix(q, mix(YB, { a: [-2, 9], r: 0 })); }));
  clip('d_down', [260, 500, 1200], { fast: 0.12 }, null, [mix(P7.stand[0], { a: [7, 9], s: -20 }), { h: [-4, 6], n: [0.6, 14.4], b: -1.6, f: [5, 0], g: [-11, 0], a: [-6, 3], s: 190, o: [8, 5], of: 1, r: -20 }, { h: [-4, 5.8], n: [1, 13.8], b: -1.8, f: [5, 0], g: [-11, 0], a: [-6, 3], s: 190, o: [8, 9], of: 1, r: -16 }]);
  // he, a little too tall, on his knees as it was; and up; and your sword, off the floor, without bending
  clip('d_him', [900, 700, 900, 500], { fast: 0.2 }, [
    mix(BARE, { h: [-5, 7], n: [5, 16], b: -3, f: [8, 0], g: [-12, 0], a: [18, 1], o: [4, 4], r: -26 }), mix(BARE, { h: [-3, 12], n: [2, 22], b: -2, f: [6, 0], g: [-8, 0], a: [12, 1.4], o: [2, 9], r: -30 }),
    mix(BARE, { h: [-0.6, 16.8], n: [0.4, 28], f: [3.4, 0], g: [-3.4, 0], a: [13, 1.8], o: [-4, 3], r: 0 }), mix(BARE, { h: [-0.6, 16.8], n: [0.4, 28], f: [3.4, 0], g: [-3.4, 0], a: [15, 1], o: [-4, 3], r: 0 })]);
  clip('d_himgive', [700, 1200], { fast: 0.2 }, [mix(BARE, { h: [-0.6, 16.8], n: [0.4, 28], f: [3.4, 0], g: [-3.4, 0], a: [16, 12], o: [-4, 3], r: -6 }), mix(BARE, { h: [-0.6, 16.8], n: [1, 28], f: [3.4, 0], g: [-3.4, 0], a: [18, 15], o: [-4, 3], r: -12 })]);
  clip('d_himstand', [1100, 1100], { loop: true, fast: 0.25 }, [mix(BARE, { h: [-0.6, 16.8], n: [0.4, 28], f: [3.4, 0], g: [-3.4, 0], a: [5, 3], o: [-4, 3], r: 0 }), mix(BARE, { h: [-0.6, 16.8], n: [0.4, 28], f: [3.4, 0], g: [-3.4, 0], a: [5, 3], o: [-4, 3], r: -14 })]);

  clip('d_himwalk', [167, 166, 167, 167, 166, 167], { loop: true, even: 1, feet: 1, fast: 0.14, go: [50, 0] }, V7.walk.map(function (q) { return mix(q, mix(BARE, { a: [6, 2], o: [-4, 3], r: 0 })); }));

  // what the three deeds stand in: six doors, all in the picture (Q.dz), and things that lie about (Q.things: f(g, ox, fy, t))
  function hall(Q) { Q.dz = Q.dz || [0, 1, 2, 3, 4, 5].map(function (i) { return { x: 0, w: 19, h: X.doorH(i) * 0.86, lit: 0 }; }); Q.paint = function (p) { for (var i = 0; i < 6; i++) Q.dz[i].x = 15 + i * 30; X.hall(p, Q.dz, [0, 60, 120, 180]); }; }
  function here(S) { var Q = S.palescene; if (!Q || Q.S !== S || !Q.dz) { Q = X.on(S); set(S, Q); } return Q; }
  function lit(i) { var z = O.rec.charAt(i); return z === 'S' ? 0.24 : z === 'F' ? 0.6 : 1; }
  var XV = 38, XP = -36;                                            // where it kneels, where you stand, from the middle
  function set(S, Q) { var i, V = S.V; A.form(S, 1); hall(Q); for (i = 0; i < 6; i++) Q.dz[i].lit = lit(WHICH.indexOf(i)); V.over = false; V.y = 0; V.hidden = false; V.free = true; V.x = V.px = S.mid + XV; S.P.x = S.P.px = S.mid + XP; O.riv = 'hold'; S.kit.play(V, 'd_offer', 0); }
  function headOf(S) { return R.Art.paleAt7(S.V, 'head'); }

  function* kneel(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q, i, l, h, to, x = S.mid + XV, five = o.form === 5 && R.Limbs, ring = 0;
    O.up = 7; O.add = null; Q = X.on(S); O.riv = 'none'; X.cam(S, 1, S.mid, 3); if (R.Scenes.nfight.stage === S) R.Scenes.nfight.hud = false; P.hidden = false; delete o.slit; k.play(P, 'idle', 0.3); P.flip = false;
    if (five) {
      // nobody holds the pillars any more. Each goes over by itself, and the ring they carried comes down, and the farther it comes down the smaller it is: it was only ever this large
      l = o.limbs; h = o.head; to = R.Limbs.to; V.hidden = true; [o.hand, o.hand2].forEach(function (a) { if (a && a.on) to(a, { y: -420 }, 0.5); });
      to(o, { rise: 0, tip: 0, glow: 0 }, 0.4); yield 0.35;
      for (i = 0; i < l.length; i++) { var d = l[i].x < S.mid + 20 ? -1 : 1; to(l[i], { own: 1, kn: 0.12 }, 0.3); to(l[i], { hx: l[i].x + d * 250, hy: 14 }, 0.72, function (p) { return p * p * p; }, 0.1 + i * 0.2); to(l[i], { up: -130 }, 0.7, null, 0.95 + i * 0.2); }
      to(h, { x: x + 21, y: -57, s: 0.2, r: 0, w: 0, nx: x + 12, ny: -36 }, 2.2); to(o, { you: 1, white: 0 }, 2.0, null, 0.2); k.play(P, 'walk', 0.2); k.go(P, S.mid + XP, 1.9, k.eIO);
      yield 0.72; for (i = 0; i < 5; i++) { sfx('land', 0.32 + i * 0.03, 0.8); sfx('stone', 0.34, 0.6); k.shake(4 - i * 0.6); yield 0.2; } sfx('gust', 0.4, 0.6); yield 0.55;
    } else { V.over = false; V.y = 0; k.play(P, 'walk', 0.2); k.go(P, S.mid + XP, 0.7, k.eIO); k.play(V, 'd_offer', 0.6, 0, 0); k.go(V, x, 0.6, k.eIO); for (i = 0; i < 6; i++) tw(o.lit, i, 0, 0.5 + i * 0.05, 'in'); sfx('stone', 0.36, 0.6); yield 0.85; }
    // there is no light but the rim of its head. Then the six doors, one after the other; and it is on its knees before them
    k.play(P, 'stand', 0.3); set(S, Q); O.dark = 1; O.riv = 'none'; for (i = 0; i < 6; i++) Q.dz[i].lit = 0; ring = 1; o.you = undefined; Q.wt = 0; offer(Q);
    Q.front.push(function (g, ox, fy) { if (ring) { var q = headOf(S); X.ring(g, q.x - ox, fy + q.y, (O.rec.charAt(5) === 'F' ? 168 : 0) - 16, 1, 1); } });
    yield 0.6; Q.eye = { z: 1.8, x: V.x - 27 }; Q.you = k.actor('ash7', P.x, false); Q.you.free = true; k.play(Q.you, 'stand', 0); Q.acts = [Q.you]; Q.front.push(X.eyed(S, [Q.you, V, second(S, Q)])); P.x = P.px = S.mid - 500; V.hidden = true; O.dark = 0; ring = 0; O.riv = 'hold'; sfx('silence', 1, 0.4); yield 0.35;
  }
  // Near: only the empty ring, and out of the dark the hand with the mask. The hand shakes. The other comes, and holds it still. Then it looks up; and slowly the eye goes back, the doors come, and you stand there, very small.
  // It does not ask. Only the arm is longer than it was when you looked last; and then the head goes round, all the way, and has not taken its eyes off you
  function offer(Q) {
    Q.m = 1; Q.add = O.add = function (P_, t) {
      var u = Q.wt === undefined ? Q.wt0 : Q.wt, m = Q.m, b = O.rec.charAt(5) === 'F' ? 0 : 1, w = 1 - ease((u - 0.1) / 0.9), two = ease((u - 3.05) / 0.3), tr = ease((u - 1.0) / 1.5) * (1 - 0.94 * two) * (u < 7 ? 1 : 0.35), sag = ease((u - 1.8) / 1.0) * (1 - ease((u - 3.25) / 0.6)), up = ease((u - 3.25) / 0.6) * (1 - ease((u - 7) / 1.5)), low = ease((u - 0.9) / 1.0) * (1 - ease((u - 3.95) / 0.55)), e = ease((u - 7.5) / 9), sp = 360 * ease((u - 12) / 3.4) * b; if (sp > 359.5) sp = 0;
      P_[11] += m * (13 * e - 25 * w + 3 * up + M.sin(t * 43) * 1.1 * tr); P_[12] += m * (3 * e - 12 * w - 13 * sag + 6 * up + (M.sin(t * 57) + M.sin(t * 31) * 0.7) * 1.9 * tr); P_[14] += m * (M.sin(t * 49) * 11 * tr - 24 * sag);
      P_[2] += m * (4 * e + 6 * low); P_[3] -= m * (1.5 * e + 9 * low); P_[20] += m * (-24 * low + 16 * ease((u - 3.95) / 0.55) * (1 - e) + (u > 18 ? 14 * ease((u - 18) / 2) : 0)); P_[33] = m * sp;
    };
  }
  function wait(S, dt) {
    var Q = S.palescene, u, v, i; if (!Q || Q.wt === undefined) return; v = Q.wt; u = Q.wt += dt * (v < 4 && R.Scenes.nfight.choosing ? 3 : 1); function at(t) { return v < t && u >= t; }
    if (at(0.25)) sfx('mask_off', 0.6, 0.5); for (i = 0; i < 5; i++) if (at(1.2 + i * 0.3)) sfx('tick', 1.5 + (i & 1) * 0.2, 0.1 + i * 0.02); if (at(3.05)) sfx('tick', 0.7, 0.5); if (at(3.95)) sfx('string', 0.4, 0.4);
    if (Q.eye && u > 4) look(S, Q, ease((u - 4) / 2.6)); for (i = 0; i < 6; i++) if (at(4.5 + i * 0.24)) { tw(Q.dz[WHICH[i]], 'lit', lit(i), 0.3, 'out'); sfx('stone', 0.42 + i * 0.05, 0.4); }
    if (u > 7.5 && M.floor(u / 1.7) !== M.floor(v / 1.7) && u < 16) sfx('tick', 0.36, 0.25);
  }
  // the other hand, under the first
  function second(S, Q) { return function (g, ox, fy) { var u = Q.wt === undefined ? Q.wt0 : Q.wt, z = X.pt(S.V, 11), e = ease((u - 2.6) / 0.45) * (1 - ease((u - 7.4) / 1.2)) * Q.m; if (e > 0.01 && !S.V.airborne) X.claw(g, z.x - ox + 13 + 30 * (1 - e), fy + M.min(-3, z.y + 9 + 5 * (1 - e)), 164, 24 * e, 0.8 - 0.5 * ease((u - 3) / 0.2)); }; }
  function look(S, Q, e) { if (!Q.eye) return; Q.eye.z = 180 / M.round(100 + 80 * e); Q.eye.x = S.V.x - 27 + (S.mid - S.V.x + 27) * e; if (e >= 1) { Q.eye = null; S.V.hidden = false; S.P.x = S.P.px = S.mid + XP; Q.acts = []; Q.front.length = 0; Q.front.push(second(S, Q)); } }
  // back out of what it did while you thought, without a jump
  function calm(S, Q, sec) { var i; if (Q.m === undefined) return; Q.wt = Q.wt || 0; tw(Q, 'm', 0, sec || 0.5, 'io'); look(S, Q, 1); for (i = 0; i < 6; i++) if (Q.dz[WHICH[i]].lit < lit(i)) tw(Q.dz[WHICH[i]], 'lit', lit(i), 0.3, 'out'); var u = Q.wt; Q.wt = undefined; Q.wt0 = u; }
  function* steps(S, a, x, sp, n) { var t = M.abs(x - a.x) / sp, i, m = M.max(1, M.round(t / 0.33)); S.kit.play(a, n || 'walk', 0.12); a.haste = sp / 40; a.flip = x < a.x; S.kit.go(a, x, t, S.kit.eLin); for (i = 0; i < m; i++) { sfx('step', 0.62 + (i & 1) * 0.06, 0.5); yield t / m; } a.haste = 1; }
  // the colour goes as far as it is told (520 units are 1), in steps
  function dye(deed, x, y, r) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', r / 520, 0.3, 'out'); }
  function spread(r, sec) { tw(ST, 'k', r / 520, sec || 0.3, 'out'); }

  // ================================================================ BREAK (red)
  function* brk(S) {
    var Q = here(S), k = S.kit, P = S.P, V = S.V, ph, arm, B = [], r = { x: 0, y: 0, a: 0, on: 0, s: 1 }, m = { on: 0, x: 0, y: 0, a: 0 }, i, z, q, H0 = [0, 9, 19, 28, 37, 47], CL_ = ['slash', 'slash2', 'strike', 'uppercut', 'slash2'], at, foe = r;
    calm(S, Q, 0.2); r.a = O.rec.charAt(5) === 'F' ? 168 : 0;
    Q.front.push(function (g, ox, fy) {
      var i, b; if (arm) X.piece(g, arm.ph, arm.x - ox, fy + arm.y, arm.a, 0, 90, -10, 80);
      for (i = 0; i < B.length; i++) { b = B[i]; X.piece(g, ph, b.x - ox, fy + b.y, b.a, H0[i] - (i ? 0 : 2), H0[i + 1], -34, 20); }
      if (m.on) { X.scarf(g, m.x - ox, fy + m.y + 2, 20, S.st.clock, m.lean, fy - 1); X.mask(g, m.x - ox, fy + m.y, 1, m.a); } if (r.on === 1) X.ring(g, r.x - ox, fy + r.y, r.a, r.s);
    });
    // first the hand that asks
    k.play(P, 'tell_S', 0.25, 0, 3); yield 0.45; k.go(P, V.x - 56, 0.14, k.eIn); k.cut(P, 'strike', 0.13); sfx('whoosh_h', 0.9); yield 0.13;
    q = X.pt(V, 11); arm = { ph: X.armPhoto(S, V), x: V.x, y: 0, a: 0 }; m.on = 1; m.x = q.x + 3; m.y = q.y - 5; O.riv = 'none'; O.up = 6.4; O.add = null; k.play(V, 'd_sit', 0.12, 0, 1); dye('break', q.x, q.y, 34); k.hold(0.1); k.shake(6); k.spark(q.x, q.y, 14, -0.6, 1.6, 260, 23, 22); sfx('guard_break', 0.6); sfx('cut_big', 0.7);
    tw(arm, 'x', V.x + 150, 0.5, 'lin'); tw(arm, 'a', 420, 0.5, 'lin'); tw(arm, 'y', -20, 0.22, 'out'); m.lean = 1.5; tw(m, 'lean', 0, 0.8); tw(m, 'x', S.mid - 66, 0.7, 'out'); tw(m, 'a', -430, 0.7, 'out'); tw(m, 'y', -40, 0.3, 'out'); tw(Q.dz[WHICH[4]], 'lit', 0, 0.1); yield 0.24; tw(arm, 'y', 30, 0.24, 'in'); yield 0.1; tw(m, 'y', -3, 0.3, 'in'); yield 0.34; sfx('mask_off', 1.2, 0.4); sfx('land', 0.7, 0.5); k.halt(P); k.go(P, V.x - 36, 0.3, k.eIO); k.play(P, 'guard', 0.3, 0, 0); X.cam(S, 1.7, V.x - 12, 3); yield 0.6;
    // it sits there and looks at you. Now it is only things that lie on one another
    ph = X.photo(V); for (i = 0; i < 5; i++) B.push({ x: V.x, y: 0, a: 0 }); q = headOf(S); r.x = q.x; r.y = q.y; r.on = 1; V.hidden = true; at = WHICH.slice(); at.splice(4, 1);
    for (i = 0; i < 5; i++) {
      z = [0.17, 0.15, 0.13, 0.12, 0.12][i]; k.go(P, V.x - 30, z, k.eIn); k.cut(P, CL_[i], z); yield z; sfx('hit', 0.6 + i * 0.08, 1); sfx('guard_break', 0.62 + i * 0.07, 0.8); sfx('stone', 0.6, 0.6); k.hold(0.07); k.shake(4); k.spark(V.x - 8, -6, 8, 0, 0.8, 240, 23, 22);
      q = B[i]; z = H0[i + 1] - H0[i]; tw(q, 'x', V.x + [70, 84, 58, 92, 66][i], 0.42, 'out'); tw(q, 'a', (i & 1 ? -1 : 1) * [190, 170, 200, 350, 160][i], 0.42, 'out'); (function (q, y) { tw(q, 'y', y - 16, 0.14, 'out'); setT(Q, 0.15, function () { tw(q, 'y', y, 0.2, 'in'); }); })(q, (H0[i] + H0[i + 1]) / 2 - 3);
      for (z = i + 1; z < 5; z++) { B[z].fall = H0[z] - H0[i + 1]; tw(B[z], 'y', H0[i + 1], 0.11, 'in'); B[z].x = V.x + (z & 1 ? 1.5 : -1.5) * (i + 1) * 0.6; } tw(r, 'y', headY(i), 0.12, 'in');
      tw(Q.dz[at[i]], 'lit', i === 4 ? 0.5 : 0, 0.08); spread([52, 74, 100, 134, 180][i], 0.12); yield 0.11; k.shake(3); sfx('land', 0.6 + i * 0.05, 0.8); k.puff(V.x - 10, -30, true); k.puff(V.x + 8, 30, true); if (i < 4) k.play(P, 'guard', 0.1, 0, 0); yield [0.42, 0.26, 0.18, 0.12, 0.08][i];
    }
    // only the ring. It rings; it stands; and it has not stopped looking at you
    sfx('bell', 0.7, 1); tw(r, 'y', -26, 0.18, 'out'); yield 0.18; tw(r, 'y', -14.6, 0.16, 'in'); yield 0.16; sfx('bell', 0.72, 0.6); k.go(P, V.x - 52, 0.4, k.eIO); k.play(P, 'stand', 0.3); tw(r, 'a', r.a + 10, 0.2); yield 0.2; tw(r, 'a', r.a - 14, 0.3); yield 0.3; tw(r, 'a', r.a + 4, 0.3); yield 0.7;
    X.cam(S, 1.7, S.mid - 6, 1.6); z = P.x + 13; tw(r, 'x', z, 1.2, 'io'); tw(r, 'a', r.a + 360, 1.2, 'io'); for (i = 0; i < 4; i++) { sfx('bell', 1 + i * 0.06, 0.14); yield 0.3; } yield 0.3;
    // you go down to look. The hole has the shape of a face, and there is one in it
    k.play(P, 'd_down', 0.4); yield 0.6; tw(r, 'x', P.x + 6.5, 0.5); tw(r, 'y', -22, 0.5); yield 0.5; sfx('seal', 0.5, 0.9); spread(600, 1.6); sfx('silence', 1, 0.6); yield 1.2;
    r.on = 2; Q.front.push(function (g, ox, fy) { if (r.on === 2) { var n = X.pt(P, 2); X.ring(g, n.x + r.ox - ox, fy + n.y + r.oy, r.a, 1); } }); q = X.pt(P, 2); r.ox = r.x - q.x; r.oy = r.y - q.y; tw(r, 'ox', 1.5, 1); tw(r, 'oy', -8, 1); tw(r, 'a', M.round(r.a / 360) * 360, 1); k.play(P, 'd_worn', 0.9, 0, 0); sfx('string', 0.4, 0.5); yield 1.1;
    // and what you broke comes over the floor to you, and stands up behind you, in the old order
    X.cam(S, 1.7, P.x - 8, 2); P.flip = true; sfx('step', 0.5, 0.4); for (i = 0; i < 5; i++) { q = B[i]; sfx('stone', 0.4 + i * 0.07, 0.5); tw(q, 'x', P.x - 4 + (i & 1), 0.34, 'in'); tw(q, 'a', 0, 0.34, 'in'); tw(q, 'y', 0, 0.34, 'in'); yield 0.2; k.shake(1.5); }
    // the arm comes last, from far off; and then nothing of it lies on anything: it is on its knees round you, and the ring on your head is its head, and that is its hand
    arm.a = 0; arm.y = 0; tw(arm, 'x', P.x + 5, 0.3, 'in'); yield 0.3; sfx('seal', 0.4, 0.9); k.shake(3); sfx('big_bell', 0.4, 0.7);
    O.up = 7; O.riv = 'none'; O.dark = 0; z = { y: 0 }; O.add = function (P_) { P_[1] += z.y; P_[3] += z.y; }; V.flip = true; V.x = V.px = P.x + 12; k.play(V, 'd_round', 0, 0, 0); Q.back.push(X.body(S, V, function (g, draw, ox, fy) { var n = X.pt(P, 2), x = M.round(n.x + r.ox - ox), y = M.round(fy + n.y + r.oy); g.save(); g.beginPath(); g.rect(0, -60, 180, y + 41); g.rect(0, y + 19, 180, 200); g.rect(x - 200, y - 19, 181, 38); g.rect(x + 19, y - 19, 200, 38); g.clip(); draw(); g.restore(); })); arm = null; B.length = 0; r.on = 2;
    Q.each = function () { var h = headOf(S), n = X.pt(P, 2), dx = n.x + r.ox - h.x, dy = n.y + r.oy - h.y; V.x = V.px = V.x + dx; z.y = M.max(-14, M.min(14, z.y - dy)); }; yield 0.75;
    k.play(V, 'd_round', 0.9, 1, 1); tw(r, 'a', r.a + 360, 1.1, 'io'); sfx('stone', 0.5, 0.4); yield 0.85; k.play(V, 'd_round', 0.5, 2, 2); sfx('string', 0.5, 0.5); yield 0.75;
    function headY(i) { return headOf(S).y + H0[i + 1]; }
  }
  function setT(Q, sec, f) { var t0 = Q.S.st.clock, g = function () { if (Q.S.st.clock - t0 >= sec) { Q.front.splice(Q.front.indexOf(g), 1); f(); } }; Q.front.push(g); }

  // ================================================================ LETUP (gold) and BETRAY (violet) begin alike: the sword goes down, and you take what it holds out
  function* take(S, Q, m) {
    var k = S.kit, P = S.P, V = S.V, q;
    Q.front.push(function (g, ox, fy, t) {
      if (Q.sword) X.sword(g, Q.sword.x - ox, fy + Q.sword.y, Q.sword.a, 27);
      if (!m.on) return; var c = m.on === 1 ? X.pt(P, 16) : m; if (m.on === 1) { m.x = c.x + 2; m.y = c.y - 1; } if (m.rag) X.scarf(g, m.x - ox, fy + m.y + 3, m.rag, t, 0); X.mask(g, m.x + (m.dx || 0) - ox, fy + m.y + (m.dy || 0), m.w, m.a, m.inside, m.s);
    });
    k.play(P, 'd_lay', 0.16); yield 0.52; q = X.pt(P, 11); Q.sword = { x: q.x, y: -1.5, a: 0 }; sfx('clang', 1.5, 0.25); yield 0.4;
    yield* steps(S, P, V.x - 60, 40, 'd_wornwalk'); k.play(P, 'd_take', 0.24); yield 0.45;
    m.on = 1; m.w = 1; m.a = 0; m.s = 1; m.rag = 16; O.riv = 'none'; O.add = null; sfx('mask_off', 0.9, 0.7); k.play(P, 'd_hold', 0.5, 0, 0); yield 0.5; k.play(V, 'd_bowhead', 0.9); sfx('stone', 0.5, 0.4); yield 0.8;
  }
  function* letup(S) {
    var Q = here(S), k = S.kit, P = S.P, V = S.V, m = { on: 0 }, q, i, h, c = { y: 0, on: 0 };
    calm(S, Q, 0.8); yield* take(S, Q, m);
    // it is a little small for the hole. Then it is not
    k.play(P, 'd_give', 0.4); k.go(P, V.x - 38, 0.7, k.eIO); yield 0.85; q = headOf(S); m.on = 2; tw(m, 'x', q.x, 0.4, 'io'); tw(m, 'y', q.y, 0.4, 'io'); tw(m, 'a', 16, 0.4); yield 0.42; sfx('tick', 0.7, 0.5); yield 0.35; tw(m, 's', 1.5, 0.3, 'out'); yield 0.22; sfx('seal', 0.7, 1); sfx('bell', 1.2, 0.8); k.shake(2);
    ST.pour('letup', q.x, q.y, 3.2); sfx('ember', 0.8, 0.7); yield 0.5;
    // from the mask downwards there is somebody again
    h = k.actor('cr2', V.x, true); h.free = true; Q.acts.push(h); FACE.on = 0; k.play(h, 'd_him', 0, 0, 0); c.y = -64; c.on = 1; V.hidden = true;
    Q.front.unshift(X.body(S, V, function (g, draw, ox, fy) { if (c.y < 1) X.clip(g, 0, fy + c.y, 180, 90, draw); }), function (g, ox, fy) { X.clip(g, 0, 0, 180, M.max(0, fy + c.y), function () { k.drawActor(g, h, fy, false); }); });
    tw(c, 'y', 3, 1.2, 'io'); Q.each = function () { if (m.on !== 2) return; if (c.y > -46) { m.x += (h.x - FACE.x - m.x) * 0.22; m.y += (h.y - FACE.y - m.y) * 0.22; } if (c.y > -14) m.on = 0; }; tw(m, 's', 1.15, 1); tw(m, 'a', 0, 0.8); tw(m, 'rag', 0, 0.5); for (i = 0; i < 3; i++) { sfx('whoosh_f', 0.8 + i * 0.1, 0.3); yield 0.34; } k.play(P, 'd_wornwalk', 0.2); k.go(P, S.mid - 46, 0.7, k.eIO);
    // up: and up. All the doors are open
    k.play(h, 'd_him', 1.3, 1, 2); for (i = 0; i < 6; i++) { tw(Q.dz[i], 'lit', 1, 0.5, 'out'); if (i & 1) sfx('stone', 0.5 + i * 0.05, 0.35); yield 0.2; if (i === 3) k.play(P, 'd_worn', 0.2); } yield 0.35;
    // your sword. He only has to open his hand down there
    yield* steps2(S, h, Q.sword.x + 24, 0.8); k.play(h, 'd_him', 0.3, 3, 3); yield 0.35; sfx('clang', 1.8, 0.2); k.play(h, 'd_himgive', 0.8); Q.sword.a = 0; yield* X.during(0.75, function (u) { var z = X.pt(h, 11); Q.sword.x = z.x; Q.sword.y = z.y; Q.sword.a = 150 * ease(u); }); yield 0.15;
    k.play(P, 'd_take', 0.35, 0, 1); yield 0.45; Q.sword = null; k.play(P, 'idle', 0.3); sfx('seal', 1.1, 0.4); yield 0.35; k.play(h, 'd_himstand', 0.5); yield 1.0; sfx('tick', 0.5, 0.3); yield 0.8;
  }
  function* steps2(S, h, x, sec) { S.kit.play(h, 'd_himwalk', 0.2); h.flip = true; if (M.abs(x - h.x) > 2) { S.kit.go(h, x, sec, S.kit.eLin); sfx('step', 0.5, 0.4); yield sec / 2; sfx('step', 0.54, 0.4); yield sec / 2; } }

  function* betray(S) {
    var Q = here(S), k = S.kit, P = S.P, V = S.V, m = { on: 0 }, q, i, x;
    calm(S, Q, 0.8); yield* take(S, Q, m);
    // the same gold, for as long as it takes you to lift it half way
    k.play(P, 'd_give', 0.5, 0, 0); k.go(P, V.x - 40, 0.7, k.eIO); dye('letup', V.x - 18, -40, 26); sfx('ember', 0.9, 0.5); yield 0.9;
    // you turn it round
    ST.k = 0; sfx('silence', 1, 0.5); tw(m, 'w', 0.05, 0.22, 'in'); yield 0.22; m.inside = true; tw(m, 'w', 1, 0.3, 'out'); sfx('tick', 0.5, 0.5); yield 0.75; k.play(P, 'd_wear', 1.7); yield 0.5; tw(m, 'w', 0.05, 0.14, 'in'); yield 0.14; m.inside = false; tw(m, 'w', 0.86, 0.2, 'out'); yield 0.22;
    m.on = 3; q = X.pt(P, 2); m.ox = m.x - q.x; m.oy = m.y - q.y; Q.each = function () { if (m.on !== 3) return; var n = X.pt(P, 2), f = P.flip ? -1 : 1; m.x = n.x + m.ox * f; m.y = n.y + m.oy; m.a = 0; }; tw(m, 'ox', 3.2, 0.16); tw(m, 'oy', -8.6, 0.16); yield 0.16; sfx('seal', 0.6, 1); sfx('mask_off', 0.5, 0.6); k.shake(2); ST.pour('betray', q.x + 3, q.y - 8, 3); sfx('gust', 0.4, 0.7); yield 0.9;
    // and you leave it there, on its knees. It walks when you walk
    P.flip = true; k.play(P, 'd_worn', 0.2); yield 0.35; x = S.mid - 44; m.rag = 18;
    for (i = 0; i < 3; i++) {
      if (i === 1) { k.play(V, 'd_creep', 0.4); k.go(V, V.x - 10, 0.72, k.eLin); } else if (i === 2) { k.play(V, 'd_creep', 0.2); k.go(V, x + 56, 0.8, k.eLin); }
      q = [P.x - 16, P.x - 30, x][i]; yield* steps(S, P, q, 34, 'd_wornwalk'); k.play(P, 'd_worn', 0.12); if (i) { V.haste = 0; k.halt(V); } sfx('step', 0.4, i ? 0.5 : 0.2); yield [0.35, 0.8, 0.5][i]; V.haste = 1;
    }
    // it has found its place
    k.play(V, 'd_rest', 0.6); k.go(V, P.x + 54, 0.5, k.eIO); yield 0.65; sfx('land', 0.4, 0.5); yield 0.45; sfx('tick', 0.4, 0.6); k.shake(1); for (i = 5; i >= 0; i--) if (i !== 2) { tw(Q.dz[i], 'lit', 0, 0.1); sfx('stone', 0.5 - i * 0.03, 0.5); yield 0.17; } tw(Q.dz[2], 'lit', 1, 0.8); X.cam(S, 1, S.mid, 2); yield 0.6; sfx('big_bell', 0.36, 0.7); yield 0.9;
  }

  // ================================================================ LOST. It does not strike you. It tidies you away
  // you: spent; hanging from two fingers; put on your feet, askew, less askew, straight
  clip('d_spent', [500, 1200], { loop: true, loopFrom: 1, fast: 0.2 }, null, [mix(P7.kneel[0], { r: -30 }), mix(P7.kneel[1] || P7.kneel[0], { r: -34 })]);
  clip('d_empty', [700, 1200], { loop: true, loopFrom: 1, fast: 0.2 }, null, [mix(YB, { h: [-4, 6], n: [-1, 15], b: -1.6, f: [5, 0], g: [-11, 0], a: [2, 3], o: [6, 3], r: -34 }), mix(YB, { h: [-4, 6], n: [-1, 14.8], b: -1.8, f: [5, 0], g: [-11, 0], a: [2, 3], o: [6, 3], r: -38 })]);
  clip('d_limp', [700, 700], { loop: true, fast: 0.2 }, null, [mix(YB, { h: [-1.6, 11.6], n: [0, 20.6], b: 1.4, f: [1, 3], g: [-5, 2], a: [-2, 9], o: [3, 9], fg: 1, r: -34 }), mix(YB, { h: [-1, 11.6], n: [0, 20.6], b: 1, f: [2, 3], g: [-4, 2], a: [-1, 9], o: [4, 9], fg: 1, r: -38 })]);
  var DO = mix(YS, { h: [-2, 10], n: [2, 18], b: -1.4, a: [-7, 11], o: [9, 9], r: -34 });
  clip('d_doll', [300, 300, 300, 900], { fast: 0.1 }, null, [DO, mix(DO, { h: [-0.8, 10.8], n: [0, 19.8], b: 0, r: 0 }), mix(DO, { h: [0, 11.2], n: [0, 20.4], b: 0, a: [-2, 9], o: [9, 9], r: 0 }), mix(YS, { h: [0, 11.2], n: [0, 20.4], b: 0, f: [2, 0], g: [-2, 0], a: [-2, 9], o: [2.4, 9], r: 0 })]);
  // it: down to your sword, takes it by the point, lays it there; takes you by the collar; straightens; steps back to look
  var DN = p([-8, 34], [8, 55], [10, 0], [-14, 0], [33, 12], -60, [2, 14], { b: -5, fg: 0.2, r: -34 }), COL = p([-6, 38], [6, 62], [9, 0], [-12, 0], [36, 33], -80, [2, 16], { b: -4, fg: 0.1, r: -30 });
  O.clip('d_lsword', [600, 700, 700, 420, 260], { fast: 0.16 }, [mv(DN, { a: [30, 14] }), mv(DN, { a: [26, 34], n: [4, 60] }), mv(DN, { a: [22, 3], s: -20, n: [8, 52] }), mv(DN, { a: [20, 8] }), mv(DN, { a: [21, 2.6], s: -20, r: -44 })]);
  O.clip('d_lcollar', [500, 500, 900], { loop: true, loopFrom: 2, fast: 0.16 }, [mv(COL, { fg: 0.6 }), mv(COL, { a: [36, 44], n: [2, 65], r: -10 }), mv(COL, { a: [36, 43.4], n: [2, 65], r: -10 })]);
  O.clip('d_lfix', [380, 300, 380, 300, 420, 1400], { fast: 0.1 }, [mv(COL, { a: [32, 46], s: -60 }), mv(COL, { a: [33, 41], s: -60 }), mv(COL, { a: [30, 30], s: -40 }), mv(COL, { a: [31, 22], s: -50, n: [8, 59] }), mv(COL, { a: [20, 26], s: -60, n: [2, 64] }), p([-10, 40], [-12, 67], [8, 0], [-14, 0], [8, 14], -80, [-4, 18], { b: 3, fg: 0.4, r: 26 })]);
  function up(f, g) { return p([-3, 40], [4, 68], f, g, [34, 86], 84, [-10, 74], { b: 1, fg: 0.1, r: 6, e: -1 }); }
  O.clip('d_lceil', [280, 280, 280, 280], { loop: true, even: 1, fast: 0.2 }, [up([12, 0], [-12, 0]), up([3, 0], [-3, 9]), up([-12, 0], [11, 0]), up([-2, 9], [4, 0])]);
  // it, as you
  clip('d_me', [900, 900], { loop: true, fast: 0.2 }, null, [mix(P7.idle[0], { l: 0, in: 0 }), mix(P7.idle[0], { l: 0, in: 0, n: [P7.idle[0].n[0], P7.idle[0].n[1] - 0.4] })]);
  // three times it puts something of you right: your chin, up with one claw; your feet, together; and you, round
  O.clip('d_lput', [120, 120, 120, 120, 120, 120], { fast: 0.07 }, [mv(COL, { a: [36, 20], s: 40, fg: 0 }), mv(COL, { a: [35, 33], s: 70, fg: 0 }), mv(COL, { a: [40, 12], s: -90, n: [13, 52], h: [-7, 32], r: -50 }), mv(COL, { a: [31, 5], s: -100, n: [13, 52], h: [-7, 32], r: -50 }), mv(COL, { a: [34, 44], s: -100, n: [5, 63], fg: 0.3, r: -20 }), mv(COL, { a: [20, 40], s: -140, n: [2, 65], fg: 0.2, r: 0 })]);
  // the great hand of the fifth form, without the rest of it
  var DUMMY = null;
  function bigHand(g, fo, t, ox, fy) { var L = R.Limbs; if (!L || !fo.hand.on) return; if (!DUMMY) { DUMMY = document.createElement('canvas'); DUMMY.width = DUMMY.height = 4; DUMMY = DUMMY.getContext('2d'); } var q = { g: DUMMY, t: t, cx: ox, fy: fy, o: fo, hue: 0, m: K.HUES[0], v: M.floor(t * 6) % 3, K: K }, e; L.back(q, false); g.save(); e = mix(q, { g: g, fy: fy }); L.front(e); g.restore(); }

  function* lost(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, n0 = o.form || 1, how = String(S.st.last || S.last || 'S').charAt(1) === ':' ? String(S.st.last || S.last).charAt(0) : 'S', Q, i, q, w = { x: 400, a: 0, b: 0 }, D = 20, x = S.mid + 22, X3 = S.mid + 15, small = false, to, hold = 0, sw = null, dz, ph, fo, tiny = null, tp = { x: 0, y: 0 }, HX = [2, 0.86, 1.3, 0.7, 1.12, 1];
    // the picture you lost in goes out, and one door is left. (w: a pier that passes before everything; left of it one place, right of it the next)
    O.add = null; delete o.slit; Q = X.on(S); P.roll = 0; P.white = P.hurt = 0; if (R.Scenes.nfight.stage === S) { R.Scenes.nfight.line = null; R.Scenes.nfight.hud = false; } X.cam(S, 1, S.mid, 3); q = { k: 0 };
    function door(p) { var d = x + D - p.cx, u = q.k; X.wall(p); if (u > 0.02) { X.sheet(p, 'great', d - 55 * u, p.fy - 249, 110 * u, 250, 110, 250); X.sheet(p, 'wide', d - 85 * u, p.fy, 170 * u, 100, 170, 100); } }
    function place(p, n) { if (n === 'door') door(p); else if (n === 'box') box(p); else X.raw(p, n); }
    function box(p) {
      var i, s, g = p.g, d; for (i = 0; i < 6; i++) dz[i].x = 15 + i * 30; X.hall(p, dz, [0, 60, 120, 180]);
      for (i = 0; i < 6; i++) { d = dz[i]; if (d.lit < 0.9 || i === 3) continue; s = 0.6; g.save(); g.translate(d.x, p.fy - 6); g.scale(s * (i & 1 ? -1 : 1), s * HX[i]); g.imageSmoothingEnabled = false; ph.draw(g, 0, 0, -1, 44, -16, 16); g.restore(); }
    }
    var pn = n0, dark = { k: 0 };
    Q.paint = function (p) { if (pn) { if (o.form !== pn) X.raw(p, pn); if (dark.k > 0) { K.fill(p.g, INK, 0, 0, 180, M.round(400 * dark.k)); K.fill(p.g, INK, 0, M.round(p.fy + 240 - 400 * dark.k), 180, 300); } return; } var X0 = w.x + 55; if (w.x > 200) { place(p, w.a); return; } if (w.x > 0) X.clip(p.g, 0, 0, M.max(0, X0), 420, function () { place(p, w.a); }); if (X0 < 180) X.clip(p.g, M.max(0, X0), 0, 180, 420, function () { place(p, w.b); }); };
    Q.front.push(function (g, ox, fy, t) {
      if (sw) X.sword(g, sw.x - ox, fy + sw.y, sw.a, 27);
      if (fo) bigHand(g, fo, t, ox, fy);
      if (w.x < 200 && w.x > -120) { var i, y, b; X.fill(g, INK, M.round(w.x), 0, 110, 400); for (i = 0; i < 90; i++) { y = K.h(i, 3, 2) * 300 | 0; b = K.h(i, 5, 2); X.fill(g, b < 0.4 ? B2 : PR.night[2], M.round(w.x + (i % 3 ? K.h(i, 7, 2) * 12 : 98 + K.h(i, 8, 2) * 12)), y, 1, 3 + b * 14 | 0); } }
    });
    Q.each = function () { var z; if (hold) { z = R.Art.paleAt7(V, 'hand'); P.x = P.px = z.x + 1; P.y = z.y + (hold === 2 ? 31 : 33); if (P.y > 0) P.y = 0; } if (tiny) { z = fo.hand; tp.x = z.x - 30; tp.y = z.y + tiny; } };
    function* pass(to, f) { w.b = to; w.x = 200; sfx('gust', 0.6, 0.5); yield* X.during(0.85, function (u) { w.x = 200 - 320 * u; if (u > 0.47 && f) { f(); f = null; sfx('stone', 0.34, 0.7); } }); w.a = to; w.x = 400; }
    if (o.form === 5 && R.Limbs) R.Limbs.to(o, { you: 1 }, 0.6); if (how === 'F') k.play(P, 'guard', 0.5, 1, 1); else k.play(P, how === 'G' ? 'd_empty' : 'd_spent', 0.6); if (P.y < 0) k.lift(P, 0, 0.3, k.eIn); if (P.x < S.mid - 60 || P.x > S.mid + 40) k.go(P, S.mid - 14, 0.6, k.eIO);
    if (how === 'G') { sw = { x: P.x + 8, y: -1.5, a: -4 }; }
    tw(dark, 'k', 1, 0.9, 'in'); sfx('stone', 0.3, 0.8); yield 0.95; V.hidden = true; pn = 0; w.a = 'door'; o.form = 1; o.you = undefined; o.rise = 0; o.tip = 0; O.legs = 1; O.up = 7; O.lone = false; O.riv = 'cling'; k.halt(P); P.y = 0; P.x = P.px = S.mid - 14; P.flip = false; if (sw) sw.x = P.x + 8; yield 0.35;
    // 4: it stands in the door. It always has
    O.dark = 1; k.halt(V); V.over = false; V.y = 0; V.airborne = false; V.sink = false; V.flip = true; V.x = V.px = x + 18; V.hidden = false; k.play(V, 'idle', 0); tw(q, 'k', 1, 0.5, 'out'); sfx('big_bell', 0.36, 0.6); yield 0.6;
    if (how === 'F') { k.play(P, 'd_spent', 0.7); sfx('step', 0.5, 0.4); yield 0.7; }
    // your sword. It takes it by the wrong end, lays it down, looks, and lays it straight
    k.play(V, 'c_glide', 0.2); k.go(V, P.x + 38, 0.5, k.eLin); yield 0.5; k.halt(V); k.play(V, 'd_lsword', 0.32, 0, 0); yield 0.32; sfx('tick', 0.7, 0.4);
    if (!sw) { k.play(P, 'd_empty', 0.5); sw = { x: P.x + 13, y: -26, a: -90 }; } else sfx('clang', 1.7, 0.15); k.play(V, 'd_lsword', 0.8, 1, 2); yield* X.during(0.36, function (u) { var z = R.Art.paleAt7(V, 'hand'); sw.x += (z.x - sw.x) * 0.3; sw.y += (M.min(z.y - 2, -29) - sw.y) * 0.3; sw.a += (-90 - sw.a) * 0.35; }); q.sx = sw.x; q.sy = sw.y; yield* X.during(0.42, function (u) { u = ease(u); sw.x = q.sx + (P.x + 6 - q.sx) * u; sw.y = q.sy + (-1.5 - q.sy) * u; sw.a = -90 + 101 * u; if (u > 0.9) sw.a = 11; });
    sfx('clang', 1.4, 0.25); yield 0.3; k.play(V, 'd_lsword', 0.3, 3, 4); yield 0.2; tw(sw, 'a', 0, 0.08); sfx('tick', 0.8, 0.6); yield 0.4;
    // 2: up with you. It puts you on your feet as you would a doll that has fallen over
    k.play(V, 'd_lcollar', 0.3, 0, 0); yield 0.32; sfx('tick', 0.5, 0.4); k.play(P, 'd_limp', 0.4); k.play(V, 'd_lcollar', 0.4, 1, 2); hold = 1; yield 0.25;
    yield* pass(2, function () { sw = null; O.dark = 0; k.go(V, S.mid + 24, 0.01); });
    k.play(V, 'd_lcollar', 0.2, 0, 0); yield 0.2; hold = 0; P.y = 0; k.play(P, 'd_doll', 0.2, 0, 0); sfx('step', 0.7, 0.4); yield 0.3;
    k.play(V, 'd_lput', 0.16, 0, 0); yield 0.18; k.play(V, 'd_lput', 0.1, 1, 1); yield 0.05; k.play(P, 'd_doll', 0.1, 1, 1); sfx('tick', 0.9, 0.6); yield 0.5;
    k.play(V, 'd_lput', 0.2, 2, 2); yield 0.24; k.play(V, 'd_lput', 0.1, 3, 3); yield 0.05; k.play(P, 'd_doll', 0.1, 3, 3); sfx('tick', 0.96, 0.7); sfx('step', 1.2, 0.3); yield 0.55;
    k.play(V, 'd_lput', 0.22, 4, 4); yield 0.26; k.play(V, 'd_lput', 0.1, 5, 5); yield 0.05; P.flip = true; sfx('tick', 1.02, 0.7); sfx('whoosh_f', 1.2, 0.2); yield 0.4;
    k.play(V, 'd_lfix', 0.4, 5, 5); yield 0.65;                                 // yes. Like that
    // 3: and off with you, along the ceiling. It takes the short way
    k.play(V, 'd_lcollar', 0.3, 0, 0); yield 0.3; hold = 1; P.flip = false; k.play(P, 'd_limp', 0.3); k.play(V, 'd_lcollar', 0.4, 1, 2); yield 0.2;
    o.ceil = 138; o.breath = 0; yield* pass(3, function () { V.over = true; V.y = -138; V.x = V.px = S.mid + 44; k.play(V, 'd_lceil'); k.go(V, S.mid - 10, 2.0, k.eLin); hold = 2; }); for (i = 0; i < 3; i++) { sfx('step', 0.36 + (i & 1) * 0.04, 0.5); yield 0.32; }
    // 1 and 5: there is one place empty among the others
    dz = [0, 1, 2, 3, 4, 5].map(function (i) { return { x: 0, w: 22, h: 74, lit: 1 }; }); hold = 0; q.p = k.actor('ash7', 0, false); q.p.free = true; k.play(q.p, 'd_worn', 0); k.drawActor(document.createElement('canvas').getContext('2d'), q.p, 0, false); ph = X.photo(q.p); hold = 2;
    Q.front.unshift(function (g, ox, fy) { if (!small || w.x < 200 && w.x + 55 > tp.x - ox) return; g.save(); g.translate(M.round((tp.x - ox) * 2) / 2, M.round((fy + tp.y - 6) * 2) / 2); g.scale(0.6, 0.6); g.imageSmoothingEnabled = false; ph.draw(g, 0, 0, -1, 44, -16, 16); g.restore(); });
    yield* pass('box', function () { hold = 0; V.hidden = true; V.over = false; V.y = 0; fo = { form: 5, limbs: [], surge: [], rise: 0, hand: mix(R.Limbs.hand(), { on: 1, front: 1, s: 0.5, g: 0.34, x: S.mid + 60, y: -190, sp: 0.6 }) }; tiny = 100; small = true; k.halt(P); P.y = 0; P.x = P.px = -500; });          // (never both bodies hidden: the stage would draw their outlines)
    to = R.Limbs.to;
    to(fo.hand, { x: X3 + 30 }, 1.0); to(fo.hand, { y: -100 }, 1.15); yield 1.2; tiny = null; tp.x = X3; tp.y = 0; sfx('step', 1.3, 0.3); to(fo.hand, { g: 0.05 }, 0.25); yield 0.35; to(fo.hand, { y: -120, g: 0.8, pt: 1 }, 0.5); yield 0.7;
    function* shut(i, sec) { var xx = S.mid - 90 + 15 + i * 30; to(fo.hand, { x: xx + 6, y: -112 }, sec * 0.6); yield sec * 0.62; to(fo.hand, { y: -98 }, 0.08); yield 0.08; tw(dz[i], 'lit', 0, 0.12, 'in'); sfx('stone', 0.5 - i * 0.02, 0.6); sfx('land', 0.5, 0.5); yield 0.12; }
    yield* shut(0, 0.5); yield* shut(1, 0.3); yield* shut(2, 0.28); yield* shut(5, 0.4); yield* shut(4, 0.3); to(fo.hand, { x: X3 + 6, y: -118 }, 0.4); yield 0.95; to(fo.hand, { y: -98 }, 0.1); yield 0.1; tw(dz[3], 'lit', 0, 0.45, 'io'); tw(q, 'cut', 1, 0.45); yield 0.36; small = false; sfx('seal', 0.4, 1); sfx('slam', 0.4, 0.6); to(fo.hand, { y: -330 }, 0.8); sfx('silence', 1, 0.6); yield 0.95;
    // and the picture is as it was, and you stand in it as you stood. Only twice as high; the sword the wrong way round, and then not; and in your hood there is no face, but the ring. It looks at the one who holds the picture in his hands
    fo = null; O.dark = 0; V.hidden = true; q.lit = [0, 1, 2, 3, 4, 5].map(function (i) { return { x: 0, w: 19, h: X.doorH(i) * 0.86, lit: 0 }; }); q.near = 0; q.sw = 180; q.r = 0.16; q.ra = 0;
    q.me = k.actor('ash7', S.mid - 40, false); q.me.free = true; Q.acts.push(q.me); k.play(q.me, 'd_me', 0);
    Q.paint = function (p) { var i, d; for (i = 0; i < 6; i++) { d = q.lit[i]; d.x = q.near ? 90 + (i - 1) * 74 : 15 + i * 30; d.w = q.near ? 64 : 19; d.h = q.near ? (i === 1 ? 190 : X.doorH(i) + 40) : X.doorH(i) * 0.86; } X.hall(p, q.lit, q.near ? [] : [0, 60, 120, 180]); };
    Q.front.push(function (g, ox, fy) {
      var a = q.me, z = 2, s = G.stateOf(a), x = a.x - ox, n, h, d, e, c, t; 
      g.save(); g.imageSmoothingEnabled = false; g.translate(x, fy); g.scale(z, z); g.translate(-x, -fy);
      h = X.pt(a, 11); d = s.P[14] + q.sw; t = d * RAD; e = q.sw / 180; if (q.sw > 0) X.sword(g, h.x - ox - M.cos(t) * 22 * e, fy + h.y + M.sin(t) * 22 * e, d, 27);
      k.drawActor(g, a, fy, false); if (q.sw <= 0) X.sword(g, h.x - ox, fy + h.y, d, 27);
      // where your face was: nothing; the ring; and the hood drawn round it
      n = X.pt(a, 2); e = n.x - ox + 3.4; c = fy + n.y - 7.4; X.fill(g, INK, M.round(e) - 4, M.round(c) - 9, 13, 16); X.ring(g, e, c, q.ra, 0.5, q.r); g.save(); g.beginPath(); g.rect(x - 60, fy - 60, n.x - ox + 60.5 - x, 90); g.clip(); k.drawActor(g, a, fy, false); g.restore();
      for (h = 58; h < 236; h += 5) { t = h * RAD; d = R.Grit.h(h, R.Grit.beat() & 3, 3); X.fill(g, INK, M.round((e + M.cos(t) * 7.4) * 2) / 2 - 1.5, M.round((c - M.sin(t) * 10) * 2) / 2 - 1.5, 3, 3); }
      for (h = 62; h < 232; h += 4) { t = h * RAD; d = R.Grit.h(h, R.Grit.beat() & 3, 3); X.fill(g, PR.wood[d < 0.2 ? 5 : d < 0.62 ? 4 : 3], M.round((e + M.cos(t) * 7) * 2) / 2 - 1, M.round((c - M.sin(t) * 9.6) * 2) / 2 - 1, h > 95 && h < 190 ? 2.5 : 2, h < 95 ? 2.5 : 2); }
      g.restore();
    });
    yield 0.3; for (i = 0; i < 6; i++) { tw(q.lit[i], 'lit', 1, 0.3, 'out'); sfx('stone', 0.4 + i * 0.03, 0.4); yield 0.09; } yield 0.75; tw(q, 'sw', 0, 0.16, 'io'); sfx('tick', 0.8, 0.8); sfx('clang', 1.6, 0.15); yield 0.75;
    for (i = 5; i >= 0; i--) if (i !== 1) { tw(q.lit[i], 'lit', 0, 0.1); sfx('stone', 0.5 - i * 0.03, 0.45); yield 0.07; } yield 0.25;
    yield* X.black(S, function () { q.near = 1; X.cutTo(S, 1.7, S.mid - 40); }); yield 0.7; sfx('stone', 0.42, 0.7); tw(q, 'r', 1, 0.9, 'io'); yield 0.85; sfx('seal', 0.4, 0.9); sfx('big_bell', 0.36, 0.8); yield 1.9;
  }
  R.Fort.on('cruel', { enter: enter, lost: lost, kneel: kneel, wait: wait, 'break': brk, letup: letup, betray: betray });
})(globalThis.RIVAL = globalThis.RIVAL || {});
