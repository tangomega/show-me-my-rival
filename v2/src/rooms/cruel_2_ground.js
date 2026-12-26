// SHOW ME MY RIVAL 2.0 - the Cruel, form 1 (six doors, too still) and form 2 (no legs, the white ground). See cruel_FIGHT.md. d: the way from the winner to the loser.
// Form 1 is one rule: the light says where it is, and the light may be wrong. Form 2 is one rule: the white is not a floor, for it.
// What the moves below share: a hand of it goes where it is told (a.aim, world), pieces of it are bodies of their own (part), small things run beside the move (run).
(function (R) {
  'use strict';
  if (!R.Pale) return;
  var H = R.Fort.H, O = R.Art.pale7, G = R.Rig7, C = G.C, M = Math, PI = M.PI, Q = R.Pal.R7, INK = Q.night[0], B5 = Q.bone[5], B4 = Q.bone[4], B2 = Q.bone[2], BARE = false, S = null, k = null;
  function sfx(n, p, v) { H.sfx(n, p, v); }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mix(a, b, u) { return a + (b - a) * u; }
  function io(u) { return u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u); }
  function out(u) { u = 1 - u; return 1 - u * u * u; }
  function inn(u) { return u * u * u; }
  function box(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(h))); }
  // its head is off: the rim is not drawn (cruel_0_body.js has no word for that)
  var poly = C.poly; C.poly = function (p) { if (BARE && p[0] === -9.4 && p[1] === 11) return; return poly.apply(C, arguments); };

  // ---------------------------------------------------------------- what the moves share
  // a.aim = { x, y (up is minus), s (where the claws point, 0 ahead of it, 90 up), fg, w (0..1 how much) } the long hand; a.aimF the other; a.bend(P, t) anything else
  function told(P, t, clip, a) {
    var q = a.aim, m = a.flip ? -1 : 1, u, over = a.over ? -1 : 1; if (a.bend) a.bend(P, t);
    if (q && q.w > 0) { u = cl(q.w, 0, 1); P[11] = mix(P[11], (q.x - a.x) * m, u); P[12] = mix(P[12], (a.y - q.y) * over, u); if (q.s !== undefined) P[14] = mix(P[14], q.s, u); if (q.fg !== undefined) P[29] = mix(P[29], q.fg, u); if (q.e !== undefined) P[13] = q.e; }
    q = a.aimF; if (q && q.w > 0) { u = cl(q.w, 0, 1); P[16] = mix(P[16], (q.x - a.x) * m, u); P[17] = mix(P[17], (a.y - q.y) * over, u); if (q.e !== undefined) P[18] = q.e; }
  }
  // the hand, wherever it is now, starts from there. Then steer(...) leads it
  function take(a, s, fg, f) { var p = R.Art.paleAt7(a, f ? 'handF' : 'hand'), q = { x: p.x, y: p.y, s: s === undefined ? -20 : s, fg: fg === undefined ? 0.6 : fg, w: 1 }; if (f) a.aimF = q; else a.aim = q; return q; }
  // run: fn(0..1) beside the move for sec seconds; steer: numbers of an object go to others
  function run(sec, fn, ease) { S.now.push({ t: 0, d: M.max(0.001, sec), f: fn, e: ease || io }); fn(0); }
  function steer(o, to, sec, ease) { var from = {}, n; for (n in to) from[n] = o[n] || 0; run(sec, function (u) { for (n in to) o[n] = mix(from[n], to[n], u); }, ease); }
  // a piece of it by itself: 'arm' 'head' ... Its hand is led by aim. at: where the shoulder is (x, y). front: before the bodies. sink: nothing of it under the floor
  function part(what, x, y, flip, front, sink) {
    var a = k.actor('pale', x, flip); k.play(a, 'g_part'); a.y = y; a.sink = !!sink; a.on = true; a.aim = { x: x, y: y - 60, s: 90, fg: 0.6, w: 1 }; S.more.push(a);
    (front ? S.fx.front : S.fx.back).push(function (g, ox, fy) { if (!a.on) return; var l = O.lone, r = O.riv, b = BARE; O.lone = what; O.riv = 'none'; BARE = false; if (what === 'head' && a.pale7) { a.x = a.at.x - (a.flip ? -1 : 1) * a.pale7.head[0]; a.y = a.at.y + a.pale7.head[1]; } if (what !== 'head' || a.pale7) k.drawActor(g, a, fy); else { a.x = -900; k.drawActor(g, a, fy); } O.lone = l; O.riv = r; BARE = b; });
    if (what === 'head') { a.at = { x: x, y: y, r: 0 }; a.bend = function (P) { P[33] = a.at.r; P[20] = 0; }; a.aim = null; } return a;
  }
  // you hang on its hand (h: an aim), your feet dx, dy from it; you come there from where you are in sec. at null: let go
  function hang(a, h, dx, dy, sec) { var o = { x: a.x - h.x, y: a.y - h.y }; k.halt(a); a.airborne = false; steer(o, { x: dx, y: dy }, sec || 0.001, out); S.each = function () { a.x = h.x + o.x; a.y = h.y + o.y; }; return o; }
  // a body as a flat shape, in one tone, at another size: a shadow, somebody far away. q: { x, y, s, col }
  function shape(g, a, ox, fy, q) { var t = a.tint, s = a.sink, h = a.hidden, y = a.y; a.tint = q.col; a.sink = false; a.hidden = false; a.y = 0; g.save(); g.translate(q.x - ox - (a.x - ox) * q.s, fy + (q.y || 0)); g.scale(q.s, q.sy || q.s); k.drawActor(g, a, 0); g.restore(); a.tint = t; a.sink = s; a.hidden = h; a.y = y; }
  function doors(v, only) { for (var i = 0; i < 6; i++) if (only === undefined || only === i) S.o.lit[i] = v; }
  // nobody in the picture. Not by hiding both: then the stage draws two outlines in the dark (hit7.js, wasOut)
  function away() { var P = S.P, V = S.V; k.halt(P); k.halt(V); P.x = P.px = -500; V.hidden = true; }
  function thud(x, v) { k.ring(x, 0, 30 + 30 * v, 0.22, 0.3, 11, 4); k.scar(x - 14, 28, 1); k.puff(x - 12, -80, true); k.puff(x + 12, 80, true); k.shake(2 + 4 * v); k.kick(0, 4 + 5 * v); sfx('land', 0.7 - 0.25 * v); }
  function bits(x, y, n, d) { H.stone(S, x, y, n, d); }
  function flat(a) { k.halt(a); a.y = 0; a.airborne = false; a.land = ''; a.over = false; a.sink = false; }
  // what one move changes on the two bodies and on it as a whole is put back
  function add(forms, cell, id, who, fn) {
    R.Pale.add(forms, cell, id, who, '', function* (c, A, L, d, s) {
      var keep = { legs: O.legs, dark: O.dark, lone: O.lone, riv: O.riv, up: O.up, add: O.add }, o = s.o, mist = o.mist, V = s.V, n; S = s; k = s.kit; S.now = []; S.more = []; S.still = false; O.add = told; V.drift = s.P.drift = 0;
      S.fx.hook = function (dt) { var i, q; for (i = 0; i < S.now.length; i++) { q = S.now[i]; q.t += dt; q.f(q.e(cl(q.t / q.d, 0, 1))); if (q.t >= q.d) S.now.splice(i--, 1); } for (i = 0; i < S.more.length; i++) if (S.more[i].on) { S.more[i].drift = 0; k.step(S.more[i], dt); } s.P.drift = V.drift = 0; if (S.each) S.each(dt); if (S.still) k.cam.look = 0; };
      try { yield* fn(c, A, L, d, s, o); } finally { for (n in keep) O[n] = keep[n]; BARE = false; V.aim = V.aimF = V.bend = null; s.P.over = s.P.free = V.free = false; o.black = 0; o.mist = mist; for (n = 0; n < 6; n++) o.lit[n] = 1; S.each = null; S.more.length = S.now.length = 0; if (s.o.form < 3) V.over = false; }
    });
  }

  // ---------------------------------------------------------------- poses
  var p = O.p, mv = O.mv, ST = O.STILL;
  O.clip('g_part', [900, 900], { loop: true, fast: 0.02 }, [mv(ST, {}), mv(ST, {})]);
  // it walks, with long steps, and that is all it does: where it goes has nothing to do with it
  O.clip('g_walk', [170, 170, 170, 170], { loop: true, fast: 0.12, even: 1 }, [
    p([0, 40], [6, 67], [19, 0], [-17, 0], [-14, 26], -110, [22, 34], { b: -1, fg: 0.4, r: -6 }), p([0, 43], [6, 70], [2, 0], [-4, 12], [2, 22], -95, [10, 28], { b: -1, fg: 0.4, r: -4 }),
    p([0, 40], [6, 67], [-17, 0], [19, 0], [24, 28], -70, [-10, 34], { b: -1, fg: 0.4, r: -6 }), p([0, 43], [6, 70], [-4, 12], [2, 0], [8, 22], -90, [4, 28], { b: -1, fg: 0.4, r: -4 })]);
  // shut round something, and it holds it. (1) bent over it to look
  O.clip('g_shut', [90, 500, 700], { fast: 0.05, loop: true, loopFrom: 2 }, [p([0, 34], [8, 60], [14, 0], [-13, 0], [22, 34], -120, [18, 30], { b: -3, fg: 0.3, r: -10, u: [0.05, 0, 0, 0] }), p([-3, 36], [6, 62], [12, 0], [-13, 0], [22, 30], -110, [16, 26], { b: -4, fg: 0.3, r: -50, u: [0.02, 0, 0.5, 0] }), p([-3, 36], [6, 62], [12, 0], [-13, 0], [22, 30], -110, [16, 26], { b: -4, fg: 0.3, r: -52, u: [0.02, 0, 0.5, 0] })]);
  // you, by the handles of your sword: your feet do not reach anything
  function yours(n, dur, o, poses) { o.quiet = true; G.clip(n, dur, o); G.POSE.player[n] = poses; }
  yours('g_stuck', [110, 110, 110, 110], { loop: true, fast: 0.04 }, [
    { h: [-6, 7], n: [-1, 15.6], b: -0.6, f: [-3, -3], g: [-12, 0], a: [8, 14], s: 0, o: [7, 13], of: 1, r: 14 }, { h: [-6, 7.6], n: [-1, 16], b: 0.2, f: [-8, -4], g: [-5, -2], a: [8, 14], s: 0, o: [7, 13], of: 1, r: 4 },
    { h: [-6, 7], n: [-1, 15.6], b: -0.6, f: [-12, 0], g: [-2, -3], a: [8, 14], s: 0, o: [7, 13], of: 1, r: 14 }, { h: [-6, 7.6], n: [-1, 16], b: 0.2, f: [-5, -2], g: [-9, -4], a: [8, 14], s: 0, o: [7, 13], of: 1, r: 4 }]);

  // by one foot (with a.over: the feet are up there). (1) on your head, and nobody holds you any more
  yours('g_limp', [260, 260, 260], { loop: true, fast: 0.08 }, [{ h: [0, 11], n: [0.6, 20.4], b: -0.3, f: [0, 0], g: [-5, 5], a: [5, 27], s: 40, l: 0.8, e: 1, o: [-3, 30], oe: 1, fg: 1, r: 12 }, { h: [0.4, 11], n: [-0.4, 20.4], b: 0.3, f: [0, 0], g: [-7, 6], a: [4, 28], s: 48, l: 0.8, e: 1, o: [-5, 29], oe: 1, fg: 1, r: 4 }, { h: [0, 11], n: [0, 20.4], b: 0, f: [0, 0], g: [-6, 4], a: [5, 28], s: 44, l: 0.8, e: 1, o: [-4, 30], oe: 1, fg: 1, r: 14 }]);

  // ================================================================ FORM 1: it wins

  // S. Its arm goes up so slowly that you look at it, and the doors go out one by one until only its hand is lit; then the hand is on the floor, and you were between
  add('1', 'S', 'lamps', 'r', function* (c, A, L, d, S, o) {
    var i, x = L.x; k.play(L, 'tell_G', 0.2); k.play(A, 'tell_S', 0.3); H.near(S, 1.02, S.mid + 10); sfx('stone', 0.4, 0.5);
    for (i = 0; i < 6; i++) { yield i < 3 ? 0.17 : 0.1; o.lit[[5, 0, 4, 1, 3, 2][i]] = 0; sfx('step', 0.5 - i * 0.04, 0.8); }
    yield 0.42;                                                                            // black, and nothing in it but the ring and the hand
    k.go(A, x - d * 58, 0.1, k.eIn); k.cut(A, 'strike', 0.09); sfx('whoosh_h', 0.6); yield 0.09;
    o.lit[1] = 1; H.land(c, S, d); k.halt(L); L.x = x + d * 8; k.play(L, 'slam'); o.scars.push([x - 20, 16], [x - 6, 24]); bits(x, -2, 16, d); k.shake(6); k.kick(0, 8); sfx('guard_break', 0.5); sfx('land', 0.5);
    k.hold(0.1); yield 0.36; o.scars.push([d > 0 ? x - 34 : x, 34]); sfx('stone', 0.6, 0.6);      // it does not lift the hand: it draws you in under it, and behind the two of you the doors come back
    k.go(A, A.x - d * 40, 0.8, k.eIO); k.go(L, L.x - d * 38, 0.8, k.eIO); for (i = 0; i < 6; i++) { yield 0.12; o.lit[[1, 2, 0, 3, 4, 5][i]] = 1; sfx('step', 0.7 + i * 0.05, 0.4); }
    yield 0.2; k.play(A, 'idle', 0.7); yield 0.3; k.play(L, 'tumble', 0.4, 0, 4); k.go(L, L.x + d * 30, 0.4, k.eOut); yield 0.4;
  });

  // G. It lets your sword in between its ribs and shuts them; then it lifts you by that sword, turns you over, and sets you down on your head like a thing it is putting away
  add('1', 'G', 'putaway', 'r', function* (c, A, L, d, S, o) {
    var h, x = A.x + d * 36, y = -28; H.near(S, 1.1, S.mid + 8); k.play(A, 'tell_G', 0.5, 0, 2); k.play(L, 'tell_S', 0.14, 0, 3); yield 0.16;
    k.play(L, 'sprint'); k.go(L, x + d * 26, 0.2, k.eIn); yield 0.2; k.play(L, 'leap', 0.08); k.hop(L, x, 6, 0.14, y); sfx('leap', 1.1); yield 0.08; k.cut(L, 'thrust', 0.06); yield 0.06;
    k.halt(L); L.x = x; L.y = y; k.play(L, 'g_stuck'); k.play(A, 'g_shut', 0.09, 0, 0); H.clang(S, A.x + d * 14, -44, 0.8); sfx('stone', 1.4); yield 0.12; k.play(A, 'g_shut', 0.5, 1, 2);      // they shut on it
    for (h = 0; h < 4; h++) { yield 0.13; L.x += (h & 1 ? 1 : -1) * d * 1.5; sfx('tick', 0.7 + h * 0.1, 0.5); }                                  // you pull. It looks at you
    h = take(A, -40, 0.9); steer(h, { x: x - d * 20, y: y - 20, s: -30, fg: 0.1 }, 0.26); yield 0.3; sfx('clank', 0.7, 0.7); k.shake(1); yield 0.12;
    k.play(A, 'g_shut', 0.4, 0, 0); A.bend = function (P) { P[32] = 0.5; }; k.play(L, 'dangle'); hang(L, h, -d * 3, 66, 0.3);
    steer(h, { x: x + d * 6, y: -112, s: 70 }, 0.42); yield 0.52; A.bend = null; sfx('whoosh_s', 0.5, 0.6); k.play(L, 'undone', 0.12, 0, 1); hang(L, h, d * 2, 34, 0.12); yield 0.12; L.over = true; k.play(L, 'g_limp'); hang(L, h, 0, 2, 0); h.s = -90; yield 0.34;      // over
    steer(h, { y: -58, x: x + d * 6 }, 0.6); yield 0.78;                                                                                             // down, with great care
    steer(h, { y: -42 }, 0.05, k.eIn); yield 0.05; S.each = null; H.land(c, S, d); k.play(L, 'g_limp'); L.over = true; L.y = -40; L.flip = d > 0; thud(L.x, 0.9); o.scars.push([L.x - 12, 22]); bits(L.x, -2, 14, d); sfx('stone', 0.5); k.hold(0.12);
    yield 0.14; h.fg = 1; steer(h, { x: A.x + d * 34, y: -64, s: 20 }, 0.4); yield 0.56; flat(L); k.play(L, 'tumble', 0.4, 0, 4); k.go(L, L.x + d * 9, 0.4); sfx('land', 0.9, 0.6); yield 0.14; steer(h, { w: 0 }, 0.4); k.play(A, 'idle', 0.4); yield 0.34;
  });

  // F. Its hand goes out of the picture behind its own back, on the right, and comes in again behind yours, on the left; and what it takes out on the left it brings back in on the right
  add('1', 'F', 'round', 'r', function* (c, A, L, d, S, o) {
    var h, a, x = L.x, e = S.mid + d * 92; S.still = true; H.near(S, 1, S.mid); k.play(L, 'guard', 0.3, 0, 2); yield 0.24;
    h = take(A, -10, 0.4); steer(h, { x: A.x - d * 6, y: -4, s: -170 }, 0.34); yield 0.3; steer(h, { x: A.x - d * 74, y: -46, s: 180 }, 0.42); sfx('stone', 0.6, 0.4); yield 0.46;
    a = part('arm', e + d * 44, 8, d > 0, false); a.aim = { x: e + d * 14, y: -48, s: 0, fg: 0.3, w: 1 }; steer(a.aim, { x: x + d * 14, y: -50, s: -10, fg: 1 }, 0.62); sfx('step', 0.4, 0.6); yield 0.78;      // it is behind you, and it waits
    k.play(L, 'turnaway', 0.2, 0, 2); yield 0.16;                                                                                                   // you feel something
    steer(a.aim, { x: x + d * 5, y: -30, s: -40, fg: 0.1 }, 0.05); yield 0.05; H.land(c, S, d); L.free = true; k.play(L, 'caught'); L.flip = d < 0; k.hold(0.1); sfx('grab', 0.7); yield 0.1;
    hang(L, a.aim, -d * 5, 30, 0.05); k.play(L, 'flung'); steer(a.aim, { x: e + d * 40, y: -40 }, 0.13, inn); sfx('whoosh_h', 0.8); k.kick(d * 8, 0); yield 0.16; a.on = false;
    yield 0.62;                                                                                                                                       // you are not there. It has not moved
    L.hidden = false; L.over = true; k.play(L, 'g_limp'); h.fg = 0.1; h.s = -90; hang(L, h, 0, 2, 0); sfx('stone', 0.5, 0.5); steer(h, { x: A.x - d * 44, y: -70 }, 0.4); yield 0.42; steer(h, { x: A.x + d * 44, y: -84, s: -70 }, 0.44); yield 0.5;
    S.each = null; L.free = false; h.fg = 1; L.over = false; L.y += 42; k.play(L, 'slam', 0.2, 0, 1); k.lift(L, 0, 0.13, k.eIn); yield 0.13; flat(L); k.play(L, 'slam', 0.6, 1, 4); thud(L.x, 0.7); steer(h, { y: -8, x: A.x + d * 32, s: -8, w: 0 }, 0.5); yield 0.5;
  });

  // F. It turns its back on you and walks away; with every step it takes it is nearer. Then it reaches over its shoulder
  add('1', 'F', 'away', 'r', function* (c, A, L, d, S, o) {
    var h, i, x = L.x; S.still = true; H.near(S, 1.02, S.mid - 6); k.play(L, 'guard', 0.3, 0, 2); yield 0.34; A.flip = !A.flip; k.play(A, 'g_walk', 0); sfx('step', 0.6, 0.6); yield 0.5;
    k.go(A, x - d * 34, 1.5, k.eLin); for (i = 0; i < 4; i++) { yield 0.36; sfx('step', 0.5 + i * 0.06, 0.7); if (i === 1) k.play(L, 'tell_F', 0.3, 0, 1); if (i === 2) k.go(L, x + d * 6, 0.4, k.eIO); }
    k.play(A, 'stand', 0.2); A.bend = function (P) { P[33] = 0; }; h = take(A, -90, 0.5); yield 0.44;                                                  // its back. Nothing
    steer(h, { x: A.x - d * 2, y: -126, s: 100, fg: 1 }, 0.2, out); yield 0.24; sfx('whoosh_h', 0.6); steer(h, { x: L.x - d * 4, y: -10, s: 196, fg: 0.8 }, 0.07, inn); yield 0.07;
    H.near(S, 1.04, S.mid - 20); H.land(c, S, d); L.x = L.px = x + d * 6; k.play(L, 'slam', 0.7, 1, 4); thud(L.x, 0.9); o.scars.push([L.x - 14, 26]); bits(L.x, -2, 14, d); sfx('guard_break', 0.6); k.hold(0.1); yield 0.5;
    steer(h, { w: 0 }, 0.3); k.play(A, 'g_walk'); A.flip = !A.flip; k.go(A, S.mid - d * 54, 0.9, k.eLin); yield 0.3; sfx('step', 0.5); yield 0.45;      // and now it walks up to you, and is farther away
  });

  // ================================================================ FORM 1: you win

  // S. You run up its own long arm and cut the ring from its neck. The body does not fall: it feels about for its head, finds it, and puts it back on crooked
  add('1', 'S', 'unhead', 'p', function* (c, A, L, d, S, o) {
    var h, x = L.x, r, i, n = { x: x - d * 7, y: -84 }; S.still = true; H.near(S, 1.02, S.mid + 14); k.play(L, 'tell_F', 0.3, 0, 2); k.play(A, 'tell_S', 0.14, 0, 2); yield 0.3;
    h = take(L, -10, 0.8); k.play(L, 'feint', 0.24, 3, 4); steer(h, { x: x - d * 66, y: -4 }, 0.16, inn); sfx('whoosh_h', 0.7); yield 0.1; k.play(A, 'leap', 0.1); k.hop(A, x - d * 62, 20, 0.2, -6); sfx('leap', 1.2); yield 0.2; H.clang(S, x - d * 66, -2, 0.3); o.scars.push([x - d * 66 - 8, 14]);      // the hand comes along the floor, and you are on it
    k.play(A, 'sprint'); A.airborne = false; A.flip = d < 0; k.go(A, x - d * 12, 0.3, k.eLin); k.lift(A, -66, 0.3, k.eLin); for (i = 0; i < 4; i++) { sfx('step', 1.3 + i * 0.12, 0.7); k.shake(0.8); yield 0.072; }
    k.play(A, 'tell_S', 0.1, 1, 3); k.lift(A, -78, 0.12); k.go(A, n.x - d * 20, 0.12); steer(h, { x: x - d * 40, y: -3 }, 0.3); k.ts(0.35); yield 0.05; k.ts(1); k.cut(A, 'spincut', 0.08); yield 0.08;
    r = part('head', n.x, n.y - 6, L.flip, true); BARE = true; H.land(c, S, d); k.play(L, 'stand', 0); k.slash(n.x - d * 6, n.y + 4, 40, 0, d, 9, 0.35, 1); k.line(n.x - d * 60, n.y + 6, n.x + d * 60, n.y - 4, 5, 0.2); H.clang(S, n.x, n.y, 1.2); doors(0); k.hold(0.13); sfx('guard_break', 1.2);
    run(0.8, function (u) { r.at.x = n.x + d * 26 * u; r.at.r = 540 * u; r.at.y = n.y - 34 * 4 * u * (1 - u) + 70 * u * u; }, k.eLin); yield 0.05; doors(1); k.play(A, 'flip', 0.36, 1, 5); k.hop(A, x - d * 78, 10, 0.4); A.land = 'crouchland'; steer(h, { w: 0 }, 0.3); yield 0.36; sfx('step', 0.6);
    yield 0.4; thud(r.at.x, 0.3); sfx('clank', 0.5, 0.8); run(0.4, function (u) { r.at.x = n.x + d * (26 + 7 * u); r.at.r = 540 + 90 * u; r.at.y = -14 - 6 * 4 * u * (1 - u); }, k.eLin); yield 0.4; k.play(A, 'idle', 0.4); yield 0.15;                                      // and it stands there
    h = take(L, -10, 1); steer(h, { x: x - d * 20, y: -4 }, 0.2); yield 0.24; sfx('step', 1, 0.5); steer(h, { x: x + d * 14, y: -5, s: -60 }, 0.2); yield 0.26; sfx('step', 1.1, 0.5); steer(h, { x: r.at.x - d * 6, y: -16, s: -170 }, 0.2); yield 0.26; sfx('tick', 0.6); h.fg = 0.2; yield 0.12;
    i = { x: r.at.x, y: r.at.y, r: r.at.r }; steer(h, { x: n.x + d * 14, y: -98, s: 120 }, 0.4); run(0.4, function (u) { r.at.x = mix(i.x, n.x, u); r.at.y = mix(i.y, n.y - 6, u) - 12 * 4 * u * (1 - u); r.at.r = mix(i.r, 990, u); }); yield 0.44; sfx('clank', 0.8); k.shake(1.4); h.fg = 1; yield 0.42;      // on its side
    steer(r.at, { r: 1080 }, 0.09); sfx('stone', 1.2); yield 0.14; r.on = false; BARE = false; steer(h, { w: 0 }, 0.3); yield 0.2;
  });

  // G. Its hand comes down and breaks on your upright sword, and the fingers lie about; then they walk back to it
  add('1', 'G', 'fingers', 'p', function* (c, A, L, d, S, o) {
    var h, x = L.x, X = A.x + d * 10, f = [], i, st = { on: false, go: false }; S.still = true; H.near(S, 1, S.mid + 6); k.play(L, 'tell_S', 0.5, 0, 3); k.play(A, 'tell_G', 0.4, 0, 3); yield 0.62; k.play(A, 'guard', 0.12, 1, 2);
    k.go(L, x - d * 34, 0.1, k.eIn); h = take(L, 150, 1); k.play(L, 'strike', 0.1, 1, 3); steer(h, { x: X, y: -46, s: -60 }, 0.09, inn); sfx('whoosh_h', 0.55); yield 0.09;
    for (i = 0; i < 4; i++) f.push({ x: X, y: -46, vx: d * (12 + i * 17) * (i === 1 ? -0.5 : 1), vy: -150 - i * 24, r: i * 50, vr: 500 + i * 160, down: false, t: 0 }); h.fg = -0.53; st.on = true;
    S.fx.front.push(function (g, ox, fy) { if (!st.on) return; f.forEach(function (q) { if (!q.gone) finger(g, q.x - ox, fy + q.y, q); }); });
    S.each = function (dt) { f.forEach(function (q) { if (q.down || q.gone) return; q.vy += 520 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.r += q.vr * dt; if (q.y >= -2) { q.y = -2; if (q.vy > 90) { q.vy *= -0.3; q.vx *= 0.5; sfx('tick', 0.9 + q.vx * 0.004, 0.6); } else { q.down = true; q.r = 0; } } }); };
    H.land(c, S, d); L.flip = d > 0; k.play(L, 'stand', 0); H.clang(S, X, -40, 1.3, -PI / 2); bits(X, -40, 26, d); thud(A.x, 0.9); o.scars.push([A.x - 22, 18], [A.x + 2, 22]); k.go(A, A.x - d * 7, 0.2); k.hold(0.14); doors(0, 1); doors(0, 2); sfx('guard_break', 0.6); yield 0.06; doors(1);
    k.play(L, 'hit', 0.3, 0, 1); steer(h, { x: x - d * 16, y: -112, s: 80 }, 0.2, out); k.go(L, x + d * 6, 0.24, k.eOut); yield 0.12; k.cut(A, 'slash2', 0.12); k.go(A, A.x + d * 12, 0.2); yield 0.12; k.arc(A, 1, 30, 1); sfx('swing', 0.8); yield 0.36;                                        // thrown back, all of it
    k.play(L, 'stand', 0.4); k.go(L, x, 0.4, k.eIO); steer(h, { x: x - d * 26, y: -60, s: 60 }, 0.4); yield 0.6; steer(h, { x: x - d * 34, y: -9, s: -90 }, 0.5); k.play(A, 'idle', 0.3); yield 0.3;                                   // it looks for them with what is left. They are coming
    f.forEach(function (q, i) { var x0 = q.x, x1 = x - d * 34; run(0.75 + i * 0.09, function (u) { q.x = mix(x0, x1, u); q.w = u * 9 % 1; q.on = u < 1; q.dir = x1 > x0 ? 1 : -1; if (u >= 1 && !q.gone) { q.gone = true; h.fg = -0.53 + 0.28 * (i + 1); sfx('tick', 0.7 + i * 0.12); } }, k.eLin); }); for (i = 0; i < 8; i++) { yield 0.12; sfx('tick', 1.5 + (i & 1) * 0.2, 0.3); }
    yield 0.2; steer(h, { w: 0 }, 0.3); yield 0.2;
  });
  // one finger: two bones and a joint. It goes as a worm goes
  function finger(g, x, y, q) { var a, b, i, u, w = q.on ? M.sin(q.w * PI) : 0.25, l = 13 - w * 4, D = q.dir || 1; if (!q.down) { a = q.r * PI / 180; for (i = -6; i <= 6; i++) box(g, INK, x + M.cos(a) * i - 2, y + M.sin(a) * i - 2, 4, 4); for (i = -6; i <= 6; i++) box(g, B5, x + M.cos(a) * i - 1, y + M.sin(a) * i - 1, i < 0 ? 3 : 2, 2); return; }
    for (b = 0; b < 2; b++) for (i = 0; i <= 12; i++) { u = i / 12; box(g, b ? i % 6 === 0 ? B2 : B5 : INK, x + D * (u - 0.5) * l - (b ? 1 : 2), y - M.sin(u * PI) * w * 11 - (b ? 1 : 2), b ? 2 : 4, b ? 2 : 4); } }

  // F. You do to it what it does to you: the doors go out one by one, and when it is light again its ribs have shut on nothing. You are far away in the door behind it, and small; and then you come out, through it
  add('1', 'F', 'itsway', 'p', function* (c, A, L, d, S, o) {
    var i, x = L.x, x0 = A.x, q = { x: S.mid + d * 56, y: -6, s: 0.6, col: INK }, on = false; S.still = true; H.near(S, 1, S.mid); k.play(L, 'tell_G', 0.6, 0, 3); k.play(A, 'tell_F', 0.3, 0, 3); S.st.top = 'r'; yield 0.36;
    S.fx.back.push(function (g, ox, fy) { if (on) shape(g, A, ox, fy, q); }); for (i = 0; i < 6; i++) { yield i < 3 ? 0.12 : 0.07; doors(0, [5, 0, 4, 1, 2, 3][i]); sfx('step', 0.9 + i * 0.08, 0.7); if (i === 1) { k.play(A, 'dash', 0.2); k.go(A, x0 + d * 20, 0.24, k.eIn); } }
    A.hidden = true; yield 0.1; k.go(L, x0 + d * 58, 0.1, k.eIn); k.play(L, 'g_shut', 0.08, 0, 0); sfx('whoosh_h', 0.6); yield 0.1; sfx('stone', 1); H.clang(S, L.x - d * 16, -46, 0.4); k.play(L, 'g_shut', 0.9, 0, 1); yield 0.3;
    for (i = 0; i < 6; i++) if (i !== 3) doors(1, i); k.play(A, 'stand', 0); A.flip = d > 0; k.halt(A); A.x = x0; yield 0.42;                                                                          // it holds itself in its arms
    on = true; doors(1, 3); sfx('bell', 0.5, 0.5); yield 0.62; L.bend = function (P) { P[33] = L.sp || 0; }; run(0.3, function (u) { L.sp = 180 * u; }); sfx('stone', 0.7, 0.6); yield 0.42;                    // its head turns round. You are standing in the door
    k.play(A, 'sprint', 0); steer(q, { s: 1, y: 0, x: L.x + d * 26 }, 0.34, inn); for (i = 0; i < 5; i++) { sfx('step', 0.9 + i * 0.15, 0.4 + i * 0.15); yield 0.068; }
    on = false; A.hidden = false; S.st.top = 'p'; A.x = A.px = L.x + d * 16; A.y = -22; k.play(A, 'spincut', 0.2, 2, 4); k.hop(A, x0 - d * 4, 16, 0.3); H.land(c, S, d); L.flip = d > 0; L.bend = null; L.x = x0 + d * 58; k.play(L, 'g_burst'); H.clang(S, L.x - d * 8, -46, 1.2, d > 0 ? PI : 0); bits(L.x - d * 10, -46, 26, -d); k.line(L.x + d * 40, -38, L.x - d * 56, -30, 7, 0.22); k.hold(0.13); k.shake(5); sfx('guard_break', 0.7);
    yield 0.24; k.play(A, 'crouchland', 0.4, 1, 4); A.flip = d > 0; yield 0.62; k.play(A, 'turnaway', 0.2, 2, 3); A.flip = d < 0; yield 0.3;
  });

  // ================================================================ FORM 1: the same from both

  // SS. All the light goes out, and what there is of it is steel on bone: you see the fight in three sparks, and each time you are both somewhere else
  add('1', 'SS', 'sparks', 'x', function* (c, A, L, d, S, o) {
    var P = S.P, V = S.V, m = S.mid, i, q, he = A === V; S.still = true; H.near(S, 1, m + 6); k.play(P, 'tell_S', 0.2, 0, 3); k.play(V, 'tell_S', 0.4, 0, 3); yield 0.3; for (i = 0; i < 6; i++) { doors(0, i); yield 0.035; } sfx('step', 0.5);
    away(); yield 0.3;
    var F = [[-34, 0, 'slash2', 2, 24, 0, 'strike', 2, -8, -44, 2], [-8, -46, 'strike', 2, 34, 0, 'parry', 1, 14, -78, 4], [30, 0, 'spin', 2, -26, 0, 'slash2', 2, 6, -34, 1]];
    for (i = 0; i < 3; i++) {
      q = F[i]; P.hidden = V.hidden = false; k.halt(P); k.halt(V); P.x = P.px = m + q[0]; P.y = q[1]; V.x = V.px = m + q[4]; P.flip = P.x > V.x; V.flip = !P.flip; k.pose(P, q[2], q[3]); k.pose(V, q[6], q[7]); V.aim = { x: m + q[8] + (V.flip ? 6 : -6), y: q[9], s: 20, fg: 0.7, w: 1 }; doors(1, q[10]);
      H.clang(S, m + q[8], q[9], 1.1); sfx('clang', 0.8 + i * 0.15); yield 0.1; doors(0); away(); yield 0.14 + i * 0.09;
    }
    V.aim = null; yield 0.1; P.hidden = V.hidden = false; P.y = 0; P.flip = false; V.flip = true;                                           // the last one is not a spark
    if (he) { P.x = P.px = m - 46; V.x = V.px = m + 12; k.play(V, 'strike', 0.4, 3, 4); } else { P.x = P.px = m - 30; V.x = V.px = m + 42; k.play(P, 'strike', 0.3, 3, 4); }
    H.land(c, S, d); if (he) { k.play(P, 'slam', 0.7, 1, 4); thud(P.x, 0.8); } else { k.play(V, 'stagger', 0.7, 0, 5); k.go(V, m + 54, 0.3); k.slash(P.x + 12, -34, 38, -0.4, 1, 8, 1, 1); } yield 0.06; doors(1); k.hold(0.08); sfx('guard_break', 0.8); yield 0.8;
  });

  // FF. The doors go out for a moment, and you have changed places; you both look round; they go out again, and the one is standing on the other
  add('1', 'FF', 'changed', 'x', function* (c, A, L, d, S, o) {
    var P = S.P, V = S.V, m = S.mid, he = A === V, h; S.still = true; H.near(S, 1, m); k.play(P, 'tell_F', 0.3, 0, 3); k.play(V, 'tell_F', 0.5, 0, 2); yield 0.36; k.play(P, 'sprint'); k.go(P, m - 20, 0.2, k.eIn); yield 0.16;
    function off() { doors(0); away(); sfx('step', 0.6); } function on() { doors(1); P.hidden = V.hidden = false; }
    off(); yield 0.24; P.x = P.px = m + 56; V.x = V.px = m - 48; P.flip = false; V.flip = true; k.play(P, 'guard', 0.2, 1, 2); k.play(V, 'stand', 0); on(); yield 0.6;                       // back to back, and nobody there
    k.play(P, 'turnaway', 0.22, 0, 2); V.bend = function (Z) { Z[33] = V.sp || 0; }; run(0.3, function (u) { V.sp = 170 * u; }); yield 0.3; P.flip = true; k.play(P, 'tell_G', 0.12, 0, 1); yield 0.3;
    off(); V.bend = null; yield 0.3; V.flip = true; P.flip = false; on();
    if (he) { P.x = P.px = m - 34; V.x = V.px = m + 4; k.play(V, 'stand', 0); h = take(V, -90, 0.9); h.x = P.x + 2; h.y = -44; k.play(P, 'guard', 0.2, 1, 2); yield 0.5; steer(h, { y: -8 }, 0.05, k.eIn); yield 0.05; H.land(c, S, d); k.play(P, 'slam', 0.6, 1, 4); thud(P.x, 0.9); o.scars.push([P.x - 14, 26]); yield 0.5; steer(h, { w: 0 }, 0.3); }      // the hand is on your hood already
    else { V.x = V.px = m + 40; k.play(V, 'stand', 0); P.x = P.px = V.x - 4; P.y = -94; k.play(P, 'g_spike', 0); yield 0.5; k.ts(0.5); yield 0.04; k.ts(1); k.lift(P, -66, 0.06, k.eIn); yield 0.06; H.land(c, S, d); k.halt(P); k.play(V, 'stagger', 0.8, 2, 5); H.clang(S, V.x - 6, -62, 1); k.lift(P, -34, 0.2, k.eIn); yield 0.2; k.shake(4); yield 0.2; k.play(P, 'flip', 0.36, 1, 5); k.hop(P, m - 30, 26, 0.36); P.land = 'land'; yield 0.5; }      // you are on its shoulders
    yield 0.2;
  });

  // GG, in both forms. It moves your sword out of the way with one finger, carefully; then the finger flicks, or the sword does
  add('12', 'GG', 'onefinger', 'x', function* (c, A, L, d, S, o) {
    var P = S.P, V = S.V, he = A === V, h, x = P.x, i; S.still = true; H.near(S, 1.06, S.mid); k.play(P, 'g_yield', 0, 0, 0); k.go(V, x + 82, 0.5, k.eIO); yield 0.5; h = take(V, -8, 0.5); steer(h, { x: x + 40, y: -46, s: 0, fg: -0.53 }, 0.5); yield 0.75;      // one finger
    steer(h, { x: x + 27, y: -42 }, 0.2); yield 0.24; sfx('tick', 1.3); yield 0.3; k.play(P, 'g_yield', 0.9, 0, 3); steer(h, { y: -12, x: x + 31, s: -30 }, 0.86); for (i = 0; i < 4; i++) { yield 0.2; sfx('tick', 1.1 - i * 0.1, 0.4); } yield 0.4;
    if (he) { steer(h, { x: x + 40, y: -30, s: 100 }, 0.3); yield 0.5; steer(h, { x: x + 24, s: -4, y: -26 }, 0.03, k.eLin); yield 0.03; H.land(c, S, d); k.play(P, 'g_flick'); H.near(S, 1.02, S.mid - 18); k.hop(P, x - 22, 12, 0.3); H.clang(S, x + 8, -26, 1); k.kick(-9, 0); k.hold(0.08); yield 0.3; flat(P); k.play(P, 'tumble', 0.4, 2, 4); k.go(P, x - 28, 0.3); yield 0.4; steer(h, { w: 0 }, 0.4); yield 0.2; }
    else { yield 0.2; k.play(P, 'uppercut', 0.12, 1, 2); k.play(P, 'g_yield', 0.05, 3, 0); k.cut(P, 'slash2', 0.07); k.go(P, x + 22, 0.08); yield 0.07; k.arc(P, 1, 34, 1); H.land(c, S, d); H.clang(S, x + 34, -40, 1.2); k.play(V, 'hit', 0.5, 0, 1); steer(h, { x: x + 62, y: -118, s: 100, fg: 1 }, 0.16, out); k.go(V, S.mid + 42, 0.4, k.eOut); k.hold(0.1); yield 0.6; h.fg = 0.4; steer(h, { w: 0 }, 0.4); k.play(V, o.form === 2 ? 'c_still' : 'stand', 0.4); yield 0.3; }
  });
  yours('g_yield', [300, 300, 300, 300], { fast: 0.05 }, [[84, 17], [50, 16.4], [10, 14], [-24, 11]].map(function (q) { return { h: [-2, 9.4], n: [1, 18], f: [5, 0], g: [-7, 0], a: [9, q[1]], s: q[0], o: [8, q[1] - 1], of: 1, r: q[0] < 20 ? -14 : 2 }; }));
  yours('g_flick', [90, 90, 200], { fast: 0.02 }, [{ h: [2, 11], n: [-6, 16], b: 3, f: [12, 9], g: [9, 4], a: [6, 24], s: 60, o: [8, 22], fg: 1, r: 30 }, { h: [0, 12], n: [-9, 14], b: 3, f: [10, 16], g: [9, 10], a: [0, 24], s: 90, o: [4, 24], fg: 1, r: 36 }, { h: [0, 10], n: [-9, 11], b: 2, f: [9, 14], g: [8, 9], a: [-4, 20], s: 120, o: [0, 22], fg: 1, r: 30 }]);
  // straight down, with all of you behind it
  yours('g_spike', [200, 200], { loop: true, fast: 0.03 }, [{ h: [-3, 9], n: [1, 18], b: -0.6, f: [5, 3], g: [-8, 4], a: [6, 17], s: -90, o: [4, 18], of: 1, r: -20 }, { h: [-3, 9], n: [1, 18], b: -0.6, f: [5, 3], g: [-8, 4], a: [6, 17], s: -90, o: [4, 18], of: 1, r: -24 }]);

  // ================================================================ FORM 2: the white is not a floor
  function splash(x, v, up) { S.st.fx.burst('shard', x, -3, 10 + v * 16 | 0, { dir: -PI / 2, spread: 1.3, speed: (up || 1) * (1 + v * 0.8), colors: [B5, B5, B4, INK] }); sfx('splash', 0.5 + 0.3 * (1 - v), 0.5 + v * 0.4); k.shake(1 + v * 3); }
  // the white rises where something is in it: q { x, h, w }
  function hump(q) { S.fx.front.push(function (g, ox, fy) { var i, y, b = R.Grit.beat(), e; if (!(q.h > 0.5)) return; for (i = -q.w; i <= q.w; i += 2) { e = M.cos(i / q.w * PI / 2); y = q.h * e * (0.7 + 0.5 * R.Grit.h(i & 63, b & 3, 9)); box(g, B5, q.x - ox + i, fy + 1 - y, 2, y + 1); if (R.Grit.h(i & 63, b & 3, 4) > 0.75) box(g, INK, q.x - ox + i, fy - y * 0.6, 1, 2); } }); return q; }
  // all of it on a hook: it hangs from a point high over it and swings by deg
  function swung(a, deg, top) { var r = deg * PI / 180, s = M.sin(r), z = M.cos(r); return function (P) { [0, 2, 5, 7, 11, 16].forEach(function (i) { var x = P[i], y = P[i + 1] - top; P[i] = x * z - y * s; P[i + 1] = x * s + y * z + top; }); P[20] += deg; }; }
  function sink(a, y, sec, e) { a.sink = true; k.lift(a, y, sec, e || k.eIO); }

  // S. It goes down into the white until only the ring is left of it, like a moon; the moon comes to you and sets; and then it stands up under you
  add('2', 'S', 'moonset', 'r', function* (c, A, L, d, S, o) {
    var x = L.x, X = A.x, h, w = hump({ x: A.x, h: 0, w: 26 }); S.still = true; H.near(S, 1.02, S.mid); k.play(L, 'tell_F', 0.3, 0, 3); sink(A, 72, 0.7); steer(o, { mist: -0.95 }, 0.9); w.h = 5; sfx('splash', 0.4, 0.6); S.each = function () { w.x = A.x; }; yield 0.9;
    k.go(A, x + d * -34, 0.9, k.eIO); yield 0.5; k.play(L, 'dash', 0.2, 0, 2); k.go(L, x - d * 0 - 6, 0.3); yield 0.45; k.play(L, 'g_yield', 0.4, 1, 3); yield 0.3; k.lift(A, 112, 0.5, k.eIn); yield 0.4; steer(w, { h: 0 }, 0.2); yield 0.5;      // gone. You are looking at the place where it was
    k.halt(A); A.x = A.px = L.x + 8; k.play(A, 'leap', 0, 2, 2); h = take(A, 88, 1); h.x = L.x; h.y = 4; A.y = 100; w.x = L.x; w.h = 12; w.w = 34; S.each = null; k.lift(A, 0, 0.13, k.eOut); steer(h, { y: -116 }, 0.12, k.eLin); splash(L.x, 1, 1.6); sfx('whoosh_h', 0.5); hang(L, h, 0, -7, 0.02); yield 0.05;
    H.land(c, S, d); k.play(L, 'g_flick'); k.halt(A); k.lift(A, 0, 0.08, k.eOut); H.near(S, 1, S.mid); k.kick(0, -10); k.shake(6); sfx('guard_break', 0.5); k.hold(0.1); steer(w, { h: 0 }, 0.3); yield 0.14; S.each = null; L.y = -124;
    k.play(L, 'flung'); k.hop(L, x - d * 46, 34, 0.62); L.land = 'slam'; steer(h, { s: 60 }, 0.2); yield 0.6; flat(L); k.play(L, 'slam', 0.7, 1, 4); thud(L.x, 1); splash(L.x, 0.6); yield 0.4;                                                          // up out of the picture, and down
    A.sink = true; steer(h, { w: 0 }, 0.3); k.play(A, 'c_still', 0.2); k.lift(A, 112, 0.3, k.eIn); yield 0.36; A.x = A.px = X; splash(X, 0.4); steer(o, { mist: 0.5 }, 0.5); k.lift(A, 0, 0.4, k.eOut); yield 0.5;
  });

  // G. It lets itself down over you, shuts, and goes under with you in it. It comes up alone. After a while it puts you back
  add('2', 'G', 'keeps', 'r', function* (c, A, L, d, S, o) {
    var x = L.x, X = A.x, h, a, w = hump({ x: x, h: 0, w: 30 }), z = X + d * 40; S.still = true; H.near(S, 1.02, S.mid + 4); k.play(A, 'tell_G', 0.3, 0, 1); k.lift(A, -46, 0.3); k.play(L, 'tell_S', 0.12, 0, 3); yield 0.16; k.play(L, 'sprint'); k.go(L, z, 0.24, k.eIn); yield 0.22; k.cut(L, 'slash2', 0.1); yield 0.1; k.arc(L, 1, 28, 0);      // over your sword
    k.play(A, 'c_cage', 0.2, 1, 1); k.go(A, z - d * 14, 0.2); A.bend = function (P) { P[32] = 1; }; yield 0.34; k.lift(A, 6, 0.09, k.eIn); yield 0.09; A.bend = null; S.st.top = 'r'; k.play(A, 'g_shut', 0.06, 0, 0); H.land(c, S, d); k.play(L, 'caught'); L.flip = false; H.clang(S, z, -36, 0.7); sfx('stone', 0.8); sfx('grab', 0.6); k.hold(0.12); yield 0.3;
    w.x = z; steer(w, { h: 9 }, 0.2); A.sink = L.sink = true; k.lift(A, 118, 0.8, k.eIn); k.lift(L, 49, 0.8, k.eIn); sfx('whoosh_s', 0.4, 0.6); for (h = 0; h < 4; h++) { yield 0.2; L.x += h & 1 ? 2 : -2; } splash(z, 0.5); steer(w, { h: 0 }, 0.3); k.halt(L); L.x = L.px = -500; yield 0.55;      // nothing at all
    k.halt(A); A.y = 86; A.x = A.px = X; k.play(A, 'c_still', 0); k.lift(A, 0, 0.8, k.eOut); yield 0.95; h = take(A, -90, 0.6); steer(h, { x: X + d * 32, y: 2 }, 0.3); yield 0.3; splash(X + d * 32, 0.2);                                                    // it remembers something
    a = part('arm', x + d * 4, 74, false, false, true); a.aim = { x: x, y: 34, s: 90, fg: 0.1, w: 1 }; L.over = true; L.flip = false; k.play(L, 'g_limp'); L.sink = true; hang(L, a.aim, 0, 2, 0); w.x = x; w.h = 6; w.w = 18; splash(x, 0.4); steer(a.aim, { y: -56 }, 0.5, out); yield 0.85;
    a.aim.fg = 1; S.each = null; L.over = L.sink = false; L.y += 42; k.play(L, 'slam', 0.18, 0, 1); k.lift(L, 0, 0.1, k.eIn); yield 0.1; flat(L); k.play(L, 'slam', 0.6, 1, 4); thud(L.x, 0.5); steer(w, { h: 0 }, 0.3); steer(a.aim, { y: 40 }, 0.35, k.eIn); steer(h, { w: 0 }, 0.4); yield 0.42; a.on = false;
  });

  // F. It hangs still. Its shadow on the white has legs, and walks over to yours, and strikes it; and it is you that falls
  add('2', 'F', 'shade', 'r', function* (c, A, L, d, S, o) {
    var x = L.x, X = A.x, a, b, q = { x: X, y: 0, s: 1.2, col: Q.stone[2] }, e = { x: x, y: 0, s: 1.2, col: Q.stone[2] }, i; S.still = true; H.near(S, 1.02, S.mid); k.play(L, 'guard', 0.3, 0, 2); steer(o, { mist: 1.15 }, 0.5);
    a = k.actor('pale', X, true); a.legsOn = true; k.play(a, 'stand'); b = k.actor('ash7', x, false); k.play(b, 'guard', 0.3, 0, 2); a.on = b.on = true; S.more.push(a, b);
    S.fx.back.push(function (g, ox, fy) { var l = O.legs, r = O.riv; shape(g, b, ox, fy, e); O.legs = 1; O.riv = 'none'; shape(g, a, ox, fy, q); O.legs = l; O.riv = r; }); yield 0.7;
    k.play(a, 'g_walk'); steer(q, { x: x - d * 54 }, 1.3, k.eLin); for (i = 0; i < 4; i++) { yield 0.33; sfx('step', 0.5, 0.35); if (i === 1) k.play(L, 'tell_G', 0.2, 0, 1); }                                             // it has got down and goes
    k.play(a, 'tell_S', 0.4, 0, 3); yield 0.62; k.cut(a, 'strike', 0.08); sfx('whoosh_h', 0.5); yield 0.08; H.land(c, S, d); k.play(L, 'g_flick'); k.hop(L, x + d * 10, 10, 0.24); k.play(b, 'slam', 0.7, 1, 4); k.shake(5); k.kick(d * 8, 3); sfx('guard_break', 0.5); k.hold(0.12); steer(e, { x: x + d * 8 }, 0.2); yield 0.24;
    flat(L); k.play(L, 'slam', 0.6, 1, 4); thud(L.x, 0.7); yield 0.5; k.play(a, 'g_walk'); a.flip = !a.flip; steer(q, { x: X }, 0.7, k.eLin); k.play(b, 'tumble', 0.4, 2, 4); yield 0.66; k.play(L, 'rise', 0.3); k.play(b, 'rise', 0.3); steer(o, { mist: 0.5 }, 0.3); steer(q, { sy: 0.02 }, 0.24); steer(e, { sy: 0.02 }, 0.24); yield 0.3;
  });

  // ================================================================ FORM 2: you win

  // S. You hang on to the end of its spine with your whole weight, as on a bell rope, until whatever it hangs from lets go. The head stays up there a moment longer
  add('2', 'S', 'bellrope', 'p', function* (c, A, L, d, S, o) {
    var x = L.x, X = x, i, w = { a: 0, n: 0 }, t = 0, r; S.still = true; H.near(S, 1, S.mid + 8); k.play(A, 'tell_S', 0.16, 0, 3); k.play(L, 'tell_F', 0.3, 0, 2); k.lift(L, -44, 0.34); yield 0.26; k.play(A, 'sprint'); k.go(A, x - d * 34, 0.26, k.eIn); yield 0.24; k.play(L, 'c_still', 0.2);
    k.play(A, 'leap', 0.08); k.hop(A, x - d * 8, 14, 0.18, -18); sfx('leap', 1); yield 0.18; k.halt(A); A.airborne = false; k.play(A, 'dangle'); H.clang(S, x - 4, -62, 0.7); k.play(L, 'hit', 0.2, 0, 0); yield 0.06; k.play(L, 'c_still', 0.2);
    S.each = function (dt) { t += dt; var a = M.sin(t * 6.4) * w.a; L.bend = function (P) { swung(L, -a, 150)(P); P[21] = w.n * 0.1; P[22] = w.n; P[34] = M.min(3, w.n / 14); }; A.x = x - d * 6 + M.sin(a * PI / 180) * 118 * (L.flip ? -1 : 1) * -1; A.y = L.y + 22 + (1 - M.cos(a * PI / 180)) * 90; };
    steer(w, { a: 15 }, 0.5); for (i = 0; i < 3; i++) { sfx('bell', 0.5 + i * 0.08, 0.7); steer(L, { y: -44 + (i + 1) * 5 }, 0.1); steer(w, { n: (i + 1) * 5 }, 0.1); k.shake(1 + i); yield 0.38; }                                   // it gives, and it gives
    steer(w, { a: 0, n: 40 }, 0.2); steer(L, { y: -14 }, 0.2, inn); yield 0.2; k.hold(0.06); sfx('string', 0.5);
    S.each = null; L.bend = null; r = part('head', x - d * 14, -112, L.flip, true); BARE = true; k.halt(L); L.y = 0; k.play(A, 'g_spike'); A.y = -8; A.x = x - d * 54; yield 0.05; H.land(c, S, d); L.flip = d > 0; k.play(L, 'c_fold', 0.12, 2, 3); L.x = L.px = X + d * 4; L.sink = true; L.y = 9; thud(L.x, 1.2); splash(L.x, 1); bits(L.x, -6, 26, d); k.kick(0, 10); k.shake(7); k.hold(0.14); sfx('bell', 0.3); sfx('guard_break', 0.45); flat(A); k.play(A, 'crouchland', 0.5, 1, 4);
    yield 0.62; i = { x: x + d * 0, y: -22 }; run(0.2, function (u) { r.at.y = mix(-112, i.y, u); r.at.r = 60 * u; }, k.eIn); yield 0.2; sfx('clank', 0.6); k.shake(2.4); k.play(A, 'flip', 0.36, 1, 5); k.hop(A, S.mid - d * 44, 16, 0.4); A.land = 'land'; yield 0.34;                       // and then the head
    k.play(L, 'c_still', 0.5); k.lift(L, 0, 0.3); L.x = X; steer(r.at, { x: x - d * 14, y: -84, r: 0 }, 0.44, out); yield 0.46; r.on = false; BARE = false; yield 0.06;
  });

  // G. It puts its arm into the white and its hand comes up at your feet; you nail that hand to the ground, and it cannot get away from its own arm
  add('2', 'G', 'nail', 'p', function* (c, A, L, d, S, o) {
    var x = A.x, X = L.x, h, a, i, w = hump({ x: x + 14, h: 0, w: 16 }); S.still = true; H.near(S, 1.02, S.mid); k.play(A, 'tell_G', 0.3, 0, 2); h = take(L, -90, 0.4); steer(h, { y: -60 }, 0.3); yield 0.34; steer(h, { x: X - d * 30, y: 6 }, 0.12, k.eIn); yield 0.12; splash(X - d * 30, 0.4); yield 0.4;      // in, to the wrist
    a = part('arm', x + 34, 72, true, false, true); a.aim = { x: x + 15, y: 30, s: 90, fg: 1, w: 1 }; w.h = 5; steer(a.aim, { y: -46 }, 0.3, out); splash(x + 14, 0.4); yield 0.5; k.play(A, 'leap', 0.08); k.hop(A, x + 8, 20, 0.34, -52); sfx('leap', 1.1); steer(a.aim, { y: -5, s: 176, x: x + 10 }, 0.16, inn); yield 0.2; sfx('land', 0.8, 0.7); yield 0.14;      // it shuts where you were
    k.halt(A); k.play(A, 'g_spike'); k.ts(0.5); yield 0.05; k.ts(1); k.lift(A, -6, 0.08, k.eIn); yield 0.08; k.halt(A); A.y = -6; H.land(c, S, d); H.clang(S, x + 14, -4, 1.3); thud(x + 12, 1); splash(x + 12, 0.7); bits(x + 14, -3, 20, d); k.hold(0.14); sfx('guard_break', 0.8); L.flip = d > 0;
    L.sink = true; k.play(L, 'g_down', 0.12, 0, 1); k.lift(L, 26, 0.09, k.eIn); steer(h, { x: X - d * 38, y: 20, s: -90 }, 0.09); yield 0.09; thud(X - d * 20, 1); splash(X - d * 24, 0.9); k.shake(6);                                              // and all of it is pulled down to the floor
    for (i = 0; i < 3; i++) { yield 0.26; k.lift(L, 12, 0.14, k.eOut); sfx('stone', 0.6 + i * 0.1, 0.6); a.aim.fg = 0.3; yield 0.16; k.lift(L, 26, 0.07, k.eIn); a.aim.fg = 1; yield 0.07; k.shake(2); sfx('land', 0.7, 0.5); }
    yield 0.2; k.play(A, 'flip', 0.3, 1, 5); k.hop(A, x - 14, 18, 0.34); A.land = 'land'; steer(a.aim, { y: 40, s: 90 }, 0.12, k.eIn); steer(w, { h: 0 }, 0.2); splash(x + 14, 0.3); sfx('clank', 1.3); yield 0.14; a.on = false; k.play(L, 'c_still', 0.4); k.lift(L, 0, 0.4, k.eOut); steer(h, { w: 0 }, 0.4); yield 0.44;
  });
  O.clip('g_down', [80, 900], { fast: 0.03 }, [p([-6, 30], [16, 42], [10, 0], [-10, 0], [38, 6], -90, [6, 20], { b: -5, fg: 0.6, r: -40 }), p([-8, 32], [18, 36], [10, 0], [-10, 0], [38, 2], -90, [10, 24], { b: -7, fg: 0.6, r: -70 })]);

  // F. You go into the white, as it does. It puts its face to the ground to look for you, and you come up through it
  add('2', 'F', 'through', 'p', function* (c, A, L, d, S, o) {
    var x = A.x, X = L.x, z = X - d * 30, w = hump({ x: x, h: 0, w: 16 }), r; S.still = true; H.near(S, 1, S.mid + 4); k.play(L, 'tell_G', 0.4, 0, 2); k.play(A, 'tell_F', 0.2, 0, 3); yield 0.3; k.play(L, 'guard', 0.2, 0, 1); k.play(L, 'c_still', 0.4); k.play(A, 'g_yield', 0.1, 1, 2); w.h = 5; sink(A, 56, 0.36, k.eIn); splash(x, 0.5); yield 0.4; steer(w, { h: 0 }, 0.2); A.hidden = true;
    yield 0.3; k.play(L, 'g_peer', 0.9, 0, 2); yield 0.95; L.bend = function (P) { P[33] = L.sp || 0; }; run(0.5, function (u) { L.sp = 40 * M.sin(u * PI * 2); }); sfx('stone', 0.5, 0.4); yield 0.75;                                                        // its face is on the ground
    z = R.Art.paleAt7(L, 'head').x; A.hidden = false; A.x = A.px = z; A.y = 44; k.play(A, 'uppercut', 0.06, 0, 2); k.lift(A, -34, 0.07, k.eLin); w.x = z; w.w = 24; w.h = 12; splash(z, 1, 1.5); sfx('whoosh_h', 0.8); yield 0.07; A.sink = false;
    r = part('head', z, -44, L.flip, true); BARE = true; L.bend = null; H.land(c, S, d); L.flip = d > 0; k.halt(A); k.play(A, 'g_rise'); k.lift(A, -112, 0.3, k.eOut); S.each = function () { if (r.up !== 2) { r.at.x = A.x + 2; r.at.y = A.y - 22; r.at.r += 9; } }; k.play(L, 'g_burst', 0.6, 0, 1); k.go(L, X + d * 6, 0.2); H.clang(S, z, -44, 1.2); k.hold(0.13); k.kick(0, -10); k.shake(6); sfx('guard_break', 0.9); sfx('bell', 0.7); steer(w, { h: 0 }, 0.4);
    yield 0.4; r.up = 2; run(0.5, function (u) { r.at.y = mix(-134, -84, inn(u)); r.at.x = mix(z, X - d * 14, u); r.at.r = mix(r.at.r, 360, u); }, k.eLin); k.play(L, 'c_still', 0.4); k.go(L, X, 0.4); k.play(A, 'flip', 0.4, 1, 5); k.hop(A, x + d * 10, 6, 0.5); A.land = 'crouchland'; yield 0.5; sfx('clank', 0.8); k.shake(2); r.on = false; BARE = false; yield 0.4;
  });
  O.clip('g_peer', [300, 300, 300], { fast: 0.1 }, [p([-4, 42], [14, 60], [9, 0], [-11, 0], [30, 8], -50, [14, 20], { b: -4, fg: 0.6, r: -30, u: [0, 0, 0.4, 0] }), p([-4, 42], [22, 44], [9, 0], [-11, 0], [42, 4], -30, [6, 10], { b: -8, fg: 0.8, r: -60, u: [0, 0, 0.6, 0] }), p([-4, 38], [27, 25], [9, 0], [-11, 0], [54, 3], -16, [4, 4], { b: -9, fg: 0.8, r: -84, u: [0, 0, 0.6, 0] })]);
  yours('g_rise', [120, 120], { loop: true, fast: 0.03 }, [{ h: [0, 11], n: [0.6, 20.4], b: 1, f: [2, -1], g: [-4, 0], a: [6, 31], s: 82, e: 1, o: [-7, 12], fg: 1, r: 20 }, { h: [0, 11], n: [0.6, 20.4], b: 1, f: [3, 1], g: [-3, -2], a: [6, 31], s: 86, e: 1, o: [-8, 13], fg: 1, r: 16 }]);

  // ================================================================ FORM 2: the same from both

  // SS. It hangs from its own neck: struck, it swings away like a bell, and like a bell it comes back
  add('2', 'SS', 'pendulum', 'x', function* (c, A, L, d, S, o) {
    var P = S.P, V = S.V, m = S.mid, he = A === V, w = { a: 0 }, h; S.still = true; H.near(S, 1, m); k.play(P, 'tell_S', 0.2, 0, 3); k.play(V, 'tell_S', 0.34, 0, 2); yield 0.3; k.play(P, 'sprint'); k.go(P, m - 22, 0.18, k.eIn); k.go(V, m + 28, 0.2, k.eIn); yield 0.12; k.cut(P, 'slash2', 0.08); k.cut(V, 'strike', 0.08); yield 0.08;
    H.clang(S, m + 4, -36, 1.3); k.hold(0.08); V.bend = function (Z) { swung(V, w.a, 170)(Z); }; k.play(V, 'g_hung', 0.2, 0, 0); k.play(P, 'skid', 0.3); k.go(P, m - 44, 0.3); steer(w, { a: -28 }, 0.5, out); sfx('bell', 0.4); yield 0.66;                                                    // away
    if (he) { k.play(P, 'g_yield', 0.3, 0, 1); steer(w, { a: 34 }, 0.42, inn); yield 0.26; k.play(P, 'guard', 0.1, 1, 2); yield 0.14; H.land(c, S, d); k.play(P, 'g_flick'); k.hop(P, m - 74, 26, 0.42); H.near(S, 1, m - 12); H.clang(S, m - 34, -34, 1); k.kick(-10, 0); k.shake(6); sfx('bell', 0.3); sfx('guard_break', 0.5); k.hold(0.1); yield 0.42; flat(P); k.play(P, 'slam', 0.6, 1, 4); thud(P.x, 0.8); steer(w, { a: -14 }, 0.5); yield 0.5; steer(w, { a: 0 }, 0.4); yield 0.4; }
    else { steer(w, { a: 28 }, 0.46, io); yield 0.14; k.play(P, 'slide', 0.4, 1, 3); k.go(P, m + 34, 0.34, k.eLin); yield 0.36; P.flip = true; k.play(P, 'tell_S', 0.12, 1, 3); steer(w, { a: -10 }, 0.3, io); yield 0.18; k.cut(P, 'slash2', 0.08); k.hop(P, m + 30, 12, 0.3); yield 0.08; H.land(c, S, -1); V.flip = true; k.play(V, 'g_hung', 0.2, 1, 1); k.arc(P, 1, 38, 1); H.clang(S, m + 22, -44, 1.2); k.hold(0.12); steer(w, { a: 34 }, 0.3, out); sfx('bell', 0.6); yield 0.34;      // you slide under it, and have it from behind
      k.play(P, 'sprint'); k.go(P, m - 40, 0.3, k.eLin); steer(w, { a: -24 }, 0.5); yield 0.32; P.flip = false; k.play(P, 'crouchland', 0.3, 2, 4); yield 0.2; steer(w, { a: 0 }, 0.4); yield 0.4; }
    V.bend = null;
  });
  O.clip('g_hung', [200, 200], { fast: 0.08 }, [p([-4, 42], [2, 69], [9, 0], [-11, 0], [30, 50], 30, [20, 44], { b: 3, fg: 1, r: 10, u: [0.4, 0, 0, 0] }), p([-4, 42], [8, 66], [9, 0], [-11, 0], [34, 80], 60, [30, 60], { b: 5, fg: 1, r: 26, u: [0.8, 0, 0, 0] })]);

  // FF. You both go under. For a while there is only the white. The one comes up first, and the other comes up on top of him
  add('2', 'FF', 'below', 'x', function* (c, A, L, d, S, o) {
    var P = S.P, V = S.V, m = S.mid, he = A === V, h, w = hump({ x: P.x, h: 5, w: 16 }), v = hump({ x: V.x, h: 6, w: 24 }); S.still = true; H.near(S, 1.04, m); k.play(P, 'tell_F', 0.2, 0, 3); yield 0.2; steer(o, { mist: -0.95 }, 0.9); sink(P, 49, 0.4, k.eIn); sink(V, 112, 0.6, k.eIn); splash(P.x, 0.4); yield 0.3; splash(V.x, 0.5); yield 0.35;
    away(); P.y = V.y = 0; steer(w, { x: m + 34, h: 9 }, 0.55); steer(v, { x: m - 34, h: 11 }, 0.55); yield 0.56; steer(w, { x: m }, 0.4); steer(v, { x: m }, 0.4); yield 0.4; steer(w, { h: 0 }, 0.12); steer(v, { h: 0 }, 0.12); yield 0.4; k.halt(P); k.halt(V); w.x = m;                                                                               // two of you, going round each other
    if (he) { P.hidden = false; P.x = P.px = m - 14; P.y = 50; w.x = P.x; w.h = 5; splash(P.x, 0.4); k.play(P, 'guard', 0.2, 1, 2); k.lift(P, 0, 0.24, k.eOut); yield 0.5; steer(w, { h: 0 }, 0.2); k.play(P, 'turnaway', 0.2, 0, 1); yield 0.3; V.hidden = false; V.x = V.px = m + 22; V.y = 112; k.play(V, 'c_still', 0); h = take(V, -90, 1); h.x = m + 20; h.y = -20; k.lift(V, -8, 0.4, k.eOut); v.x = V.x; v.h = 8; splash(V.x, 0.6); steer(h, { x: P.x + 2, y: -78 }, 0.4); yield 0.62;
      steer(h, { y: 0 }, 0.07, inn); k.lift(P, 30, 0.07, k.eIn); yield 0.07; H.land(c, S, d); P.flip = false; k.halt(P); P.sink = true; P.y = 30; k.play(P, 'guard', 0.2, 1, 2); thud(P.x, 0.9); splash(P.x, 0.9); k.hold(0.12); sfx('guard_break', 0.5); steer(h, { y: -24 }, 0.3); yield 0.7; steer(v, { h: 0 }, 0.2); steer(h, { w: 0 }, 0.3); k.lift(P, 0, 0.3, k.eOut); splash(P.x, 0.3); k.lift(V, 0, 0.3); steer(o, { mist: 0.5 }, 0.3); k.play(P, 'leap', 0.2, 1, 2); yield 0.3; P.sink = false; }      // into the ground, to the hood
    else { V.hidden = false; V.x = V.px = m + 20; V.y = 112; v.x = V.x; v.h = 8; splash(V.x, 0.6); k.play(V, 'c_still', 0); k.lift(V, 26, 0.5, k.eOut); yield 0.75; V.bend = function (Z) { Z[33] = V.sp || 0; }; run(0.3, function (u) { V.sp = 120 * u; }); yield 0.34; h = R.Art.paleAt7(V, 'head'); P.hidden = false; P.sink = true; P.x = P.px = h.x - 30; P.y = 50; w.x = P.x; w.h = 9; splash(P.x, 0.8, 1.3); k.play(P, 'g_rise'); k.lift(P, -112, 0.26, k.eOut); k.go(P, h.x + 2, 0.3); sfx('leap', 0.8); yield 0.3; steer(w, { h: 0 }, 0.2); P.sink = false;
      k.play(P, 'g_spike'); yield 0.1; k.lift(P, h.y - 4, 0.07, k.eIn); yield 0.07; H.land(c, S, d); V.bend = null; V.flip = true; k.play(V, 'c_still', 0); V.sink = true; H.clang(S, h.x, h.y - 14, 1.2); k.halt(P); P.y = h.y - 8; k.lift(V, 82, 0.09, k.eIn); k.lift(P, h.y + 48, 0.09, k.eIn); yield 0.09; thud(h.x, 1); splash(h.x, 1, 1.4); k.hold(0.12); sfx('guard_break', 0.5); yield 0.6;      // you stand on its head, and that is all there is of it
      k.play(P, 'flip', 0.34, 1, 5); k.hop(P, m - 44, 18, 0.36); P.land = 'land'; yield 0.3; steer(v, { h: 0 }, 0.3); steer(o, { mist: 0.5 }, 0.5); k.lift(V, 0, 0.5, k.eOut); yield 0.5; }
  });
  O.clip('g_burst', [130, 260, 420, 320], { fast: 0 }, [p([6, 38], [16, 62], [16, 0], [-14, 0], [46, 78], 60, [30, 74], { b: 6, fg: 1, r: 26, u: [1, 0, 0, 0] }), p([2, 30], [18, 50], [16, 0], [-16, 0], [48, 40], -20, [34, 30], { b: -2, fg: 1, r: -30, u: [0.9, 0, 0, 0] }), p([-6, 21], [14, 38], [14, 0], [-18, 0], [38, 2], -8, [20, 3], { b: -6, fg: 0.8, r: -50, u: [0.6, 0, 0, 0] }), p([-5, 32], [6, 57], [11, 0], [-13, 0], [32, 2], -6, [2, 14], { b: -3, fg: 0.6, r: -14, u: [0.1, 0, 0, 0] })]);
})(globalThis.RIVAL = globalThis.RIVAL || {});
