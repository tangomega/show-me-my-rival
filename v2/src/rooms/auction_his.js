// SHOW ME MY RIVAL 2.0 - the Auction: he rides in, the blows he wins, how you become lot ten. Tools and options: auction_place.js.
// A = him, L = you, d the way from him to you. The sentence above a move is its idea.
// Whoever wins takes the lot, so every blow has two ends: a good lot makes him vain (sold: hook, thump, ear), a cursed one gets him by the ankle (flat, hop, drag).
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.kit) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, AU = null, K = R.Grit.kit, G7 = R.Rig7, V7 = G7.POSE.rival, P7 = G7.POSE.player, HU = R.Grit.stain.HUES, ID = 'auction', sfx = H.sfx, cl = K.cl, hs = R.Grit.h;
  var S, k, st, cam, o, T = 0, TW = [], Z = null, GV = null, RAG = null, SH = null, PD = [], riseT = 0;

  // ================================================================ his poses (au_... are in auction_body.js). l: 0 = no hammer in his hands
  function clip(n, dur, q, his, yours) { q.quiet = q.quiet !== false; G7.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  function more(L) { var p = L[L.length - 1], q = {}, i; for (i in p) q[i] = p[i]; q.n = [p.n[0] + 0.8, p.n[1] - 0.7]; q.o = [p.o[0] + 0.9, p.o[1] + 1]; q.r = p.r + 6; L.push(q); return L; }
  clip('xu_ear', [140, 420, 420], { loop: true, loopFrom: 1, fast: 0.07 }, more([
    { h: [0, 16], n: [0, 27.4], f: [5, 0], g: [-5, 0], a: [6, 24], s: 130, o: [6, 28], of: 1, r: 0 }, { h: [-2, 15], n: [6, 24.6], b: -0.6, f: [10, 0], g: [-7, 0], a: [2, 27], s: 158, e: 1, o: [3, 34], oe: 1, of: 1, fg: 1, r: 14, t: -30 }]));

  clip('xu_point', [100, 90, 600, 600], { loop: true, loopFrom: 2, fast: 0.04, snap: [0.6, 0, 0, 0] }, more([
    { h: [-3, 14.6], n: [-4, 26], b: 1, f: [6, 0], g: [-8, 0], a: [-6, 30], s: 150, o: [9, 26], r: 6 }, { h: [3, 13.4], n: [7, 24], f: [13, 0], g: [-12, 0], a: [22, 25], s: 4, o: [-10, 26], oe: 1, fg: 1, r: -4 }, { h: [2.4, 13.8], n: [5.6, 24.8], f: [13, 0], g: [-12, 0], a: [20, 26], s: 8, o: [-12, 28], oe: 1, fg: 1, r: 2 }]));
  // on the lot, one hand at the chain, leaning out over everybody
  clip('xu_ride', [420, 420], { loop: true, fast: 0.14 }, more([
    { h: [5, 15], n: [13, 23.6], b: 1, f: [2, 0], g: [-2, 0], a: [22, 22], s: 60, o: [0, 32], fg: 0, r: 10 }]));
  // the drive: from behind his back along the floor, and up
  clip('xu_drive', [170, 60, 90, 260], { contact: 2, snap: [0.7, 0, 0, 0], fast: 0.04, quiet: false }, [
    { h: [-3, 13], n: [-5, 23.4], b: 0.8, f: [8, 0], g: [-9, 0], a: [-14, 25], s: 150, o: [-10, 25], of: 1, y: 40, t: -40, r: 0 }, { h: [0, 11.4], n: [0, 21.6], f: [10, 0], g: [-10, 0], a: [-3, 13], s: 236, o: [0, 14], of: 1, y: 20, t: -20, r: -6 }, { h: [3, 11.4], n: [4, 21.8], b: -0.4, f: [12, 0], g: [-10, 1], a: [13, 14], s: -6, o: [11, 15], of: 1, y: -30, r: -4 }, { h: [4, 14], n: [2, 25.6], b: 1.6, f: [12, 0], g: [-8, 3], a: [9, 34], s: 112, o: [7, 33], of: 1, y: -50, t: 30, r: 14 }]);
  // up the pole, round it, both boots
  clip('xu_pole', [70, 80, 140, 120], { contact: 2, snap: [0, 0.5, 0, 0], fast: 0.03 }, [
    { h: [-6, 15], n: [-1, 25], b: 0.4, f: [-3, 0], g: [-13, 1], a: [5, 28], l: 0, o: [5, 22], of: 1, r: 4 }, { h: [-9, 22], n: [0, 29], b: 1, f: [-20, 20], g: [-18, 14], a: [5, 28], l: 0, o: [5, 21], of: 1, r: 8 }, { h: [16, 25], n: [7, 31], b: -0.4, f: [33, 23], g: [31, 18], a: [5, 28], l: 0, o: [5, 21], of: 1, r: 20 }, { h: [13, 20], n: [8, 30], b: 0.4, f: [24, 11], g: [18, 7], a: [5, 28], l: 0, o: [5, 21], of: 1, r: 10 }]);
  // over the bar: he hangs, he is upside down, he lets go
  clip('xu_vault', [90, 130, 130, 120], { fast: 0.05 }, [
    { h: [-5, 14], n: [2, 24], b: 0.8, f: [3, 3], g: [-12, 2], a: [10, 32], l: 0, o: [10, 26], of: 1, r: 8 }, { h: [-4, 24], n: [0, 15], b: 1, f: [-1, 40], g: [6, 34], a: [6, 26], l: 0, o: [6, 20], of: 1, r: -20 }, { h: [2, 26], n: [3, 14], b: 0.4, f: [4, 44], g: [-4, 42], a: [3, 2], l: 0, o: [5, 1], of: 1, r: -30 }, { h: [0, 16], n: [2, 26.6], b: 1, f: [7, 7], g: [-8, 4], a: [-14, 27], l: 0, o: [16, 28], fg: 1, r: -4 }]);
  // both feet on the head of the hammer, both hands at the end of the handle
  clip('xu_pogo', [200, 200], { loop: true, fast: 0.05 }, more([{ h: [-5, 15], n: [1, 25], b: -0.6, f: [4, 5], g: [-2, 5], a: [4, 29], l: 0, o: [3, 26], of: 1, r: -14 }]));
  // both hands up: look, it stands by itself
  clip('xu_look', [120, 500, 500], { loop: true, loopFrom: 1, fast: 0.06 }, more([{ h: [1, 15], n: [4, 25.6], f: [8, 0], g: [-6, 0], a: [16, 22], l: 0, o: [17, 26], of: 1, r: -6 }, { h: [-1, 16], n: [-1.6, 27.4], b: 1.2, f: [6, 0], g: [-6, 0], a: [11, 33], l: 0, o: [-11, 33], oe: 1, fg: 1, r: 10 }]));
  function off(f, g, y) { return { h: [0, 15.6 + y], n: [-1, 27 + y], b: 1, f: f, g: g, a: [-7, 14], l: 0, o: [-8, 15], r: 12 }; }
  clip('xu_off', [120, 120, 120, 120], { loop: true, fast: 0.1 }, [off([8, 1], [-7, 1], 0), off([2, 0], [-3, 6], 0.8), off([-7, 1], [8, 1], 0), off([-3, 6], [2, 0], 0.8)]);
  clip('xu_grab', [80, 300], { fast: 0.03 }, [{ h: [0, 16], n: [0, 27.4], b: 0.6, f: [6, 0], g: [-6, 0], a: [-13, 36], l: 0, e: 1, o: [-5, 18], r: 14 }, { h: [0, 15], n: [-1, 26], b: 1, f: [8, 0], g: [-8, 0], a: [-10, 31], s: 120, e: 1, o: [8, 20], r: 6 }]);
  // cursed: flat on the mask, held by one ankle; on one leg, the other in both hands
  clip('xu_flat', [70, 200, 200], { loop: true, loopFrom: 1, fast: 0.03 }, more([{ h: [0, 11], n: [11, 14], b: -0.6, f: [-15, 9], g: [-10, 0], a: [20, 21], s: 20, o: [22, 14], of: 1, fg: 1, r: 14 }, { h: [-4, 4.4], n: [10, 5], b: 1, f: [-20, 7], g: [-19, 1], a: [22, 3], s: 6, o: [23, 1], fg: 1, r: -14 }]));
  clip('xu_hop', [110, 110], { loop: true, fast: 0.04 }, [{ h: [-1, 16], n: [3, 25], b: -1, f: [9, 13], g: [-1, 0], k: [1, 1], a: [-11, 26], s: 120, o: [9, 16], of: 1, r: -18 }, { h: [-1, 14.6], n: [1, 24.6], b: -0.4, f: [9, 11], g: [-1, 0], a: [-13, 29], s: 100, o: [8, 14], of: 1, r: 16 }]);
  // you, a nail
  clip('xu_nail', [90, 160, 160], { loop: true, loopFrom: 1, fast: 0.05 }, null, more([{ h: [0, 9], n: [0, 15], b: 0, f: [2, 0], g: [-2, 0], a: [-10, 20], s: 130, o: [10, 20], fg: 1, r: -26 }, { h: [0, 10], n: [-1, 18.6], b: 0.4, f: [2, 0], g: [-2, 0], a: [-12, 14], s: 160, o: [12, 15], fg: 1, r: 14 }]));

  // ================================================================ words of this file
  function play(a, n, s, f, t) { k.play(a, n, s, f, t); }
  function cut(a, n, t) { k.cut(a, n, t); }
  function go(a, x, t, e) { k.go(a, x, t, e); }
  function hop(a, x, h, t, y) { k.hop(a, x, h, t, y); }
  function lift(a, y, t, e) { k.lift(a, y, t, e); }
  function shake(v) { k.shake(v); }
  function kick(x, y) { k.kick(x, y); }
  function bump(v) { AU.bump(S, v); }
  function tw(q, key, to, sec, e) { TW.push({ q: q, key: key, a: q[key], b: to, t: 0, d: sec, e: e || k.eOut }); }
  function arc(q, x, y, h, sec, spin) { TW.push({ q: q, x0: q.x, y0: q.y, a0: q.a || 0, x: x, y: y, h: h, t: 0, d: sec, spin: spin || 0 }); }
  function hook(dt) {
    var i, q, u; T += dt; st.rise = (st.rise || 0) + (riseT - (st.rise || 0)) * M.min(1, dt * 6);
    for (i = TW.length - 1; i >= 0; i--) { q = TW[i]; q.t += dt; u = q.t >= q.d ? 1 : q.t / q.d; if (q.key) q.q[q.key] = q.a + (q.b - q.a) * q.e(u); else { q.q.x = q.x0 + (q.x - q.x0) * u; q.q.y = q.y0 + (q.y - q.y0) * u - 4 * q.h * u * (1 - u); q.q.a = q.a0 + q.spin * u; } if (u >= 1) TW.splice(TW.indexOf(q), 1); }
    for (i = 0; i < PD.length; i++) { q = PD[i]; q.v += ((q.to - q.y) * 130 - q.v * 13) * dt; q.y += q.v * dt; }
    if (Z && Z.follow) Z.follow(); if (RAG) { RAG.t += dt; if (RAG.free) { RAG.vy += 210 * dt; RAG.x += RAG.vx * dt; RAG.y += RAG.vy * dt; RAG.lean = cl(-RAG.vx / 90, -1, 1); if (RAG.y > 6) RAG = null; } }
  }
  function lend(s) { S = s; AU = R.Auction; /* loaded after this file */ k = s.kit; st = s.st; cam = st.cam; o = s.o; T = 0; TW.length = PD.length = 0; Z = GV = RAG = SH = null; riseT = 0; }
  function mm() { return HU[R.Grit.stain.k >= 0.6 ? R.Grit.stain.hue : 0]; }
  // the free end of his hammer, in the world
  function tip(a) { var q = a.rig7 && a.rig7.hist, f = a.flip ? -1 : 1, r; if (!q) return [a.x + f * 30, a.y - 30]; r = q[2] * PI / 180; return [a.x + f * (q[0] + M.cos(r) * q[3]), a.y - q[1] - M.sin(r) * q[3]]; }
  function rag(g, ox, fy, t, b) { if (RAG && !!RAG.back === b) AU.cloth(g, RAG.x - ox, fy + RAG.y, RAG.w, RAG.h, RAG.black, RAG.lean, t); }
  function under(g, ox, fy, t) { rag(g, ox, fy, t, true); PD.forEach(function (q) { if (q.y < 2) AU.paddle(g, q.x - ox, fy + q.y + 13 * q.s, q.a || 0, q.s); }); if (Z && Z.back) lotOf(g, ox, fy); gav(g, ox, fy, true); }
  function over(g, ox, fy, t) { if (SH) shroud(g, SH.x - ox, fy + SH.y, SH, t); if (Z && !Z.back) lotOf(g, ox, fy); rag(g, ox, fy, t, false); gav(g, ox, fy, false); }
  function gav(g, ox, fy, b) { if (GV && !!GV.back === b) AU.gavel(g, GV.x - ox, fy + GV.y, GV.a, GV.len, 0); }
  function lotOf(g, ox, fy) { if (Z.ch) AU.chain(g, Z.x - ox, fy + Z.y - 6, Z.ch.x - ox, fy + Z.ch.y, Z.ch.sag); AU.item(g, Z.n, Z.x - ox, fy + Z.y, 1, Z.a); if (Z.cl) { var q = AU.SIZE[Z.n]; AU.cloth(g, Z.x - ox, fy + Z.y - q[1] - 4, q[0] + 10, q[1] + 6, Z.n < 0, 0, T); } }
  // somebody under a cloth. h height, w half the hem, lean of the head, dent from above, wave of the hem
  function shroud(g, X, y0, q, t) {
    var m = mm(), v = M.floor(t * 6) % 3, bl = q.black, n, e, w, u, x, y, f, c, H0 = q.h - (q.dent || 0), W = [], a, z;
    for (n = -2; n < H0 + 5; n++) { u = n / H0; w = n < 11 ? 7.6 * M.sqrt(M.max(0, 1 - M.pow((8 - M.min(n, 8)) / 9.4, 2))) : 7.4 + (q.w - 7.4) * (0.45 * M.min(1, (n - 11) / 5) + 0.55 * M.pow((n - 11) / (H0 - 11), 1.4)); W.push([w + 0.9 * M.sin(n * 0.4 + t * 5) * (q.wave || 0.4), M.round(X + (q.lean || 0) * M.pow(1 - u, 1.5) + M.sin(u * 5 + t * 6) * (q.wave || 0) * 1.6), M.round(y0 - H0 + n), u]); }
    for (z = 0; z < 2; z++) W.forEach(function (r) {
      w = r[0] + (z ? 0 : 2); x = r[1]; y = r[2]; u = r[3]; if (!z) { K.fill(g, m[bl ? 4 : 0], x - w, y - 1, w * 2 + 1, 3); return; }
      for (e = -M.ceil(w); e <= w; e++) {
        if (u > 0.94 && hs(M.round((e + 40) / 3), 3, 62) * 9 < (u - 0.94) * H0) { K.fill(g, m[0], x + e, y, 1, 1); continue; }
        a = e / (w + 1); f = M.sin(a * 5.2 + 0.9 + M.sin(u * 3 + a * 2) * 0.8 * u) * 0.5 + 0.5; f = f * (0.3 + u) + (1 - u) * 0.62 + (K.st(M.round(e * 2 + v * 37), M.round(y * 0.6) + v * 19) - 0.5) * 0.4 - (a > 0.55 ? 0.22 : 0);
        c = bl ? (f > 0.95 ? 3 : f > 0.8 ? 1 : 0) : f > 0.52 ? 6 : f > 0.36 ? 5 : f > 0.24 ? 4 : f > 0.12 ? 3 : 0; K.fill(g, m[c], x + e, y, 1, 1);
      }
    });
  }
  function add(cell, id, flags, fn) {
    F.add(ID, cell, id, 'r', flags, function* (c, A, L, d, s) {
      lend(s); s.fx.hook = hook; s.fx.back.push(under); s.fx.front.push(over); cam.fast = 8; A.free = L.free = true;
      try { yield* fn(c, A, L, d); } finally {
        lendOut(); o.lotHold = false; o.flock = null; o.up = 0.9; if (!o.taken) { o.lotHide = false; o.lotX = AU.LOT.x; o.lotY = AU.LOT.y; }
        A.airborne = L.airborne = false; A.land = L.land = '';
      }
    });
  }
  function lendOut() { TW.length = PD.length = 0; Z = GV = RAG = SH = null; riseT = 0; st.rise = 0; }
  function hush(v) { o.up = v; }   // paddles down: pale before the dark. Up: black before the light
  function pull(y, t) { if (!o.taken && !Z) { o.lotHold = true; tw(o, 'lotY', y, t, k.eIO); tw(o, 'lotX', AU.LOT.x, t); tw(o, 'lotSway', 0, t); } }
  function swing(q, R0) { o.lotX = 180 + M.sin(q.f) * (R0 - 96); o.lotY = q.h + (1 - M.cos(q.f)) * (R0 - 96); o.lotSway = q.f; return AU.where(S); }   // a pendulum of R0; the place swings the last 96 of it
  function dust(x, v) { k.puff(x - 8, -v, v > 45); k.puff(x + 8, v, v > 45); }
  function tok(p, v) { sfx('tick_low', p, 1); sfx('stone', p * 1.8, v); }
  function down(a) { a.y = 0; a.airborne = false; }
  // the whole knock: the floor jumps, the crowd answers
  function knock(A, v) { var t = tip(A); bump(0.4 + 0.5 * v); o.upNow = 1; tok(0.8 - 0.2 * v, 0.7 + 0.3 * v); sfx('clank', 0.5, 0.5 * v); k.ring(t[0], 0, 18 + 34 * v, 0.24, 0.24, 23, 3); dust(t[0], 60); k.spark(t[0], -2, 5 + 9 * v | 0, -PI / 2, 2, 190, 23, 21); k.scar(t[0] - 7, 14, 1); shake(1 + 3 * v); kick(0, 2 + 4 * v); }
  function strike(c, L, d, v) { H.land(c, S, d); bump(1); k.ring(L.x, L.y - 24, 26 + 20 * (v || 0), 1, 0.2, 23, 4); sfx('hunt_step', 1.2, 0.5 + 0.4 * (v || 0)); }
  function fall(L, v) { L.sink = false; L.airborne = false; L.y = 0; shake(1 + 3 * v); kick(0, 4 * v); dust(L.x, 70); k.hit.dust(L.x, 0, 0.4 + 0.7 * v); sfx('land', 1 - 0.4 * v); }
  function eye(z, x, f) { cam.zf = z; cam.hold = x === undefined ? null : x; cam.fast = f || 8; }
  // the lot into my hands: from here on it is Z
  function grab(cover) { if (Z || o.taken) return Z; var w = AU.where(S); Z = { n: AU.value(S), x: w.x, y: w.y, a: 0, cl: cover && o.cloth < 0.5 }; if (!cover && o.cloth < 0.5) unveil(d0() * 0.5, true); o.lotHide = true; return Z; }
  function d0() { return S.V.x > S.P.x ? 1 : -1; }
  function unveil(dir, up) {      // up: straight away over the heads, behind everybody
     var n = AU.value(S), q = AU.SIZE[n], w = Z || AU.where(S), x = w.x, y = w.y; if (Z) Z.cl = false; RAG = { x: x, y: y - q[1] - 6, w: q[0] + 10, h: q[1] + 6, black: n < 0, lean: 0, vx: dir * (up ? 70 : 130), vy: up ? -230 : -70, back: up, free: true, t: 0 }; o.cloth = 1; sfx('curtain', 1.6, 0.8); }

  // ================================================================ sold, to him.
  function* sold(A, L, d, how) {
    if (o.taken) { yield 0.2; return; }
    var bad = AU.cursed(S), side = A === S.V ? 'r' : 'p', hx = AU.HEAP[side], b = -d, X, i, z;
    k.halt(A); down(A); A.flip = d < 0; z = grab(false); AU.whip(S, side);
    if (AU.small(S)) { arc(z, hx, 0, 18, 0.24, b * 6.28); play(A, 'au_knock', 0.26); yield 0.24; AU.give(S, side); Z = null; sfx('clank', 1.6, 0.6); sfx('stone', 1.6, 0.4); k.puff(hx, 0, true); yield 0.06; return; }
    if (!bad && how[0] === 'hook') {   // he picks it out of the air with the hammer, and throws it on the heap without looking
      play(A, 'au_proud', 0.2); arc(z, A.x + d * 13, -80, 6, 0.22, d * 0.5); yield 0.22; sfx('clank', 1.5, 0.8); bump(0.8); k.spark(z.x, z.y, 7, -PI / 2, 2, 150); z.follow = function () { var t = tip(A); z.x = t[0]; z.y = t[1] + 5; z.a = M.sin(T * 9) * 0.25; }; yield 0.36; z.follow = null;
      play(A, 'au_doff', 0.5, 0, 1); arc(z, hx, 0, 14, 0.26, b * 6.28); yield 0.26; AU.give(S, side); Z = null; sfx('stone', 0.9, 0.8); k.puff(hx, 0, true); shake(1.5); yield 0.1;
    } else if (!bad && how[0] === 'thump') {   // down it comes behind him. He has his hat off already
      play(A, 'au_doff', 0.6, 0, 3); arc(z, hx, 0, 20, 0.34, b * 0.2); sfx('string', 0.7, 0.5); yield 0.34; AU.give(S, side); Z = null; sfx('door_burst', 1.4, 0.5); sfx('land', 0.6); dust(hx, 60); shake(3); hop(A, A.x, 3, 0.1); yield 0.4;
    } else if (!bad) {   // do I hear more? He hears it
      arc(z, hx, 0, 12, 0.3, b * 6.28); yield 0.06; play(A, 'xu_ear', 0.3); yield 0.24; AU.give(S, side); Z = null; sfx('clank', 1.1, 0.8); k.puff(hx, 0, true); shake(1.2); o.upNow = 1; yield 0.2; bump(1); sfx('stone', 2, 0.5); yield 0.24;
    } else {   // the chain comes round his own ankle
      play(A, 'au_proud', 0.16); X = A.x + b * 26; arc(z, X, 0, 5, 0.2, b * 0.3); z.ch = { x: z.x, y: -70, sag: 0 }; z.back = true; tw(z.ch, 'x', A.x + b * 40, 0.2); tw(z.ch, 'y', -30, 0.2); yield 0.2; sfx('stone', 0.6); sfx('shove', 0.6, 0.6); k.puff(X, 0, true); shake(3); yield 0.1;
      tw(z.ch, 'x', A.x + b * 5, 0.09, k.eIn); tw(z.ch, 'y', -4, 0.09, k.eIn); z.ch.sag = 4; sfx('whoosh_f', 1.6, 0.5); yield 0.1; sfx('lock', 0.7); sfx('yank', 0.8, 0.8); k.spark(A.x + b * 5, -4, 9, -PI / 2, 2.4, 170); k.hold(0.05); z.ch.sag = 0; z.follow = function () { z.ch.x = A.x + b * 7; z.ch.y = A.y - 5; };
      if (how[1] === 'flat') { play(A, 'xu_flat', 0.16, 0, 1); go(A, A.x + b * 7, 0.18, k.eOut); yield 0.13; play(A, 'xu_flat', 0.4, 1, 2); sfx('land', 0.7); k.puff(A.x + d * 18, d * 50, true); shake(2.4); kick(0, 4); yield 0.34; AU.give(S, side); Z = null; play(A, 'rise', 0.26); yield 0.2; }
      else if (how[1] === 'hop') { play(A, 'xu_hop'); for (i = 0; i < 3; i++) { hop(A, A.x + (i & 1 ? d : b) * 5, 6, 0.15); yield 0.16; sfx('step', 1.3 - i * 0.2, 0.8); sfx('clash_s', 0.6, 0.4); } AU.give(S, side); Z = null; play(A, 'idle', 0.2); yield 0.1; }
      else { A.flip = d > 0; play(A, 'au_drag'); z.follow = function () { z.ch.x = A.x + d * 9; z.ch.y = -6; }; A.flip = d < 0; go(A, A.x + d * 9, 0.16, k.eOut); yield 0.18; for (i = 0; i < 2; i++) { sfx('string', 0.6 + i * 0.1, 0.7); go(A, A.x + d * 4, 0.12); arc(z, z.x + d * 5, 0, 2, 0.12); k.puff(z.x, b * 30, false); yield 0.16; } AU.give(S, side); Z = null; play(A, 'land', 0.2); yield 0.16; }
    }
    Z = null;
  }
  // two at a time, in seconds of the world
  function* also(a, b) { var g = [a, b], w = [0, 0], on = [true, true], i, r, t, E = R.Engine, last = E.time; while (on[0] || on[1]) { t = E.time - last; last = E.time; for (i = 0; i < 2; i++) if (on[i]) { w[i] -= t; while (on[i] && w[i] <= 0.004) { r = g[i].next(); if (r.done) on[i] = false; else w[i] += r.value > 0 ? r.value : 0.001; } } if (on[0] || on[1]) yield 0; } }
  function both(A, L, d, good, bad, g) { return also(sold(A, L, d, [good, bad]), g()); }   // he takes his lot, you find your feet

  // ================================================================ S: his Strike beats your Feint
  // Going once: the floor throws you up. Going twice: higher. The third knock is your head, and you are the nail.
  add('S', 'thirdknock', 'h', function* (c, A, L, d) {
    var x = L.x, x0 = A.x, mid = (x + x0) / 2, X = x0 + d * 58, i; eye(1.25, mid); play(L, 'tell_F', 0.2); play(A, 'tell_S', 0.22, 0, 2); yield 0.14; play(L, 'dash', 0.1); L.trail = 0.2; go(L, X, 0.16); sfx('dash', 1.3, 0.5); yield 0.12;
    cut(A, 'strike', 0.08); yield 0.08; knock(A, 0.4); play(L, 'undone', 0.3); hop(L, X + d * 3, 17, 0.32); L.land = 'land'; yield 0.1; play(A, 'tell_S', 0.2, 1, 3); yield 0.24;
    play(L, 'dash', 0.1); go(L, X - d * 4, 0.08); yield 0.02; cut(A, 'strike', 0.07); yield 0.07; knock(A, 0.8); eye(1.05, X - d * 14, 10); riseT = 10; pull(150, 0.35); play(L, 'flung'); hop(L, X, 74, 0.74); L.trail = 0.5; yield 0.08;
    play(A, 'leap', 0.12); sfx('leap', 0.9); k.puff(A.x, -d * 50, true); A.trail = 0.3; go(A, X - d * 42, 0.24, k.eOut); lift(A, -58, 0.26, k.eOut); yield 0.14; play(A, 'tell_S', 0.16, 1, 3); sfx('silence', 1, 0.2); yield* k.slowmo(0.16, 0.4); k.halt(L);
    cut(A, 'strike', 0.05); L.y = M.min(L.y, -34); yield 0.05; strike(c, L, d, 1); sfx('deathblow', 1.2, 0.6); play(L, 'xu_nail', 0.1, 0, 0); L.sink = true; L.airborne = true; lift(A, 0, 0.09, k.eIn); lift(L, 20, 0.07, k.eIn); k.line(X, -90, X, -4, 5, 0.16, 19, 23); riseT = 0; yield 0.08;
    H.stone(S, X - 6, -2, 12, -1); H.stone(S, X + 6, -2, 12, 1); down(A); shake(6); kick(0, 9); sfx('stone', 0.5); sfx('door_burst', 1.1, 0.7); k.ring(X, 0, 60, 0.24, 0.3, 23, 4); dust(X, 90); L.y = 20; k.halt(L); L.airborne = true; play(L, 'xu_nail'); yield 0.16;
    eye(1.2, X - d * 22, 6); go(A, x0, 0.2, k.eIO); yield* both(A, L, d, 'hook', 'hop', function* () { for (i = 0; i < 2; i++) { yield 0.16; lift(L, 15 - i * 3, 0.07); sfx('step', 1.6, 0.4); yield 0.09; lift(L, 20 - i * 3, 0.07); } yield 0.08; lift(L, -16, 0.14, k.eOut); play(L, 'flip', 0.36, 1, 5); go(L, X + d * 26, 0.34, k.eLin); H.stone(S, X, -2, 7, d); sfx('cup_pour', 1.8, 0.5); sfx('leap', 1.4, 0.6); yield 0.14; L.sink = false; lift(L, 0, 0.2, k.eIn); yield 0.2; fall(L, 0.2); play(L, 'land', 0.2); yield 0.1; });
  });

  // He lets the lot fly at you. You duck, and are pleased with yourself. It comes back, in your back, and carries you to his hammer.
  add('S', 'wrecker', 'h', function* (c, A, L, d) {
    var x = L.x, x0 = A.x, mid = (x + x0) / 2, q = { f: 0, h: 78 }, R0 = 120, on = true, i, Y; o.lotHold = true;
    eye(1, mid, 9); play(L, 'tell_F', 0.3); play(A, 'xu_grab', 0.2, 0, 1); sfx('string', 0.8, 0.7); st.each = (function (e0) { return function (dt) { if (e0) e0(dt); if (on) swing(q, R0); }; })(st.each);
    tw(q, 'f', -d * 0.4, 0.34, k.eIO); tw(q, 'h', 40, 0.34); yield 0.36; play(L, 'dash', 0.1); go(L, x - d * 10, 0.2); cut(A, 'xu_drive', 0.1); sfx('charge', 1, 0.4); yield 0.1; sfx('shove', 0.8); shake(2); bump(0.6); sfx('whoosh_s', 0.6);
    tw(q, 'f', d * 0.5, 0.42, k.eIO); tw(q, 'h', 28, 0.2, k.eIO); yield 0.08; play(L, 'slide', 0.3, 1, 3); go(L, x - d * 2, 0.2); sfx('gust', 1.3, 0.7); kick(d * 4, 0); yield 0.32;   // over your head
    play(L, 'taunt', 0.4, 1, 3); eye(1.02, mid, 6); play(A, 'xu_ear', 0.3); yield 0.26; tw(q, 'f', d * 0.05, 0.3, k.eIn); tw(q, 'h', 6, 0.26, k.eIn); sfx('whoosh_s', 0.45); play(A, 'xu_drive', 0.3, 0, 0); yield 0.2; Y = 0;
    while (Y < 12 && d * (AU.where(S).x - L.x) > 14) { Y++; yield 0.016; } L.white = 40; L.hurt = 0.1; k.hold(0.05); sfx('hit', 0.7, 0.8); sfx('clank', 0.6, 0.8); shake(3); play(L, 'gutted', 0.2); L.flip = d > 0; L.trail = 0.3; hop(L, x0 + d * 40, 9, 0.17); eye(1.06, mid, 9); tw(q, 'f', -d * 0.24, 0.3); yield 0.12; cut(A, 'xu_drive', 0.05); yield 0.05;
    strike(c, L, d, 1); sfx('deathblow', 1.1, 0.6); k.line(L.x - d * 20, -6, L.x + d * 30, -50, 5, 0.18, 19, 23); play(L, 'flung'); L.airborne = true; L.trail = 0.4; hop(L, x + d * 24, 52, 0.46); riseT = 14; yield 0.1; on = false; riseT = 0; yield* both(A, L, d, 'thump', 'flat', function* () { yield 0.36; fall(L, 0.9); play(L, 'slam', 0.24, 1, 3); go(L, x + d * 30, 0.2); yield 0.34; play(L, 'rise', 0.3); go(L, x + d * 6, 0.3, k.eIO); yield 0.24; });
  });

  // ================================================================ G: his Guard beats your Strike
  // The handle turns like a mill. You cut into it, and it bids you up: once, twice, three times, until your head rings on the lot.
  add('G', 'bidup', 'h', function* (c, A, L, d) {
    var x = L.x, x0 = A.x, mid = (x + x0) / 2, X = x0 + d * 42, i, y = [-14, -34, -58], z; eye(1.3, mid); play(A, 'whirl'); sfx('whoosh_f', 0.8, 0.5); play(L, 'sprint'); L.trail = 0.3; go(L, X + d * 4, 0.2, k.eIn); yield 0.16; cut(L, 'strike', 0.1); yield 0.1; k.tink(c, 12, 0.9, -30); L.x = L.px = X; riseT = 8;
    for (i = 0; i < 3; i++) { L.white = 24; L.hurt = 0.08; k.hold(0.035); k.sfx('hit', 1.2 - i * 0.15, 0.6, undefined, 'p'); tok(1 + i * 0.25, 0.6); bump(0.4 + 0.3 * i); pull([84, 100, 116][i], 0.12); o.upNow = 0.6 + 0.2 * i; k.spark(L.x, L.y - 20, 8, -PI / 2, 1.4, 220); play(L, ['launch', 'flung', 'undone'][i], 0.2); L.airborne = true; lift(L, y[i], 0.15, k.eOut); go(L, X + (180 - X) * [0.1, 0.3, 0.6][i], 0.15); A.y = 0; if (i) { lift(A, y[i - 1] * 0.7, 0.14, k.eOut); } eye(1.2 - i * 0.08, mid, 9); sfx('whoosh_f', 0.9 + i * 0.2, 0.5); yield 0.17; }
    cut(A, 'xu_drive', 0.09); yield 0.09; strike(c, L, d, 0.7); play(L, 'launch', 0.3, 1, 3); L.airborne = true; go(L, 180, 0.12, k.eOut); lift(L, -80, 0.1, k.eOut); yield 0.1; sfx('bell', 0.8, 0.8); sfx('clank', 0.5, 1); k.ring(180, -114, 44, 1, 0.24, 23, 4); shake(5); kick(0, -7); k.hold(0.08); L.white = 40; o.lotSway = d * 0.5; play(A, 'fall', 0.2); lift(A, 0, 0.22, k.eIn); yield 0.08;
    play(L, 'undone', 0.4); k.halt(L); L.sink = true; go(L, x + d * 6, 0.32, k.eLin); lift(L, 0, 0.32, k.eIn); riseT = 0; yield 0.14; down(A); yield* both(A, L, d, 'ear', 'drag', function* () { yield 0.18; fall(L, 0.8); play(L, 'crouchland', 0.5, 1); k.scar(L.x - 10, 20, d); yield 0.5; play(L, 'land', 0.2); yield 0.1; });
  });

  // He pulls the lot down between you. Your sword takes the cloth off for him; and he plays croquet with what is under it.
  add('G', 'croquet', 'h', function* (c, A, L, d) {
    var x = L.x, x0 = A.x, mid = (x + x0) / 2, X = x0 + d * 30, z, i; eye(1.2, mid); play(A, 'xu_grab', 0.14, 0, 0); play(L, 'sprint'); L.trail = 0.2; go(L, X + d * 34, 0.24, k.eIn); z = grab(true) || { x: 0, y: 0 }; sfx('string', 0.6, 0.9); arc(z, X, 0, 4, 0.2); yield 0.16; cut(L, 'strike', 0.12); yield 0.05; shake(3); sfx('stone', 0.8); k.puff(X, 0, true); play(A, 'land', 0.2, 0, 1); yield 0.07;
    if (Z) unveil(d, true); sfx('cut_big', 1.5, 0.5); sfx('clang', 0.7, 0.8); k.spark(X + d * 6, -20, 12, d > 0 ? -0.6 : PI + 0.6, 1.4, 230); k.hold(0.05); bump(0.7); z.a = -d * 0.16; tw(z, 'a', 0, 0.2); play(L, 'stagger', 0.3, 0, 1); go(L, L.x + d * 8, 0.2); yield 0.2; play(L, 'stand', 0.2); play(A, 'xu_drive', 0.3, 0, 0); A.flip = d < 0; go(A, x0 - d * 12, 0.2, k.eIO); eye(1.45, X, 6); sfx('charge', 1.3, 0.5); yield 0.3; sfx('silence', 1, 0.1);
    go(A, x0 - d * 6, 0.07, k.eIn); cut(A, 'xu_drive', 0.07); yield 0.07; sfx('stone', 1, 1); sfx('clank', 0.8, 1); shake(3); k.hold(0.04); eye(1, x - d * 30, 12); arc(z, L.x - d * 20, -10, 3, 0.09, d * 2); k.line(X, -14, L.x, -18, 5, 0.12, 19, 23); yield 0.09;
    strike(c, L, d, 1); sfx('guard_break', 0.8); play(L, 'gutted', 0.2); L.airborne = true; L.trail = 0.4; hop(L, x + d * 34, 16, 0.3); arc(z, x + d * 6, -2, 14, 0.28, d * 5); eye(1, x - d * 28, 6); yield 0.3; fall(L, 0.6); play(L, 'tumble', 0.3); sfx('stone', 1.2, 0.7);   // through, and out on the other side, both of you
    arc(z, 180, -58, 26, 0.26, -d * 6); sfx('clank', 1.3, 0.7); yield 0.24; yield* both(A, L, d, 'hook', 'flat', function* () { play(L, 'getup7', 0.6, 1, 4); yield 0.5; play(L, 'land', 0.2); go(L, x + d * 10, 0.2); yield 0.14; });
  });

  // He stands the hammer on its head, takes hold of the handle and swings himself round it. Your sword hits the pole. You are hit by both boots.
  add('G', 'lamppost', '', function* (c, A, L, d) {
    var x = L.x, x0 = A.x, mid = (x + x0) / 2, X = x0 + d * 24, n = 44; eye(1.25, mid); pull(128, 0.2); play(A, 'tell_G', 0.14, 0, 1); play(L, 'dash', 0.1); L.trail = 0.3; go(L, X + d * 38, 0.24, k.eIn); yield 0.14; GV = { x: X, y: -n - 16, a: PI / 2, len: n }; tw(GV, 'y', -n, 0.07, k.eIn); play(A, 'xu_pole', 0.1, 0, 0); go(A, X - d * 7, 0.08); yield 0.08; tok(0.8, 1); k.puff(X, 0, true); bump(0.5); shake(2);
    cut(L, 'strike', 0.08); yield 0.08; H.clang(S, X + d * 3, -26, 0.6); GV.a = PI / 2 + d * 0.07; tw(GV, 'a', PI / 2, 0.2); play(L, 'lock', 0.2); yield 0.05; play(A, 'xu_pole', 0.2, 1, 1); lift(A, -6, 0.1); sfx('whoosh_s', 1.2, 0.7); yield 0.1; GV.back = true;
    A.flip = d > 0; k.pose(A, 'xu_pole', 2); A.x = A.px = X + d * 6; sfx('whoosh_f', 0.8, 0.5); L.flip = d > 0; play(L, 'guard', 0.1, 0, 1); yield 0.09; A.flip = d < 0; A.x = A.px = X - d * 7; k.pose(A, 'xu_pole', 1); GV.back = false; yield 0.06;
    k.pose(A, 'xu_pole', 2); A.trail = 0.2; yield 0.025; strike(c, L, d, 0.6); sfx('shove', 0.7); k.punch(0.12); k.line(X, -44, L.x, -34, 4, 0.14, 19, 23); play(L, 'launch', 0.2); L.trail = 0.3; hop(L, x + d * 26, 18, 0.3); GV.a = PI / 2 - d * 0.1; tw(GV, 'a', PI / 2, 0.3); eye(1.05, x - d * 14, 8); yield 0.14; play(A, 'xu_pole', 0.2, 3, 3); lift(A, 0, 0.12, k.eIn); yield 0.14;
    fall(L, 0.5); play(L, 'crouchland', 0.4, 1, 3); L.skid = 0.3; go(L, x + d * 34, 0.3); down(A); play(A, 'xu_look', 0.12, 0, 0); yield 0.12; GV = null; play(A, 'land', 0.12); go(A, x0, 0.18, k.eIO); yield 0.1; yield* both(A, L, d, 'ear', 'hop', function* () { yield 0.2; play(L, 'walk'); go(L, x + d * 8, 0.36, k.eLin); yield 0.36; play(L, 'idle', 0.2); });
  });

  // ================================================================ F: his Feint beats your Guard
  // The cloth comes off the lot and goes over you, guard and all. He taps on it politely; asks the hall; and hits what is under it.
  add('F', 'underit', 'h', function* (c, A, L, d) {
    var x = L.x, x0 = A.x, mid = (x + x0) / 2, bl = AU.cursed(S), i, q; eye(1.15, mid); play(L, 'guard', 0.2, 0, 2); play(A, 'tell_S', 0.2, 0, 2); sfx('guard_up', 0.9, 0.5); yield 0.2; cut(A, 'xu_drive', 0.1); yield 0.1;
    unveil(0); pull(118, 0.3); RAG.free = false; RAG.w = 34; q = RAG; q.lean = d; arc(q, x, -64, 18, 0.26); sfx('curtain', 1, 0.9); sfx('gust', 1.4, 0.6); o.lotSway = d * 0.3; yield 0.26; tw(q, 'y', -46, 0.08, k.eIn); yield 0.07; RAG = null; L.hidden = true; SH = { x: x, y: 0, h: 38, w: 22, lean: 0, dent: 0, wave: 1.6, black: bl }; tw(SH, 'wave', 0.4, 0.3); tw(SH, 'w', 17, 0.2); dust(x, 40); sfx('seal', 0.6, 0.6); eye(1.25, x - d * 38, 7); hush(bl ? 1 : 0.12);
    for (i = 0; i < 3; i++) { tw(SH, 'lean', [d * 6, -d * 6, 0][i], 0.1, k.eIO); if (i < 2) sfx('step', 1.5, 0.3); yield 0.1; }
    play(A, 'xu_point', 0.16, 0, 1); go(A, x - d * 72, 0.12); yield 0.14; for (i = 0; i < 2; i++) { SH.dent = 8; tw(SH, 'dent', 0, 0.14); tok(1 + i * 0.2, 0.6); bump(0.4); k.puff(x, d * 20, false); go(A, A.x + (i ? d : -d) * 3, 0.06); yield 0.17; }
    A.flip = d > 0 ? true : false; play(A, 'xu_ear', 0.2); yield 0.34; A.flip = d < 0; play(A, 'xu_drive', 0.2, 0, 0); go(A, x - d * 52, 0.16, k.eIO); sfx('silence', 1, 0.1); yield 0.17; cut(A, 'xu_drive', 0.06); go(A, x - d * 46, 0.06, k.eIn); yield 0.06;
    eye(1, x - d * 8, 12); strike(c, L, d, 1); hush(0.9); sfx('deathblow', 1.2, 0.6); sfx('cut_big', 0.6, 0.5); SH.lean = d * 20; SH.w = 9; SH.wave = 3; tw(SH, 'x', x + d * 30, 0.2, k.eOut); tw(SH, 'y', -16, 0.12); L.y = -8; k.hold(0.05); yield 0.13;
    RAG = { x: SH.x, y: SH.y - 44, w: 32, h: 36, lean: -d, black: bl, vx: -d * 20, vy: -150, back: true, free: true, t: 0 }; SH = null; L.hidden = false; L.x = L.px = x + d * 22; L.y = -14; play(L, 'flung'); L.airborne = true; L.trail = 0.3; hop(L, x + d * 38, 10, 0.2); sfx('curtain', 1.5, 0.8); yield 0.2;
    fall(L, 0.7); play(L, 'slam', 0.24, 1, 3); go(A, x0, 0.3, k.eIO); yield 0.12; yield* both(A, L, d, 'thump', 'drag', function* () { yield 0.2; play(L, 'rise', 0.36); go(L, x + d * 10, 0.4, k.eIO); yield 0.4; });
  });

  // He stands the hammer on its end, shows you both hands and walks away. You look after him. The hammer takes its time to fall.
  add('F', 'byitself', '', function* (c, A, L, d) {
    var x = L.x, x0 = A.x, mid = (x + x0) / 2, B = x - d * 31, i, n = 44, q; eye(1.2, mid); play(L, 'guard', 0.2, 0, 2); play(A, 'stand', 0.1); go(A, B - d * 24, 0.24, k.eIO); yield 0.24; play(A, 'xu_look', 0.12, 0, 0); q = GV = { x: B, y: -4, a: -PI / 2, len: n, back: true }; tw(q, 'y', 0, 0.06, k.eIn); yield 0.07; tok(0.8, 0.5); bump(0.2); yield 0.16;
    play(A, 'xu_look', 0.3); yield 0.34; A.flip = d > 0; play(A, 'xu_off'); go(A, x0 - d * 10, 0.62, k.eLin); eye(1.25, x - d * 32, 3); o.stir = 0; play(L, 'stand', 0.2); sfx('step', 1.2, 0.5); q.back = false; tw(q, 'a', -PI / 2 - d * 0.09, 0.2, k.eIO); yield 0.22; sfx('string', 0.5, 0.3); tw(q, 'a', -PI / 2 + d * 0.06, 0.22, k.eIO); sfx('step', 1.3, 0.5); yield 0.24;
    play(L, 'guard', 0.2, 0, 1); tw(q, 'a', -PI / 2 + d * 0.74, 0.34, k.eIn); yield 0.12; play(A, 'xu_look', 0.2, 1, 2); sfx('whoosh_s', 0.7, 0.5); yield 0.21;
    strike(c, L, d, 0.4); tok(0.5, 1); sfx('bell', 1.6, 0.3); play(L, 'stagger', 0.3, 0, 1); k.punch(0.1); o.upNow = 1; go(L, x + d * 4, 0.1); yield 0.1; play(L, 'xu_nail', 0.1, 0, 0); arc(q, A.x - d * 16, -52, 30, 0.38, -d * (PI * 2.4)); sfx('whoosh_f', 0.7, 0.7); eye(1.1, mid, 8); yield 0.12;
    play(L, 'slam', 0.24, 0, 2); go(L, x + d * 12, 0.2); yield 0.2; fall(L, 0.5); play(A, 'xu_grab', 0.12, 0, 0); yield 0.06; GV = null; play(A, 'xu_grab', 0.14, 1, 1); sfx('lock', 1.4, 0.8); sfx('parry', 1.4, 0.4); yield 0.12; go(A, x0, 0.2, k.eIO); yield* both(A, L, d, 'ear', 'flat', function* () { yield 0.24; play(L, 'rise', 0.4); go(L, x + d * 4, 0.4); yield 0.4; });
  });

  // He vaults over you on the hammer, and goes for a walk on the crowd's paddles. Your guard turns after him, and after him; and he comes down on it, standing on the hammer.
  add('F', 'overheads', 'h', function* (c, A, L, d) {
    var x = L.x, x0 = A.x, mid = (x + x0) / 2, i, n = 44, B = x - d * 40, q, X = [x + d * 22, x - d * 10, x - d * 42], Y = [-100, -114, -104], t; eye(1, x - d * 8, 6); pull(210, 0.4); play(L, 'guard', 0.2, 0, 2); play(A, 'sprint'); go(A, x0 - d * 16, 0.1); yield 0.1; go(A, B - d * 16, 0.18, k.eIn); sfx('dash', 1.1, 0.5); yield 0.18;
    q = GV = { x: B, y: 0, a: -PI / 2 - d * 0.7, len: n, back: true }; tok(0.8, 1); bump(0.5); k.puff(B, 0, true); play(A, 'xu_vault', 0.44, 0, 3); riseT = 16; o.flock = { x: X[0], y: 153 }; bump(0.6); tw(q, 'a', -PI / 2 + d * 0.2, 0.3, k.eOut); go(A, B + d * 4, 0.26, k.eLin); lift(A, -50, 0.26, k.eOut); sfx('whoosh_s', 0.8, 0.6); yield 0.26; hop(A, X[0], 30, 0.3, Y[0]); A.trail = 0.3; sfx('leap', 1.2, 0.6); arc(q, B, -44, 44, 0.3, d * 5);   // the hammer goes up after him
    PD = X.map(function (v, i) { return { x: v + d * 3, y: 6, to: Y[i], v: 0, s: 1.5, a: 0 }; }); yield 0.16; L.flip = d > 0; play(L, 'guard', 0.14, 0, 2); yield 0.14; q.x = X[0]; q.y = -150;
    A.flip = d > 0; GV = null; for (i = 0; i < 3; i++) { k.halt(A); A.airborne = true; A.y = Y[i]; A.x = A.px = X[i]; play(A, i < 2 ? 'land' : 'crouchland', 0.14); PD[i].v = 150; PD[i].a = (i - 1) * 0.2; sfx('tick', 0.8 + i * 0.25, 1); sfx('stone', 1.8 + i * 0.2, 0.7); bump(0.6); shake(1); yield 0.07; if (i === 1) { L.flip = d < 0; play(L, 'guard', 0.14, 0, 2); } if (i < 2) { play(A, 'leap', 0.1, 1, 2); hop(A, X[i + 1], 17, 0.21, Y[i + 1]); PD[i].v = 60; PD[i].to = 10; o.flock.x = X[i + 1]; yield 0.21; } }
    play(L, 'deflect', 0.3, 0, 0); hop(A, x - d * 2, 34, 0.4, -40); play(A, 'flip', 0.2, 1, 4); PD[2].to = 10; sfx('leap', 0.8); o.flock = null; yield 0.2; play(A, 'xu_pogo'); A.flip = d < 0; GV = { x: 0, y: 0, a: PI / 2, len: 44 }; t = st.each; st.each = function (dt) { if (t) t(dt); if (GV && GV.a === PI / 2) { GV.x = A.x + d * 4; GV.y = A.y - 44; } }; sfx('silence', 1, 0.16); yield* k.slowmo(0.1, 0.4);
    k.halt(A); lift(A, -30, 0.09, k.eIn); go(A, x - d * 3, 0.09); sfx('whoosh_s', 0.5); yield 0.09; A.y = -30; strike(c, L, d, 1); sfx('guard_break', 0.7); sfx('stone', 0.6); play(L, 'low', 0.1); L.y = 0; shake(5); kick(0, 8); riseT = 0; dust(x, 80); lift(A, -22, 0.05); play(L, 'slam', 0.1, 1, 1); yield 0.1;
    eye(1.12, x - d * 20, 8); lift(A, -8, 0.06, k.eIn); yield 0.07; sfx('step', 0.6); shake(2); L.hurt = 0.08; yield 0.08; hop(A, x0, 38, 0.36); sfx('leap', 1.3, 0.7); go(L, x + d * 14, 0.4); play(L, 'tumble', 0.4, 1, 4); yield 0.35; down(A); knock({ x: x0 + d * 4, y: 0 }, 0.4); yield 0.06; GV = null; yield* both(A, L, d, 'thump', 'hop', function* () { yield 0.24; play(L, 'rise', 0.3); go(L, x + d * 4, 0.4); yield 0.3; });
  });

  // ================================================================ he comes in, and you are sold
  function* knocks(V, up) { cut(V, 'strike', 0.1); yield 0.1; knock(V, 0.5); o.up = o.upNow = up; }
  F.on(ID, {
   // A hammer knocks in the dark, and there are paddles. More with each knock. Then the first lot comes swinging in on its chain, and he stands on it.
    enter: function* (s) {
      lend(s); var P = S.P, V = S.V, e0 = st.each, b0 = st.behind, f0 = st.front, m = S.mid, x = V.x, d = P.x > V.x ? 1 : -1, q = { f: d * 1.0, h: 46 }, on = true, top, i;
      st.behind = function (g, ox, fy) { if (b0) b0(g, ox, fy); under(g, ox, fy, st.clock); }; st.front = function (g, ox, fy) { over(g, ox, fy, st.clock); if (f0) f0(g, ox, fy); };
      st.each = function (dt) { if (e0) e0(dt); hook(dt); if (!on) return; var w = swing(q, 150), z = AU.SIZE[AU.value(S)][1] + 3; if (V.ride) { V.x = V.px = w.x + M.sin(w.a) * z; V.y = w.y - z * M.cos(w.a); V.airborne = true; o.flock = { x: V.x, y: 32 - V.y }; } else o.flock = null; };
      o.up = o.upNow = 0; o.stir = 0; o.lotHold = true; o.lotHide = true; V.hidden = true; P.free = V.free = true; play(P, 'stand', 0.2); eye(1.1, m, 9);
      try {
        yield 0.5; for (i = 0; i < 3; i++) { tok(0.8 - i * 0.1, 0.9); bump(0.4 + 0.2 * i); o.up = o.upNow = [0.15, 0.45, 0.85][i]; shake(1 + i * 0.6); if (i === 1) { P.flip = d < 0; play(P, 'guard', 0.2, 0, 1); } if (i === 2) { P.flip = d > 0; play(P, 'guard', 0.2, 0, 1); } yield [0.62, 0.62, 0.7][i]; }
        eye(1, m, 5); riseT = 40; sfx('string', 0.5, 0.8); sfx('whoosh_s', 0.45, 0.8); q.f = d * 1.0; o.lotHide = false; V.hidden = false; V.ride = true; V.flip = d > 0; play(V, 'xu_ride'); st.top = 'r'; tw(q, 'f', -d * 0.5, 1.05, k.eIO); yield 0.34; play(P, 'crouchland', 0.4, 2, 3); sfx('gust', 1, 0.8); o.stir = 1; yield 0.7;
        V.flip = d < 0; P.flip = d < 0; P.flip = d > 0 ? true : false; tw(q, 'f', d * 0.44, 0.95, k.eIO); sfx('string', 0.7, 0.7); yield 0.4; sfx('whoosh_s', 0.6, 0.6); play(P, 'stand', 0.2); yield 0.5; V.flip = d < 0; tw(q, 'f', -d * 0.3, 0.8, k.eIO); yield 0.5;   // over your head, and back, and once more
        V.ride = false; play(V, 'flip', 0.5, 1, 5); sfx('leap', 0.9); hop(V, x, 20, 0.5); V.trail = 0.4; riseT = 10; tw(q, 'h', 78, 1.2, k.eIO); yield 0.36; tw(q, 'f', d * 0.18, 0.7, k.eIO); yield 0.14; V.y = 0; V.airborne = false; play(V, 'land', 0.16); shake(3); sfx('land', 0.8); dust(x, 70); riseT = 0; yield 0.2;
        V.flip = d < 0; play(V, 'au_doff', 0.9); eye(1.2, m, 4); sfx('bow', 1, 0.7); bump(0.8); yield 0.5; tw(q, 'f', -d * 0.06, 0.6, k.eIO); play(P, 'idle', 0.3); yield 0.42;
        play(V, 'xu_point', 0.24); sfx('whoosh_f', 1, 0.6); yield 0.2; o.crowd = o.crowdT = -1; eye(1.35, m + d * 10, 6); o.up = o.upNow = 1; sfx('stone', 2, 0.6); play(P, 'guard', 0.2, 0, 1); go(P, P.x + d * 4, 0.2); yield 0.75;   // he means you. All of them look
        o.crowdT = 0; play(V, 'tell_S', 0.2, 0, 2); eye(1.1, m, 6); yield 0.24; yield* knocks(V, 0.8); tw(q, 'f', 0, 0.3); yield 0.4;
      } finally { V.ride = false; on = false; o.flock = null; st.each = e0; st.behind = b0; st.front = f0; lendOut(); o.lotHold = o.lotHide = false; o.up = o.upNow = 0.8; o.lotX = AU.LOT.x; o.lotY = AU.LOT.y; o.lotSway = 0; o.crowdT = 0; V.hidden = false; cam.zf = 0; cam.hold = null; cam.fast = 6; [P, V].forEach(function (a) { a.y = 0; a.airborne = a.free = false; }); }
    },
   // Lot number ten. He pulls a cloth out of his hat and lays it over you. Once. Twice. Then the whole hall wants you, and the chain comes down.
    lost: function* (s) {
      lend(s); var P = S.P, V = S.V, e0 = st.each, b0 = st.behind, f0 = st.front, me = o, F1 = R.Scenes.nfight.F, d, i, x, hk = { x: 0, y: -260, on: false }, q = { f: 0 }, up = false;
      k.halt(P); k.halt(V); P.free = V.free = true; P.y = V.y = 0; P.airborne = V.airborne = false; P.sink = false; x = P.x; d = x > V.x ? 1 : -1; o.lotHide = true; o.lotHold = true;
      // the last picture stays until there is another fight; then all of this takes itself away
      function gone() { if (AU.tidy && R.Scenes.nfight.F === F1) return false; AU.tidy && AU.tidy(); return true; }
      AU.tidy = function () { AU.tidy = null; st.behind = b0; st.front = f0; st.each = e0; lendOut(); up = false; hk.on = false; me.lotHide = me.lotHold = false; P.hidden = V.hidden = P.free = V.free = P.airborne = V.airborne = false; P.y = V.y = 0; cam.zf = 0; cam.hold = null; cam.fast = 6; };
      R.Scenes.nfight.line = null;
      function chain(g, ox, fy) { if (hk.on) { AU.chain(g, hk.x - ox, fy + hk.y, hk.x - ox - M.sin(q.f) * 260, fy + hk.y - 260); K.fill(g, mm()[6], hk.x - ox - 2, fy + hk.y, 5, 2); K.fill(g, mm()[6], hk.x - ox + 2, fy + hk.y, 2, 5); K.fill(g, mm()[6], hk.x - ox - 3, fy + hk.y + 5, 6, 2); } }
      st.behind = function (g, ox, fy) { if (b0) b0(g, ox, fy); if (!gone()) under(g, ox, fy, st.clock); }; st.front = function (g, ox, fy) { if (!gone()) { chain(g, ox, fy); over(g, ox, fy, st.clock); } if (f0) f0(g, ox, fy); };
      st.each = function (dt) { if (e0) e0(dt); if (gone()) return; hook(dt); if (up) { q.f += (0 - q.f) * dt * 0.5; hk.x = q.x + M.sin(T * 2.1) * q.w; SH.x = hk.x; SH.y = hk.y + SH.h; P.x = P.px = hk.x; P.y = SH.y + 9; P.airborne = true; } };
      if (P.clip !== 'kneel') play(P, 'kneel', 0.4); V.flip = d < 0; play(V, 'walk'); go(V, x - d * 50, M.max(0.3, M.abs(x - d * 50 - V.x) / 60), k.eLin); eye(1.25, x - d * 24, 3); o.stir = 0; yield 0.75; k.halt(V); V.flip = d < 0;
      play(V, 'au_doff', 0.3, 0, 1); yield 0.26; RAG = { x: V.x + d * 24, y: -50, w: 5, h: 6, lean: 0, black: false, t: 0 }; for (i = 0; i < 3; i++) { tw(RAG, 'h', 14 + i * 13, 0.12); tw(RAG, 'w', 9 + i * 12, 0.12); tw(RAG, 'y', -54 - i * 4, 0.12); play(V, i & 1 ? 'au_doff' : 'xu_look', 0.12, 1, 1); sfx('curtain', 1.7 - i * 0.25, 0.7); bump(0.2); yield 0.22; }
      play(V, 'xu_look', 0.2, 1, 2); RAG.lean = d; arc(RAG, x, -62, 16, 0.36); sfx('gust', 1.2, 0.7); yield 0.36; tw(RAG, 'y', -32, 0.16, k.eIn); yield 0.14; RAG = null; P.hidden = true; SH = { x: x, y: 0, h: 31, w: 19, lean: 0, dent: 0, wave: 1.5, black: false }; tw(SH, 'wave', 0.3, 0.5); tw(SH, 'w', 14, 0.3); hush(0.08); sfx('seal', 0.5, 0.7); dust(x, 40); yield 0.4;
      eye(1.5, x - d * 14, 4); for (i = 0; i < 4; i++) { tw(SH, 'lean', [d * 7, -d * 8, -d * 3, 0][i], 0.2, k.eIO); if (i < 2) sfx('step', 1.4, 0.3); yield 0.22; }   // the head under it looks for the way out
      play(V, 'tell_S', 0.24, 0, 2); eye(1.15, x - d * 26, 6); yield 0.24; yield* knocks(V, 0.3); o.crowdT = 0; SH.dent = 4; tw(SH, 'dent', 0, 0.2); yield 0.55; play(V, 'xu_ear', 0.2); yield 0.4; play(V, 'tell_S', 0.2, 1, 2); yield 0.2; yield* knocks(V, 0.6); SH.dent = 5; tw(SH, 'dent', 0, 0.2); yield 0.45;
      eye(1, 180, 3); play(V, 'tell_S', 0.3, 1, 3); sfx('silence', 1, 0.9); o.stir = 0; hk.on = true; hk.x = x; hk.y = -230; tw(hk, 'y', -30, 0.9, k.eIO); riseT = 8; yield 0.55; sfx('string', 0.5, 0.5); yield 0.4; sfx('lock', 0.9); SH.lean = 0; yield 0.2;   // it has you by the scruff
      cut(V, 'strike', 0.09); yield 0.09; knock(V, 1); sfx('deathblow', 0.8, 0.7); sfx('door_burst', 0.6, 0.6); o.up = o.upNow = 1; o.stir = 1; bump(1); k.hold(0.06);
      SH.h = 40; SH.w = 10; P.hidden = false; P.flip = d > 0; play(P, 'dangle'); st.top = 'r'; q.x = x; q.w = 0; up = true; hk.y = -36; tw(hk, 'y', -60, 0.16, k.eOut); sfx('yank', 0.6); yield 0.3; play(V, 'xu_point', 0.2); tw(hk, 'y', -118, 0.9, k.eIO); tw(q, 'x', 180, 1.3, k.eIO); tw(q, 'w', 9, 0.9); for (i = 0; i < 4; i++) { sfx('clash_s', 0.5 + i * 0.05, 0.35); sfx('stone', 1.8 + 0.1 * i, 0.4); bump(0.8); SH.wave = 1; yield 0.28; }
      play(V, 'walk'); go(V, 180 - d * 34, 0.5, k.eLin); yield 0.45; play(V, 'au_doff', 0.7, 0, 3); sfx('bow', 0.7, 0.7); bump(1); yield 0.9;
      tok(0.5, 1); o.up = o.upNow = 0; o.stir = 0; shake(1); tw(q, 'w', 3, 0.8); yield 0.5; sfx('string', 0.4, 0.4); yield 0.9;
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
