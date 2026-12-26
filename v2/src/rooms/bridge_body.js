// SHOW ME MY RIVAL 2.0 - his body on the Rope Bridge ('bridge'): a crouched, very wide man in quilted black, a coil of rope over his shoulder, and a balance pole three men long. The pole is his outline and his weapon.
// It is POLE = 106 units from end to end, an iron knob on both ends. Forward of his near hand there are 44 of it (a pose's l: 20 = 44, so l: 30 slides it out to 66), the rest is behind. K.s is its slope. It bends by itself:
//   its ends hang, they lag behind every swing, and they flap when the bridge under him jumps. S.o.bend adds to that by hand (-1..1, + ends up; set it back to 0).
//   The far hand goes to the pole by itself unless the pose opens it (fg: 1).
// All clips of 'rival' work. His own, all quiet, feet at 0 0 unless said:
//   br_walk   small careful steps, toes first, 24 units a second (loop)     br_squat  presses the bridge down, deep, 0.5 s, and stays (then hop)     br_wide  the pole held high over his head with both hands, he laughs without a sound (loop)
//   br_poke   short thrust with the knob, contact 2: it is 66 before him, 24 high     br_mow  the pole sweeps low over the deck, contact 2: 60 before him, 5 high     br_flail  over his head and down, contact 3: 58 before him, 6 high     br_butt  he turns and the rear end comes round, contact 2: 56 before him, 30 high
//   br_block  the pole across him, both hands, braced (loop)     br_vault  the pole stands, he goes up along it, both feet out before him, contact 3: soles 30 before him, 30 high     br_mast  the pole planted upright, he squats behind it (loop)
//   br_hang   hangs by one hand, the pole in the other (loop): the hand is 48 over his feet, so V.y = 48 + Y(V.x) with grip.r = true puts it on the deck rope     br_hang2  the same with both hands, no pole     br_across  the pole lies across the ropes, he hangs under it with both hands: 48 as well
//   br_take   br_give with empty hands     br_worry  nearly no plank left: feet wide on the bare ropes, the pole held far away from you, he looks down (loop); yours: a toe that tries the wood (loop)
//   br_split  no plank left: one foot on each side, far apart, he sways (loop)     br_drop  falls on his back, arms up, no pole (loop)     br_give  on one knee, holds the pole out to you with both hands (loop)
// Yours ('player'), the same names: br_hang, br_hang2 (hand 38 over your feet), br_split, br_drop, br_give (a hand held out), br_teeter (arms out, one leg, loop)
// R.BridgeRoom.pole(g, x, y, deg, len, bend, z)   the pole by itself: x y its middle on the screen, bend units its ends hang, z size     .stick(g, x, y, a, l, m, bend, z)   the same from his hand
(function (R) {
  'use strict';
  if (!R.Rig7 || !R.Rig7.visage) return;
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, NI = P7.night, ST = P7.steel, BO = P7.bone, CL = P7.cloth, V7 = G.POSE.rival, U7 = G.POSE.player, POLE = 106, FRONT = 44;
  var now = { bend: 0, flap: 0 };
  function live(P, s, a) {                                              // before every picture: how far the ends are behind
    var q = s.pole, t = s.time, o = R.Fort.rooms.bridge && R.Fort.rooms.bridge.o, B = R.BridgeRoom, y = B && o && o.planks && !o.grip.r ? B.ride(a) - a.y : -a.y, dt, w, f; if (!q || s.first) q = s.pole = { t: t, s: P[14], y: y, vy: 0, b: 0, bv: 0, f: 0, fv: 0 };
    dt = t - q.t; if (dt < 0 || dt > 0.2) { dt = 0; q.s = P[14]; q.y = y; }
    if (dt > 0) {
      w = C.near(0, P[14] - q.s) / dt; w = M.max(-900, M.min(900, w)); f = (y - q.y) / dt; if (M.abs(f) > 500) f = 0;
      for (var n = M.ceil(dt / 0.009), h = dt / n; n > 0; n--) { q.bv += (-q.b * 260 - q.bv * 9 + w * 6.2) * h; q.b += q.bv * h; q.fv += (-q.f * 190 - q.fv * 5) * h; q.f += q.fv * h; } q.fv += (f - q.vy) * 0.42; q.vy = f;      // the bridge goes down: the ends stay up a moment
      q.b = M.max(-24, M.min(24, q.b)); q.f = M.max(-13, M.min(13, q.f));
    }
    q.t = t; q.s = P[14]; q.y = y; now.bend = q.b; now.flap = q.f + (o && o.bend || 0) * 14;
  }

  // ------------------------------------------------------------------ the pole
  var LEVEL = [0, 0];
  function spot(K, d, o) {                                              // the point d units along it from his hand (+ forward)
    var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), m = (2 * K.L - POLE) / 2, e = (d - m) / (POLE / 2), k = e * e, u = -now.bend * k * (d < m ? -1 : 1); k -= (m / (POLE / 2)) * (m / (POLE / 2)); o[0] = K.grip[0] + c * d - s * u; o[1] = K.grip[1] + s * d + c * u + (now.flap - 5.4 * M.abs(c)) * k; return o;
  }
  var A0 = [0, 0], B0 = [0, 0];
  function pole(K) {
    var a = K.L - POLE, b = K.L, n = 26, i, d = C.D; if (K.L < 3) return; C.next();
    for (i = 0; i <= n; i++) { spot(K, a + (b - a) * i / n, B0); if (B0[1] < -3) B0[1] = -3; if (i) { C.line(A0[0], A0[1] - 1 / d, B0[0], B0[1] - 1 / d, NI[0], 2); if (d < 1.5) C.line(A0[0], A0[1] - 2 / d, B0[0], B0[1] - 2 / d, NI[0], 2); C.line(A0[0], A0[1], B0[0], B0[1], i % 4 === 1 ? BO[4] : i % 4 === 3 ? NI[0] : ST[2], 1); } A0[0] = B0[0]; A0[1] = B0[1]; }
    for (i = 0; i < 2; i++) { spot(K, i ? b : a, B0); if (B0[1] > -3) { C.next(); C.cap(B0[0], B0[1], 2.9, B0[0] + 0.1, B0[1], 2.9, KNOB); } }
    C.next(); for (i = -1; i < 2; i += 2) { spot(K, a + (i < 0 ? 6 : POLE - 6), B0); C.line(B0[0] - 1, B0[1] + 1.4, B0[0] + 1, B0[1] - 1.8, BO[3], 1); }
  }
  var KNOB = mat([NI[0], ST[1], ST[2]], 0, 3), quilt = mat([NI[0], NI[0], NI[1]], 0, 3), wrapM = mat([BO[0], BO[2], BO[3]], 0, 3), wrapF = mat([NI[0], BO[0], BO[2]], 0, 3), SCARF = mat([CL[2], CL[3], CL[4]], 0, 3), ROPE = mat([BO[1], BO[2], BO[3]], 0, 3);
  function joint(o, a, b, l1, l2, side) { var dx = b[0] - a[0], dy = b[1] - a[1], d = M.sqrt(dx * dx + dy * dy) || 0.01, p, q; if (d > l1 + l2 - 0.02) { p = d * l1 / (l1 + l2); q = 0; } else { p = (d * d + l1 * l1 - l2 * l2) / (2 * d); q = M.sqrt(M.max(0, l1 * l1 - p * p)); } o[0] = a[0] + dx / d * p - side * dy / d * q; o[1] = a[1] + dy / d * p + side * dx / d * q; }
  function second(K, B) {                                               // the far hand takes hold where it can reach
    var d, dx, dy, l, best = null, bd = 1e9, L = B.arm[0] + B.arm[1] - 0.6; if (K.fg > 0.5 || K.L < 3) return; for (d = -20; d <= 20; d += 2) { if (M.abs(d) < 8) continue; spot(K, d, A0); dx = A0[0] - K.shF[0]; dy = A0[1] - K.shF[1]; l = M.sqrt(dx * dx + dy * dy); l = M.max(0, l - L) * 20 + M.abs(M.abs(d) - 13) + (d < 0 ? 0 : 2); if (l < bd) { bd = l; best = d; } }
    if (bd > 30) return; spot(K, best, A0); K.handF[0] = A0[0]; K.handF[1] = A0[1]; joint(K.elF, K.shF, K.handF, B.arm[0], B.arm[1], -1);
  }

  // ------------------------------------------------------------------ the man: as wide as he is high. Quilted black, sewn in lozenges of bone thread, hands and shins bound in rag
  var LUMP = [-8.6, -3.6, 8.2, -3.6, 9.4, 2, 11.4, 8, 11.6, 13.4, 7.4, 17, 2, 18.4, -5, 18.8, -10.6, 16.4, -12.8, 11, -11.6, 4];
  function lumpSh(x, y) { var a = C.near(0, 0), u = (x + y * 0.8) / 6.2, v = (x - y * 0.8) / 6.2; u -= M.floor(u); v -= M.floor(v); if (y > 16.6 && x > -8 && x < 6) return BO[1]; return a || (u < 0.13 && y < 14 && x > -9 ? BO[1] : v < 0.13 && y < 14 && x < 8 ? BO[0] : NI[0]); }
  function torso(K) {
    var h = K.hip, n = K.neck, dx = n[0] - h[0], dy = n[1] - h[1], L = M.sqrt(dx * dx + dy * dy) || 1, a = M.atan2(dy, dx) / RAD - 90, k = 0.86 + 0.14 * M.abs(K.cos), i, p, r; C.next(); C.poly(LUMP, lumpSh, h[0], h[1], a, 1.2 * k * (K.cos < 0 ? -1 : 1), L / 17);
    C.next(); C.line(h[0] - 7, h[1] + 1, h[0] + 7, h[1] + 1, BO[2], 2);
    // the coil of rope, from the shoulder to the other hip
    C.next(); for (r = 0; r < 2; r++) for (i = 0, p = null; i <= 10; i++) { var u = i / 10 * M.PI * 2, x = M.cos(u) * (8.4 - r * 2), y = M.sin(u) * (3.4 - r), q = (a - 48) * RAD, X = (h[0] + n[0]) / 2 + x * M.cos(q) - y * M.sin(q), Y = (h[1] + n[1]) / 2 + 1 + x * M.sin(q) + y * M.cos(q); if (p) C.line(p[0], p[1], X, Y, r ? BO[1] : BO[3], 1); p = [X, Y]; }
  }
  function wrap(K) { var n = K.neck, U = K.U, F = K.F; C.next(); C.cap(n[0] - F[0] * 4 + U[0] * 0.4, n[1] - F[1] * 4 + U[1] * 0.4, 2.5, n[0] + F[0] * 3.6 + U[0] * 0.2, n[1] + F[1] * 3.6 + U[1] * 0.2, 2.7, SCARF); }
  function endCol(U, V, T, inner) { return V > 0.88 && M.abs(U - 0.5) < (V - 0.88) * 4 ? 0 : U > 0.62 ? CL[2] : CL[4]; }
  // the mask: a bald white shield, larger than the head behind it, two level cuts and nothing else. It stands before the hood, whose torn points stick out behind
  var MASK = [-4.4, -3.8, -5.2, 0, -4.8, 4, -2.4, 6.8, 1, 7.2, 4, 5.2, 5.2, 1, 4.6, -3.4, 2.4, -6.4, -0.6, -7, -3, -6];
  function face(K) {
    var yaw = C.near(0, 29 + K.look), s = M.sin(yaw * RAD), w = 0.6 + 0.4 * M.abs(M.cos(yaw * RAD)), a = C.step(K.r, 12), r = a * RAD, o = 2 * s, e = 1.3 * s; if (M.abs(yaw) > 104) return;      // from behind: a hood and nothing on it
    C.next(); C.poly(MASK, function (x, y) { x -= e; if (y > -0.6 && y < 1.1 && (x > 1.1 && x < 3.3 || x < -1.1 && x > -3.3)) return NI[0]; return y < -5.2 || x + e < -4 ? BO[2] : BO[4]; }, K.head[0] + o * M.cos(r), K.head[1] - 0.4 + o * M.sin(r), a, w, 1);
  }
  var HOOD = [-6.4, -5.4, -10.4, -4.4, -7.4, -1, -11.4, 1.8, -7.2, 3.4, -8.8, 7.8, -4.2, 7.2, -2.6, 11, 0.8, 7.4, 3.6, 5, 3.4, -4, 0, -7];

  function over(f, p) { var r = {}, k; for (k in f) r[k] = f[k]; for (k in p) r[k] = p[k]; return r; }
  function flat(s, y) { return { h: [-1, 7.2 + y], n: [0.8, 19.6 + y], b: -0.5, f: [11.6, 0], g: [-11.6, 0], a: [6.6, 17.6 + y * 1.4], s: s, r: -4 }; }
  G.body('bridge', {
    px: true, from: 'rival', poses: 'rival', scale: [1.36, 1.26], face: 40, shoulder: 11, hipw: 5.6, drop: 4, arm: [10.4, 10.6], leg: [12, 12], ankle: 2.2, blade: FRONT, head: [6.6, 2.4], manner: { level: 0 }, live: live,
    armw: [5, 4.2, 2.7], legw: [6, 5.2, 3], cuff: false, mat: { arm: quilt, armF: quilt, glove: wrapM, gloveF: wrapF, leg: quilt, legF: quilt, boot: wrapM, bootF: wrapF }, solid: [8, 8, 5],
    over: {
      idle: [flat(9, 0), flat(5, -0.5), flat(8, -0.9), flat(12, -0.3)],      // he rocks, and the pole rocks the other way
      tell_S: [over(flat(30, 1), {}), over(flat(70, 1), { a: [4, 28] }), { h: [-2.4, 10], n: [-3, 23.6], b: 0.8, f: [9.6, 0], g: [-9.4, 0], a: [-3, 34], s: 152, l: 28, r: 6 }, { h: [-2.2, 10.4], n: [-2.6, 24], b: 0.8, f: [9.6, 0], g: [-9.4, 0], a: [-2.4, 34.4], s: 146, l: 28, r: 4, gl: 1 }, { h: [-2.2, 10], n: [-2.8, 23.7], b: 0.8, f: [9.6, 0], g: [-9.4, 0], a: [-2.8, 34], s: 150, l: 28, r: 5 }],
      tell_G: [flat(14, -1), over(flat(50, -2), { a: [9, 18] }), over(flat(84, -2.6), { a: [11, 17], l: 22 }), over(flat(80, -2), { a: [11, 17.6], l: 22, gl: 1 }), over(flat(82, -2.4), { a: [11, 17.2], l: 22 })],      // it stands before him like a post
      tell_F: [flat(0, -1), { h: [-4, 8.4], n: [-4, 20.6], b: 0.4, f: [9.6, 0], g: [-8.6, 0], a: [-6, 14], s: -4, l: 14, r: -6 }, { h: [-5, 7], n: [-5.6, 19], b: 0.4, f: [10, 0], g: [-8.6, 0], a: [-9, 13], s: 2, l: 12, r: -8 }, { h: [-4.8, 7.6], n: [-5.2, 19.8], b: 0.4, f: [10, 0], g: [-8.6, 0], a: [-8.4, 13.6], s: -1, l: 12, r: -6, gl: 1 }, { h: [-5, 7.2], n: [-5.5, 19.3], b: 0.4, f: [10, 0], g: [-8.6, 0], a: [-8.8, 13.2], s: 1, l: 12, r: -7 }]      // drawn back: from the front the pole is only a point
    },
    cloth: [
      { id: 'enA', chain: true, N: 9, len: 36, w: 5, dir: [-1.1], ph: 0, air: 3.4, mem: 0.04, at: function (K, o) { o[0] = K.neck[0] - K.F[0] * 4.6; o[1] = K.neck[1] - 0.4; o[2] = -1; }, col: endCol, solid: false },
      { id: 'enB', chain: true, N: 7, len: 23, w: 4.4, dir: [-0.6], ph: 2, air: 3.4, mem: 0.04, at: function (K, o) { o[0] = K.neck[0] - K.F[0] * 4.2; o[1] = K.neck[1] - 1.2; o[2] = -2; }, col: endCol, solid: false }
    ],
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb; second(K, B); C.next(); C.sheet(K.enB, 0); C.next(); C.sheet(K.enA, 0);
      if (!near) { C.arm(K, B, false, 0); pole(K); C.arm(K, B, false, 2); } C.arm(K, B, true, 0);
      C.leg(K, B, true); C.leg(K, B, false); torso(K); if (near) C.arm(K, B, false, 1); wrap(K);
      C.next(); C.poly(HOOD, NI[0], K.head[0] - 0.6, K.head[1], C.step(K.r, 12)); face(K);
      if (near) pole(K); C.arm(K, B, true, 2); if (near) C.arm(K, B, false, 2); now.bend = now.flap = 0;
    }
  });

  // ------------------------------------------------------------------ his clips, and yours
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.idle; U7[n] = yours || U7.idle || U7.stand; }
  function p(hx, hy, nx, ny, f, g, a, s, m) { var r = { h: [hx, hy], n: [nx, ny], f: f, g: g, a: a, s: s }, k; for (k in m) r[k] = m[k]; return r; }
  clip('br_walk', [250, 250, 250, 250], { loop: true, fast: 0.14 }, [p(0, 10, 1.4, 23.4, [7, 0], [-6, 0.6], [6.4, 20.6], 12, { r: -6 }), p(0, 10.8, 1.6, 24, [1, 0], [0, 4], [6.4, 21.4], 6, { r: -6 }), p(0, 10, 1.4, 23.4, [-6, 0.6], [7, 0], [6.4, 20.6], 0, { r: -6 }), p(0, 10.8, 1.6, 24, [0, 4], [1, 0], [6.4, 21.4], 7, { r: -6 })]);
  clip('br_squat', [160, 340], { fast: 0.08 }, [p(-1, 7, 1, 19.6, [10.6, 0], [-10.6, 0], [6.6, 16], 4, { b: -0.6, r: -8 }), p(-1.4, 4.4, 1, 16.4, [11.4, 0], [-11.4, 0], [6.6, 12.4], 0, { b: -0.8, r: -12 })]);
  clip('br_wide', [420, 420], { loop: true, fast: 0.12 }, [p(-0.6, 11, -0.6, 24.6, [9.4, 0], [-9.4, 0], [6, 38], 5, { b: 0.4, r: 10 }), p(-0.6, 9.6, -0.8, 23, [9.8, 0], [-9.8, 0], [6, 36.6], -5, { b: 0.4, r: 14 })]);
  clip('br_poke', [150, 90, 60, 130, 220], { contact: 2, fast: 0.05 }, [p(-4, 8.6, -4, 21, [9, 0], [-9, 0], [-7, 18], 2, { l: 13, r: -4 }), p(-5, 8.2, -5.4, 20.4, [9.4, 0], [-9, 0], [-10, 17.4], 1, { l: 12, r: -4 }), p(4, 8, 6.6, 19.6, [13, 0], [-11.6, 0], [15, 19], 0, { l: 21, r: -6 }), p(3.6, 8.2, 6, 20, [13, 0], [-11.6, 0], [14, 19], 0, { l: 21, r: -6 }), p(0, 9.6, 1.4, 22.4, [10, 0], [-9.6, 0], [7, 20], 6, { r: -5 })]);
  clip('br_mow', [190, 90, 70, 120, 260], { contact: 2, fast: 0.06 }, [p(-3, 8, -4.6, 20, [9.6, 0], [-9.4, 0], [-10, 17], 164, { l: 24, r: -6 }), p(-2, 7, -2, 18, [10, 0], [-10, 0], [-9, 12], 188, { l: 24, r: -8 }), p(2, 6, 6, 16.4, [11.6, 0], [-11, 0], [12.4, 9], -7, { l: 20, r: -12 }), p(2.4, 6.6, 6, 17.4, [11.6, 0], [-11, 0], [11.4, 14], 24, { l: 22, r: -8 }), p(0, 9, 1, 22, [10, 0], [-10, 0], [7, 21], 30, { r: -4 })]);
  clip('br_flail', [180, 120, 60, 60, 150, 260], { contact: 3, fast: 0.06 }, [p(-2, 10, -2.4, 23.4, [9.4, 0], [-9.4, 0], [-1, 33], 120, { l: 26, r: 6 }), p(-3, 9, -4, 22, [9.4, 0], [-9.4, 0], [-5, 33], 158, { l: 28, r: 8 }), p(0, 11, 2.4, 24, [10, 0], [-10, 0], [6, 36], 60, { l: 26, r: 0 }), p(3, 6.4, 7.4, 17.6, [12.6, 0], [-11, 0], [14, 15], -14, { l: 20, r: -12 }), p(3, 6, 7.4, 17, [12.6, 0], [-11, 0], [14, 14], -15, { l: 20, r: -14 }), p(0, 9, 2, 22, [10.6, 0], [-10, 0], [8, 20], 4, { r: -6 })]);
  clip('br_butt', [160, 90, 60, 140, 240], { contact: 2, fast: 0.05 }, [p(-1, 9, -1, 22, [9.4, 0], [-9.4, 0], [4, 20], -20, { l: 20, r: -4 }), p(0, 9, 0, 22, [8, 0], [-8, 0], [2, 21], -80, { l: 18, y: 30, r: -4 }), p(2, 9, 3.4, 22, [10.6, 0], [-9.6, 0], [5, 23.4], 186, { l: 22, sb: 1, y: 60, r: -6 }), p(2, 9, 3, 22, [10.6, 0], [-9.6, 0], [5, 23.4], 184, { l: 22, sb: 1, y: 50, r: -6 }), p(0, 9.6, 0.6, 23, [9.4, 0], [-9.4, 0], [6, 20.6], 366, { r: -4 })]);
  clip('br_block', [500, 500], { loop: true, fast: 0.06 }, [p(-3, 8, -3.4, 21, [9.6, 0], [-11, 0], [10, 24], 64, { l: 20, r: -4 }), p(-3, 7.6, -3.4, 20.4, [9.6, 0], [-11, 0], [10, 23.4], 66, { l: 20, r: -5 })]);
  clip('br_vault', [170, 130, 120, 70, 260], { contact: 3, fast: 0.07 }, [p(-1, 7, 3, 18, [9, 0], [-9.6, 0], [9, 22], -90, { l: 12, r: -10 }), p(-3, 17, 0, 28, [2, 7], [-7, 5], [7, 33], -80, { l: 18, r: -4 }), p(-4, 28, -9, 37, [5, 23], [1, 20], [2, 40], -82, { l: 22, r: 20 }), p(-1, 27, -11, 32, [20, 23], [19, 27], [-4, 40], -78, { l: 22, r: 36 }), p(-2, 16, -3, 28, [9, 6], [1, 4], [6, 33], -84, { l: 18, r: 4 })]);
  clip('br_mast', [900, 900], { loop: true, fast: 0.12 }, [p(-3, 6.6, -1, 19, [8.6, 0], [-11, 0], [13, 13], -90, { l: 6, r: -8 }), p(-3, 6.2, -1.2, 18.4, [8.6, 0], [-11, 0], [13, 12.6], -90, { l: 6, r: -11 })]);
  clip('br_hang', [700, 700], { loop: true, fast: 0.12 }, [p(-4, 12, -2, 24.6, [-3, 0.6], [-9, 2.4], [-9, 18], 14, { l: 20, o: [3, 41.4], oe: 1, fg: 1, r: 12 }), p(-5.6, 12.2, -2.6, 24.7, [-7, 0.8], [-12, 3.4], [-10, 18.4], 8, { l: 20, o: [3, 41.4], oe: 1, fg: 1, r: 16 })],
    [p(-3, 9, -1, 18, [-2, 0.4], [-7, 2], [-6, 11], 210, { o: [2, 28], oe: 1, fg: 1, r: 14 }), p(-4, 9.2, -1.4, 18.2, [-5, 0.8], [-9, 3], [-7, 11], 206, { o: [2, 28], oe: 1, fg: 1, r: 18 })]);
  clip('br_hang2', [700, 700], { loop: true, fast: 0.12 }, [p(-2, 12, -1, 25, [2, 0.4], [-5, 1.6], [4, 41.4], 0, { l: 0, o: [-5, 41.4], oe: 1, fg: 1, r: 8 }), p(-3.4, 12.2, -1.6, 25, [-2, 0.6], [-8, 2.6], [4, 41.4], 0, { l: 0, o: [-5, 41.4], oe: 1, fg: 1, r: 12 })],
    [p(-2, 9, -0.6, 18.4, [1, 0.4], [-4, 1.4], [3, 28], 0, { l: 0, o: [-3, 28], oe: 1, fg: 1, r: 8 }), p(-3, 9.2, -1, 18.4, [-2, 0.6], [-6, 2.2], [3, 28], 0, { l: 0, o: [-3, 28], oe: 1, fg: 1, r: 12 })]);
  clip('br_across', [600, 600], { loop: true, fast: 0.1 }, [p(-1, 12, 0, 25, [4, 0.6], [-4, 1.6], [6, 41.4], 0, { r: 6 }), p(-3, 12.2, -0.6, 25, [-1, 0.6], [-8, 2.6], [6, 41.4], 1, { r: 10 })]);
  clip('br_split', [380, 380], { loop: true, fast: 0.1 }, [p(-1, 6.4, 1, 19, [15, 0], [-15, 0], [6, 19], 16, { r: -2 }), p(1, 6, -1.4, 18.6, [15, 0], [-15, 0], [6, 18.4], -14, { r: -6 })],
    [p(-1, 6, 1.6, 15.4, [9, 0], [-9, 0], [11, 17], 30, { o: [-10, 17], fg: 1, r: -4 }), p(1, 5.6, -2, 15, [9, 0], [-9, 0], [10, 13], 10, { o: [-9, 20], fg: 1, r: 6 })]);
  clip('br_drop', [160, 160], { loop: true, fast: 0.1 }, [p(0, 12, -10, 17, [12, 22], [8, 26], [-4, 34], 0, { l: 0, o: [-14, 34], fg: 1, r: 60 }), p(0, 12.6, -10, 16.4, [13, 25], [6, 23], [-7, 34], 0, { l: 0, o: [-10, 35], fg: 1, r: 66 })],
    [p(0, 9, -7, 12, [9, 16], [6, 19], [-2, 24], 0, { l: 0, o: [-10, 24], fg: 1, r: 60 }), p(0, 9.4, -7, 11.6, [10, 18], [4, 16], [-5, 25], 0, { l: 0, o: [-7, 25], fg: 1, r: 66 })]);
  clip('br_give', [900, 900], { loop: true, fast: 0.14 }, [p(-3, 6.4, 1, 18.4, [8, 0], [-10, 0], [8, 15], 4, { l: 27, r: -14 }), p(-3, 6.2, 1.2, 18, [8, 0], [-10, 0], [8.4, 14.6], 2, { l: 27, r: -18 })],
    [p(-2, 5.4, 2.4, 13.6, [6, 0], [-8, 0], [-5, 9], 200, { o: [13, 9], fg: 1, r: -14 }), p(-2, 5.2, 2.8, 13.2, [6, 0], [-8, 0], [-5, 9], 200, { o: [13.6, 8], fg: 1, r: -18 })]);
  clip('br_take', [900, 900], { loop: true, fast: 0.14 }, [p(-3, 6.4, 1, 18.4, [8, 0], [-10, 0], [13, 15], 4, { l: 0, o: [14, 12], fg: 1, r: -8 }), p(-3, 6.2, 1.2, 18, [8, 0], [-10, 0], [13.4, 14.4], 2, { l: 0, o: [14.4, 11.6], fg: 1, r: -12 })]);
  clip('br_worry', [420, 340, 420, 700], { loop: true, fast: 0.16 }, [p(-3, 6, -5, 17.6, [15, 0], [-15, 0], [-12, 24], 104, { l: 14, r: -30 }), p(-2, 6.6, -4, 18.4, [15, 0], [-15, 0], [-12, 26], 100, { l: 14, r: -34 }), p(-4, 6, -6, 17.4, [15, 0], [-15, 0], [-13, 23], 108, { l: 14, r: -26 }), p(-3, 6.2, -5, 18, [15, 0], [-15, 0], [-12, 24.6], 103, { l: 14, r: 2 })],
    [p(-3, 9.4, -4, 18.4, [8, 3], [-6, 0], [-9, 15], 200, { o: [-10, 22], fg: 1, r: -26 }), p(-3, 9, -3.6, 18, [9, 0], [-6, 0], [-9, 16], 200, { o: [-10, 20], fg: 1, r: -34 }), p(-3, 9.4, -4, 18.4, [8, 3], [-6, 0], [-9, 15], 200, { o: [-10, 22], fg: 1, r: -26 }), p(-4, 9.6, -5, 18.8, [6, 4], [-6, 0], [-9, 15], 200, { o: [-11, 23], fg: 1, r: -8 })]);
  clip('br_teeter', [200, 200, 200], { loop: true, fast: 0.08 }, null, [p(0, 10, -2, 19, [1, 0], [-7, 5], [9, 22], 20, { o: [-11, 19], fg: 1, r: 12 }), p(1, 10, 3, 18.8, [1, 0], [-9, 8], [10, 15], -10, { o: [-9, 24], fg: 1, r: -14 }), p(0, 9.6, 0, 18.8, [1, 0], [7, 6], [11, 19], 40, { o: [-11, 15], fg: 1, r: 4 })]);

  // the pole without him, as he holds it: dark, the light worn off in dashes, a grey knob on both ends. stick: x y his hand, a in radians on the screen, l before it and m behind it, bend: how far its middle is pushed, z size
  var RB = R.BridgeRoom = R.BridgeRoom || {};
  RB.stick = function (g, x, y, a, l, m, bend, z, hang) {
    var t = R.Grit.stain.HUES[R.Grit.stain.k >= 0.6 ? R.Grit.stain.hue : 0], c = M.cos(a), s = M.sin(a), n = l + m, i, j, u, b, px, py; z = z || 1; hang = (hang === undefined ? 5 * (n < 60 ? 0.5 : 1) : hang) * z * M.abs(c);
    function dot(q, X, Y, w, h) { g.fillStyle = R.Pal.hex[t[q]]; g.fillRect(M.round(X * 2) / 2, M.round(Y * 2) / 2, w, h); }
    for (j = 0; j < 2; j++) for (i = -m; i <= l; i += 0.7) { u = (i + m) / n; b = bend ? bend * 4 * u * (1 - u) : 0; px = x + (c * i - s * b) * z; py = y + (s * i + c * b) * z + hang * (2 * u - 1) * (2 * u - 1); if (!j) dot(0, px - 1.5, py - 1.5, 3, 3); else { b = M.floor((i + m) / 4) & 3; if (b !== 3) dot(b === 1 ? 6 : 3, px - 0.5, py - 1, 1, 1); } }
    for (j = 0; j < 2; j++) { i = j ? l : -m; px = x + c * i * z; py = y + s * i * z + hang; dot(0, px - 3, py - 2.5, 6, 5); dot(0, px - 2.5, py - 3, 5, 6); dot(3, px - 2, py - 1.5, 4, 3); dot(5, px - 1.5, py - 2, 2, 1.5); }
  };
  RB.pole = function (g, x, y, deg, len, bend, z) { len = (len || POLE) / 2; RB.stick(g, x, y, -deg * RAD, len, len, 0, z, bend); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
