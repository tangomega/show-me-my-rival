// SHOW ME MY RIVAL 2.0 - his body in the Sleeper ('sleeper'): long, light, always up on his toes. Everything on him is tied down with cord, so that nothing makes a sound:
// feet and shins wound in cloth, the short blade a bundle of rags, the scarf tucked in and its end laid flat down his back. Known by: one long finger before the mask, that elbow out, and the bundle held far away behind him.
// The finger comes by itself, whenever his free hand is at the mask and is not spread (fg 0).
// All clips of 'rival' work; idle, stand and walk are his own. His clip here:  sl_under  sunk in the hide to the chest, one finger still before the mask (loop). His others: sleeper_his.js, sleeper_deeds.js
(function (R) {
  'use strict';
  var G = R.Rig7; if (!G || !G.visage) return;
  var C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, NI = P7.night, ST = P7.steel, BO = P7.bone, CL = P7.cloth, V7 = G.POSE.rival, U7 = G.POSE.player;

  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  var SHH = { a: [-13.4, 20], s: 197, o: [6.2, 30.8], oe: 1, of: 1, fg: 0 };
  G.clip('sl_under', [900, 700, 900], { loop: true, fast: 0.2, quiet: true });
  V7.sl_under = [[1, 20.6, 6, 27, -4], [1.8, 19.9, 7, 25.8, -11], [0.4, 20.9, 5.6, 27.4, 0]].map(function (q) { return { h: [-3, 5], f: [-12, 0], g: [-14, 0], n: [q[0], q[1]], l: 0, a: [-9, 12], o: [q[2], q[3]], oe: 1, of: 1, r: q[4] }; }); U7.sl_under = U7.kneel || U7.idle.slice(0, 1);

  // ------------------------------------------------------------------ cloth wound round a limb: bands across it, never two alike
  function bands(ax, ay, bx, by, w0, w1, n, s) {
    var i, u, x, y, dx = bx - ax, dy = by - ay, L = M.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L, w, t; C.next();
    for (i = 0; i < n; i++) { u = (i + 0.4) / n; w = (w0 + (w1 - w0) * u) * 0.92; t = ((i * 7 + s) % 3 - 1) * 0.5 + 0.7; x = ax + dx * u; y = ay + dy * u; C.line(x + nx * w - dx / L * t, y + ny * w - dy / L * t, x - nx * w + dx / L * t, y - ny * w + dy / L * t, (i + s) % 4 === 0 ? BO[4] : BO[2], 1); }
  }
  function legs(K, B, far) { var k = far ? K.knF : K.kn, f = far ? K.ftF : K.ft, h = far ? K.hipF : K.hipN; C.leg(K, B, far); bands(k[0] + (f[0] - k[0]) * 0.3, k[1] + (f[1] + B.ankle - k[1]) * 0.3, f[0], f[1] + B.ankle, 2.2, 2, far ? 3 : 4, far ? 1 : 0); if (!far) { C.next(); C.line((h[0] + k[0]) / 2 - 2.6, (h[1] + k[1]) / 2 - 0.4, (h[0] + k[0]) / 2 + 2.6, (h[1] + k[1]) / 2 + 0.8, BO[2], 1); } }
  function arms(K, B, far, what) { var e = far ? K.elF : K.el, h = far ? K.handF : K.hand; C.arm(K, B, far, what); if (what !== 1) bands(e[0] + (h[0] - e[0]) * 0.25, e[1] + (h[1] - e[1]) * 0.25, h[0] - (h[0] - e[0]) * 0.12, h[1] - (h[1] - e[1]) * 0.12, 1.8, 1.6, 3, far ? 2 : 5); }
  function shh(K) { var h = K.handF, m = K.head, dx = m[0] - h[0], dy = m[1] - h[1]; return K.off && !(K.fg > 0.5) && M.abs(dx) < 14 && dy > -5 && dy < 15; }
  function finger(K) { var h = K.handF, m = K.head, x = m[0] + (K.cos < 0 ? -1.9 : 1.9), y = m[1] - 5; C.next(); C.cap(h[0], M.min(h[1], y), 1.5, x, y, 1.3, FING); if (C.D < 1.5) C.line(x, y, x, m[1] + 3.4, NI[0], 1); else C.cap(x, y, 1, x + 0.2, m[1] + 3.4, 0.7, FING); }      // black, straight up across the white of the mask. The hand itself stays behind the mask, so that the mask is seen
  // the blade, muffled: a thick bundle, tied, a rag hangs from its end
  function bundle(K, B) {
    var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1], L = K.L, i, n, w; if (L < 3) return; C.next(); C.cap(x - c * 7, y - s * 7, 1.1, x, y, 1.2, GRIP); C.next(); C.cap(x + c * 2, y + s * 2, 2.6, x + c * (L - 2), y + s * (L - 2), 2.2, RAG); C.line(x + c * (L - 1), y + s * (L - 1), x + c * (L + 1.6), y + s * (L + 1.6), ST[5], 1);
    n = M.round(L / 3.4); C.next(); for (i = 0; i < n; i++) { w = 3 + i * 3.4; C.line(x + c * w - s * 2.4, y + s * w + c * 2.4, x + c * (w + 1.7) + s * 2.4, y + s * (w + 1.7) - c * 2.4, i % 3 === 1 ? BO[2] : BO[4], i % 3 ? 1 : 2); }
    i = K.t || 0; w = L * 0.62; C.next(); C.line(x + c * w, y + s * w - 2, x + c * w + M.sin(i * 2.3) * 0.7, y + s * w - 8, BO[2], 1);
  }
  var GRIP = mat([NI[0], NI[0], BO[2]], 0, 3), RAG = mat([NI[0], BO[2], BO[3]], 0, 3), wool = mat([NI[0], NI[0], NI[1]], 0, 3), pad = mat([NI[0], BO[2], BO[3], BO[4]], 0, 3), padF = mat([NI[0], NI[0], BO[2], BO[2]], 0, 3), cuff = mat([NI[0], NI[0], BO[2]], 0, 3), FING = mat([NI[0], NI[0], NI[1]], 0, 3), SCARF = mat([CL[2], CL[3], CL[4]], 0, 3);
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, F = K.F, i, x, y; C.next(); C.cap(m[0], m[1], 2.9, h[0], h[1], 3.3, wool); C.cap(n[0] - U[0] * 4, n[1] - U[1] * 4, 4.2, m[0], m[1], 2.9, wool);
    C.next(); for (i = 0; i < 3; i++) { x = m[0] + (h[0] - m[0]) * (i * 0.36 - 0.1); y = m[1] + (h[1] - m[1]) * (i * 0.36 - 0.1); C.line(x - 2.8, y - 0.5 + (i & 1), x + 2.8, y + 0.5 - (i & 1), BO[2], 1); } C.line(n[0] - U[0] * 3 + 3.4, n[1] - U[1] * 3 - 1, m[0] - 2.6, m[1] + 1, BO[2], 1);
    // the end of the scarf, laid flat down his back and tucked under the cord
    C.next(); x = 3.6 * (K.cos < 0 ? -1 : 1); C.line(n[0] - x * 0.9, n[1] - 1, m[0] - x * 0.95, m[1] + 1, CL[4], 3); C.line(m[0] - x * 0.95, m[1] + 1, h[0] - x * 1.05, h[1] + 1.6, CL[3], 3); C.next(); C.line(h[0] - x * 1.05, h[1] + 1.4, h[0] - x * 1.3, h[1] - 5, CL[4], 2);
  }
  function wrap(K) { var n = K.neck, U = K.U, F = K.F, k = K.sin; C.next(); C.cap(n[0] - F[0] * 2.6 + U[0] * 0.6, n[1] - F[1] * 2.6 + U[1] * 0.6, 2.3, n[0] + F[0] * (1.4 + 1.4 * k) + U[0] * 0.2, n[1] + F[1] * (1.4 + 1.4 * k) + U[1] * 0.2, 2.6, SCARF); C.cap(n[0] - F[0] * 1.6 + U[0] * 2.4, n[1] - F[1] * 1.6 + U[1] * 2.4, 1.6, n[0] + F[0] * 1.6 + U[0] * 2, n[1] + F[1] * 1.6 + U[1] * 2, 1.7, SCARF); }
  // wide open slits: he listens with them
  function plain(D) { var v = G.visage, V = v.V, t = V.t, c = V.c, e = V.e, n = V.n, k = V.side ? n : M.max(2 * t, M.min(n, V.w - c - 2 * t)); v.row(c - n - t, e, n, NI[0], t); v.row(c - n - t, e + t, n, NI[0], t); if (!V.side) { v.row(c + t, e, k, NI[0], t); v.row(c + t, e + t, k, NI[0], t); } v.row(c - (V.side ? 0 : t), e + 2 * t, t, BO[2], M.round(1.6 * D)); }

  G.body('sleeper', {
    px: true, from: 'rival', poses: 'rival', scale: [1.36, 1.72], face: 34, shoulder: 5.6, hipw: 2, drop: 3, arm: [12.4, 12.4], leg: [15, 15], ankle: 3.6, blade: 25, head: [8.4, 1.2], manner: { level: 0 },
    armw: [2.6, 2, 1.7], legw: [2.7, 2.1, 1.8], cuff: false, solid: [4, 3.6, 2.8], foot: [0.2, -1, 3.4, -1, 5.4, -0.4, 5, 1, 2.8, 2.6, 0.8, 4.6, -2, 5, -2.6, 3.4, -1, 1.6],
    mat: { arm: wool, armF: wool, glove: cuff, gloveF: wool, leg: wool, legF: wool, boot: pad, bootF: padF },
    over: {
      idle: [0, 1, 2, 3].map(function (i) { var s = M.sin(i * M.PI / 2), c = M.cos(i * M.PI / 2); return mix(SHH, { h: [s * 0.5, 16.8 + c * 0.2], n: [0.8 - s * 0.7, 28 + c * 0.2], b: 0.2, f: [3.4, 0.4], g: [-3.4, 0.4], a: [-13.4, 20 + s * 1.2], s: 197 + s * 5, r: -5 + s * 3 }); }),
      stand: V7.stand.map(function (p, i) { return mix(SHH, { h: [0, 16.8], n: [0.8, 28 + (i & 1) * 0.3], f: [3.4, 0.4], g: [-3.4, 0.4], r: -4 }); }),
      walk: (V7.walk || []).map(function (p) { return mix(p, { a: [-13, 21], s: 194, e: undefined === p.e ? 0 : p.e, o: [p.n[0] + 5.6, p.n[1] + 2.8], oe: 1, of: 1, fg: 0 }); })
    },
    cloth: [],
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb, sh = shh(K); if (!K.swN || K.sb) { arms(K, B, false, 0); bundle(K, B); } if (!K.off) arms(K, B, true, 0);
      legs(K, B, true); legs(K, B, false); torso(K); if (near) C.arm(K, B, false, 1); if (K.off) { C.arm(K, B, true, 1); if (sh) arms(K, B, true, 2); } wrap(K); G.visage.head(K, NI[0], BO[4], BO[3], BO[2], plain);
      if (near) { bundle(K, B); arms(K, B, false, 2); } if (sh) finger(K); else if (K.off) arms(K, B, true, 2);
    }
  });
  if (!V7.walk) delete G.BODY.sleeper.over.walk;
})(globalThis.RIVAL = globalThis.RIVAL || {});
