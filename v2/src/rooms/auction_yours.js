// The Auction: the blows YOU land on him. Whoever lands one must take the lot; so each has two ends (prize):
//   a good lot: you are proud of it and the crowd sees it.   a cursed one: its chain shuts round your ankle, and the winner is the one who falls
//   S  paddles (over the raised paddles, down on him with the lot under your boots)   chaincut (h, the lot falls on his hammer; you run up the handle)
//   G  going (going once, going twice; the third knock he gets back)   comesback (h, he hits the lot at you; you duck; it comes back, you duck; he does not)
//   F  emptycloth (he guards against a cloth with nobody in it)   bid (h, you bid; he cannot help pointing at you, and the crowd plays him back)
//   ties, for either winner: SS ride (both hang on the lot as it swings out), GG bidding (two guards who outbid each other), FF undercloth (two bumps under one cloth)
//   last blows: S shorter, G gonethrice, F lotten
(function (R) {
  'use strict';
  if (!R.Fort || !R.Rig7 || !R.Grit || !R.Grit.kit) return;
  var F = R.Fort, H = F.H, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, M = Math, PI = M.PI, PR = R.Pal.R7, INK = PR.night[0], BO = PR.bone, h = R.Grit.h, sfx = H.sfx, near = H.near;
  function AU() { return R.Auction || {}; }

  // ================================================================ poses
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function tall(p) { var r = mix(p, {}), k, q = 'hnfgao'; for (k = 0; k < 6; k++) if (p[q[k]]) r[q[k]] = [p[q[k]][0] * 1.34, p[q[k]][1] * 1.42]; return r; }
  function clip(n, dur, o, yours, his) { o.quiet = true; G.clip(n, dur, o); P7[n] = yours; V7[n] = his || yours.map(tall); }
  // one arm straight up, a paddle or a prize in it. 0 1 the way there, then held
  clip('ay_up', [70,90,300,300], { loop: true, loopFrom: 2, snap: [0.3,0.4,0,0], fast: 0.05 }, [
    { h: [-1,9.6], n: [0,18], b: -0.6, f: [5,0], g: [-5,0], a: [-7,9], s: 206, o: [6,12], of: 1, r: -8 }, { h: [0,11.4], n: [0.4,20.6], b: 0.6, f: [4,0], g: [-4,0], a: [-7,10], s: 210, o: [5,33], of: 1, fg: 1, r: 14 },
    { h: [0,11.2], n: [0,20.2], b: 0.4, f: [4,0], g: [-4,0], a: [-7,9.6], s: 210, o: [4.6,32.6], of: 1, fg: 1, r: 10 }, { h: [0,11.4], n: [0,20.6], b: 0.6, f: [4,0], g: [-4,0], a: [-7,10], s: 212, o: [5,33.4], of: 1, fg: 1, r: 16 }]);
  // a bow for a full house
  clip('ay_bow', [120,160,300,200], { fast: 0.08 }, [
    { h: [0,11], n: [-0.6,20], b: 1, f: [4,0], g: [-3,0], a: [-8,13], s: 200, o: [9,24], of: 1, oe: 1, fg: 1, r: 14 }, { h: [-3,9.4], n: [3,16.4], b: -2, f: [7,0], g: [-5,0], a: [-10,10], s: 188, o: [2,10], of: 1, r: -24 },
    { h: [-4,8.4], n: [4,13], b: -2.6, f: [8,0], g: [-5,0], a: [-12,11], s: 178, o: [0,7], of: 1, r: -44 }, { h: [-1,10.4], n: [1,19], b: -0.4, f: [5,0], g: [-4,0], a: [-8,10], s: 204, o: [5,11], of: 1, r: -4 }]);
  // the chain has your heel: a leg goes away behind you, and you go down on your face
  clip('ay_trip', [110,90,90,240,160], { fast: 0.04, snap: [0.4,0,0,0,0] }, [
    { h: [-1,10], n: [2,18.6], b: -1, f: [5,0], g: [-9,5], a: [9,20], s: 40, e: 1, o: [-6,22], oe: 1, fg: 1, r: -20 }, { h: [1,9], n: [8,14], b: 0.4, f: [-2,0], g: [-13,8], a: [17,14], s: 0, o: [14,20], of: 1, fg: 1, r: 6 },
    { h: [0,5], n: [8,6], b: 0.8, f: [-9,2], g: [-14,9], a: [17,3], s: 0, o: [16,6], of: 1, fg: 1, r: 24 }, { h: [0,2.6], n: [8,3.4], b: 0.6, f: [-10,0], g: [-12,5], a: [17,1.4], s: 0, o: [13,1], of: 1, r: -20 },
    { h: [-3,5], n: [4,10], b: -2, f: [-5,0], g: [-11,0], a: [11,2], s: 0, o: [9,1], of: 1, r: 10 }]);
  // on one leg, shaking the other
  clip('ay_shake', [80,80], { loop: true, fast: 0.04 }, [
    { h: [-1,11.6], n: [-2.6,20], b: 1, f: [10,8], g: [0,0], a: [-11,17], s: 160, o: [6,22], of: 1, oe: 1, r: -18 }, { h: [0,12.6], n: [-1.4,21], b: 0, f: [7,12], g: [0,1.6], a: [-11,21], s: 150, o: [10,17], of: 1, r: -34 }]);
  // both hands over your head; all of you hangs there
  clip('ay_hang', [150,150], { loop: true, fast: 0.1 }, [
    { h: [-3,12], n: [0,20], b: 0.6, f: [-6,2], g: [-10,5], a: [4.4,32], o: [6.4,32], of: 1, l: 0, in: 2, s: 205, r: 16 }, { h: [-1,11.6], n: [0,20], b: 0.2, f: [2,1.6], g: [-7,2], a: [4.4,32], o: [6.4,32], of: 1, l: 0, in: 2, s: 205, r: 12 }]);
  // hanging, both boots ahead
  clip('ay_hangkick', [70,160], { contact: 1, snap: [0.4,0], fast: 0.03 }, [
    { h: [-4,15], n: [-1,21], b: -1, f: [4,15], g: [2,14], a: [4.4,32], o: [6.4,32], of: 1, l: 0, in: 2, s: 205, r: -14 }, { h: [3,17], n: [-3,22], b: 1, f: [18,18], g: [16,15.6], a: [4.4,32], o: [6.4,32], of: 1, l: 0, in: 2, s: 205, r: 10 }]);
  // his hammer lies under something and does not come: low, both hands on the end of it. 0 hauls, 1 gives
  clip('ay_pinned', [90,90], { loop: true, fast: 0.05 }, [{ h: [-4,9], n: [1,17], f: [5,0], g: [-8,0], a: [8,10], s: -10, r: 0 }],[
    { h: [-7,11.6], n: [-6,23], b: 1.4, f: [9,0], g: [-7,0], a: [4,15], s: -20, o: [1,16], of: 1, r: 10 }, { h: [-3,12], n: [3,22], b: -1, f: [9,0], g: [-8,0], a: [8,14], s: -18, o: [5,15], of: 1, r: -16 }]);

  // ================================================================ tools
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e || 'io'); }
  function box(g, c, x, y, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(q))); }
  function seg(g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i; for (i = 0; i <= n; i++) box(g, c, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w); }
  function pt(a, i) { var s = G.stateOf(a), P = s.P; return P ? { x: a.x + (a.flip ? -1 : 1) * P[i], y: a.y - P[i + 1] } : { x: a.x, y: a.y - 20 }; }  // 11 the sword hand, 16 the other, 2 the neck, 0 the hip
  function* over(sec, f) { var t = 0; while (t < sec) { yield 0.016; t += 0.016; f(M.min(1, t / sec)); } }
  // several coroutines at once, until the last is done
  function* both(L) { var i, m, r; L = L.filter(Boolean).map(function (g) { return { g: g, w: 0 }; }); while (L.length) { for (i = L.length - 1; i >= 0; i--) while (L[i] && L[i].w <= 0.001) { r = L[i].g.next(); if (r.done) { L.splice(i, 1); break; } L[i].w += r.value > 0 ? r.value : 0.016; } if (!L.length) return; m = 9; L.forEach(function (q) { m = M.min(m, q.w); }); yield m; L.forEach(function (q) { q.w -= m; }); } }
  function* then(s, f) { yield s; f(); }
  function beat(S) { return M.floor(S.st.clock * 6) % 3; }
  // a paddle of the crowd by its middle, on a stick so many units long
  function paddle(g, x, y, a, len, s) { s = s || 1; var n = M.sin(a), c = M.cos(a), q = AU(); seg(g, INK, x, y, x - n * (len + 9), y + c * (len + 9), 3); seg(g, BO[2], x, y, x - n * (len + 9), y + c * (len + 9), 1); if (q.paddle) q.paddle(g, x - n * 20 * s, y + c * 20 * s, a, s, false); }
  // a cloth over something. n: how high, w: half its width below, lean: the top leans; it breathes and its hem is torn
  function shroud(g, x, y, n, w, lean, dark, t, v) {
    var i, u, c, l, r, k, A = dark ? INK : BO[5], B = dark ? PR.stone[3] : BO[2], C = dark ? BO[4] : BO[3]; if (n < 2) return;
    for (k = 1; k >= 0; k--) for (i = 0; i < n; i++) { u = i / n; c = x + lean * u * u + M.sin(t * 5 + u * 3) * (1 - u) * 1.2; r = u > 0.8 ? w * 0.56 * M.sqrt(M.max(0.05, 1 - (u - 0.8) * (u - 0.8) * 24)) : w * (1 - 0.44 * u / 0.8); l = c - r - h(i, v, 91) * 1.4; r = c + r + h(i, v, 92) * 1.4; if (k) { box(g, INK, l - 1, y - i - 1, r - l + 2, 3); continue; }
      box(g, A, l, y - i, r - l, 1); box(g, C, l + 1, y - i, 1 + (r - l) * 0.12, 1); for (u = 0; u < 4; u++) if (h(i >> 2, u + v * 5, 93) > 0.24) box(g, u & 1 ? C : B, l + (r - l) * (0.24 + u * 0.19 + 0.05 * M.sin(i * 0.2 + u + t * 3)), y - i, 1 + (u & 1), 1); if (i < 3 && !dark) box(g, INK, l + h(i, 3, 94) * (r - l), y - i, 3, 1); }
  }
  function bump(S, v) { if (AU().bump) R.Auction.bump(S, v); else S.o.stir = v; }
  function knock(S, n, p) { sfx('stone', 1.8 - n * 0.12, 0.9); sfx('tick_low', 0.7 - n * 0.05, 1); sfx('guard_up', 0.6, 0.4); bump(S, 0.4 + n * 0.2); if (p) S.kit.ring(p[0], p[1], 16 + n * 5, 1, 0.16, 23, 3); }
  function flutter(S, v) { bump(S, v || 0.7); for (var i = 0; i < 6; i++) sfx('tick', 1.3 + h(i, 2, 7) * 0.8, (v || 0.6) * 0.4); sfx('gust', 1.7, 0.25); }
  function bare(S, d) { if (S.o.cloth > 0.2) return; S.o.clothD = d; tw(S.o, 'cloth', 1, 0.34, 'out'); sfx('curtain', 1.3, 0.9); }
  function thud(S, x, v) { var k = S.kit; k.ring(x, 0, 30 + 34 * v, 0.2, 0.3, 11, 4); k.shake(2 + 3 * v); k.kick(0, 3 + 5 * v); k.puff(x - 10, -70, true); k.puff(x + 10, 70, true); sfx('land', 0.6, 0.9); }
  function lotat(S, x, y, s, e) { tw(S.o, 'lotX', x, s, e || 'lin'); tw(S.o, 'lotY', y, s, e || 'lin'); }

  // ------------------------------------------------------------------ what the blow is worth. n: which of the ways to be proud, and to be caught
  function* react(S, A, d, bad, n) {
    var k = S.kit, x; for (x = 0; !S.o.taken && x < 40; x++) yield 0.025; yield bad ? 0.2 : S.aSmall ? 0.12 : 0.28;
    if (S.aSmall) { while (A.y < 0) yield 0.02; k.halt(A); k.play(A, A === S.V ? 'au_knock' : 'ay_up', 0.24); sfx('tick', 1.6, 0.7); yield 0.2; return; }
    if (!bad) { while (A.y < 0) yield 0.02; k.halt(A); if (n === 1) { k.play(A, A === S.V ? 'au_doff' : 'ay_bow'); sfx('bow', 1.1, 0.5); yield 0.62; } else { k.play(A, A === S.V ? 'au_proud' : 'ay_up'); if (n === 2) { for (x = 0; x < 2; x++) { k.hop(A, A.x, 7, 0.17); yield 0.19; } } flutter(S, 0.7); yield 0.4; } return; }
    while (A.y < 0) yield 0.02; k.halt(A); sfx('lock', 0.8, 1); sfx('clank', 0.7, 0.8); k.spark(A.x - d * 6, -3, 8, -PI / 2, 2.6, 150, 23, 9); A.hurt = 0.08;
    if (n === 1) { k.play(A, 'ay_shake'); for (x = 0; x < 4; x++) { k.go(A, A.x - d * 3.4, 0.12); sfx('clank', 1.1 + x * 0.12, 0.45); yield 0.14; } k.play(A, 'land', 0.14); yield 0.1; return; }
    if (n === 2) { k.play(A, 'skid', 0.3); A.skid = 0.4; for (x = 0; x < 3; x++) { k.go(A, A.x - d * 8, 0.1, k.eOut); sfx('yank', 0.8 + x * 0.1, 0.5); k.puff(A.x, -d * 40, true); yield 0.15; } k.play(A, 'stagger', 0.24, 0, 2); yield 0.2; return; }
    k.play(A, 'ay_trip'); k.go(A, A.x - d * 6, 0.2, k.eOut); yield 0.24; sfx('land', 1.1, 0.8); k.puff(A.x + d * 8, d * 40, true); k.shake(2); yield 0.34; k.play(A, 'rise', 0.2); yield 0.18;
  }
  function* prize(S, A, L, d, n, rest) { var q = AU(); yield* both([q.take ? q.take(S, A === S.P ? 'p' : 'r') : null, react(S, A, d, S.aBad, n), rest]); }
  // the loser, on his way back to his place. Each blow has its own
  function* fall(S, L, x, how) {
    var k = S.kit, d = x > L.x ? 1 : -1, i;
    if (how === 'roll') { k.play(L, 'tumble', 0.4, 0, 4); k.go(L, x, 0.4, k.eOut); L.skid = 0.4; yield 0.42; k.play(L, 'rise', 0.24); yield 0.24; }
    else if (how === 'skid') { k.play(L, 'skid'); L.skid = 0.4; k.go(L, x, 0.36, k.eOut); for (i = 0; i < 5; i++) { k.spark(L.x - d * 5, -1, 3, d > 0 ? PI + 0.6 : -0.6, 0.7, 170, 23, 21); yield 0.07; } k.play(L, 'land', 0.24, 1, 0); yield 0.2; }
    else if (how === 'knee') { k.play(L, 'kneel', 0.24); k.go(L, x, 0.3, k.eOut); yield 0.4; k.play(L, 'rise', 0.3); yield 0.26; }
    else if (how === 'reel') { k.play(L, 'stagger', 0.6); for (i = 0; i < 3; i++) { k.go(L, L.x + (x - L.x) * 0.5, 0.17, k.eIO); sfx('step', 0.6 + i * 0.07, 0.5); yield 0.19; } k.play(L, 'land', 0.12); }
    else { k.play(L, 'crouchland', 0.5, 1, 4); k.go(L, x, 0.3, k.eOut); L.skid = 0.3; yield 0.5; }
  }
  // S.aBad: is it a cursed one (asked before the blow, because the rule is a lot further after it). When nobody takes it, it hangs where it hung
  function add(cell, id, who, flags, fn) {
    F.add('auction', cell, id, who, flags, function* (c, A, L, d, S) {
      var o = S.o, q = AU(), h0; h0 = [o.lotX, o.lotY, o.up];
      S.aSmall = !!q.small && q.small(S); S.aBad = q.cursed ? !!q.cursed(S) : !!(o.lots && o.lots[o.lot] < 0); A.trail = L.trail = 0;
      o.lotHold = false; yield* fn(c, A, L, d, S, S.kit, o, S.aBad); o.up = h0[2]; if (o.taken) return;
      o.lotHold = o.noChain = o.lotHide = false; tw(o, 'lotX', h0[0], 0.4); tw(o, 'lotY', h0[1], 0.4); tw(o, 'cloth', 0, 0.3); yield 0.2;
    });
  }

  // ================================================================ STRIKE against his FEINT

  // His lie goes in under you. The crowd holds its paddles up, and they are a stair; the last step is the lot itself, and you ride it down on to his hat
  add('S', 'paddles', 'p', '', function* (c, A, L, d, S, k, o, bad) {
    var q = [], i, x0 = A.x, top = o.lotY + 22, n = 6, x, y, p;
    S.fx.back.push(function (g, ox, fy) { var j, z; for (j = 0; j < q.length; j++) { z = q[j]; if (z.fly) { z.vy += 9; z.x += z.vx * 0.016; z.y -= z.vy * 0.016; z.a += 0.2; if (z.y < -20) continue; paddle(g, z.x - ox, fy - z.y, z.a, 6); } else paddle(g, z.x - ox, fy - (z.y + 5) * z.u + 6 * z.dip, 0.1 * (j % 3 - 1), z.y, 1.2); } });
    near(S, 1.05); k.play(A, 'tell_S', 0.12, 0, 2); k.play(L, 'tell_F', 0.14, 0, 3); sfx('tick', 0.8); yield 0.13; k.cut(L, 'thrust', 0.12); k.go(L, A.x + d * 56, 0.14, k.eIn); k.play(A, 'leap', 0.08); sfx('whoosh_f', 0.8); flutter(S);
    x = L.mx1; for (i = 0; i < n; i++) q.push({ x: x0 + d * (6 + (i + 0.4) * ((x + d * 34 - x0) * d) / n), y: 14 + (top - 26) * M.min(1, i / (n - 2)), u: 0, dip: 0, a: 0 });
    A.trail = 0.9; for (i = 0; i < n; i++) {
      p = q[i]; tw(p, 'u', 1, 0.07, 'out'); if (i < n - 1) tw(q[i + 1], 'u', 0.6, 0.1); k.go(A, p.x, 0.1, k.eLin); k.lift(A, -p.y - 9, 0.1, k.eLin); A.airborne = false; yield 0.095; k.play(A, 'sprint'); A.t = i & 1 ? 165 : 0; p.dip = 1; tw(p, 'dip', 0, 0.14); sfx('tick', 0.9 + i * 0.16, 0.9); sfx('step', 1.3 + i * 0.1, 0.5);
      if (i > 0 && i < 5 && i !== 3) { k.cut(L, ['', 'slash2', 'strike', '', 'spin'][i], 0.05); if (i === 4) L.flip = d < 0; k.sfx('swing', 0.9 + i * 0.1, 0.8); y = q[i - 1]; y.fly = 1; y.vx = (i === 4 ? d : -d) * 130; y.vy = -150; k.spark(y.x, -y.y, 6, -PI / 2, 2.6, 160, 23, 9); sfx('crack', 1.4, 0.6); k.shake(1.2); }  // he mows them down behind your heels
    }
    o.lotHold = true; tw(o, 'lotSway', d * 0.5, 0.2, 'out'); tw(o, 'lotX', x, 0.2); k.play(A, 'flip', 0.2, 1, 5); A.flip = d > 0; sfx('leap', 0.8); near(S, 1); k.go(A, x + d * 22, 0.2, k.eLin); k.lift(A, -top - 26, 0.17, k.eOut); A.airborne = false; yield 0.19; sfx('clank', 0.8); k.kick(0, 3); k.play(A, 'crouchland', 0.4, 0, 2); k.play(L, 'tell_G', 0.12, 0, 1);  // over his head, turned round in the air, and on to the lot as it comes to meet you
    S.fx.hook = function () { if (!AU().where) return; var z = AU().where(S); A.x = z.x; A.y = z.y - 20; }; tw(o, 'lotSway', 0, 0.16, 'in'); yield 0.13; k.ts(0.4); yield 0.04; k.ts(1); tw(o, 'lotY', 38, 0.09, 'in'); sfx('whoosh_s', 0.7); yield 0.09; S.fx.hook = null;  // boots on the cloth, and the chain runs out
    H.land(c, S, d); bare(S, d); k.play(L, 'crouchland', 0.2, 0, 2); sfx('stone', 0.7); thud(S, L.x, 0.8); q.forEach(function (z) { z.fly = 1; z.vx = (z.x > L.x ? 1 : -1) * 40; z.vy = -40; }); k.hold(0.05); yield 0.08;
    A.flip = d < 0; k.play(A, 'flip', 0.44, 1, 5); k.hop(A, L.x - d * 56, 22, 0.44); A.land = 'land'; yield* prize(S, A, L, d, 0, fall(S, L, L.x + d * 22, 'roll'));
  });

  // Up past the hammer to the chain, one cut: what everybody wanted comes down on the hammer's head. He pulls. You walk up the handle
  add('S', 'chaincut', 'p', 'h', function* (c, A, L, d, S, k, o, bad) {
    var x, y0 = o.lotY, i, w = { y: 0, a: 0 };
    S.fx.back.push(function (g, ox, fy, t) { if (w.y && AU().chain) AU().chain(g, x - ox + M.sin(t * 5) * 7, fy - w.y, x - ox, -4, 0); });  // what is left of the chain
    near(S, 1.1); k.play(A, 'tell_S', 0.12, 0, 2); k.play(L, 'tell_F', 0.18, 0, 4); sfx('tick', 1); yield 0.14; k.cut(L, 'thrust', 0.13); k.go(L, A.x + d * 64, 0.14, k.eIn); L.trail = 0.1; k.play(A, 'leap', 0.09); A.trail = 0.6; sfx('leap', 0.9); x = L.mx1 - d * 56; tw(o, 'lotX', x, 0.2); k.go(A, x - d * 9, 0.2, k.eLin); k.lift(A, -y0 - 6, 0.22, k.eOut); A.airborne = false; yield 0.11; k.line(L.x - d * 22, -20, L.x - d * 74, -14, 3, 0.16); sfx('whoosh_f', 0.8); yield 0.11;
    near(S, 1.25, x); k.play(A, 'ropecut', 0.16, 0, 1); sfx('clank', 1.2, 0.6); o.lotHold = true; o.lotSway = 0; yield 0.13; k.cut(A, 'ropecut', 0.04); yield 0.05; k.slash(x, -y0 - 34, 24, H.rad(d, -0.2), d, 6, 1, 1); k.spark(x, -y0 - 34, 16, -PI / 2, 3, 230, 23, 22); sfx('clang', 1.5); sfx('string', 0.6); k.hold(0.06); o.noChain = true; w.y = y0 + 40; w.a = 0.5; sfx('clank', 1.4);
    near(S, 1.1); k.play(L, 'tell_G', 0.2, 0, 1); tw(o, 'lotY', 12, 0.15, 'in'); sfx('whoosh_s', 0.7); yield 0.06; k.play(L, 'ay_pinned', 0.1, 1, 1); yield 0.09; thud(S, x, 1); sfx('stone', 0.55); sfx('stone', 0.8, 0.6); k.hold(0.08); k.pose(L, 'ay_pinned', 1); k.halt(L); L.x = x + d * 56;  // on the hammer
    k.play(A, 'fall'); k.lift(A, -27, 0.12, k.eIn); k.go(A, x, 0.12); A.airborne = false; yield 0.12; k.play(A, 'crouchland', 0.2, 1, 2); bare(S, d); sfx('step', 1.2); for (i = 0; i < 3; i++) { k.pose(L, 'ay_pinned', 0); k.go(L, L.x + d * 4, 0.05); sfx('yank', 0.9 + i * 0.2, 0.7); k.shake(1); yield 0.07; k.pose(L, 'ay_pinned', 1); k.go(L, L.x - d * 4, 0.05); yield 0.06; }  // it does not come
    k.play(A, 'sprint'); A.trail = 0.3; k.go(A, L.x - d * 24, 0.17, k.eLin); k.lift(A, -30, 0.17, k.eLin); A.airborne = false; sfx('step', 1.5); yield 0.09; sfx('step', 1.7); yield 0.08; k.cut(A, 'kick', 0.07); k.go(A, L.x - d * 31, 0.07, k.eIn); k.lift(A, -27, 0.07); A.airborne = false; yield 0.07;
    H.land(c, S, d); k.ring(L.x - d * 6, -50, 26, 1, 0.18, 23, 4); sfx('shove', 0.8); near(S, 1); tw(w, 'y', 330, 0.7, 'in'); k.play(L, 'launch', 0.4, 0, 4); L.trail = 0.3; k.hop(L, L.x + d * 30, 34, 0.42); L.land = 'slam'; k.play(A, 'flip', 0.36, 1, 5); k.hop(A, A.x - d * 24, 20, 0.36); A.land = 'land'; yield 0.3;
    yield* prize(S, A, L, d, 2, fall(S, L, L.x + d * 12, 'crouch'));
  });

  // ================================================================ GUARD against his STRIKE

  // Going once. Going twice. The flat of your blade is his block, and the third knock comes back
  add('G', 'going', 'p', '', function* (c, A, L, d, S, k, o, bad) {
    var i, x, y;
    near(S, 1.2); k.play(A, 'tell_G', 0.14, 0, 2); k.play(L, 'tell_S', 0.14, 0, 3); k.go(L, A.x + d * 52, 0.14); yield 0.13;
    for (i = 0; i < 2; i++) {  // the crowd goes up with every knock
      k.cut(L, i ? 'slash2' : 'strike', 0.12); k.go(L, A.x + d * 46, 0.12, k.eIn); sfx('swing', 0.7 + i * 0.15); yield 0.12; x = A.x + d * 17; y = -30 - i * 10; k.play(A, i ? 'parry' : 'deflect', 0.2, 0, 1); H.clang(S, x, y, 0.5 + i * 0.2, H.rad(d, 2.4)); knock(S, i + 1, [x, y]); flutter(S); k.go(A, A.x - d * 5, 0.12, k.eOut); A.skid = 0.12; k.go(L, L.x + d * 10, 0.16, k.eOut); if (i) k.play(L, 'tell_S', 0.3, 0, 3); else k.play(L, 'au_point'); yield i ? 0.26 : 0.22;
    }
    near(S, 1.45, A.x + d * 20); sfx('silence', 1, 0.5); k.play(A, 'guard', 0.2, 0, 1); yield 0.16; k.cut(L, 'strike', 0.1); k.go(L, A.x + d * 45, 0.1, k.eIn); L.trail = 0.1; yield 0.06; k.cut(A, 'spin', 0.05); yield 0.05;
    H.clang(S, A.x + d * 18, -34, 1.1, H.rad(d, -0.8)); sfx('clash_g', 0.7); k.play(L, 'bentback', 0.12, 0, 1); near(S, 1.15); yield 0.07; x = pt(L, 2); knock(S, 3, [x.x, x.y - 8]); H.land(c, S, d); sfx('stone', 1.4, 0.8); L.hurt = 0.2; k.kick(d * 2, -5); k.hold(0.09); flutter(S, 1);  // his own hammer, under his own hat
    k.play(A, 'land', 0.2); yield 0.1; k.cut(A, 'pommel', 0.07); k.go(A, L.x - d * 34, 0.08, k.eIn); yield 0.08; sfx('shove', 1.2, 0.8); k.ring(L.x - d * 6, -28, 20, 1, 0.14, 23, 3); k.go(A, A.x - d * 8, 0.16, k.eOut);
    yield* prize(S, A, L, d, 1, fall(S, L, L.x + d * 30, 'reel'));
  });

  // He hits the lot at you. You duck. It comes back, and you duck again. He is still looking at you
  add('G', 'comesback', 'p', 'h', function* (c, A, L, d, S, k, o, bad) {
    var m;
    near(S, 1.05); k.play(A, 'tell_G', 0.2, 0, 2); k.play(L, 'tell_S', 0.3, 0, 3); m = A.x + d * 30; k.go(L, m + d * 40, 0.24, k.eIO); o.lotHold = true; tw(o, 'lotSway', 0, 0.2); lotat(S, m, 22, 0.24, 'io'); sfx('clank', 0.7, 0.7); yield 0.24; k.cut(L, 'spin', 0.14); L.trail = 0.1; sfx('swing', 0.6); yield 0.08; k.play(A, 'low', 0.1, 0, 0); yield 0.06;
    k.ring(m, -30, 26, 1, 0.16, 23, 4); sfx('stone', 1.1); sfx('big_bell', 1.7, 0.5); k.spark(m, -30, 14, H.rad(-d, 0.4), 1.6, 240, 23, 22); k.shake(3); k.hold(0.06); S.st.top = 'r';
    k.play(A, 'crouchland', 0.7, 1, 3); near(S, 1, m - d * 10); sfx('whoosh_s', 0.6);  // out over your hood, over the heads
    tw(o, 'lotSway', -d * 1.25, 0.34, 'out'); yield 0.34; flutter(S, 1); k.play(L, 'au_point'); sfx('tick', 0.8); yield 0.14; k.play(L, 'tell_S', 0.24, 0, 3); S.st.top = 'p';  // he shows the room where it went
    tw(o, 'lotSway', d * 0.36, 0.32, 'in'); sfx('whoosh_s', 0.8); yield 0.32;
    H.land(c, S, d); bare(S, d); sfx('door_burst', 0.8, 0.8); sfx('stone', 0.7); k.ring(L.x - d * 8, -30, 38, 1, 0.22, 23, 5); k.hold(0.1); k.shake(5); L.trail = 0.4; k.play(L, 'flung'); k.hop(L, L.x + d * 46, 30, 0.4); L.land = 'slam'; tw(o, 'lotSway', 0.7 * d, 0.2, 'out');
    yield 0.16; k.play(A, 'land', 0.3); tw(o, 'lotSway', 0.1 * d, 0.3); yield 0.26; thud(S, L.x, 0.6); yield 0.06; yield* prize(S, A, L, d, 0, fall(S, L, L.x - d * 10, 'knee'));
  });

  // ================================================================ FEINT against his GUARD

  // The cloth comes at him, and it has your shape. He guards; it stands still; he pokes it with the handle. And you come down from where the lot hangs
  add('F', 'emptycloth', 'p', '', function* (c, A, L, d, S, k, o, bad) {
    var w = { on: false, x: 0, n: 0, w: 13, l: 0 }, y0 = o.lotY, i;
    S.fx.front.push(function (g, ox, fy, t) { if (w.on) shroud(g, w.x - ox, fy + 1, w.n, w.w, w.l, bad, t, beat(S)); });
    near(S, 1.15); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'leap', 0.1); k.hop(A, o.lotX - d * 28, 26, 0.24); sfx('leap', 1.2); yield 0.14; k.play(A, 'catch', 0.1, 0, 1); sfx('steal', 0.8); sfx('curtain', 1.4, 0.7); tw(o, 'cloth', 1, 0.1); o.lotSway = d * 0.3; yield 0.1;  // you pull it off the lot and over you
    H.ground(A, k); w.on = true; w.x = A.x; w.n = 60; tw(w, 'n', 44, 0.12); A.hidden = true; k.puff(A.x, 0, true); sfx('gust', 1.4, 0.5); yield 0.13; k.play(L, 'tell_G', 0.3, 0, 3);
    for (i = 0; i < 3; i++) { tw(w, 'x', w.x + d * 5, 0.1); w.l = (i & 1 ? -5 : 5); tw(w, 'l', 0, 0.12); tw(w, 'n', 49, 0.05); sfx('step', 1.1, 0.4); yield 0.06; tw(w, 'n', 42, 0.07); yield 0.06; }
    lotat(S, L.x - d * 10, y0 + 8, 0.5); A.x = A.px = L.x - d * 10; A.y = -y0 - 30; near(S, 1.35, L.x - d * 22); sfx('silence', 1, 0.6); yield 0.16; k.play(L, 'feint', 0.3, 0, 3); sfx('tick', 1); yield 0.2; sfx('tick', 1.2);  // who is there?
    tw(w, 'n', 5, 0.16, 'in'); tw(w, 'w', 20, 0.16, 'in'); sfx('curtain_fall', 1.5, 0.6); near(S, 1.05); yield 0.2; k.play(L, 'kneel', 0.3, 0, 1); sfx('tick', 0.7); A.hidden = false; A.flip = d < 0; k.play(A, 'ay_hang'); S.fx.hook = function () { A.x = o.lotX - d * 3; A.y = -o.lotY + 34; if (A.y > -46) A.y = -46; }; yield 0.2;  // nobody
    S.fx.hook = null; k.pose(A, 'tell_S', 3); yield 0.05; k.cut(A, 'aerial', 0.09); k.go(A, L.x - d * 40, 0.09, k.eIn); k.lift(A, -12, 0.09, k.eIn); A.airborne = false; sfx('whoosh_f', 0.8); yield 0.09; k.slash(L.x - d * 10, -34, 34, H.rad(d, 0.9), d, 8, 1, 1); H.land(c, S, d); thud(S, L.x, 0.5); H.ground(A, k); k.play(A, 'crouchland', 0.24, 1, 2); k.play(L, 'slam', 0.24, 0, 2); yield 0.12;
    tw(w, 'n', 0, 0.3); k.play(A, 'land', 0.2); yield* prize(S, A, L, d, 1, fall(S, L, L.x + d * 26, 'roll')); w.on = false;
  });

  // You bid. He has to point at you, it is stronger than he is; and at the one behind him; and at you. Then the paddle is in his face, and the crowd hands him back
  add('F', 'bid', 'p', 'h', function* (c, A, L, d, S, k, o, bad) {
    var q = { me: 0, him: 0, hx: 0, br: 0 }, b = [], i, x0, p, x;
    S.fx.back.push(function (g, ox, fy) { if (q.him > 0) paddle(g, q.hx - ox, fy + 14 - 66 * q.him, 0.14, 60, 1.5); });
    S.fx.front.push(function (g, ox, fy) { var z, j; if (q.me) { p = pt(A, 16); paddle(g, p.x - ox + (A.flip ? -1 : 1) * 2, fy + p.y - 13, A.clip === 'ay_up' ? 0.1 : (A.flip ? -1 : 1) * 1.1, 2, 1.6); } for (j = 0; j < b.length; j++) { z = b[j]; if (z.u > 0) paddle(g, z.x - ox, fy + 16 - z.y * z.u, z.a, 70, 1.6); } });
    near(S, 1.1); k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'tell_F', 0.1, 0, 2); x0 = L.x; yield 0.14; q.me = 1; k.play(A, 'ay_up'); sfx('whoosh_f', 1.6, 0.6); sfx('tick', 1.4); yield 0.13; k.play(L, 'au_point'); knock(S, 1); yield 0.2;
    k.play(A, 'land', 0.12); q.hx = x0 + d * 40; tw(q, 'him', 1, 0.08, 'out'); sfx('tick', 1.7); yield 0.09; L.flip = d < 0; k.play(L, 'au_point'); knock(S, 2); k.go(L, x0 + d * 5, 0.1); yield 0.2; k.play(A, 'ay_up'); tw(q, 'him', 0, 0.1); sfx('tick', 1.9); yield 0.08; L.flip = d > 0; k.play(L, 'au_point'); knock(S, 3); k.go(L, x0, 0.1); yield 0.15;  // you, him, you
    k.play(A, 'dash'); A.trail = 0.3; k.go(A, L.x - d * 27, 0.12, k.eIn); sfx('dash', 1.1); yield 0.11; k.cut(A, 'uppercut', 0.07); yield 0.07; q.me = 0; H.land(c, S, d); x = pt(L, 2); for (i = 0; i < 3; i++) k.burst('shard', x.x - d * 4, x.y - 6, 8, H.rad(d, -1.2), 2, 1.8); sfx('crack', 1, 1); sfx('shove', 1); k.kick(0, -8); k.ring(x.x, x.y, 26, 1, 0.18, 23, 4); near(S, 1);
    k.play(L, 'launch', 0.4, 0, 4); L.trail = 0.6; k.hop(L, x0 + d * 52, 44, 0.4, -34); for (i = 0; i < 3; i++) b.push({ x: x0 + d * (54 - i * 15), y: [44, 40, 34][i], u: 0, a: d * [0.3, 0.2, 0.1][i] }); yield 0.28; tw(b[0], 'u', 1, 0.1, 'out'); yield 0.12;
    for (i = 0; i < 3; i++) { b[i].y += 6; tw(b[i], 'y', b[i].y - 14, 0.16, 'io'); sfx('tick', 0.9 + i * 0.2, 1); sfx('shove', 1.4 + i * 0.1, 0.5); k.spark(L.x, L.y, 6, -PI / 2, 2, 140, 23, 9); k.shake(1.6); L.white = 10; k.play(L, 'flung', 0, i * 2 % 6); if (i < 2) tw(b[i + 1], 'u', 1, 0.1, 'out'); k.hop(L, x0 + d * (i < 2 ? 54 - (i + 1) * 15 : 38), 22 - i * 4, 0.2, i < 2 ? -26 : 0); L.land = ''; yield 0.2; tw(b[i], 'u', 0, 0.2, 'in'); }
    H.ground(L, k); k.play(L, 'slam', 0.3, 1, 3); thud(S, L.x, 0.7); yield* prize(S, A, L, d, 2, fall(S, L, L.x + d * 8, 'crouch'));
  });

  // ================================================================ the same from both. c.won says who lands it

  // Both jump for the same lot. It swings out over the heads with the two of them on it, and there is room for one
  add('SS', 'ride', 'x', '', function* (c, A, L, d, S, k, o, bad) {
    var m = o.lotX, y0 = o.lotY, w = { a: 0, on: true, A: 0, L: 0 }, s = -d, x;
    function hang(a, e) { var z = AU().where(S), v = z.y - AU().SIZE[AU().value(S)][1] * 0.6; a.x = z.x + e * 25 + (a === A ? w.A : w.L); a.y = M.min(-3, v + (a === S.V ? 47 : 40)); }
    near(S, 1.05); k.play(A, 'sprint'); k.play(L, 'sprint'); k.go(A, m - d * 30, 0.16, k.eIn); k.go(L, m + d * 30, 0.16, k.eIn); tw(o, 'lotY', 50, 0.2); yield 0.15; H.clang(S, m, -30, 0.7); sfx('clash_s', 0.8); yield 0.05; k.play(A, 'leap', 0.1); k.play(L, 'leap', 0.1); k.hop(A, m - d * 25, 6, 0.14, -36); k.hop(L, m + d * 25, 6, 0.14, -36); yield 0.14;
    sfx('clank', 0.6); sfx('string', 0.5); k.halt(A); k.halt(L); k.play(A, 'ay_hang'); k.play(L, 'ay_hang'); near(S, 1); o.lotHold = true; S.fx.hook = function () { if (!w.on) return; o.lotSway = w.a; hang(A, -d); if (!w.off) hang(L, d); };
    tw(w, 'a', s * 0.55, 0.36, 'out'); sfx('whoosh_s', 0.7); flutter(S); yield 0.16; tw(w, 'L', -d * 12, 0.08); k.cut(L, 'ay_hangkick', 0.06); yield 0.07; S.st.top = L === S.P ? 'p' : 'r'; k.ring((A.x + L.x) / 2, A.y - 22, 14, 1, 0.12, 23, 3); k.hold(0.05); tw(w, 'A', -d * 13, 0.1); tw(w, 'L', 0, 0.3); sfx('hit', 1.4, 0.5); A.hurt = 0.1; k.play(A, 'caught', 0.2, 1, 2); k.shake(1.4); yield 0.14; tw(w, 'A', 0, 0.2);
    tw(w, 'a', -s * 0.62, 0.46); sfx('whoosh_s', 0.55); k.play(A, 'ay_hang'); yield 0.22; tw(w, 'A', d * 12, 0.08); k.cut(A, 'ay_hangkick', 0.06); yield 0.07; S.st.top = A === S.P ? 'p' : 'r'; k.ring((A.x + L.x) / 2, L.y - 22, 14, 1, 0.12, 23, 3); k.hold(0.05); tw(w, 'L', d * 13, 0.1); tw(w, 'A', 0, 0.3); sfx('hit', 1.2, 0.6); L.hurt = 0.1; k.play(L, 'caught', 0.2, 1, 2); k.shake(1.6); flutter(S); yield 0.17; tw(w, 'L', 0, 0.16); k.play(L, 'ay_hang'); yield 0.1;  // a boot, and a boot back
    if (!c.won) { tw(w, 'a', 0, 0.3); yield 0.24; w.on = false; S.fx.hook = null; c.fire(); sfx('clank', 1.1); k.play(A, 'flip', 0.34, 1, 5); k.play(L, 'flip', 0.34, 1, 5); k.hop(A, m - d * 38, 12, 0.34); k.hop(L, m + d * 38, 12, 0.34); A.land = L.land = 'land'; yield 0.36; return; }
    k.pose(A, 'ay_hangkick', 0); tw(w, 'A', -d * 8, 0.1); k.ts(0.4); yield 0.06; k.ts(1); tw(w, 'A', d * 13, 0.06); k.cut(A, 'ay_hangkick', 0.05); yield 0.06; w.off = 1; k.halt(L); H.land(c, S, d); k.play(L, 'caught', 0.3, 1, 1); L.airborne = true; k.hold(0.08); yield 0.03; tw(w, 'A', 0, 0.3); sfx('shove', 0.8); k.ring(L.x - d * 6, L.y - 24, 28, 1, 0.18, 23, 4); k.play(L, 'flung'); L.trail = 0.4; k.hop(L, H.cl(L.x + d * 26, m - 78, m + 78), 20, 0.36); L.land = 'slam'; tw(w, 'a', -d * 0.3, 0.36);
    yield 0.34; thud(S, L.x, 0.6); w.on = false; S.fx.hook = null; o.lotHold = false; k.play(A, 'flip', 0.3, 1, 5); x = L.x - d * 76; k.hop(A, x, 14, 0.32); A.land = 'crouchland'; yield 0.2; yield* prize(S, A, L, d, 2, fall(S, L, L.x + d * 4, 'crouch'));
  });

  // Nobody moves. A paddle goes up. His goes up. Yours, his, yours, quicker, till the whole room is a storm of paddles; then no sound at all, and the lot stands between you
  add('GG', 'bidding', 'x', '', function* (c, A, L, d, S, k, o, bad) {
    var q = [0, 0], i, a, m = (A.x + L.x) / 2, who = [A, L], y0 = o.lotY;
    S.fx.front.push(function (g, ox, fy) { for (var j = 0; j < 2; j++) if (q[j]) { var p = pt(who[j], 16), e = who[j].flip ? -1 : 1; paddle(g, p.x - ox + e * 2, fy + p.y - 13, who[j].clip === 'ay_up' ? 0.06 * e : 1.2 * e, 2, 1.6); } });
    near(S, 1.1); k.play(A, 'guard', 0.2, 0, 1); k.play(L, 'guard', 0.2, 0, 1); k.go(A, m - d * 40, 0.24); k.go(L, m + d * 40, 0.24); yield 0.26; q[0] = q[1] = 1; o.stir = 0;
    for (i = 0; i < 7; i++) { a = who[i & 1]; k.play(a, 'ay_up'); k.play(who[1 - (i & 1)], 'land', 0.1); sfx('tick', 0.9 + i * 0.14, 1); sfx('whoosh_f', 1.4 + i * 0.08, 0.4); k.shake(0.3 + i * 0.25); k.go(a, a.x + (a === A ? d : -d) * 1.4, 0.08); bump(S, i / 6); near(S, 1.1 + i * 0.05, m); yield M.max(0.07, 0.26 - i * 0.035); }
    k.play(A, 'ay_up'); k.play(L, 'ay_up'); sfx('gust', 1.2, 0.6); yield 0.2; o.stir = 0; o.up = o.upNow = 0; sfx('silence', 1, 0.7); yield 0.3; q[0] = q[1] = 0;  // two arms up, and nobody breathes
    if (!c.won) { o.up = 1; knock(S, 1); c.fire(); k.play(A, 'land', 0.24); k.play(L, 'land', 0.24); near(S, 1.05); yield 0.3; return; }
    o.lotHold = true; o.lotSway = 0; lotat(S, m, 16, 0.12, 'in'); yield 0.12; o.up = o.upNow = 1; knock(S, 3); thud(S, m, 0.5); sfx('clank', 0.6); k.play(L, 'tell_G', 0.2, 0, 1); near(S, 1.05); yield 0.05; k.cut(A, 'kick', 0.1); k.go(A, m - d * (A === S.P ? 26 : 40), 0.1, k.eIn); yield 0.1; tw(o, 'lotX', L.x - d * 12, 0.06, 'lin'); tw(o, 'lotSway', d * 0.2, 0.06); yield 0.06;
    H.land(c, S, d); bare(S, d); sfx('stone', 0.9); sfx('shove', 0.7); k.ring(L.x - d * 8, -26, 30, 1, 0.18, 23, 4); flutter(S, 1); k.play(L, 'launch', 0.3, 0, 2); k.hop(L, L.x + d * 18, 9, 0.24); L.land = ''; yield 0.22; yield* prize(S, A, L, d, 0, fall(S, L, L.x + d * 12, 'skid'));
  });

  // Both go for the cloth. It comes down over both. Two bumps go round under it, and meet
  add('FF', 'undercloth', 'x', '', function* (c, A, L, d, S, k, o, bad) {
    var m = (A.x + L.x) / 2, w = { on: false, n: 0, w: 0, a: 0, ha: 0, hl: 0, r: 26, t: 0 }, i, x;
    S.fx.front.push(function (g, ox, fy, t) {  // one cloth on the floor, two who move under it
      if (!w.on) return; var i, X, u, y, v = beat(S), Q = [[m - d * M.cos(w.a) * w.r * 1.15, w.ha], [m + d * M.cos(w.a) * w.r, w.hl]], T = bad ? [INK, PR.stone[3], BO[4], INK] : [BO[5], BO[2], BO[4], INK], z;
      for (X = -w.w; X <= w.w; X++) { u = X / w.w; y = 3 + w.n * (1 - u * u) + M.sin(X * 0.5 + t * 6) * 0.8; for (i = 0; i < 2; i++) { z = (m + X - Q[i][0]) / 13; y = M.max(y, Q[i][1] * M.exp(-z * z * z * z)); } y *= M.min(1, (1 - M.abs(u)) * 7); z = m + X - ox; box(g, T[3], z, fy - y - 1, 1, y + 5); box(g, T[0], z, fy - y, 1, y + 3 + h(X + 90, v, 96) * 2); if (h((X + 90) >> 1, v, 95) > 0.45) box(g, T[1], z, fy - y * h((X + 90) >> 1, 2, 95), 1, 2 + y * 0.25); if (X % 2) box(g, T[2], z, fy - y, 1, 1 + y * 0.12); }
      for (i = 0; i < 2; i++) { if (Q[i][1] < 16 || w.w < 20) continue; z = (i ? L : A) === S.V; u = (i ? 1 : -1) * M.cos(w.a) * d > 0 ? -1 : 1; X = Q[i][0] - ox; y = fy - Q[i][1]; if (z && AU().hat) { AU().hat(g, X, y + 1, 0.12 * M.sin(t * 9)); box(g, 19, X - u * 13, y + 9, 12, 3); box(g, 19, X - u * 19, y + 11 + M.sin(t * 12) * 2, 8, 2); } else if (!z) { seg(g, INK, X + u * 6, y + 9, X + u * 28, y - 2, 4); seg(g, BO[5], X + u * 6, y + 9, X + u * 27, y - 1, 2); box(g, PR.wood[2], X - 5, y - 2, 10, 4); } }  // his hat and his scarf; your blade and your hood
    });
    near(S, 1.1); k.play(A, 'tell_F', 0.12, 0, 2); k.play(L, 'tell_F', 0.12, 0, 2); yield 0.12; k.play(A, 'slide'); k.play(L, 'slide'); k.go(A, m - d * 15, 0.16, k.eLin); k.go(L, m + d * 17, 0.16, k.eLin); sfx('dash', 1.2); tw(o, 'lotX', m, 0.15); yield 0.13; tw(o, 'cloth', 1, 0.08); sfx('curtain_fall', 1.2, 0.8); w.on = true; w.w = 8; w.n = 60; tw(w, 'w', 48, 0.16, 'out'); tw(w, 'n', 6, 0.18, 'in'); yield 0.12; A.hidden = L.hidden = true; H.ground(A, k); H.ground(L, k); w.ha = 26; w.hl = 30; near(S, 1.25, m); sfx('gust', 1.5, 0.4); yield 0.14;
    tw(w, 'a', PI * 2, 0.72, 'io'); for (i = 0; i < 4; i++) { sfx('step', 1.2 + (i & 1) * 0.3, 0.5); tw(w, i & 1 ? 'ha' : 'hl', 33, 0.06); yield 0.08; tw(w, i & 1 ? 'ha' : 'hl', 24, 0.08); yield 0.087; } sfx('silence', 1, 0.3); w.ha = w.hl = 20; yield 0.14; tw(w, 'r', 7, 0.1, 'in'); yield 0.1;  // round, and round, and
    k.sfx('hit', 1.3, 0.6); sfx('shove', 1.4); k.shake(3); k.ring(m, -20, 30, 1, 0.18, 23, 4); k.hold(0.06); w.ha = w.hl = 38; tw(w, 'r', 22, 0.12, 'out');
    if (!c.won) { yield 0.14; c.fire(); A.x = A.px = m - d * 24; L.x = L.px = m + d * 24; A.hidden = L.hidden = false; k.play(A, 'flip', 0.36, 1, 5); k.play(L, 'flip', 0.36, 1, 5); k.hop(A, m - d * 44, 14, 0.36); k.hop(L, m + d * 44, 14, 0.36); A.land = L.land = 'land'; near(S, 1.05); tw(w, 'ha', 0, 0.2); tw(w, 'hl', 0, 0.2); tw(w, 'w', 4, 0.36, 'in'); yield 0.38; w.on = false; return; }
    yield 0.1; L.x = L.px = m + d * 20; L.hidden = false; H.land(c, S, d); near(S, 1.02); k.play(L, 'flung'); L.trail = 0.3; k.hop(L, m + d * 58, 34, 0.4); L.land = 'slam'; tw(w, 'hl', 0, 0.1); yield 0.2; tw(w, 'ha', 44, 0.1, 'out'); yield 0.1; A.x = A.px = m - d * 18; A.y = 0; A.hidden = false; S.st.top = A === S.P ? 'p' : 'r'; k.play(A, 'ay_up'); sfx('curtain', 1.5, 0.6); tw(w, 'ha', 0, 0.16, 'in'); tw(w, 'n', 0, 0.2); yield 0.12; thud(S, L.x, 0.6);  // one comes out by the hem, the other through the air
    tw(w, 'w', 6, 0.5, 'in'); yield* prize(S, A, L, d, 1, fall(S, L, L.x + d * 10, 'crouch')); w.on = false;
  });

  // ================================================================ THE LAST BLOW. Each time his hammer breaks, and its head with a stump of the handle lies on the block (S.o.stump, drawn in auction_deeds.js)
  function last(k0, id, fn) { [k0, k0 + k0].forEach(function (cell) { add(cell, id, 'p', 'hz', function* (c, A, L, d, S, k, o, bad) { S.st.top = 'p'; yield* fn(c, A, L, d, S, k, o); o.gavel = 2; o.up = o.upNow; }); }); }
  function shaft(a) { var c = G.stateOf(a).hist, p = pt(a, 11), u = (c && c[2] || 0) * PI / 180; return { x: p.x, y: p.y, a: a.flip ? PI + u : -u }; }
  function chop(S, L, len, fly) { var p = shaft(L); fly.push({ x: p.x + M.cos(p.a) * len, y: p.y + M.sin(p.a) * len, vx: -80 - 60 * M.random(), vy: -170, a: p.a, va: 14, len: 11, how: 1 }); }
  function flying(S, fly, d) { return function (g, ox, fy) { fly.forEach(function (z) { if (z.y > 0) return; z.vy += 8; z.x += z.vx * d * 0.016; z.y += z.vy * 0.016; z.a += z.va * 0.016; if (AU().gavel) AU().gavel(g, z.x - ox, fy + z.y, z.a, z.len, z.how); }); }; }
  function stump(S, x) { S.o.stump = { x: x, y: -5, a: 0.16 }; S.kit.spark(x, -4, 8, -PI / 2, 2.6, 150, 23, 9); }

  // With every step you take his hammer is shorter. In the end he holds a thing like a nutcracker. That goes up into the dark, and comes down
  last('S', 'shorter', function* (c, A, L, d, S, k, o) {
    var q = { len: 44, on: true }, fly = [], i, p, z = { y: 0, on: false, x: 0, a: 0 }, x;
    o.gavel = 2; S.fx.front.push(function (g, ox, fy) { if (q.on && AU().gavel) { p = shaft(L); AU().gavel(g, p.x - ox, fy + p.y, p.a, q.len, 0); } if (z.on) AU().gavel(g, z.x - ox, fy + z.y, z.a, 12, 0); }); S.fx.front.push(flying(S, fly, d));
    near(S, 1.1); k.play(A, 'tell_S', 0.14, 0, 3); k.play(L, 'tell_F', 0.14, 0, 3); yield 0.15; k.cut(L, 'thrust', 0.12); k.go(L, A.x + d * 60, 0.12, k.eIn); yield 0.12;
    for (i = 0; i < 3; i++) { k.cut(A, ['slash2', 'strike', 'spin'][i], 0.09); k.go(A, L.x - d * (56 - i * 8), 0.09, k.eIn); yield 0.09; k.arc(A, i & 1, 34, 1); p = shaft(L); chop(S, L, q.len - 6, fly); H.clang(S, p.x - d * (q.len - 14), p.y - 2, 0.5 + i * 0.15, H.rad(d, 2.2)); sfx(['crack', 'guard_break', 'crack'][i], 0.9 + i * 0.25); q.len = [32, 22, 12][i]; k.play(L, ['parry', 'tell_G', 'au_proud'][i], 0.2, 0, 1); k.go(L, L.x + d * 13, 0.15, k.eOut); L.skid = 0.14; bump(S, 0.4 + i * 0.2); yield i === 2 ? 0.2 : 0.13; }
    near(S, 1.5, L.x - d * 14); o.up = 0.5; sfx('silence', 1, 0.6); k.play(L, 'lookhands7', 0.4, 0, 2); yield 0.34; k.play(L, 'au_knock', 0.24, 0, 1); yield 0.16; k.play(A, 'deflect', 0.2, 0, 0); sfx('tick', 1.9, 1); k.spark(A.x + d * 16, -30, 3, -PI / 2, 2, 90, 23, 9); yield 0.3;  // tick
    k.cut(A, 'uppercut', 0.07); k.go(A, L.x - d * 32, 0.07, k.eIn); yield 0.07; q.on = false; z.on = true; z.x = L.x - d * 12; z.y = -34; sfx('shove', 1.4); k.ring(z.x, z.y, 18, 1, 0.14, 23, 3); near(S, 1); tw(z, 'y', -330, 0.4, 'out'); tw(z, 'a', 16, 0.9, 'lin'); k.play(L, 'au_up'); bump(S, 1); o.up = 1; yield 0.26;  // everybody looks after it
    k.play(A, 'iaidraw', 0.26, 0, 1); yield 0.24; k.cut(A, 'iaidraw', 0.04); k.go(A, L.x + d * 34, 0.07, k.eLin); A.trail = 0.2; yield 0.05; k.line(L.x - d * 70, -20, L.x + d * 70, -34, 7, 0.3); sfx('cut_big', 0.8); sfx('screen_cut', 0.7); H.land(c, S, d); L.white = 60; bare(S, d); k.hold(0.14); o.up = 0; o.upNow = 0; k.play(L, 'gutted', 0.4); yield 0.34;
    x = L.x - d * 26; z.x = x; z.y = -300; tw(z, 'y', -6, 0.16, 'in'); sfx('whoosh_s', 0.6); yield 0.16; z.on = false; stump(S, x); knock(S, 3, [x, -5]); thud(S, x, 1); sfx('stone', 0.5); sfx('big_bell', 0.7, 0.7); o.up = o.upNow = 1; o.crowdT = -1; bump(S, 1); k.play(L, 'kneel', 0.3); A.flip = d > 0;  // sold
    yield* prize(S, A, L, d, 0, then(0.01, function () {}));
  });

  // Going once, out of the dark. Going twice; you are on one knee. All the paddles go down. And the third time the hammer is not as hard as you are
  last('G', 'gonethrice', function* (c, A, L, d, S, k, o) {
    var i, x = H.cl(A.x, 130, 230), fly = [], q = { on: false }, p;
    S.fx.front.push(flying(S, fly, -d)); S.fx.front.push(function (g, ox, fy) { if (q.on && AU().gavel) { p = shaft(L); AU().gavel(g, p.x - ox, fy + p.y, p.a, 26, 1); } });
    near(S, 1); k.play(A, 'tell_G', 0.2, 0, 2); k.play(L, 'au_vault'); k.lift(L, -10, 0.14, k.eOut); L.airborne = false; sfx('leap', 0.7); tw(o, 'lotX', x + d * 90, 0.4); yield 0.16;
    for (i = 0; i < 3; i++) {
      k.play(L, 'leap', 0.12); k.lift(L, -230, 0.24, k.eOut); L.airborne = false; k.go(L, x + d * 34, 0.24); if (i === 2) { o.up = 0; o.upNow = 0; o.stir = 0; sfx('silence', 1, 0.9); near(S, 1.5, x + d * 12); k.play(A, 'guard', 0.4, 0, 1); yield 0.5; k.dark(0.3); } yield 0.26;
      L.y = -230; k.cut(L, 'aerial', 0.2); k.lift(L, -22, 0.14, k.eIn); L.airborne = false; sfx('whoosh_s', 0.8 - i * 0.15); yield 0.14; k.dark(0); if (i === 2) break; k.play(A, i ? 'deflect' : 'guard', 0.4, i ? 1 : 1, 2); H.clang(S, x + d * 14, -36 + i * 6, 0.8 + i * 0.3); knock(S, i + 1, [x + d * 14, -36]); thud(S, x, 0.6 + i * 0.4); H.stone(S, x, -3, 8 + i * 8, d); bump(S, 0.7 + i * 0.3); o.up = 0.9 - i * 0.35; near(S, 1.1 + i * 0.15); yield 0.1;
    }
    p = { x: x + d * 16, y: -38 }; H.land(c, S, d); L.y = -14; o.gavel = 2; q.on = true; k.play(A, 'guard', 0.5, 2, 2); near(S, 1); k.ring(p.x, p.y, 60, 1, 0.3, 23, 6); sfx('guard_break', 0.5); sfx('stone', 0.4); sfx('stone', 0.4); sfx('thunder', 0.9, 0.7); k.shake(7); k.hold(0.18); for (i = 0; i < 5; i++) fly.push({ x: p.x, y: p.y, vx: 60 - i * 50, vy: -120 - 50 * (i % 3), a: i, va: 9 + i * 3, len: 8, how: 1 });
    fly.push({ x: p.x, y: p.y, vx: -50, vy: -230, a: 0, va: 11, len: 12, how: 0 }); bare(S, d); o.up = o.upNow = 1; o.crowdT = -1; bump(S, 1); k.play(L, 'launch', 0.3, 0, 3); k.hop(L, x + d * 58, 22, 0.34); L.land = 'crouchland'; yield 0.6;  // it is in pieces, and you are not
    H.ground(L, k); stump(S, fly[5].x); sfx('stone', 1.2); near(S, 1.2); k.play(L, 'au_knock', 0.3, 0, 1); yield 0.2; sfx('tick', 2, 0.7); yield 0.16; k.play(L, 'lookhands7', 0.5, 0, 2); q.on = false; sfx('clank', 1.6, 0.3); k.play(A, 'stand'); yield 0.36; k.play(L, 'kneel', 0.3); yield* prize(S, A, L, d, 0, then(0.01, function () {}));
  });

  // You take the lot off the hook, and hang him on it. Up he goes. Then you give the last knock, with your sword, through the chain
  last('F', 'lotten', function* (c, A, L, d, S, k, o) {
    var w = { on: false, x: 0, y: 0, a: 0, cl: 0, top: -300 }, x = H.cl(L.x, 150, 215), fly = [], i;
    S.fx.back.push(function (g, ox, fy) { if (w.on && AU().chain) AU().chain(g, w.x - ox + w.a * 60, fy + w.top, L.x - ox, fy + L.y - 52, 0); }); S.fx.front.push(flying(S, fly, d));
    S.fx.front.push(function (g, ox, fy, t) { if (w.cl > 0.02 && AU().cloth) AU().cloth(g, L.x - ox, fy + L.y - 74 - 90 * (1 - w.cl), 40, 74, false, w.a * 0.5, t); });
    near(S, 1.1); o.lotHold = true; k.play(L, 'guard', 0.2, 0, 2); k.play(A, 'leap', 0.1); k.hop(A, o.lotX - d * 10, 30, 0.26, -o.lotY + 20); sfx('leap', 1.1); yield 0.26; k.play(A, 'ay_hang'); k.halt(A); sfx('clank', 0.8); tw(o, 'lotSway', d * 0.35, 0.22, 'out'); k.go(A, x - d * 30, 0.2); k.lift(A, 0, 0.2, k.eIn); yield 0.2;
    H.ground(A, k); S.st.top = 'p'; k.play(A, 'catch', 0.14, 0, 1); k.go(A, x - d * 24, 0.1); k.go(L, x, 0.1); yield 0.1; w.on = true; w.x = x; sfx('lock', 0.8); sfx('yank', 0.8); k.hold(0.07); k.play(L, 'caught', 0.14, 0, 1); L.hurt = 0.05; near(S, 1.35, x - d * 6); S.aBad = false; R.Engine.co(function* () { if (AU().take) yield* AU().take(S, 'p'); }); yield 0.3; sfx('tick', 0.7);
    near(S, 1); sfx('clank', 0.6); sfx('string', 0.5); k.play(L, 'dangle'); k.lift(L, -76, 0.5, k.eIO); L.airborne = false; k.play(A, 'land', 0.2); k.go(A, x - d * 40, 0.3); for (i = 0; i < 5; i++) { sfx('clank', 0.8 + i * 0.1, 0.5); yield 0.1; }  // up, up, up
    fly.push({ x: L.x - 6, y: L.y - 20, vx: -20, vy: -30, a: 1, va: 5, len: 30, how: 0 }); o.gavel = 2; S.fx.hook = function () { w.a = M.sin(S.st.clock * 5) * 0.16; L.x = x + w.a * 60; }; k.play(A, 'ay_up'); knock(S, 1); o.up = 1; bump(S, 1); yield 0.3; tw(w, 'cl', 1, 0.2, 'in'); sfx('curtain_fall', 1, 0.9); stump(S, x - d * 16); fly.length = 0; sfx('stone', 1); yield 0.24;  // and a cloth over it: lot ten
    k.play(A, 'tell_S', 0.24, 0, 3); sfx('tick', 1); bump(S, 1); near(S, 1.05); yield 0.22; k.play(A, 'leap', 0.1); k.hop(A, x - d * 26, 60, 0.22, -96); sfx('leap', 0.8); yield 0.22; k.cut(A, 'spincut', 0.06); yield 0.06; k.slash(x, -140, 34, H.rad(d, -0.2), d, 8, 1, 1); sfx('clang', 1.3); sfx('screen_cut', 0.8); k.spark(x, -138, 18, -PI / 2, 3, 240, 23, 22); k.hold(0.1); o.up = o.upNow = 0;
    S.fx.hook = null; w.top = -300; tw(w, 'top', -900, 0.3, 'in'); k.lift(L, 0, 0.2, k.eIn); L.airborne = false; sfx('whoosh_s', 0.6); k.play(A, 'fall'); k.go(A, x - d * 50, 0.26); k.lift(A, 0, 0.26, k.eIn); A.land = 'crouchland'; yield 0.2; w.on = false; H.ground(L, k); H.land(c, S, d); knock(S, 3, [x, -4]); thud(S, x, 1.4); sfx('stone', 0.5); sfx('big_bell', 0.6, 0.7); k.hold(0.12); k.play(L, 'slam', 0.4, 1, 4); o.up = o.upNow = 1; o.crowdT = -1; bump(S, 1); yield 0.3;
    tw(w, 'cl', 0, 0.4); yield 0.3; k.play(L, 'kneel', 0.4); k.play(A, 'land', 0.2); yield 0.3;
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
