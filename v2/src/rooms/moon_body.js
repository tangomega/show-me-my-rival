// The Blood Moon, his body ('moon7'): your own hooded cloak, your stance, the twin of your sword, and he is much too tall for them. The cloak stays as short as yours.
// Out of it come arms and legs of night with a few stars in them. White mask under the hood, red scarf.
//   R.MoonBody.tall     -1 exactly your size .. 0 as he comes into the fight .. 1 after three moons. The place sets it from S.o.tall; nobody else has to
//   R.MoonBody.hover    0..1 he stands a hand above the flowers (idle life; the place lets it sink when a blow begins)
// He plays your poses (POSE.player). His hands reach the same places as yours do, only from higher up. Clips of his own:
//   mn_walk (loop, 26 units a second)   mn_perch (crouched on the edge of something)   mn_mirror (your own stance, exactly)   mn_look (looks up at the moon)   mn_tilt (the head goes over, too far)
//   mn_float (long in the air, everything hangs)   mn_unfold (from the crouch to his full height)   mn_point (one long arm out)
(function (R) {
  'use strict';
  if (!R.Rig7 || !R.Rig7.BODY.ash7) return;
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, NI = P7.night, SN = P7.stone, BO = P7.bone, CL = P7.cloth, ST = P7.steel, ASH = G.BODY.ash7;
  var OPT = R.MoonBody = { tall: 0, hover: 0 }, OVER = false;

  // ---------------------------------------------------------------- the cloak: yours, in soot. A lit fold is a grey brush stroke, the rest is black
  var RAG = new Float32Array(129); (function () { var p = [0, 0.02, 0.07, 0.17, 0.10, 0, 0.19, 0.16, 0.22, 0, 0.31, 0.2, 0.36, 0.02, 0.45, 0.14, 0.5, 0, 0.58, 0.18, 0.64, 0.02, 0.73, 0.2, 0.78, 0, 0.88, 0.14, 1, 0.03], i, k = 0, u; for (i = 0; i < 129; i++) { u = i / 128; while (k + 4 < p.length && p[k + 2] < u) k += 2; RAG[i] = p[k + 1] + (p[k + 3] - p[k + 1]) * (u - p[k]) / (p[k + 2] - p[k]); } })();
  function rag(U) { return RAG[U * 128 & 127]; }
  var FOLD = C.folds([0, -1, 0.05, 1, 0.10, 0, 0.17, -1, 0.22, 0, 0.27, 1, 0.33, 0, 0.40, -1, 0.46, 0, 0.55, -1, 0.62, 0, 0.70, 1, 0.76, 0, 0.84, -1, 0.92, 0]);
  function cloakCol(U, V, T, inner) { if (V > 1 - rag(U) || inner && OVER) return 0; if (inner) return SN[0]; var f = V > 0.12 ? FOLD(U) : 0; return f > 0 ? SN[4] : f < 0 ? SN[1] : T > 0.55 && V < 0.5 ? SN[4] : SN[2]; }
  function capeCol(U, V, T, inner) { if (V > 1 - rag(U + 0.2 > 1 ? U - 0.8 : U + 0.2) * 1.3 || inner && OVER) return 0; if (inner) return SN[0]; return V > 0.76 ? SN[1] : T > 0.2 && V < 0.56 ? SN[5] : SN[3]; }
  function tailCol(U, V, T, inner) { return V > 0.86 && U < 0.5 ? 0 : V > 0.78 ? SN[1] : U > 0.55 ? SN[4] : SN[2]; }
  function scarfCol(U, V, T, inner) { return V > 0.84 && M.abs(U - 0.5) < (V - 0.84) * 2.4 ? 0 : inner ? CL[2] : V > 0.5 && V < 0.66 ? CL[3] : CL[4]; }
  function scarfW(v) { return 2.6 + 2.4 * v * v; }

  // ---------------------------------------------------------------- night: limbs without a surface. The stars stand still in them and go out one at a time
  var night = mat([NI[0], NI[0], NI[1]], 0, 3), hollow = mat([NI[0], NI[0], NI[0]], 0, 3), band = mat([CL[2], CL[3], CL[4]], 0, 3), vest = mat([NI[0], SN[0], SN[1]], 0, 3);
  function stars(ax, ay, bx, by, t, id) {
    var i, u, w, dx = bx - ax, dy = by - ay, L = M.sqrt(dx * dx + dy * dy) || 1, n = L > 13 ? 3 : 2; if (L < 5) return;
    for (i = 0; i < n; i++) { if ((M.floor(t * 1.3 + i * 2.7 + id * 1.9) % 7) === 0) continue; u = (i + 0.5 + 0.3 * M.sin(id * 7 + i * 3)) / n; w = M.sin(id * 5 + i * 2.2) * 0.9; C.px(ax + dx * u - dy / L * w, ay + dy * u + dx / L * w, BO[5]); }
  }
  function limb(K, B, far, what) {
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, h = far ? K.handF : K.hand, w = B.armw, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    if (what !== 2) { C.next(); C.cap(s[0], s[1], w[0], e[0], e[1], w[1], far ? hollow : night); stars(s[0], s[1], e[0], e[1], K.t, far ? 1 : 2); }
    if (what === 1) return;
    C.next(); C.cap(e[0], e[1], w[1], h[0] - dx * 1.4, h[1] - dy * 1.4, w[2], far ? hollow : night); stars(e[0], e[1], h[0], h[1], K.t, far ? 3 : 4);
    if (K.fg > (far ? 0.5 : 1.5)) C.hand(h[0], h[1], M.atan2(dy, dx) / RAD, night, true, 0); else { C.next(); C.cap(h[0], h[1], 1.5, h[0], h[1], 1.5, night); }
  }
  function leg(K, B, far) { var h = far ? K.hipF : K.hipN, k = far ? K.knF : K.kn, f = far ? K.ftF : K.ft; C.leg(K, B, far); stars(h[0], h[1] - 4, k[0], k[1], K.t, far ? 5 : 6); stars(k[0], k[1], f[0], f[1] + 3, K.t, far ? 7 : 8); }

  // ---------------------------------------------------------------- the hood: your own drawing of it, and in it the mask, a little too large for the hole
  var H1 = [-4.8, -5.2, -5.9, -1.6, -7.2, 1.2, -8.4, 5, -5.4, 7, -1.6, 8.4, 1.8, 7.8, 5, 5.6, 7, 2.8, 5.6, 1.4, 4.6, -3, 3.2, -5.4, 1, -6.4, -3, -6.6];
  var L1 = [-5.8, 6, -1.6, 8.4, 1.8, 7.8, 5, 5.6, 7, 2.8, 4.8, 3.6, 2.2, 5, -1, 6.2], S1 = [-8.8, 2.8, -5.8, 1.8, -3.2, -1, -1.6, -4, 1, -7, -4.2, -7.2, -8.2, 0];
  var H4 = [-5.6, -5, -6, -0.6, -5.2, 3, -2.4, 6.4, 0.8, 7.8, 3.4, 6.2, 5.4, 4, 4.8, 1.6, 5.6, -1.6, 4.8, -5, 1, -6.4, -3, -6.4], L4 = [-0.4, 6.8, 2.8, 6, 5.2, 4, 4.2, 1.2, 2.4, 0.8, 1, 3.2];
  var FW = 14, FH = 20, FB = new Uint8Array(FW * FH);
  function mask(K, m, yaw) {                                         // six by nine: a brow, two cuts, a shade where the nose is. No mouth: he has nothing to say that is his own
    var D = C.D, side = yaw < 60, w = M.min(FW, M.round((side ? 6.2 : 7) * D)), h = M.min(FH, M.round(9.2 * D)), x, y, v, q, l, t = M.max(1, M.round(0.62 * D)), e = M.round(h * 0.42), c = side ? w - M.round(1.6 * D) : M.round(w * 0.6), a = K.hr * RAD; FB.fill(0);
    for (y = 0; y < h; y++) { v = (y + 0.5) / h * 2 - 1; q = w / 2 * (v < 0 ? 1 : M.sqrt(M.max(0.08, 1 - v * v * 0.86))); l = M.round((w / 2 - q) * (side ? 1.5 : 1)); for (x = l; x < w - (side ? 0 : l); x++) FB[y * w + (m < 0 ? w - 1 - x : x)] = x < l + t && v > 0 ? BO[3] : BO[5]; }
    function eye(x0, n) { for (var i = 0; i < n; i++) for (var j = 0; j < t; j++) { x = x0 + i; if (x < w && x >= 0) FB[(e + j) * w + (m < 0 ? w - 1 - x : x)] = NI[0]; } }
    eye(c - M.round(2.6 * D), M.round(2.2 * D)); if (side) eye(w - t, t); else eye(c + t, M.round(1.8 * D));
    x = side ? 2.5 : 1; y = -1; C.next(); C.stamp(FB, w, h, K.head[0] + x * m * M.cos(a) - y * M.sin(a), K.head[1] + x * m * M.sin(a) + y * M.cos(a), K.hr);
  }
  function flat(p, c, K, m) { C.poly(p, c, K.head[0], K.head[1], m < 0 ? -K.hr : K.hr, m); }
  function tailAt(K, o) { var w = C.near(0, 34 + K.look), a = K.r * RAD, c = M.cos(a), s = M.sin(a), x = w > 118 || w < -90 ? 4.6 : -4.6; o[0] = K.head[0] + x * c - 4 * s; o[1] = K.head[1] + x * s + 4 * c; o[2] = 0; }
  function head(K) {
    var w = C.near(0, 34 + K.look), m = 1; K.hr = C.step(K.r, 10); if (w > 118 && w < 200) { m = -1; w = 180 - w; } else if (w < -30 || w >= 200) w = 200; C.next();
    if (w === 200) { m = C.near(0, 34 + K.look) > -90 ? 1 : -1; flat(H4, SN[2], K, m); flat(L4, SN[4], K, m); C.sheet(K.tail, 0); return; }
    flat(H1, SN[2], K, m); flat(S1, NI[0], K, m); C.sheet(K.tail, 0); mask(K, m, w); C.next(); flat(L1, SN[4], K, m);
  }
  function wrap(K) { var n = K.neck, U = K.U, F = K.F, k = K.sin; C.next(); C.cap(n[0] - F[0] * 2.6 + U[0] * 0.2, n[1] - F[1] * 2.6 + U[1] * 0.2, 2, n[0] + F[0] * (1.2 + 1.8 * k), n[1] + F[1] * (1.2 + 1.8 * k), 2.3, band); }
  function torso(K) { var h = K.hip, m = K.mid, n = K.neck, U = K.U, w = 0.84 + 0.16 * M.abs(K.cos); C.next(); C.cap(m[0], m[1], 3.4 * w, h[0], h[1] + 0.4, 3.2 * w, vest); C.cap(n[0] - U[0] * 4.2, n[1] - U[1] * 4.2, 4.1 * w, m[0], m[1], 3.4 * w, vest); }

  // your sword, but it has never been broken: longer, a black back and one white edge, so that it can be read before the moon and before the hill
  var hiltM = mat([ST[1], ST[3], ST[3]], 0, 3);
  function hilt(C_, K) { var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1]; C.next(); C.line(x + c * 1.6 + s * 2.8, y + s * 1.6 - c * 2.8, x + c * 1.6 - s * 2.8, y + s * 1.6 + c * 2.8, ST[3], 2); C.cap(x - c * 5.2, y - s * 5.2, 1, x - c * 5.2, y - s * 5.2, 1, hiltM); }
  // the far hand on the hilt, exactly (as in body7_ash.js)
  function twoHands(K, B) {
    var w = K.u[0], c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x, y, ax = K.shF[0], ay = K.shF[1], dx, dy, d, A1 = B.arm[0], A2 = B.arm[1], p, h, sd; if (w < 0.02) return;
    x = K.handF[0] + (K.grip[0] - c * 3.7 - K.handF[0]) * w; y = K.handF[1] + (K.grip[1] - s * 3.7 - K.handF[1]) * w; dx = x - ax; dy = y - ay; d = M.sqrt(dx * dx + dy * dy) || 0.01; if (d > A1 + A2) { p = A1; h = 0; } else { p = (d * d + A1 * A1 - A2 * A2) / (2 * d); h = M.sqrt(M.max(0, A1 * A1 - p * p)); }
    K.handF[0] = x; K.handF[1] = y; sd = K.u[1] ? 1 : -1; K.elF[0] = ax + dx / d * p - sd * dy / d * h; K.elF[1] = ay + dy / d * p + sd * dx / d * h;
  }

  // ---------------------------------------------------------------- how tall. Your pose is taken as it is; then the hip goes up and the feet stay, and the legs, the arms and the steel have as much more
  var HIP = 14.77, SIZE = -9;
  function long(k) { return k < 0 ? 1 + (k + 1) * 1.4 : 2.4 + k * 0.9; }        // legs, of yours
  function size(B, k) { var f = long(k), a = k < 0 ? k + 1 : 1 + k * 0.5; if (M.abs(k - SIZE) < 0.002) return; SIZE = k; B.leg[0] = B.leg[1] = (HIP * f - 2) / 2 * 1.075; B.arm[0] = 8 + 4.6 * a; B.arm[1] = 7.8 + 5.2 * a; B.blade = 25 + 9 * a; B.armw[0] = 2 + 0.1 * a; B.legw[0] = 3 - 0.3 * a; }
  // s.P is given back unstretched when he is painted (draw), or the next movement would start from legs that are stretched twice. s.tallP is the pose as drawn
  var LS = null, D37 = new Float32Array(64);
  function live(P, s, a) {
    var B = G.BODY.moon7, k = OPT.tall, f, dh, n, t, i, w, nk = P[3]; size(B, k); f = long(k); for (i = 0; i < P.length; i++) D37[i] = P[i]; LS = s;
    dh = P[1] * (f - 1); n = (f - 1) * 1.4; if (a.clip === 'death' || a.clip === 'tumble' || a.clip === 'slam' && P[1] < 5) { dh *= 0.3; n *= 0.3; } P[1] += dh; P[3] += dh + n;
    // an arm that is stretched out ahead comes down to you, one that is raised goes up with him, one that lies on the ground stays there
    function up(x, y) { return (dh + n) * (y < 3 ? 0 : 1 - 0.62 * M.max(0, M.min(1, (x - P[0] - 7) / 9)) * M.max(0, M.min(1, 1 - (y - nk) / 8))); }
    w = up(P[11], P[12]); P[17] += P[32] > 0.5 ? w : up(P[16], P[17]); P[12] += w; if (P[27] > 0.5) { P[12] -= w * 0.4; P[26] = P[12] - 3; P[15] = P[26] / B.blade; } else P[26] += w;
    if (P[6] > 3 && P[8] > 3) { P[6] -= dh * 0.3; P[8] -= dh * 0.12; }                                                  // in the air the long legs hang
    if (a.clip === 'idle' || a.clip === 'mn_look' || a.clip === 'mn_tilt') { t = OPT.hover * (5 + M.sin(s.time * 1.7) * 1.4); P[1] += t; P[3] += t; P[12] += t; P[17] += t; P[26] += t; P[6] += t * 0.8; P[8] += t * 1.15; P[3] -= M.sin(s.time * 1.1) * 0.6; }
    if (!s.tallP) s.tallP = new Float32Array(P.length); s.tallP.set(P);
  }

  // ================================================================ clips of his own, in your units (hip 10.4, neck 18.8)
  var PP = G.POSE.player; function clip(n, dur, o, list) { o.quiet = true; G.clip(n, dur, o); PP[n] = list; }
  // he goes on the points of his feet and does not press the flowers down: each foot is lifted much too high, hangs, and is set down without weight
  clip('mn_walk', [210, 170, 210, 170], { loop: true, fast: 0.18 }, [
    { h: [0.2, 10.8], n: [2, 18.8], b: -0.6, f: [7, 0], g: [-6, 0.8], a: [5.6, 11.6], s: -36, u: [1], r: -8 },
    { h: [0, 11.6], n: [1.4, 19.8], b: -0.4, f: [1, 0], g: [2.4, 6.4], a: [6.4, 12.4], s: -40, u: [1], r: -2 },
    { h: [0.2, 10.8], n: [2, 18.8], b: -0.6, f: [-6, 0.8], g: [7, 0], a: [6.4, 11.6], s: -44, u: [1], r: -8 },
    { h: [0, 11.6], n: [1.4, 19.8], b: -0.4, f: [2.4, 6.4], g: [1, 0], a: [6.4, 12.4], s: -40, u: [1], r: -2 }]);
  clip('mn_perch', [500, 500], { loop: true, fast: 0.1 }, [
    { h: [-3.6, 5.4], n: [2.4, 11.8], b: -1.4, f: [4, 0], g: [-5, 0], a: [8, 5], s: 8, o: [5, 1.6], of: 1, r: -4 },
    { h: [-3.6, 5.2], n: [2.6, 11.4], b: -1.6, f: [4, 0], g: [-5, 0], a: [8, 4.8], s: 8, o: [5, 1.6], of: 1, r: -8 }]);
  clip('mn_mirror', [240, 240, 240, 240], { loop: true, fast: 0.12 }, ASH.over.idle);
  clip('mn_look', [500, 1400, 500], { fast: 0.3 }, [
    { h: [-0.4, 10.4], n: [1.2, 18.8], b: -0.3, f: [5.6, 0], g: [-5.4, 0], a: [7.4, 11], s: -42, u: [1], r: 6 },
    { h: [-0.8, 10.6], n: [-0.6, 19.2], b: 0.6, f: [5.6, 0], g: [-5.4, 0], a: [6.6, 9.4], s: -58, o: [-4, 9], r: 38, t: 26 },
    { h: [-0.4, 10.4], n: [1.4, 18.8], b: -0.5, f: [5.6, 0], g: [-5.4, 0], a: [7.6, 11.2], s: -40, u: [1], r: -5 }]);
  clip('mn_tilt', [160, 1100, 120], { fast: 0.1 }, [
    { h: [-0.4, 10.4], n: [1.4, 18.8], b: -0.5, f: [5.6, 0], g: [-5.4, 0], a: [7.6, 11.2], s: -40, u: [1], r: -12 },
    { h: [-0.4, 10.2], n: [2, 18.4], b: -0.8, f: [5.6, 0], g: [-5.4, 0], a: [7.6, 10.8], s: -40, u: [1], r: -46, q: [1.4, -1] },
    { h: [-0.4, 10.4], n: [1.4, 18.8], b: -0.5, f: [5.6, 0], g: [-5.4, 0], a: [7.6, 11.2], s: -40, u: [1], r: -5 }]);
  clip('mn_float', [420, 420], { loop: true, fast: 0.2 }, [
    { h: [-1, 14.4], n: [1.4, 22.6], b: 0.8, f: [3, 6], g: [-8, 3.4], a: [-9, 15], s: 214, o: [10, 22], fg: 1, r: -16 },
    { h: [-1, 14.8], n: [1, 23], b: 1, f: [2, 5], g: [-9, 4.6], a: [-10, 16], s: 210, o: [11, 23.4], fg: 1, r: -12 }]);
  clip('mn_unfold', [260, 320, 420, 300], { fast: 0.06 }, [
    { h: [-3.6, 5.4], n: [2.4, 11.8], b: -1.4, f: [4, 0], g: [-5, 0], a: [8, 5], s: 8, o: [5, 1.6], of: 1, r: -10 },
    { h: [-2.4, 8.2], n: [3.6, 13.8], b: -2.6, f: [5, 0], g: [-5, 0], a: [6.6, 4.2], s: -6, o: [3, 3], r: -40 },
    { h: [-0.8, 10.6], n: [0.2, 19.2], b: 0.8, f: [5.6, 0], g: [-5.4, 0], a: [3.6, 9], s: -64, o: [-3.4, 9], r: 10 },
    { h: [-0.4, 10.4], n: [1.4, 18.8], b: -0.5, f: [5.6, 0], g: [-5.4, 0], a: [7.6, 11.2], s: -40, u: [1], r: -5 }]);
  clip('mn_point', [260, 700, 300], { fast: 0.12 }, [
    { h: [-0.4, 10.4], n: [1, 18.8], f: [5.6, 0], g: [-5.4, 0], a: [3, 9.6], s: -60, o: [7, 16], fg: 1, r: -4 },
    { h: [0.6, 10.6], n: [3, 18.8], b: -0.6, f: [6.4, 0], g: [-6, 0], a: [-3.6, 9.6], s: 226, o: [17, 20.6], of: 1, fg: 1, r: -6 },
    { h: [-0.4, 10.4], n: [1.4, 18.8], b: -0.5, f: [5.6, 0], g: [-5.4, 0], a: [7.6, 11.2], s: -40, u: [1], r: -5 }]);

  var ck = ASH.cloth;
  G.body('moon7', {
    px: true, from: 'player', poses: 'player', scale: [1.32, 1.42], face: 42, shoulder: 5.6, hipw: 2.1, drop: 3.3, arm: [12.6, 13], leg: [12, 12], ankle: 2, blade: 34, head: [6.2, 1.5],
    armw: [2.1, 1.7, 1.4], legw: [2.7, 1.9, 1.6], bladeu: 1.8, cuff: false, guard: hilt, manner: false,
    mat: { arm: night, armF: hollow, glove: night, gloveF: hollow, leg: night, legF: hollow, boot: night, bootF: hollow }, solid: [4.8, 4.2, 2.6],
    over: ASH.over, tweak: ASH.tweak, live: live,
    cloth: [
      { id: 'cloak', C: 15, N: 9, th: [58, 302], pin: 'neck', top: [2.6, 3.4], drop: 1.4, yoke: [4.6, 7.2, 3, 0.8], hem: [9.6, 10.6], len: function (th) { var b = 0.5 - 0.5 * M.cos(th * RAD); return 17 + 7 * b; }, mem: 0.05, lean: 1.1, air: 3.4, col: cloakCol, sub: 2 },
      { id: 'cape', C: 15, N: 4, th: [10, 350], pin: 'neck', top: [2.8, 3.6], drop: 0.2, yoke: [4.9, 7.4, 2.4, 0.9], hem: [6.4, 9], len: 5.4, mem: 0.08, air: 2, follow: 0.45, col: capeCol, sub: 2, solid: false },
      { id: 'tail', chain: true, N: 6, len: 12, w: 4, wid: ck[ck.length - 1].wid, dir: [-0.62], ph: 2, air: 1.5, damp: 4, mem: 0.09, weight: 340, flutter: 0.4, at: tailAt, col: tailCol, solid: false },
      { id: 'scarf', chain: true, N: 11, len: 34, w: 3, dir: [-1.3], wid: scarfW, ph: 0, air: 3.4, mem: 0.03, at: function (K, o) { o[0] = K.neck[0] - K.F[0] * 3.2 + K.U[0] * 0.4; o[1] = K.neck[1] - K.F[1] * 3.2 + K.U[1] * 0.4; o[2] = -1; }, col: scarfCol, solid: false }
    ],
    draw: function (C_, K) {
      if (LS) { for (var i = 0; i < LS.P.length; i++) LS.P[i] = D37[i]; LS = null; }
      var B = this, near = K.swN && !K.sb, bk = K.u[2] > 0.5, fr = K.off || K.u[0] > 0.5; twoHands(K, B);
      if (K.cos >= 0) C.sheet(K.scarf, 0);
      C.next(); C.sheet(K.cloak, -1); C.next(); C.sheet(K.cape, -1);
      if (!near) { limb(K, B, false, 0); C.blade(K, B); } if (!fr) limb(K, B, true, 0);
      leg(K, B, true); leg(K, B, false); torso(K);
      if (near) limb(K, B, false, 1); if (fr) limb(K, B, true, bk ? 0 : 1);
      C.next(); OVER = true; C.sheet(K.cloak, 2, -12); OVER = false; C.next(); C.sheet(K.cloak, 1);
      C.next(); OVER = true; C.sheet(K.cape, 2, -12); OVER = false; C.next(); C.sheet(K.cape, 1);
      wrap(K); if (K.cos < 0) { C.next(); C.sheet(K.scarf, 0); }
      if (near && bk) { C.blade(K, B); limb(K, B, false, 2); near = false; }
      head(K); if (near) C.blade(K, B); if (fr && !bk) limb(K, B, true, 2); if (near) limb(K, B, false, 2);
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
