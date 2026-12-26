// The Auction: he is on his knees, on his own block, and you do one of three things. Words of the place: auction_place.js.
//   kneel    he gets up once more and offers himself to the hall. The paddles sink. His hat falls off. The empty chain swings
//   break    red.    You pick up what is left of his hammer. Once: nobody. Twice: he bids for himself. The third is he, and the curtain comes down
//   letup    gold.   The hall is dark. You raise a paddle for him. One more goes up, another one, all of them; and they fly
//   betray   violet. You hold out your hand. The chain is in it. Up he goes, a black cloth over him, and every paddle is up
// What is drawn here lives in Q = S.ad and hangs on st.behind, st.front and st.each; it leaves by itself with the fight. S.o.stump: the head of his hammer, broken off by the last blow (auction_yours.js).
(function (R) {
  'use strict';
  if (!R.Fort || !R.Rig7 || !R.Grit || !R.Grit.kit) return;
  var M = Math, PI = M.PI, G = R.Rig7, PP = G.POSE.player, VP = G.POSE.rival, F = R.Fort, H = F.H, KT = R.Grit.kit, ST = R.Grit.stain, h = R.Grit.h, sfx = H.sfx, near = H.near, AU = R.Auction;
  // this file is read before auction_place.js. Until you pick it up, the broken hammer lies on the block
  var make = R.Grit.place; R.Grit.place = function (D) { if (D.id === 'auction') { var fr = D.front; R.Grit.place = make; D.front = function (p) { fr(p); var z = p.o.stump; if (z && AU) AU.gavel(p.g, p.X(z.x), p.fy + z.y * p.Z, z.a, 14, 0); }; } return make(D); };

  // ================================================================ poses
  function clip(n, dur, o, yours, his) { o.quiet = true; G.clip(n, dur, o); PP[n] = yours || his; VP[n] = his || yours; }
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  var SH = { l: 0, in: 2, s: 205 }, a;
  clip('ad_pick', [160,200], { fast: 0.08 }, [mix(SH, { h: [-2,8], n: [3,14.6], b: -1.6, f: [6,0], g: [-6,0], a: [10,5], o: [2,9], of: 1, r: -30 }), mix(SH, { h: [-2,6.6], n: [5,11.6], b: -2, f: [6,0], g: [-7,0], a: [13,2.4], o: [4,7], of: 1, r: -40 })]);
  clip('ad_raise', [170,500,500], { loop: true, loopFrom: 1, fast: 0.1 }, [mix(SH, { h: [-1,10.6], n: [0,19.4], f: [6,0], g: [-6,0], a: [9,20], o: [5,10], of: 1, r: -6 }), mix(SH, { h: [-1.6,10.6], n: [-2.6,19.4], b: 1.2, f: [6,0], g: [-6,0], a: [-2,31], e: 1, o: [9,14], of: 1, r: -16 }), mix(SH, { h: [-1.6,10.4], n: [-2.8,19], b: 1.3, f: [6,0], g: [-6,0], a: [-2.6,30.4], e: 1, o: [9,13.6], of: 1, r: -19 })]);
  clip('ad_down', [50,900], { fast: 0.02 }, [mix(SH, { h: [2,9], n: [6,15.6], b: -1.2, f: [9,0], g: [-7,0], a: [18,11], o: [0,11], of: 1, r: -22 }), mix(SH, { h: [1.6,9], n: [5.4,15.4], b: -1.2, f: [9,0], g: [-7,0], a: [17,10.6], o: [0,10.6], of: 1, r: -20 })]);
  clip('ad_bid', [150,380,380], { loop: true, loopFrom: 1, fast: 0.09 }, [mix(SH, { h: [-1,9.8], n: [0,18], b: -0.6, f: [5,0], g: [-5,0], a: [-6,9], o: [7,14], of: 1, r: -6 }), mix(SH, { h: [0,11.4], n: [0.2,20.6], b: 0.6, f: [4,0], g: [-4,0], a: [-6,9.4], o: [4.6,33.4], of: 1, fg: 1, r: 12 }), mix(SH, { h: [0,11.2], n: [0,20.2], b: 0.4, f: [4,0], g: [-4,0], a: [-6,9.4], o: [4.2,32.6], of: 1, fg: 1, r: 17 })]);
  clip('ad_give', [200,500,500], { loop: true, loopFrom: 1, fast: 0.12 }, [mix(SH, { h: [-1,10.4], n: [1,19], f: [6,0], g: [-5,0], a: [-7,9], o: [8,11], of: 1, r: -10 }), mix(SH, { h: [0.6,10], n: [4,18], b: -0.6, f: [8,0], g: [-6,0], a: [-6,9], o: [17,17.6], of: 1, r: -14 }), mix(SH, { h: [0.6,9.8], n: [4.2,17.6], b: -0.6, f: [8,0], g: [-6,0], a: [-6,9], o: [17,17], of: 1, r: -10 })]);
  clip('ad_mine', [300,300], { loop: true, fast: 0.08 }, null, [{ h: [-4,10], n: [-2,21], b: 0.8, f: [6.6,0], g: [-10,0], a: [8,9], l: 0, s: 200, o: [3,41], of: 1, fg: 1, r: 26 }, { h: [-4,10.6], n: [-2,21.8], b: 0.8, f: [6.6,0], g: [-10,0], a: [8,9], l: 0, s: 200, o: [5,42.6], of: 1, fg: 1, r: 20 }]);
  a = { h: [-10,3], n: [5,3.6], b: 0.6, f: [-24,0.6], g: [-21,0], a: [14,1], l: 0, s: 180, o: [10,1], of: 1, r: -86 }; clip('ad_out', [80,900], { fast: 0.03 }, null, [mix(a, { h: [-9,6], n: [4,4], f: [-18,6], g: [-19,2] }), a]);
  a = { h: [1,17], n: [0,28.6], l: 0, s: 200, of: 1, fg: 1 };
  clip('ad_hung', [170,170,170,170], { loop: true, fast: 0.09 }, null, [mix(a, { b: 1, f: [12,7], g: [-6,1], a: [10,22], o: [2,51], r: 20 }), mix(a, { b: -0.6, f: [2,0], g: [2,6], a: [4,12], o: [2,51], r: 4 }), mix(a, { b: -1, f: [-6,2], g: [11,7], a: [-8,15], o: [2,51], r: -12 }), mix(a, { b: 0.6, f: [4,5], g: [0,0], a: [3,13], o: [2,51], r: 6 })]);
  clip('ad_look', [600,600], { loop: true, fast: 0.14 }, null, [{ h: [0,16.4], n: [-1.6,28], b: 0.8, f: [5,0], g: [-4,0], a: [-6,13], l: 0, s: 200, o: [8,17], of: 1, r: 30 }, { h: [0,16.2], n: [-1.8,27.6], b: 0.9, f: [5,0], g: [-4,0], a: [-6,12.6], l: 0, s: 200, o: [8,16.4], of: 1, r: 36 }]);

  // ================================================================ tools
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e || 'io'); }
  function pt(b, i) { var P = G.stateOf(b).P; return P ? { x: b.x + (b.flip ? -1 : 1) * P[i], y: b.y - P[i + 1] } : { x: b.x, y: b.y - 20 }; }
  function hues() { return R.Grit.stain.HUES[ST.k > 0.3 ? ST.hue : 0]; }
  function dye(deed, x, y, k, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = M.max(0.001, ST.k); return tw(ST, 'k', k, sec, 'out'); }
  function* walk(S, b, x, sp) { var t = M.abs(x - b.x) / sp, n = M.max(1, M.round(t / 0.3)), i; if (t < 0.04) return; b.flip = x < b.x; S.kit.play(b, 'walk'); b.haste = sp / 40; S.kit.go(b, x, t, S.kit.eLin); for (i = 0; i < n; i++) { sfx('step', 0.62 + (i & 1) * 0.07, 0.4); yield t / n; } S.kit.halt(b); }
  // wood on the block. n: which of the three
  function knock(S, x, n) { var k = S.kit; sfx('stone', 1.5 - n * 0.3, 1); sfx('tick_low', 0.7 - n * 0.1, 1); sfx('guard_up', 0.6, 0.5); k.ring(x, -5, 14 + n * 9, 0.5, 0.2, 23, 3); k.shake(1 + n); k.kick(0, 2 + n * 2); H.stone(S, x, -3, 3 + n * 2, 1); AU.bump(S, 0.3); }

  function hang(S) {
    var st = S.st, Q = S.ad; if (Q && st.front === Q.f) return Q;
    Q = S.ad = { d: 1, hat: null, hook: { y: -400, a: 0, v: 0 }, ham: null, pad: null, ones: [], birds: [], rain: [], cur: 0, up: null, cloth: 0, t: 0 };
    function mine() { if (R.Scenes.nfight.stage === S) return true; if (st.front === Q.f) st.behind = st.front = st.each = null; return false; }
    Q.b = st.behind = function (g, ox, fy) { if (mine()) back(S, Q, g, ox, fy); }; Q.f = st.front = function (g, ox, fy) { if (mine()) front(S, Q, g, ox, fy); };
    st.each = function (dt) {
      if (!mine()) return; Q.t += dt; var i, z, u = Q.up; Q.hook.v += -Q.hook.a * 7 * dt; Q.hook.v *= 1 - dt * 0.05; Q.hook.a += Q.hook.v * dt;
      for (i = 0; i < Q.rain.length; i++) { z = Q.rain[i]; if (Q.t < z.t || z.y >= -1) continue; z.vy = M.min(120, z.vy + 90 * dt); z.y += z.vy * dt; z.x += M.sin(Q.t * 3 + i) * 26 * dt; z.a = M.sin(Q.t * 3 + i + 1) * 0.8; if (z.y >= -1) { z.y = -1; z.a = i & 1 ? 1.5 : -1.5; sfx('tick', 0.8 + h(i, 3, 5) * 0.5, 0.35); } }
      if (u && u.on) { u.t += dt; S.V.x = S.V.px = u.x + M.sin(u.t * 2.3) * u.w; S.V.y = u.y; }
    }; return Q;
  }
  // a curtain over the whole hall. k: how far down it is
  function curtain(g, k, fy, ox, t) {
    var m = hues(), x, f, y, w, i, v = M.floor(t * 6) % 3, X; if (k <= 0) return;
    for (x = 0; x < 180; x += 3) {
      X = x + ox; w = X * 0.135 + M.sin(X * 0.021 + t * 0.7) * 1.7 + M.sin(t * 1.1) * 0.5; f = M.sin(w); y = M.min(fy - 1, M.round((fy + 40) * k - 40 - 7 * (0.5 + 0.5 * M.sin(w + 0.6)) + 5 * M.sin(t * 1.9 + X * 0.05))); if (y < 1) continue;
      for (i = 0; i * 15 < y; i++) { f = M.sin(w + M.sin(i * 0.42 - t * 1.6 + X * 0.012) * 0.55 + (h(x, i + v * 9, 30) - 0.5) * 0.3); KT.fill(g, m[f > 0.9 ? 5 : f > 0.1 ? 4 : f > -0.5 ? 3 : f > -0.86 ? 2 : 0], x, i * 15, 3, M.min(15, y - i * 15)); if (f > 0.1 && h(x, i + v * 7, 31) > 0.76) KT.fill(g, m[f > 0.7 ? 6 : 2], x + (i & 1), i * 15 + M.round(h(x, i, 32 + v) * 8), 1, 5); }
      KT.fill(g, m[0], x, y - 1, 3, 2);
    }
  }
  function bird(g, x, y, s, a) { AU.paddle(g, x - s, y, -a, s); AU.paddle(g, x + s, y, a, s); }
  function back(S, Q, g, ox, fy) {
    var i, z, q = Q.hook, u = Q.up, x, y, n; curtain(g, Q.cur, fy, ox, Q.t);
    for (i = 0; i < Q.ones.length; i++) { z = Q.ones[i]; if (z.k > 0.02) AU.paddle(g, z.x - ox, fy - (z.y + 6) * z.k + 8, 0.17 * M.sin(Q.t * 2 + i), z.s); }
    for (i = 0; i < Q.birds.length; i++) { z = Q.birds[i]; n = Q.t - z.t; if (n < 0) continue; n = n % 5.2; bird(g, z.x - ox + z.d * n * 34, fy - z.y - n * 62 + M.sin(n * 3 + i) * 7, z.s, 0.5 + 0.45 * M.sin(n * z.f + i)); }
    if (q.y > -330) { x = Q.hx + M.sin(q.a) * 190 - ox; y = fy + q.y - (1 - M.cos(q.a)) * 60; AU.chain(g, Q.hx - ox, y - 260, x, y, 0); KT.fill(g, hues()[0], x - 4, y, 8, 9); KT.fill(g, hues()[5], x - 2, y + 2, 5, 1); KT.fill(g, hues()[5], x + 2, y + 3, 1, 4); KT.fill(g, hues()[5], x - 2, y + 7, 4, 1); }
    if (u) { z = pt(S.V, 16); n = pt(S.P, 16); if (u.on) AU.chain(g, u.x - ox, fy - 340, z.x - ox, fy + z.y, 0); else AU.chain(g, u.x - Q.d * 60 - ox, fy - 340, n.x - ox, fy + n.y + 2, 26); }
  }
  function front(S, Q, g, ox, fy) {
    var i, z = Q.hat, q, s; if (z) { q = z.on ? pt(S.V, 16) : z; AU.hat(g, q.x - ox, fy + q.y - (z.on ? 0 : 2), z.a); }
    if (Q.ham) { q = pt(S.P, 11); s = S.P.flip ? -1 : 1; AU.gavel(g, q.x - s * 4 * M.cos(Q.ham.a) - ox, fy + q.y - M.sin(Q.ham.a) * 4, s < 0 ? PI - Q.ham.a : Q.ham.a, 16, 0); }
    if (Q.pad) { q = pt(S.P, 16); AU.paddle(g, q.x - ox, fy + q.y + 3, 0.17 * M.sin(Q.t * 3), Q.pad.s); }
    for (i = 0; i < Q.rain.length; i++) { z = Q.rain[i]; if (Q.t >= z.t) AU.paddle(g, z.x - ox, fy + z.y + (z.y >= -1 ? z.f : 0), z.a, z.s, i % 3 === 0); }
    if (Q.up && Q.cloth > 0.02) { q = pt(S.V, 16); AU.cloth(g, q.x - ox, fy + q.y - 4 - 130 * (1 - Q.cloth), 44, 74, true, -0.45 * M.cos(Q.up.t * 2.3) * Q.up.w / 26, Q.t); }
    if (Q.up) { q = pt(S.V, 16); if (Q.up.on) for (i = 0; i < 2; i++) { KT.fill(g, hues()[0], q.x - ox - 4, fy + q.y - 3 + i * 4, 9, 4); KT.fill(g, hues()[5], q.x - ox - 3, fy + q.y - 2 + i * 4, 7, 1); } }
  }

  // ================================================================ kneel, wait
  function* kneel(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, d = V.x > P.x ? 1 : -1, x = KT.cl(V.x, d > 0 ? 180 : 146, d > 0 ? 214 : 180), Q, i; AU = R.Auction; S.st.behind = S.st.front = S.st.each = null; S.ad = null; Q = hang(S); Q.d = d; Q.hx = x - d * 74; ST.set('', 0); ST.k = 0;
    o.gavel = 2; o.lotHide = o.lotHold = o.noChain = true; o.crowdT = 0; if (!o.stump) o.stump = { x: x, y: -5, a: 0.16 }; tw(o.stump, 'x', x - d * 27, 0.5, 'out'); sfx('clank', 0.7, 0.4); near(S, 1, x - d * 20); P.flip = d < 0; V.flip = d > 0;
    k.play(P, 'stand'); k.play(V, 'stagger', 0.5); k.go(V, x, 0.5); k.go(P, x - d * 48, 0.5); Q.hook.a = 0.34; tw(Q.hook, 'y', -66, 0.7, 'out'); sfx('string', 0.6, 0.4); yield 0.4;
    // once more he sells, and what he has left is himself
    V.flip = d < 0; k.play(V, 'au_proud'); AU.bump(S, 0.6); sfx('clank', 1, 0.3); yield 0.42; V.flip = d > 0; k.play(V, 'au_up'); o.up = 0.5; sfx('tick', 0.8, 0.8); yield 0.32; near(S, 1.2, x - d * 18); o.up = 0.24; for (i = 0; i < 3; i++) { sfx('tick', 1.2 - i * 0.16, 0.5); yield 0.1; }
    k.play(V, 'ad_look'); o.noHat = true; Q.hat = { x: V.x + d * 3, y: -58, a: d * 0.3 }; tw(Q.hat, 'x', x + d * 26, 0.5, 'out'); tw(Q.hat, 'a', d * 1.6, 0.5); tw(Q.hat, 'y', -6, 0.42, 'in'); sfx('gust', 1.4, 0.3); yield 0.42; sfx('stone', 1.8, 0.4); k.puff(x + d * 24, d * 30, true); yield 0.12;
    k.play(V, 'kneel', 0.4); sfx('land', 0.7, 0.8); k.shake(2); k.puff(x, d * 40, true); yield 0.34; near(S, 1.6, x - d * 21); k.play(V, 'au_reach'); yield 0.3;
  }
  // the chain swings
  // the whole hall thinks about it: up go some, and down again. Until you may choose, the floor lies lower: the buttons are not there yet
  function wait(S, dt) { var Q = S.ad, c = R.Scenes.nfight; if (!Q || !Q.hook) return; Q.w = (Q.w || 0) + dt; S.o.up = 0.12 + 0.17 * M.max(0, M.sin(Q.w * 1.9)); if (!c.choosing) c.floors[0] = c.floors[1] = R.Engine.H - 76; if (M.abs(Q.hook.a) < 0.24) Q.hook.v += (Q.hook.v < 0 ? -1 : 1) * dt * 0.3; if (Q.w > (Q.n || 1.1)) { Q.n = Q.w + 1.6; sfx('tick', 1.3 + 0.2 * M.sin(Q.n * 9), 0.4); S.kit.play(S.V, S.V.clip === 'au_reach' ? 'ad_mine' : 'au_reach'); } }
  function begin(S) { var Q = hang(S), k = S.kit; S.busy = true; S.P.free = S.V.free = true; k.halt(S.P); Q.ones.forEach(function (z) { tw(z, 'k', 0, 0.2); }); return Q; }

  // ================================================================ the three
  function* breaks(S) {
    var Q = begin(S), k = S.kit, P = S.P, V = S.V, o = S.o, d = Q.d, x = V.x, i, m = x - d * 27;
    near(S, 1.35, x - d * 22); yield* walk(S, P, m - d * 14, 34); P.flip = d < 0; k.play(P, 'ad_pick'); yield 0.32; o.stump = null; Q.ham = { a: 0.5 }; sfx('clank', 1.3, 0.5); yield 0.1; k.play(P, 'ad_raise'); tw(Q.ham, 'a', -2, 0.3); k.go(P, x - d * 57, 0.3); yield 0.62;
    k.play(P, 'ad_down'); tw(Q.ham, 'a', 0.35, 0.05); yield 0.05; knock(S, m, 0); o.up = 0.12; yield 0.35; V.flip = d < 0; k.play(V, 'au_reach'); yield 0.5; V.flip = d > 0; k.play(P, 'ad_raise'); tw(Q.ham, 'a', -2, 0.3); yield 0.45;  // is there nobody?
    k.play(P, 'ad_down'); tw(Q.ham, 'a', 0.35, 0.05); yield 0.05; knock(S, m, 1); o.up = 0; near(S, 1.5, x - d * 18); yield 0.3; k.play(V, 'ad_mine'); sfx('tick', 1.6, 0.8); yield 0.85; sfx('silence', 1, 0.8);  // he is
    k.play(V, 'au_block'); sfx('land', 1.2, 0.4); yield 0.5; k.play(P, 'ad_raise'); tw(Q.ham, 'a', -2.2, 0.4); k.go(P, x - d * 44, 0.4); yield 0.85;
    k.play(P, 'ad_down'); tw(Q.ham, 'a', 0.35, 0.05); yield 0.05; knock(S, x - d * 14, 2); sfx('slam', 0.5); sfx('final_blow', 0.7); sfx('big_bell', 0.5, 0.8); V.white = 60; k.burst('blood', x - d * 14, -8, d, 7); k.play(V, 'ad_out'); dye('break', x - d * 14, -8, 1, 1.7); k.hold(0.16); near(S, 1.05, x - d * 24); yield 0.35;
    sfx('curtain_fall', 0.6, 1); tw(Q, 'cur', 1, 0.7, 'in'); yield 0.7; k.shake(3); sfx('gust', 0.6, 0.6); for (i = 0; i < 34; i++) Q.rain.push({ x: x - d * 20 + (h(i, 1, 8) - 0.5) * 220, y: -190 - h(i, 2, 8) * 60, vy: 20, a: 0, s: 0.8 + h(i, 3, 8) * 0.7, t: Q.t + i * 0.42, f: 2 + h(i, 4, 8) * 7 }); yield 0.8;  // nobody needs them any more
    Q.ham = null; o.stump = { x: P.x + d * 16, y: -10, a: d > 0 ? 0.35 : PI - 0.35 }; tw(o.stump, 'y', -5, 0.14, 'in'); yield 0.14; sfx('stone', 1.2, 0.8); k.play(P, 'stand'); yield 0.6; R.Engine.co(function* () { yield* walk(S, P, P.x - d * 30, 20); });
    yield 1;
  }
  function* letup(S) {
    var Q = begin(S), k = S.kit, P = S.P, V = S.V, o = S.o, d = Q.d, x = V.x, i, L = [[34, 62, 1.7], [-66, 70, 1.8], [8, 84, 1.5], [60, 88, 1.9], [-34, 92, 1.6]];
    near(S, 1.25, x - d * 20); o.up = 0; sfx('silence', 1, 0.5); k.play(V, 'au_reach'); yield 0.5; k.play(P, 'ad_pick'); sfx('sheathe', 1, 0.6); yield 0.4; Q.pad = { s: 0.6 }; k.play(P, 'ad_bid'); tw(Q.pad, 's', 2.2, 0.35, 'back'); sfx('tick', 1.2, 1); yield 0.2; sfx('ghost_rest', 1.2, 0.6); dye('letup', P.x, -46, 0.2, 0.9); near(S, 1.12, x - d * 22); yield 0.35; k.play(V, 'ad_mine'); V.t = 0; yield 0.6; k.play(V, 'rise', 0.5); yield 0.3;
    Q.ones = L.map(function (q) { return { x: x + d * q[0], y: q[1], s: q[2], k: 0 }; }); for (i = 0; i < 5; i++) { tw(Q.ones[i], 'k', 1, 0.24, 'back'); sfx('tick', 0.9 + i * 0.14, 0.9); if (i === 0) { k.play(V, 'ad_look'); V.flip = d < 0; } if (i === 1) V.flip = d > 0; dye('letup', P.x, -46, 0.2 + i * 0.07, 0.3); yield [0.6, 0.45, 0.25, 0.16, 0.12][i]; }  // one. And another
    near(S, 1, x - d * 22); o.up = 1; o.crowdT = 0; AU.bump(S, 1); dye('letup', P.x, -46, 1, 1.4); sfx('applause', 1, 0.9); sfx('bell', 1, 0.6); for (i = 0; i < 6; i++) { sfx('tick', 1.2 + i * 0.12, 0.6); yield 0.08; } for (i = 0; i < 5; i++) tw(Q.ones[i], 'k', 0, 0.6);
    for (i = 0; i < 26; i++) Q.birds.push({ x: x - d * 24 + (h(i, 1, 9) - 0.5) * 200, y: 44 + h(i, 2, 9) * 50, s: 0.55 + h(i, 3, 9) * 0.75, d: h(i, 5, 9) - 0.25, f: 9 + h(i, 4, 9) * 5, t: Q.t + i * 0.2 }); sfx('gust', 1.2, 0.6); yield 1.1;  // they do not come down again
    yield* walk(S, V, Q.hat.x - d * 8, 40); V.flip = d < 0; k.play(V, 'crouchland', 0.3, 0, 3); yield 0.28; Q.hat.on = true; Q.hat.a = 0; V.flip = d > 0; k.play(V, 'au_doff'); tw(Q.hat, 'a', d * 2.4, 0.4); sfx('bow', 1, 0.7); AU.bump(S, 1); yield 1.5; k.play(V, 'au_up'); tw(Q.hat, 'a', d * 0.2, 0.3); yield 0.3; o.noHat = false; Q.hat = null; sfx('tick', 0.7, 0.6); k.play(V, 'ad_look'); yield 0.5;
  }
  function* betray(S) {
    var Q = begin(S), k = S.kit, P = S.P, V = S.V, o = S.o, d = Q.d, x = V.x, i, u;
    near(S, 1.4, x - d * 18); tw(Q.hook, 'y', -340, 0.8, 'in'); yield* walk(S, P, x - d * 37, 34); P.flip = d < 0; sfx('sheathe', 1, 0.5); k.play(P, 'ad_give'); yield 0.75; for (i = 0; i < 4; i++) { P.x += d * M.max(-3, M.min(3, (pt(V, 16).x - pt(P, 16).x) * d * 0.4)); P.px = P.x; yield 0.03; }
    k.play(V, 'au_reach'); sfx('ghost_rest', 1, 0.5); yield 0.5; V.y = 0; near(S, 1.7, x - d * 18); u = Q.up = { on: false, x: x, y: 0, w: 0, t: 0 }; sfx('clank', 1.5, 0.35); yield 0.75;  // he has your hand. What hangs out of your sleeve?
    sfx('lock', 0.7, 1); sfx('silence', 1, 0.5); k.shake(3); k.hold(0.12); u.on = true; V.hurt = 0.1; k.play(P, 'land', 0.2); k.go(P, P.x - d * 10, 0.3, k.eOut); yield 0.42; sfx('yank', 0.6, 1); k.play(V, 'ad_hung'); near(S, 1, x - d * 16); tw(u, 'y', -62, 0.5, 'back'); tw(u, 'w', 14, 0.6); H.stone(S, x, -3, 9, d);
    dye('betray', x, -70, 1, 1.6); o.up = 1; AU.bump(S, 1); for (i = 0; i < 6; i++) { sfx('clank', 0.6 + i * 0.09, 0.7); sfx('tick', 1.2 + i * 0.1, 0.5); yield 0.09; } sfx('applause', 0.7, 0.9); yield 0.55;  // now they all want him
    tw(Q, 'cloth', 1, 0.3, 'in'); sfx('curtain_fall', 0.8, 1); yield 0.3; k.shake(2); tw(u, 'w', 26, 1.2); yield 0.5; near(S, 1, x - d * 22); if (o.stump) { yield* walk(S, P, o.stump.x - d * 14, 40); P.flip = d < 0; k.play(P, 'ad_pick'); yield 0.28; o.stump = null; Q.ham = { a: 0.4 }; k.play(P, 'ad_raise'); tw(Q.ham, 'a', -2, 0.25); yield 0.42; }
    k.play(P, 'ad_down'); if (Q.ham) tw(Q.ham, 'a', 0.35, 0.05); yield 0.05; knock(S, P.x + d * 28, 2); sfx('big_bell', 0.7, 0.8); AU.bump(S, 1); yield 0.9;  // sold
    Q.ham = null; o.stump = { x: P.x + d * 16, y: -10, a: d > 0 ? 0.35 : PI - 0.35 }; tw(o.stump, 'y', -5, 0.14, 'in'); yield 0.14; sfx('stone', 1.2, 0.7); k.play(P, 'stand'); yield 0.3; R.Engine.co(function* () { yield* walk(S, P, P.x - d * 26, 18); }); yield 1;
  }

  F.on('auction', { kneel: kneel, wait: wait, break: breaks, letup: letup, betray: betray });
})(globalThis.RIVAL = globalThis.RIVAL || {});
