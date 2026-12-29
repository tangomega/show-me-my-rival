// SHOW ME MY RIVAL 2.0 - the Icehouse: how a hit slides somebody over the floe, how you change places at the edge, and how somebody falls in. The same for both of them. The rule: ice.rule.js, the floe: ice_place.js.
//   S.fort.thrown(S, F, res, L, d)   the one who was hit (L) loses his feet, comes down hard and slides back as far as the rule says. d: the way he goes (1 to the right). With his heels over the rim he stops, and everybody sees it
//   S.fort.passed(S, F, res, hit)    his blow is turned aside with the water behind you: he runs past you to your edge. Then the hall has turned about you, and it is his edge that he stands at
//   S.fort.plunge(S, res, how, { hit })   the hit that puts somebody in. S: his heels are knocked off, G: he is thrown flat on the rim, F: his legs are swept. Ribs and chin on the edge of the ice; one hold; then the water has him
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.kit) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, K = R.Grit.kit, P7 = R.Pal.R7, INK = P7.night[0], MT = R.Grit.stain.HUES[0], s = H.sfx, G7 = R.Rig7, HIS = { S: 'strike', G: 'guard', F: 'feint' };
  function clip(n, dur, o, his, yours) { o.quiet = true; G7.clip(n, dur, o); G7.POSE.rival[n] = his || G7.POSE.rival.stand.slice(0, 1); G7.POSE.player[n] = yours || G7.POSE.player.stand.slice(0, 1); }
  function I() { return R.IceRoom; } function Y() { return R.IceY; }

  // ================================================================ bodies. They look to +x, towards the other; the water is behind them
  // heels over the rim: deep in the knees, all the weight thrown forward, the arms go round
  clip('is_brink', [170, 150, 170, 150], { loop: true, fast: 0.1 }, [
    { h: [-1, 9.6], n: [8, 18], b: -1.2, f: [3, 0], g: [-8, 0], a: [-10, 20], s: 170, o: [15, 21], oe: 1, r: -8 }, { h: [-2, 9], n: [5, 18.6], b: -0.6, f: [3, 0], g: [-8, 0], a: [-13, 14], s: 196, o: [14, 13], oe: 1, r: 4 }, { h: [-1, 9.4], n: [8.6, 17.4], b: -1.2, f: [3, 0], g: [-8, 0], a: [-9, 24], s: 150, o: [16, 17], oe: 1, r: -10 }, { h: [-2, 9.4], n: [4, 19.4], b: -0.4, f: [3, 0], g: [-8, 0], a: [-13, 18], s: 182, o: [12, 24], oe: 1, r: 8 }], [
    { h: [-1, 7], n: [5.6, 13.4], b: -1, f: [3, 0], g: [-6, 0], a: [-7, 15], s: 176, o: [11, 16], of: 1, r: -8 }, { h: [-2, 6.6], n: [3.4, 14], b: -0.5, f: [3, 0], g: [-6, 0], a: [-9, 10], s: 200, o: [10, 10], of: 1, r: 4 }, { h: [-1, 6.8], n: [6, 13], b: -1, f: [3, 0], g: [-6, 0], a: [-6, 18], s: 156, o: [11.6, 13], of: 1, r: -10 }, { h: [-2, 6.8], n: [2.6, 14.4], b: -0.3, f: [3, 0], g: [-6, 0], a: [-9, 13], s: 186, o: [8, 18], of: 1, r: 8 }]);
  // sliding back on hip and hand, boots in the air
  clip('is_seat', [110, 110], { loop: true, fast: 0.05 }, [
    { h: [-3, 4], n: [-12, 13], b: 0.8, f: [14, 7], g: [11, 2], a: [-14, 2], s: 186, o: [-2, 20], oe: 1, r: 14 }, { h: [-3, 4], n: [-12.6, 12], b: 1, f: [13, 3], g: [12, 8], a: [-15, 2], s: 182, o: [0, 22], oe: 1, r: 22 }], [
    { h: [-2, 3], n: [-9, 9.6], b: 0.7, f: [10, 5.4], g: [8, 1], a: [-11, 1.6], s: 186, o: [-1, 15], oe: 1, r: 14 }, { h: [-2, 3], n: [-9.4, 9], b: 0.9, f: [9.6, 2], g: [9, 6], a: [-12, 1.6], s: 182, o: [0, 16], oe: 1, r: 22 }]);
  // on the knees, ten fingers and a blade in the ice, dragged backwards
  clip('is_drag', [90, 90], { loop: true, fast: 0.05 }, [
    { h: [-9, 7], n: [4, 11], b: -1.6, f: [-18, 0], g: [-13, 0], a: [15, 2], s: 250, o: [11, 1], of: 1, oe: 1, r: 14 }, { h: [-9, 6.4], n: [4.6, 10], b: -1.8, f: [-17, 0], g: [-14, 0], a: [14, 2.6], s: 246, o: [13, 1], of: 1, oe: 1, r: 4 }], [
    { h: [-7, 5], n: [3, 8], b: -1.2, f: [-14, 0], g: [-10, 0], a: [11, 1.6], s: 250, o: [8, 1], of: 1, oe: 1, r: 14 }, { h: [-7, 4.6], n: [3.4, 7.4], b: -1.4, f: [-13, 0], g: [-11, 0], a: [10.4, 2], s: 246, o: [10, 1], of: 1, oe: 1, r: 4 }]);
  // the fall. 0 hit, folded round it; 1 the feet are gone; 2 ribs and chin on the rim; 3 hanging from it; 4 looking up; 5 under
  clip('is_fall', [70, 80, 90, 260, 260, 200], { fast: 0.04 }, [
    { h: [-6, 13], n: [2, 21], b: -2.4, f: [5, 1], g: [1, 0], a: [12, 17], s: 20, o: [10, 12], of: 1, r: -40 }, { h: [-10, 9], n: [1, 17], b: -1, f: [-14, 2], g: [-18, 6], a: [12, 25], s: 60, o: [14, 20], oe: 1, r: 30 }, { h: [-10, -3], n: [0, 3.2], b: 1, f: [-13, -18], g: [-16, -14], a: [14, 3], l: 0, o: [12, 5], of: 1, oe: 1, r: 58 }, { h: [-9, -7], n: [-1, 3], b: -1.4, f: [-11, -22], g: [-14, -20], a: [13, 1.4], l: 0, o: [10, 1.4], of: 1, oe: 1, r: -34 }, { h: [-9, -7], n: [-0.6, 4], b: -1.6, f: [-11, -22], g: [-14, -20], a: [13, 1.4], l: 0, o: [10, 1.4], of: 1, oe: 1, r: 26 }, { h: [-7, -14], n: [-4, -3], b: 0, f: [-8, -28], g: [-10, -27], a: [6, 12], l: 0, e: 1, o: [3, 9], oe: 1, r: 40 }], [
    { h: [-5, 10], n: [1, 16], b: -2, f: [4, 1], g: [1, 0], a: [9, 13], s: 20, o: [8, 9], of: 1, r: -40 }, { h: [-8, 7], n: [0.6, 13], b: -0.8, f: [-11, 2], g: [-14, 5], a: [9, 19], s: 60, o: [11, 15], oe: 1, r: 30 }, { h: [-8, -2], n: [0, 2.6], b: 0.8, f: [-10, -13], g: [-13, -10], a: [11, 2.4], l: 0, o: [9, 4], of: 1, oe: 1, r: 58 }, { h: [-7, -5], n: [-1, 2.6], b: -1, f: [-9, -16], g: [-11, -15], a: [10, 1], l: 0, o: [8, 1], of: 1, oe: 1, r: -34 }, { h: [-7, -5], n: [-0.6, 3.4], b: -1.2, f: [-9, -16], g: [-11, -15], a: [10, 1], l: 0, o: [8, 1], of: 1, oe: 1, r: 26 }, { h: [-5, -10], n: [-3, -2], b: 0, f: [-6, -21], g: [-8, -20], a: [5, 9], l: 0, e: 1, o: [2, 7], oe: 1, r: 40 }]);
  // thrown flat: in the air, and on the back over the rim with the head already hanging over the water
  clip('is_flat', [90, 120, 300], { fast: 0.04 }, [
    { h: [-2, 9], n: [-13, 13], b: 1.6, f: [11, 13], g: [8, 17], a: [-15, 22], s: 150, o: [-9, 25], oe: 1, r: 40 }, { h: [0, 3], n: [-12, 2], b: -1.2, f: [10, 12], g: [7, 16], a: [-18, 4], s: 170, l: 0, o: [-13, 12], oe: 1, r: 96 }, { h: [-1, 3], n: [-13, 0], b: -0.6, f: [12, 3], g: [8, 9], a: [-20, -3], l: 0, o: [-14, -5], oe: 1, r: 118 }], [
    { h: [-2, 7], n: [-10, 10], b: 1.2, f: [8, 10], g: [6, 13], a: [-11, 17], s: 150, o: [-7, 19], oe: 1, r: 40 }, { h: [0, 2.4], n: [-9, 1.6], b: -1, f: [8, 9], g: [5, 12], a: [-14, 3], s: 170, l: 0, o: [-10, 9], oe: 1, r: 96 }, { h: [-1, 2.4], n: [-10, 0], b: -0.5, f: [9, 2], g: [6, 7], a: [-15, -2], l: 0, o: [-11, -4], oe: 1, r: 118 }]);

  // ================================================================ tools
  // blood on the ice and the tracks of whoever slides. They lie on the floe as long as the move runs
  function layers(S) {
    var st = S.st, b0 = st.behind, f0 = st.front, q = { back: [], front: [] };
    st.behind = function (g, ox, fy, h) { if (b0) b0(g, ox, fy, h); q.back.forEach(function (f) { f(g, ox, fy); }); }; st.front = function (g, ox, fy, h) { q.front.forEach(function (f) { f(g, ox, fy); }); if (f0) f0(g, ox, fy, h); };
    q.end = function () { st.behind = b0 || null; st.front = f0 || null; }; return q;
  }
  function track(q, L, d, wet) {                                       // two furrows from where he came down to where he is, ragged, with blood in the nearer one
    var x0 = L.x, z = { on: true, x: x0 }; q.back.push(function (g, ox, fy) {
      if (z.on) z.x = L.x; var a = M.min(x0, z.x), b = M.max(x0, z.x), x, j, n; for (j = 0; j < 2; j++) for (x = a; x < b; x += 2) { n = K.h(M.round(x), j, 241); if (n < 0.12) continue; K.fill(g, MT[n > 0.7 ? 2 : 0], x - ox, fy + 1 + j * 5 + (n - 0.5) * 2, 2, n > 0.5 ? 2 : 1); if (wet && j && n > 0.62) K.fill(g, P7.cloth[n > 0.85 ? 4 : 2], x - ox, fy + 5 + n * 3, 2 + n * 2, 1.5); }
    }); return z;
  }
  function spray(S, x, d, n) { Y().chips(S, x, n, d); }
  function crash(S, x, v) { var k = S.kit; k.hold(0.05 + 0.06 * v); k.shake(3 + 4 * v); k.kick(0, 5 + 6 * v); k.ring(x, 1, 26 + 26 * v, 0.24, 0.3, INK, 4); s('land', 0.75 - 0.2 * v, 1); s('hit', 0.7 - 0.15 * v, 0.9); s('stone', 0.8 - 0.2 * v, 0.8); Y().chips(S, x, 9 + 12 * v | 0, 0); }
  function crumbs(S, x, d, n) { I().drops(x + d * 6, 4, n, d); Y().chips(S, x + d * 3, n, d, 2); s('crack', 1.35, 0.5); s('plash', 1.3, 0.4); }
  function spots(S, F0) { var a = I().spot(S.o, R.NightRooms.of(F0).at(F0)), x = I().X(a); return { at: a, p: x - I().HALF, r: x + I().HALF, m: x }; }
  function heels(F0, L, S) { return R.NightRooms.of(F0).brink(F0, L === S.V ? 'p' : 'r'); }

  // ================================================================ a hit, and he slides
  function* thrown(S, F0, res, L, d) {
    var k = S.kit, A = L === S.V ? S.P : S.V, w = spots(S, F0), x1 = L === S.V ? w.r : w.p, xa = L === S.V ? w.p : w.r, edge = heels(F0, L, S), q = layers(S), hard = res.deep || d < 0, z, n, i, t, x0 = L.x, r, m = 0.36;
    try {
      S.o.at = w.at; S.go(w.m); S.o.next = null; k.halt(A); L.airborne = false; L.land = ''; L.trail = 0.3;
      r = x1 - x0; if (r * d < 14) r = d * 14; k.play(L, 'launch', 0.2, 0, 2); k.hop(L, x0 + r * m, hard ? 17 : 9, hard ? 0.2 : 0.14); yield hard ? 0.2 : 0.14;      // off his feet, not far
      H.ground(L, k); L.trail = 0; k.play(L, hard ? 'is_seat' : 'is_drag'); crash(S, L.x, hard ? 0.8 : 0.4); if (hard) k.blood(L.x, -8, 5, d > 0 ? -0.5 : PI + 0.5); z = track(q, L, d, hard);
      k.play(A, A === S.P ? 'ic_ride' : 'ih_skate'); k.go(A, xa, 0.6, k.eIO); H.near(S, edge ? 1.42 : 1.2, edge ? x1 - d * 16 : (x1 + xa) / 2); k.cam.fast = 6;
      t = (edge ? 0.5 : 0.38) + M.min(0.22, M.abs(x1 - L.x) / 260); k.go(L, x1, t, edge ? k.eLin : k.eOut); n = M.round(t / 0.055); s('dash', 0.5, 0.8);      // and the ice does the rest
      for (i = 0; i < n; i++) { spray(S, L.x + d * 6, d, i < n * 0.6 ? 5 : 2); if (i % 2 === 0) { s('draw', 0.75 - i * 0.03, 0.5); s('clash_s', 0.4, 0.25); } if (edge && i === n >> 1) { k.play(L, 'is_drag'); s('crack', 1.1, 0.6); } yield t / n; }
      z.on = false; k.halt(L); L.x = L.px = x1;
      if (edge) {                                                      // his heels go over, and hold
        k.play(L, 'is_brink'); k.hold(0.08); k.shake(3.5); k.kick(d * 5, 3); s('stone', 0.6, 1); s('crack', 0.55, 1); s('water_rise', 0.9, 0.7); crumbs(S, x1, d, 9); S.o.tip = d * 0.7; yield 0.26; crumbs(S, x1, d, 4); s('hunt_heart', 0.9, 0.7); yield 0.26;
      } else { k.play(L, 'crouchland', 0.16, 2, 4); yield 0.14; }
    } finally { q.end(); L.trail = 0; L.y = 0; }
  }

  // ================================================================ you change places
  function* passed(S, F0, res, hit) {
    var k = S.kit, P = S.P, V = S.V, st = S.st, w = spots(S, F0), a, i, n = 9, r, m, y0 = V.y, xw = P.x, q = layers(S), z, lead = M.max(0.05, M.min(0.12, res.b ? res.b.hit - res.t : 0.1)), edge;
    try {
      k.cut(P, res.k === 'F' ? 'feint' : 'parry', res.k === 'F' ? lead : 0); k.go(V, P.x + 30, lead, k.eIn); yield lead; st.top = 'p'; hit(res); k.spark(P.x + 18, -30, 18, -PI / 2, 3, 260, 23, 22); k.hold(0.07); k.shake(3); s('parry', 0.9); s('clash_g', 0.8, 0.8); if (res.graze) { P.hurt = 0.12; k.blood(P.x, -30, 5, PI + 0.35); }
      // your shoulder is his hinge: he cannot stop, and goes round behind you
      m = (P.x + V.x) / 2; r = M.abs(V.x - P.x) / 2 + 3; k.halt(P); k.halt(V); P.free = V.free = true; k.play(P, 'ic_ride'); k.play(V, 'ih_skate'); S.o.spin = 0.9; s('dash', 0.7); s('shove', 0.8); H.near(S, 1.35, m - 6);
      for (i = 1; i <= n; i++) { a = PI * i / n; V.x = V.px = m + M.cos(a) * r; V.y = M.sin(a) * 9; P.x = P.px = m - M.cos(a) * r; P.y = -M.sin(a) * 5; st.top = 'r'; spray(S, V.x, -1, 3); if (i === 5) { P.flip = true; V.flip = false; } if (i % 3 === 0) s('whoosh_s', 0.8 + i * 0.04, 0.6); yield 0.026; }
      P.y = V.y = 0; edge = w.at[0] > 0 && R.NightRooms.of(F0).brink(F0, 'p'); z = track(q, V, -1, false); k.play(V, 'is_drag'); k.go(V, xw - 2, 0.16, k.eOut); s('draw', 0.6, 0.7); for (i = 0; i < 3; i++) { spray(S, V.x, -1, 8); yield 0.055; } z.on = false; k.play(V, 'is_brink'); k.shake(3); s('stone', 0.7, 0.8); if (edge) crumbs(S, xw, -1, 8); yield 0.2;      // there he stands, where you stood
      // the eye goes round to the other side of them: again you are left and he is right, and the water is his
      q.back.length = 0; S.o.at = w.at; S.o.next = null; S.go(w.m); I().snap(S.o); S.o.spin = 1; S.o.edge = null; P.x = P.px = w.p; V.x = V.px = w.r; P.flip = false; V.flip = true; st.top = 'p'; H.jump(S, 1.4, w.m + 14); k.impact(1, 1, 23, 21); s('gust', 0.8, 0.9); s('whoosh_s', 0.5, 0.8); k.kick(9, 0); k.play(P, 'idle', 0); k.play(V, 'is_brink'); S.o.tip = 0.5; yield 0.1;
      if (edge) { s('crack', 0.6, 0.9); s('water_rise', 0.9, 0.7); crumbs(S, w.r, 1, 9); } yield edge ? 0.4 : 0.22;
    } finally { q.end(); P.y = V.y = 0; P.free = V.free = false; k.cam.hold = null; k.cam.zf = 0; }
  }

  // ================================================================ in
  function* plunge(S, res, how, on) {
    var k = S.kit, st = S.st, o = S.o, won = res.won, L = won === 'p' ? S.V : S.P, A = won === 'p' ? S.P : S.V, d = won === 'p' ? 1 : -1, kind = won === 'p' ? res.k || res.p : res.real || res.r, q = layers(S), rx, wx, i, n, z = { nails: [], ink: 0, bub: 0 }, F0 = R.Scenes.nfight.F, x, me = L === S.P;
    function surf(x) { return (me ? -13 : -17) + 0.12 * (x - rx) * d; }      // the row of the ice at the rim, as the eye sees it: chest above the edge, boots in the water, on both sides alike
    rx = I().rim(o, d) - d * (me ? 7 : 16); wx = rx + d * 13; S.busy = true; S.pace = null; o.next = null; if (R.Scenes.nfight.floors) R.Scenes.nfight.floors[1] = M.round(R.Engine.H * 0.62); P0(S); S.P.airborne = S.V.airborne = false; S.P.land = S.V.land = ''; A.flip = d < 0; L.flip = d > 0; st.top = me ? 'p' : 'r'; k.cam.hold = k.cam.hold || (A.x + L.x) / 2;
    q.back.push(function (g, ox, fy) {
      z.nails.forEach(function (p) { for (var j = 0; j < 4; j++) for (var x = M.min(p[0], p[1]); x < M.max(p[0], p[1]); x += 1.5) { if (K.h(M.round(x), j, 242) < 0.15) continue; K.fill(g, j === 1 ? P7.cloth[3] : INK, x - ox, fy + surf(x) + j * 2.2 - 3, 2, 1); } });
      if (z.ink > 0) for (var r = 0; r < 3; r++) { var w = (12 + 16 * r) * z.ink; K.fill(g, MT[r ? 4 : 6], wx + d * 4 - w - ox, fy + 7 + r * 2, w * 0.7, 1); K.fill(g, MT[r ? 3 : 6], wx + d * 4 + w * 0.3 - ox, fy + 8 + r * 2, w * 0.7, 1); }
    });
    try {
      if (!F0.watch) { k.cut(A, HIS[kind], 0.12); k.go(A, L.x - d * 38, 0.12, k.eIn); yield 0.12; k.hold(0.1); k.shake(5); L.white = 40; s('hit', 0.6, 1); }
      if (on && on.hit) on.hit(); R.Scenes.nfight.near = null; k.halt(A); k.halt(L); k.blood(L.x, -26, 9, d > 0 ? -0.4 : PI + 0.4); L.hurt = 0.3; H.near(S, 1.62, rx - d * 7); k.cam.fast = 11; s('silence', 1, 0.5);
      if (kind === 'G') {                                             // thrown flat on his back, and the rim is under his shoulder blades
        k.play(L, 'is_flat', 0.2, 0, 1); k.hop(L, rx - d * 1, 15, 0.22); s('shove', 0.6); yield 0.22; H.ground(L, k); L.y = surf(rx); k.play(L, 'is_flat', 0.05, 1, 1); crash(S, rx, 1.2); s('deathblow', 0.8, 0.7); k.blood(rx, -4, 10, -PI / 2); o.cracks.push(rx - d * 8); o.tip = d * 1.6; yield 0.16; k.play(L, 'is_flat', 0.2, 2, 2); s('crack', 0.5, 1); crumbs(S, rx, d, 12); yield 0.22;
        L.sink = true; k.play(L, 'is_fall', 0.1, 3, 3); k.go(L, rx + d * 3, 0.1); k.lift(L, surf(rx) + 5, 0.12, k.eIn); s('splash', 1.1, 0.7); yield 0.14;      // he tips over it, and turns, and has it by the fingers
      } else {
        k.play(L, 'is_fall', 0.1, 0, 0); k.go(L, L.x + d * 4, 0.08, k.eOut); yield kind === 'S' ? 0.11 : 0.06; k.play(L, 'is_fall', 0.1, 1, 1); if (kind === 'F') { k.lift(L, -7, 0.07, k.eOut); s('whoosh_s', 0.8, 0.8); }      // swept: up first; struck: straight down
        k.go(L, rx - d * 1, 0.15, k.eLin); yield 0.08; L.sink = true; k.lift(L, surf(rx) + 2, 0.08, k.eIn); yield 0.08; k.halt(L); L.y = surf(rx) + 2; k.play(L, 'is_fall', 0.1, 2, 2); crash(S, rx - d * 4, 1.2); s('deathblow', 0.7, 0.8); s('stone', 0.45, 1); k.blood(rx - d * 9, -5, 12, d > 0 ? PI + 0.6 : -0.6); o.cracks.push(rx - d * 10); o.tip = d * 1.6; Y().splash(S, wx, 0.3); yield 0.24;      // ribs. chin
      }
      // one hold. It is wet, and he is heavy
      k.play(L, 'is_fall', 0.1, 3, 3); s('yank', 0.6, 0.9); s('silence', 1, 0.7); yield 0.2;
      for (n = 0; n < 2; n++) { x = L.x - d * (me ? 10 : 13); i = [x, x]; z.nails.push(i); s('clash_s', 0.9 - n * 0.2, 0.5); s('draw', 0.5, 0.7); k.go(L, L.x + d * (3 + n * 2), 0.13, k.eIn); k.lift(L, L.y + 3 + n * 2, 0.13, k.eIn); spray(S, x, -d, 4); for (var j = 0; j < 3; j++) { yield 0.045; i[1] = L.x - d * (me ? 10 : 13); } k.shake(1.6); yield 0.1; }
      k.play(L, 'is_fall', 0.2, 4, 4); k.go(A, L.x - d * 27, 0.24, k.eIO); k.play(A, me ? 'ih_skate' : 'ic_ride'); yield 0.27;      // he looks up
      k.play(A, me ? 'ih_stamp' : 'bigboot', 0.2, 0, me ? 0 : 1); s('silence', 1, 1); yield 0.17; k.cut(A, me ? 'ih_stamp' : 'bigboot', 0.05); yield 0.05; k.hold(0.13); k.shake(7); k.kick(0, 11); k.punch(0.2); L.white = 40; L.hurt = 0.3; s('hit', 0.42, 1); s('deathblow', 0.6, 0.9); s('crack', 0.42, 1); k.blood(L.x - d * 6, -4, 12, d > 0 ? -0.8 : PI + 0.8); spray(S, L.x - d * 6, d, 18); crumbs(S, rx, d, 14); yield 0.07;
      // and nothing holds him
      k.play(L, 'is_fall', 0.2, 5, 5); k.go(L, wx + d * 4, 0.22, k.eOut); k.lift(L, 58, 0.3, k.eIn); yield 0.13; o.splashX = wx + d * 4; o.splashY = 6; o.splash = 1; Y().splash(S, wx + d * 4, 0.9); s('splash', 0.42, 1); s('tide', 0.6, 0.8); k.shake(6); k.kick(0, 8); H.near(S, 1.3, rx - d * 8); k.cam.fast = 5; yield 0.2; L.hidden = true; o.tip = -d * 1.5; k.play(A, me ? 'ih_calm' : 'stand'); k.hit.hush(0.8, 0.3); z.ink = 0.4; for (i = 1; i < 10; i++) { z.ink = 0.4 + i * 0.12; if (i === 5) s('plash', 0.55, 0.5); yield 0.055; }
    } finally { q.end(); L.y = 0; o.edge = null; o.splashY = 0; }
    L.hidden = true; if (!me) { i = Y().state(S); i.e = d; i.x = rx; i.wet = true; }
  }
  function P0(S) { S.P.free = S.V.free = true; }

  F.on('ice', { thrown: thrown, passed: passed, plunge: plunge });
  if (R.NightWatch) R.NightWatch.bend('ice', { body: {
    span: [0, 0], far: 0, zoom: 1.45, walk: { p: 'ic_ride', r: 'ih_skate' }, shift: function (S) { var e = S.o.edge || 0; return e < 0 ? e * 20 : e * 8; },
    idle: function (S, w) { return w === 'p' && S.o.edge === -1 ? 'is_brink' : 'idle'; }
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
