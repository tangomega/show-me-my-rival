// SHOW ME MY RIVAL 2.0 - the Cruel: WHAT WAS UNDER THE MASK (body id 'pale'), on the first game's rig (v2/show/art/rig7.js, ART7.md "Bodies"). See cruel_FIGHT.md.
// Bone, twice your height. It is a cage with nothing in it, on stilts that end in points, with one arm that is far too long and a head that is only the rim round
// a hole in the shape of the mask. It was put together out of your six endings, from the ground up (ankles, knees, hips, waist, shoulders, neck):
//   S a kill      the joint is cut through: a gap, and all above it sits to one side and comes a moment late
//   G a mercy     the joint is whole, and bowed towards you
//   F a betrayal  the joint was put on backwards
//
//   R.Art.pale7 = O      what it looks like now. All of it may change at any moment, in any clip:
//     rec    'SFSSFS'    the six endings
//     most   'S'|'G'|'F' the blow you threw most: what its long arm is (S claws, G a slab without a hand, F two elbows)
//     up     0..7        how many joints have stood up (7: all, with the arms). Below 7 it is folded like a carpenter's rule: the unmasking, its falls
//     legs   1 | 0       0: it has none, the end of its spine hangs down
//     dark   0..1        above 0.5: only a black shape, no bone at all (before a light)
//     riv    'cling' | 'hold' | 'none'      where the mask and the red scarf hang: on its back, on its wrist, nowhere
//     lone   false | 'none' | 'head' | 'arm' | 'ribs'    only this part of it is there
//   Four numbers of its own in every pose (u: [ribs, spin, neck, legs]), so any clip can move them and all of it flows:
//     ribs 0..1 the cage opens, each rib a finger; spin degrees the ring of its head turns by itself; neck 0..3 longer and longer; legs 0..1 how far it has folded them away
//   R.Art.paleAt7(a, part)    where a part of actor a is in the world: 'head', 'hand', 'cage', 'handF' -> { x, y }
//   O.add(P, t, clip, a)      a function of a room's own that may change the pose P (Rig7's numbers) after everything else
// Poses are in game units, x ahead, y up. Its own clips: see the list at CLIPS.
(function (R) {
  'use strict';
  if (!R.Rig7 || !R.Grit) return;
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, INK = P7.night[0], B5 = P7.bone[5], B4 = P7.bone[4], B2 = P7.bone[2], B1 = P7.bone[1];
  var O = R.Art.pale7 = { rec: 'SFSSFS', most: 'S', up: 7, legs: 1, dark: 0, riv: 'cling', lone: false, add: null };

  // the Nave's ink, but a black shape stays black to its very edge, and the bone keeps more of its scratches
  R.Grit.INKS.pale = function (c, l, f, s, e, w, him) {
    if (him && O.dark > 0.5 && w !== 'cloth') return INK;
    if (him && w === 'bone') return l > 0.62 ? (f < 3 ? INK : s < 12 ? P7.bone[3] : B5) : l > 0.36 ? (s > 120 ? P7.bone[2] : INK) : INK;
    if (him && w === 'night') return INK;
    return R.Grit.INKS.ash(c, l, f, s, e, w, him);
  };
  R.Grit.TEAR.pale = [64, 44]; R.Grit.PLAIN.pale = 1;

  // ---------------------------------------------------------------- stuff
  var near = mat('bone', 2.2, 4.4), far = mat('bone', 0.2, 2.2), dim = mat('bone', -0.6, 2.4), pit = mat([INK, INK], 0, 1);
  var OX = [0, 0, 0, 0, 0, 0, 0], OY = [0, 0, 0, 0, 0, 0, 0], T = { kn: [0, 0], knF: [0, 0], ft: [0, 0], ftF: [0, 0], hip: [0, 0], mid: [0, 0], neck: [0, 0], head: [0, 0], sh: [0, 0], shF: [0, 0] }, RIBS = 0, SPIN = 0, LONG = 0, TUCK = 0;
  function is(j, q) { return O.rec.charAt(j) === q; }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function stood(j) { return cl(O.up - j); }
  function put(o, p, l) { o[0] = p[0] + OX[l]; o[1] = p[1] + OY[l]; return o; }
  function knob(p, r, m) { C.next(); C.cap(p[0], p[1], r, p[0] + 0.01, p[1], r, m); }
  // a bone: thick where it meets another, thin between. g0, g1: what is missing of it at each end
  function bone(a, b, ra, rb, m, g0, g1) {
    var dx = b[0] - a[0], dy = b[1] - a[1], L = M.sqrt(dx * dx + dy * dy) || 1, x0, y0, x1, y1; dx /= L; dy /= L; g0 = g0 || 0; g1 = g1 || 0; if (L < g0 + g1 + 1) return;
    x0 = a[0] + dx * g0; y0 = a[1] + dy * g0; x1 = b[0] - dx * g1; y1 = b[1] - dy * g1; L -= g0 + g1;
    C.next(); C.cap(x0, y0, ra * 0.82, x0 + dx * L * 0.55, y0 + dy * L * 0.55, (ra + rb) * 0.36, m); C.cap(x0 + dx * L * 0.55, y0 + dy * L * 0.55, (ra + rb) * 0.36, x1, y1, rb * 0.86, m);      // no knobbed ends: a splinter, not a bone from a drawing of bones
  }

  // ---------------------------------------------------------------- the skeleton after the rig: folded, cut, moved
  function turn(o, x, y, vx, vy, a) { var c = M.cos(a), s = M.sin(a); o[0] = x + vx * c - vy * s; o[1] = y + vx * s + vy * c; }
  function frame(K) {
    var i, sg = 1, lag = M.max(-7, M.min(7, (K.vx || 0) * -0.035)), n = 0, up = O.up, k;
    RIBS = cl(K.u[0]); SPIN = K.u[1]; LONG = K.u[2]; TUCK = O.legs ? cl(K.u[3]) : 1;
    for (i = 0; i < 6; i++) { OX[i + 1] = OX[i]; OY[i + 1] = OY[i]; if (is(i, 'S') && stood(i) > 0.5) { n++; OX[i + 1] += 3.4 * sg + lag * 0.4; OY[i + 1] += i ? 1.6 : 0; sg = -sg; } }
    T.ft[0] = K.ft[0]; T.ft[1] = K.ft[1]; T.ftF[0] = K.ftF[0]; T.ftF[1] = K.ftF[1];
    if (up < 6) fold(K);
    put(T.kn, K.kn, 1); put(T.knF, K.knF, 1); put(T.hip, K.hip, 2); put(T.mid, K.mid, 3); put(T.neck, K.neck, 4); put(T.sh, K.sh, 5); put(T.shF, K.shF, 5); put(T.head, K.head, 5);
    if (LONG > 0.02) { k = 12 * LONG; T.head[0] += K.U[0] * k * 0.5 + K.F[0] * k * 0.8; T.head[1] += K.U[1] * k * 0.4 - LONG * LONG * 1.2; }
    if (is(5, 'F')) { T.head[0] -= K.F[0] * 13; T.head[1] -= 4 + K.F[1] * 13; } else if (is(5, 'G')) { T.head[0] += K.F[0] * 5; T.head[1] += K.F[1] * 5 - 7; }
    if (T.head[1] < 10) T.head[1] = 10;
  }
  // like a carpenter's rule: a joint that has not stood up lies back on the bone below it
  function fold(K) {
    var ch = [[(K.ft[0] + K.ftF[0]) / 2, 0], [(K.kn[0] + K.knF[0]) / 2, (K.kn[1] + K.knF[1]) / 2], K.hip.slice(0, 2), K.mid.slice(0, 2), K.neck.slice(0, 2), K.neck.slice(0, 2), K.head.slice(0, 2)], q = [ch[0]], i, a = 0, o, dk = K.kn[0] - ch[1][0], dy = K.kn[1] - ch[1][1], sx = K.sh[0] - K.neck[0], sy = K.sh[1] - K.neck[1];
    for (i = 0; i < 6; i++) { o = [0, 0]; a += (1 - stood(i)) * 2.75 * (i & 1 ? 1 : -1); turn(o, q[i][0], q[i][1], ch[i + 1][0] - ch[i][0], ch[i + 1][1] - ch[i][1], a); if (o[1] < 3 + i) o[1] = 3 + i; q.push(o); }
    K.kn[0] = q[1][0] + dk; K.kn[1] = M.max(2, q[1][1] + dy); K.knF[0] = q[1][0] - dk; K.knF[1] = M.max(2, q[1][1] - dy); for (i = 0; i < 2; i++) { K.hip[i] = q[2][i]; K.mid[i] = q[3][i]; K.neck[i] = q[4][i]; K.head[i] = q[6][i]; } K.sh[0] = K.neck[0] + sx; K.sh[1] = K.neck[1] + sy; K.shF[0] = K.neck[0] - sx; K.shF[1] = K.neck[1] - sy;
    var x = q[4][0] - q[3][0], y = q[4][1] - q[3][1], L = M.sqrt(x * x + y * y) || 1; K.U[0] = x / L; K.U[1] = y / L; K.F[0] = y / L; K.F[1] = -x / L;
  }

  // ---------------------------------------------------------------- the parts
  function leg(K, f) {
    var m = f ? far : near, h = T.hip, k = f ? T.knF : T.kn, t = f ? T.ftF : T.ft, x = [h[0] + (is(2, 'F') ? -1 : 1) * (f ? 3 : -3), h[1] - 2], q = 1 - TUCK, c1 = is(1, 'S') ? 3.4 : 0, c0 = is(0, 'S') ? 2.6 : 0, a, d = is(0, 'F') ? -1 : 1;
    if (q < 0.04) return; if (TUCK > 0) { k = [x[0] + (k[0] - x[0]) * q + (f ? 2 : -2) * TUCK, x[1] + (k[1] - x[1]) * q]; t = [x[0] + (t[0] - x[0]) * q, x[1] + (t[1] - x[1]) * q]; }
    bone(x, k, 3.6, 2.2, f ? pit : dim, 0, c1); a = [t[0] - d * 0.6, t[1] + 7];
    bone(k, a, 2.8, 1.5, m, c1 * 0.4, c0);
    C.next(); C.cap(a[0], a[1] - 1, 1.5, t[0] + d * 3.4, t[1] + 0.4, 0.5, m);                                      // no foot: it stands on a point
  }
  // what hangs down where legs should be: the spine goes on, and thins out into nothing
  function tail(K) {
    var i, x = T.hip[0], y = T.hip[1] - 2, a, n = 9, x1, y1; if (TUCK < 0.5) return; a = -90 - (K.vx || 0) * 0.12; C.next();
    for (i = 0; i < n; i++) { a += M.sin(K.t * 1.7 + i * 0.8) * 7; x1 = x + M.cos(a * RAD) * 4.4; y1 = M.max(0.8, y + M.sin(a * RAD) * 4.4); C.cap(x, y, 3.4 - i * 0.36, x1, y1, 3.04 - i * 0.36, i < 4 ? pit : near); x = x1; y = y1; }
    for (i = 0; i < n; i++) { a += M.sin(K.t * 1.7 + i * 0.8) * 7; x += M.cos(a * RAD) * 4.4; y += M.sin(a * RAD) * 4.4; if (y < 0.8) y = 0.8; if (i > 5 && (i & 1)) continue; C.next(); C.cap(x, y, 2.7 - i * 0.26, x + M.cos(a * RAD) * 2, y + M.sin(a * RAD) * 2, 2.2 - i * 0.22, near); }
  }
  // the way the cage looks: ahead, or backwards if the waist was betrayed
  function rib(K, i, f) {
    var u = 0.2 + i * 0.17, S = spine(u), d = is(3, 'F') ? -1 : 1, w = [1.2, 0.8, 0.9, 0.92, 1.3][i] * (9 + 6.4 * M.sin(M.min(1, u * 1.05) * M.PI * 0.8)), Fx = K.F[0] * d, Fy = K.F[1] * d, Ux = K.U[0], Uy = K.U[1], o = RIBS, m = f || i !== 2 && RIBS < 0.16 ? pit : near, z = f ? 1.6 : -0.4, p = [], q = (i - 2) * 7, j, r;
    function pt(a, b, c, e) { a += (c - a) * o; b += (e - b) * o; p.push([S[0] + Fx * a + Ux * (b + z), S[1] + Fy * a + Uy * (b + z)]); }
    pt(w * 0.62, 2.4, 10, 3 + q * 0.3); pt(w * 1.04, -1.4, 21, 5 + q); pt(w * 0.94, -5.4, 31, 2 + q * 1.5); pt(w * 0.55, -7.6, 38, -5 + q * 1.6);
    r = f ? 1.3 : 2.1; C.next(); C.cap(S[0], S[1], r + 0.3, p[0][0], p[0][1], r, o > 0.4 ? m : pit); for (j = 0; j < 3; j++) C.cap(p[j][0], p[j][1], r - j * 0.16, p[j + 1][0], p[j + 1][1], j === 2 ? 0.5 : r - (j + 1) * 0.16, j + o * 5 > 0.9 ? m : pit);           // shut, only the tips of its fingers are lit
  }
  var SP = [0, 0];
  function spine(u) {                                             // hip .. waist .. neck, bent through the middle
    var a = T.hip, b = T.mid, c = T.neck, v = 1 - u, q = is(3, 'S'); if (q) { if (u < 0.42) { v = u / 0.42; SP[0] = a[0] + (b[0] - OX[3] + OX[2] - a[0]) * v; SP[1] = a[1] + (b[1] - a[1]) * v; } else { v = (u - 0.42) / 0.58; SP[0] = b[0] + (c[0] - b[0]) * v; SP[1] = b[1] + (c[1] - b[1]) * v; } return SP; }
    SP[0] = v * v * a[0] + 2 * u * v * (b[0] * 2 - (a[0] + c[0]) / 2) + u * u * c[0]; SP[1] = v * v * a[1] + 2 * u * v * (b[1] * 2 - (a[1] + c[1]) / 2) + u * u * c[1]; return SP;
  }
  var PEL = [-6, 4.4, -3, 5.4, 2, 4, 6.4, 5, 5, -1, 2.6, -4.4, 0, -2, -2.4, -4.6, -5.4, -1];
  function pelSh(x, y) { return INK; }
  function trunk(K) {
    var i, u, S, d = is(3, 'F') ? -1 : 1, a = M.atan2(K.U[1], K.U[0]) / RAD - 90, x, y, p = [];
    if (RIBS < 0.8) {                                               // the inside: a hole, blacker than the room
      for (i = 0; i <= 5; i++) { S = spine(0.2 + i * 0.14); u = 9 + 6 * M.sin(M.min(1, 0.2 + i * 0.14) * M.PI * 0.8); p.push(S[0] + K.F[0] * d * u, S[1] + K.F[1] * d * u - 2); } for (i = 5; i >= 0; i--) { S = spine(0.2 + i * 0.14); p.push(S[0], S[1]); } if (O.up > 3.9) { C.next(); C.poly(p, INK); }
    }
    if (O.up > 3.9) for (i = 0; i < 5; i += 2) rib(K, i, true);
    C.next(); C.poly(PEL, pelSh, T.hip[0], T.hip[1], a * 0.5);
    for (i = 0; i < 12; i++) {                                      // the spine: one stone on another, each with its thorn, away from the ribs
      u = i / 11; if (is(3, 'S') && u > 0.3 && u < 0.44) continue; S = spine(u); x = S[0]; y = S[1]; C.next(); C.cap(x - K.F[0] * 0.4, y - K.F[1] * 0.4, 1.9 + u * 0.4, x + K.F[0] * 0.6, y + K.F[1] * 0.6, 1.8 + u * 0.4, pit);
      if (i > 1 && i & 1) { C.cap(x, y, 1.2, x - K.F[0] * d * (6 + 5 * M.sin(u * 3)) - K.U[0] * 2, y - K.F[1] * d * (6 + 5 * M.sin(u * 3)) - K.U[1] * 2, 0.5, far); }
    }
    if (O.up > 3.9) { for (i = 0; i < 5; i += 2) rib(K, i, false); if (RIBS < 0.5) { S = spine(0.86); C.next(); C.cap(S[0] + K.F[0] * d * 4, S[1] + K.F[1] * d * 4, 1.5, S[0] + K.F[0] * d * 13 - K.U[0] * 4, S[1] + K.F[1] * d * 13 - K.U[1] * 4, 1, near); } }
  }
  function neckLine(K) {
    var i, n = 3 + M.round(LONG * 3), a = T.neck, b = T.head, x, y, u, c = is(5, 'S') ? 0.62 : 0.86, s = M.sin(K.t * 1.3) * LONG; if (O.up < 5) return;
    for (i = 0; i <= n; i++) { u = i / n * c; x = a[0] + (b[0] - a[0]) * u; y = a[1] + (b[1] - a[1]) * u + M.sin(u * M.PI) * LONG * 5; C.next(); C.cap(x + s * M.sin(u * 6), y, 2.3 - u * 0.7, x + (b[0] - a[0]) / n * 0.45, y + (b[1] - a[1]) / n * 0.45, 1.9 - u * 0.6, LONG > 0.3 ? near : pit); }
  }
  // the head: a rim, and through it you see whatever is behind it. The hole has the shape of the mask you know
  var RIM = [-9.4, 11, -3, 14.6, 5, 13.4, 10.4, 7.6, 10, -2, 7, -10.4, 1.6, -15, -4, -13.6, -9, -7, -11, 2];
  var MASKS = [4.6, 5.4, 5.8, 5.8, 5.6, 5.2, 4.6, 3.8, 2.8, 1.5];
  function hole(x, y) { var v = (8.6 - y) / 17.6; if (v < 0 || v >= 1) return false; return M.abs(x + 0.4) < MASKS[v * 10 | 0]; }
  function rimSh(x, y) { if (hole(x, y)) return 0; return x > 7.4 && y < 9 || y < -11.6 && x > -1 ? INK : B5; }
  function ringHead(K) {
    var a = (is(5, 'F') ? 168 : 0) + K.r + SPIN; if (O.up < 5.2) return; a = C.step(a, 3); C.next(); C.poly(RIM, rimSh, T.head[0], T.head[1], a);
    var c = M.cos(a * RAD), s = M.sin(a * RAD); C.line(T.head[0] + 8.6 * c - 5 * s, T.head[1] + 8.6 * s + 5 * c, T.head[0] + 5.8 * c - 3.4 * s, T.head[1] + 5.8 * s + 3.4 * c, INK, 1);        // one crack, where the mask was torn off
  }
  // the hand: no palm and no fingers, the arm splits into three long splinters, the middle one longest
  function claws(x, y, a, m, n, l, open) {
    var i, b, q, x1, y1, x2, y2; for (i = 0; i < 3; i++) { q = [0.8, 1.25, 0.95][i] * l * 1.25; b = a + (i - 1) * (6 + 21 * open); x1 = x + M.cos(b * RAD) * q * 0.5; y1 = M.max(0.8, y + M.sin(b * RAD) * q * 0.5); b += (1 - i) * (8 + 12 * open) - 9; x2 = x1 + M.cos(b * RAD) * q * 0.5; y2 = M.max(0.4, y1 + M.sin(b * RAD) * q * 0.5); C.next(); C.cap(x, y, 1.9, x1, y1, 1.6, m); C.cap(x1, y1, 1.6, x2, y2, 0.4, m); }
  }
  function arm(K, f) {
    var s = f ? T.shF : T.sh, e = f ? K.elF : K.el, h = f ? K.handF : K.hand, m = f ? far : near, cut = is(4, 'S') ? 3.6 : 0, a = M.atan2(h[1] - e[1], h[0] - e[0]) / RAD, e1, e2, dx, dy; if (O.up < 6.5) return;
    e = [e[0] + OX[5] * 0.6, e[1] + OY[5] * 0.6];
    if (O.most === 'F' && !f) {                                    // two elbows, one the wrong way
      dx = h[0] - s[0]; dy = h[1] - s[1]; e1 = [s[0] + dx * 0.34 + (e[0] - s[0] - dx * 0.5) * 0.9, s[1] + dy * 0.34 + (e[1] - s[1] - dy * 0.5) * 0.9]; e2 = [s[0] + dx * 0.7 - (e[0] - s[0] - dx * 0.5) * 0.55, s[1] + dy * 0.7 - (e[1] - s[1] - dy * 0.5) * 0.55]; if (e2[1] < 2) e2[1] = 2;
      bone(s, e1, 2.9, 2.3, dim, cut, 0); bone(e1, e2, 2.3, 2, m); bone(e2, h, 2, 1.7, m); claws(h[0], h[1], K.s, m, 4, 13, K.fg); return;
    }
    bone(s, e, f ? 2.5 : 3, f ? 2 : 2.2, f ? pit : dim, cut, 0);
    if (O.most === 'G' && !f) { C.next(); dx = M.cos(a * RAD); dy = M.sin(a * RAD); C.poly([-32, -4, -30, 5, -4, 6.4, 6, 5, 8, -1, 5, -6, -6, -5.4, -26, -5.6], function (x, y) { return y > 3 ? B5 : y < -3.4 ? B1 : (x + 40) % 9 < 1 ? INK : B4; }, h[0], h[1], a); return; }
    bone(e, h, f ? 2 : 2.8, f ? 1.4 : 1.7, m); claws(h[0], h[1], f ? a : K.s, m, f ? 3 : 4, f ? 8 : 13, K.fg);
  }

  // ---------------------------------------------------------------- the mask, and the scarf: all that is left of him
  var MASK = [-3.6, 4.6, 0.4, 5.4, 3.8, 4.2, 4, -0.4, 2, -4.6, 0, -6.2, -2.4, -4.2, -4, -0.4], RIVX = [0, 0];
  function maskSh(x, y) { return y > -0.2 && y < 1.4 && x > -2.6 && x < -0.8 ? INK : y > -0.2 && y < 1.4 && x > 1 && x < 2.8 ? INK : x > 2.4 || y < -4 ? P7.bone[4] : B5; }
  function hang(K, o) { if (O.riv === 'hold') { o[0] = K.hand[0] - 3; o[1] = K.hand[1] + 5; } else { o[0] = K.neck[0] - K.F[0] * 7 + OX[4]; o[1] = K.neck[1] - K.F[1] * 7 - 3 + OY[4]; } o[2] = 3; }
  function ragCol(U, V, tt, inner) { if (V > 0.86 && (U < 0.4 || V > 0.95 && U < 0.7)) return 0; if (V > 0.5 && V < 0.56 && U > 0.66) return 0; return inner ? P7.cloth[1] : U > 0.62 ? P7.cloth[4] : U > 0.2 ? P7.cloth[3] : P7.cloth[2]; }
  function rag(K) { if (O.riv === 'none' || O.up < 7) return; C.next(); C.sheet(K.rag, 0); }
  function mask(K) { if (O.riv === 'none' || O.up < 7) return; hang(K, RIVX); C.next(); C.poly(MASK, maskSh, RIVX[0], RIVX[1], O.riv === 'hold' ? -8 : 14); }

  // ================================================================ how it moves. h hip, n neck, f g feet, a the long arm's hand, s where its claws point, o the other hand
  var over = {};
  function p(h, n, f, g, a, s, o, q) { var r = { h: h, n: n, f: f, g: g, a: a, s: s, o: o, e: 1, oe: -1, u: [0, 0, 0, 0] }, k; for (k in q) r[k] = q[k]; return r; }
  // the first game's movements for the clips it has no version of: the same angles in bones twice as long
  function own(q) {
    var r = {}, k, hx = q.h[0] * 2.2, hy = M.max(8, q.h[1] * 2.5), dx = q.n[0] - q.h[0], dy = q.n[1] - q.h[1], L = M.sqrt(dx * dx + dy * dy) || 1, N = [hx + dx / L * 27 + dy / L * 5, M.max(8, hy + dy / L * 27)]; for (k in q) r[k] = q[k];
    function lim(v) { return [N[0] + (v[0] - q.n[0]) * 3.4, M.max(1.6, N[1] + (v[1] - q.n[1]) * 3.1)]; }
    r.h = [hx, hy]; r.n = N; r.b = (q.b || 0) * 1.2; r.f = [q.f[0] * 1.7, q.f[1] * 2]; r.g = [q.g[0] * 1.7, q.g[1] * 2]; r.a = lim(q.a); r.o = q.o ? lim(q.o) : [N[0] + 6, N[1] - 48]; delete r.w; delete r.l; if (q.q) r.q = [q.q[0] * 2, q.q[1] * 2]; r.fg = q.fg === undefined ? 0.4 : q.fg; r.u = [0, 0, 0, 0]; r.gl = 0; return r;
  }
  (function () { var k; for (k in G.POSE.rival) if (G.POSE.rival[k][0] && G.POSE.rival[k][0].h) over[k] = G.POSE.rival[k].map(own); })();

  // it stands. The hand lies on the floor before you, flat. Nothing moves
  var ST0 = p([-5, 39], [5, 65], [9, 0], [-11, 0], [31, 2], -6, [1, 15], { b: -2.4, fg: 0.5, r: -8 });
  over.idle = [ST0]; over.stand = [ST0];
  over.tell_S = [p([-6, 38], [1, 64], [10, 0], [-12, 0], [18, 22], 20, [2, 16], { b: -1, fg: 0.8, r: -4 }), p([-8, 40], [-6, 67], [12, 0], [-13, 0], [-22, 60], 110, [6, 18], { b: 1, fg: 0.9, r: 6 }), p([-9, 41], [-10, 68], [13, 0], [-13, 0], [-26, 94], 150, [10, 22], { b: 3, fg: 1, r: 14 }), p([-9, 42], [-11, 69], [13, 0], [-13, 0], [-24, 98], 156, [10, 24], { b: 3.4, fg: 1, r: 16 }), p([-9, 42], [-11, 69], [13, 0], [-13, 0], [-25, 97], 155, [10, 24], { b: 3.4, fg: 1, r: 17 })];
  over.strike = [p([-9, 42], [-12, 69], [13, 0], [-13, 0], [-28, 98], 168, [10, 24], { b: 3.6, fg: 1, r: 16 }), p([-4, 42], [-4, 70], [15, 1], [-13, 0], [-6, 108], 120, [2, 26], { b: 2, fg: 1, r: 8 }), p([4, 38], [12, 64], [18, 0], [-14, 0], [42, 92], 40, [-8, 30], { b: -1, fg: 0.8, r: -6 }), p([9, 33], [24, 55], [20, 0], [-15, 0], [68, 26], -34, [-14, 34], { b: -4, fg: 0.7, r: -18 }), p([9, 30], [26, 49], [20, 0], [-15, 0], [62, 5], -20, [-12, 30], { b: -5, fg: 0.9, r: -24 })];
  // G: it opens. The ribs are fingers, and there is room for you in there
  over.tell_G = [p([-6, 37], [2, 63], [11, 0], [-12, 0], [22, 26], 40, [12, 28], { b: 0, fg: 0.8, u: [0.1, 0, 0, 0] }), p([-8, 34], [-4, 61], [13, 0], [-13, 0], [16, 50], 70, [14, 40], { b: 3, fg: 1, r: 8, u: [0.35, 0, 0, 0] }), p([-9, 32], [-8, 59], [14, 0], [-14, 0], [8, 62], 84, [12, 52], { b: 4.6, fg: 1, r: 14, u: [0.6, 0, 0, 0] }), p([-9, 32], [-8, 59], [14, 0], [-14, 0], [7, 64], 86, [11, 54], { b: 5, fg: 1, r: 16, u: [0.66, 0, 0, 0] }), p([-9, 32], [-8, 59], [14, 0], [-14, 0], [8, 63], 85, [12, 53], { b: 4.8, fg: 1, r: 15, u: [0.62, 0, 0, 0] })];
  over.guard = [p([-8, 33], [-4, 60], [14, 0], [-14, 0], [14, 56], 80, [14, 48], { b: 3, fg: 1, r: 8, u: [0.6, 0, 0, 0] }), p([-6, 31], [0, 58], [15, 0], [-15, 0], [24, 50], 60, [24, 40], { b: 2, fg: 1, r: 0, u: [1, 0, 0, 0] }), p([-2, 29], [10, 54], [16, 0], [-15, 0], [30, 44], -60, [30, 34], { b: -2, fg: 0.6, r: -14, u: [0.3, 0, 0, 0] }), p([-3, 31], [8, 57], [15, 0], [-14, 0], [26, 40], -50, [24, 30], { b: -2, fg: 0.5, r: -10, u: [0, 0, 0, 0] })];
  // F: it looks away. The head turns by itself, and the hand is no longer where it was
  over.tell_F = [p([-6, 38], [3, 64], [9, 0], [-11, 0], [12, 14], -40, [2, 18], { fg: 0.4, u: [0, 20, 0, 0] }), p([-8, 36], [-2, 62], [8, 0], [-12, 0], [-14, 12], -110, [6, 24], { b: -4, fg: 0.3, r: -4, u: [0, 60, 0.2, 0] }), p([-10, 34], [-6, 60], [8, 0], [-13, 0], [-30, 8], -160, [8, 26], { b: -5, fg: 0.3, r: 0, u: [0, 96, 0.4, 0] }), p([-10, 34], [-6, 60], [8, 0], [-13, 0], [-32, 7], -164, [8, 27], { b: -5, fg: 0.3, u: [0, 104, 0.45, 0] }), p([-10, 34], [-6, 60], [8, 0], [-13, 0], [-31, 8], -162, [8, 26], { b: -5, fg: 0.3, u: [0, 110, 0.4, 0] })];
  over.feint = [p([-10, 34], [-5, 60], [9, 0], [-13, 0], [-30, 8], -160, [10, 28], { b: -4, fg: 0.3, u: [0, 110, 0.5, 0] }), p([-6, 34], [2, 60], [12, 0], [-13, 0], [-24, 22], -200, [18, 34], { b: -3, fg: 0.4, u: [0, 70, 0.4, 0] }), p([-2, 32], [8, 57], [14, 0], [-13, 0], [-6, 12], -100, [24, 36], { b: -2, fg: 0.4, u: [0, 30, 0.2, 0] }), p([4, 30], [14, 54], [17, 0], [-14, 0], [30, 5], -10, [20, 38], { b: -2, fg: 0.5, r: -6 }), p([7, 32], [18, 57], [19, 0], [-15, 0], [66, 34], 22, [6, 40], { b: -1, fg: 0.7, r: 2 }), p([4, 35], [12, 61], [17, 0], [-14, 0], [58, 58], 56, [0, 36], { b: 1, fg: 1, r: 8 })];
  over.slash2 = [p([-6, 34], [0, 60], [12, 0], [-13, 0], [-24, 24], -150, [12, 30], { b: -2, fg: 0.7 }), p([0, 33], [8, 59], [15, 0], [-14, 0], [14, 6], -70, [14, 32], { b: -2, fg: 0.8 }), p([6, 35], [16, 61], [18, 0], [-14, 0], [62, 44], 30, [0, 38], { b: 0, fg: 0.8, r: 4 }), p([4, 39], [8, 66], [17, 0], [-13, 0], [40, 98], 80, [-6, 40], { b: 3, fg: 1, r: 14 }), p([0, 40], [4, 67], [14, 0], [-12, 0], [20, 100], 100, [-4, 34], { b: 2, fg: 0.8, r: 10 })];
  over.thrust = [p([-9, 34], [-6, 60], [11, 0], [-14, 0], [-20, 54], 6, [16, 40], { b: 1, fg: 0, e: -1 }), p([8, 31], [26, 53], [20, 0], [-16, 0], [90, 44], 0, [-12, 36], { b: -3, fg: 0, r: -8 }), p([9, 30], [28, 51], [20, 0], [-16, 0], [92, 40], -6, [-12, 34], { b: -4, fg: 0.7, r: -10 }), p([2, 35], [14, 60], [16, 0], [-14, 0], [50, 36], -20, [-4, 26], { b: -2, fg: 0.5 })];
  over.spin = [p([-6, 35], [-2, 61], [10, 0], [-12, 0], [-30, 40], 170, [16, 34], { y: 0, fg: 0.7 }), p([-2, 35], [2, 61], [10, 0], [-10, 0], [-30, 46], 200, [22, 36], { y: 120, fg: 0.8, u: [0, 120, 0, 0] }), p([4, 34], [10, 60], [15, 0], [-13, 0], [64, 38], 10, [-14, 36], { y: 360, fg: 0.8, u: [0, 360, 0, 0] }), p([4, 34], [12, 58], [16, 0], [-13, 0], [58, 14], -30, [-14, 32], { y: 360, fg: 0.8, u: [0, 360, 0, 0] })];
  // struck: nothing in it gives. It is knocked askew, and stays that way, and then it is not
  over.hit = [p([-3, 38], [-12, 62], [9, 0], [-11, 0], [16, 54], 70, [-14, 44], { b: 5, fg: 1, r: 32, u: [0.25, 30, 0, 0] }), p([-7, 36], [-18, 58], [10, 2], [-13, 0], [4, 62], 90, [-20, 46], { b: 6, fg: 1, r: 40, u: [0.4, 50, 0.2, 0] }), p([-6, 36], [2, 60], [9, 0], [-12, 0], [26, 14], -20, [-2, 20], { b: -3, fg: 0.6, r: -20, u: [0, 0, 0, 0] })];
  over.stagger = [p([-3, 38], [-12, 62], [10, 0], [-11, 0], [14, 60], 80, [-12, 46], { b: 5, fg: 1, r: 30 }), p([-9, 34], [-22, 55], [14, 4], [-15, 0], [-6, 66], 110, [-28, 44], { b: 7, fg: 1, r: 44, u: [0.5, 40, 0, 0] }), p([-10, 27], [-10, 53], [10, 0], [-18, 0], [12, 30], -40, [-22, 30], { b: 2, fg: 1, r: 10 }), p([-8, 22], [6, 45], [12, 0], [-18, 0], [34, 3], -10, [4, 6], { b: -4, fg: 0.8, r: -26 }), p([-8, 20], [8, 42], [12, 0], [-18, 0], [36, 2], -8, [8, 3], { b: -6, fg: 0.8, r: -34 }), p([-8, 21], [7, 43], [12, 0], [-18, 0], [36, 2], -8, [8, 3], { b: -5, fg: 0.8, r: -40 }), p([-8, 20], [8, 42], [12, 0], [-18, 0], [36, 2], -8, [8, 3], { b: -6, fg: 0.8, r: -46 })];
  over.kneel = [p([-8, 17], [8, 38], [13, 0], [-20, 0], [36, 2], -8, [10, 2], { b: -7, fg: 0.7, r: -40 }), p([-8, 16], [9, 36], [13, 0], [-20, 0], [36, 2], -8, [10, 2], { b: -8, fg: 0.7, r: -50 })];
  over.clash = [p([4, 34], [14, 59], [16, 0], [-14, 0], [54, 40], 40, [10, 44], { b: -1, fg: 0.4, r: -4 }), p([5, 33], [16, 57], [17, 0], [-15, 0], [56, 42], 50, [12, 44], { b: -2, fg: 0.6, r: -10 }), p([2, 35], [10, 61], [15, 0], [-14, 0], [44, 50], 60, [4, 38], { b: 0, fg: 0.8 }), p([-2, 38], [6, 64], [12, 0], [-12, 0], [36, 28], 10, [0, 24], { b: -1, fg: 0.6 })];
  over.lock = [p([3, 32], [16, 55], [15, 0], [-18, 0], [50, 40], 50, [26, 40], { b: -3, fg: 0.7, r: -16 }), p([4, 31], [18, 53], [15, 0], [-18, 0], [51, 41], 54, [28, 40], { b: -4, fg: 0.8, r: -24, u: [0, 0, 0.4, 0] })];
  over.parry = [p([-6, 38], [-8, 65], [11, 0], [-13, 0], [14, 78], 90, [4, 40], { b: 2, fg: 1, r: 12 }), p([-9, 36], [-14, 62], [10, 0], [-14, 0], [2, 86], 110, [-4, 38], { b: 3, fg: 1, r: 18 }), p([-6, 38], [2, 64], [10, 0], [-12, 0], [28, 30], 0, [0, 20], { b: -1, fg: 0.5 })];
  over.rise = [p([-8, 17], [8, 38], [13, 0], [-20, 0], [36, 2], -8, [10, 2], { b: -7, fg: 0.7, r: -40 }), p([-9, 32], [2, 50], [12, 0], [-17, 0], [34, 2], -8, [4, 8], { b: -8, fg: 0.7, r: -60 }), p([-7, 38], [-4, 63], [10, 0], [-13, 0], [32, 2], -8, [-2, 16], { b: 2, fg: 0.6, r: -90 }), ST0];
  over.leap = [p([-6, 20], [6, 44], [13, 0], [-14, 0], [30, 4], -20, [6, 10], { b: -4, fg: 0.6, r: -14 }), p([0, 42], [2, 70], [6, 2], [-10, 0], [20, 90], 80, [-4, 50], { b: 2, fg: 1, r: 10 }), p([2, 44], [4, 72], [10, 14], [-8, 10], [26, 100], 80, [-8, 60], { b: 2, fg: 1, r: 12, u: [0.3, 0, 0, 0] })];
  over.air = [p([2, 44], [4, 71], [14, 18], [-6, 14], [28, 96], 70, [-10, 66], { b: 2, fg: 1, r: 8, u: [0.5, 0, 0, 0] }), p([2, 44], [5, 71], [15, 20], [-5, 16], [30, 94], 66, [-10, 68], { b: 2, fg: 1, r: 6, u: [0.55, 0, 0, 0] })];
  over.fall = [p([0, 44], [6, 70], [12, 10], [-8, 6], [40, 70], 20, [-14, 70], { b: 0, fg: 1, r: -8, u: [0.6, 0, 0, 0] }), p([0, 44], [8, 69], [10, 6], [-8, 4], [44, 50], -30, [-12, 66], { b: -1, fg: 1, r: -14, u: [0.6, 0, 0, 0] })];
  over.land = [p([-4, 18], [10, 38], [16, 0], [-17, 0], [38, 2], -10, [12, 3], { b: -6, fg: 0.9, r: -28 }), p([-5, 24], [8, 47], [14, 0], [-15, 0], [36, 2], -8, [6, 6], { b: -5, fg: 0.7, r: -24 }), p([-5, 35], [5, 60], [11, 0], [-12, 0], [33, 2], -6, [2, 12], { b: -3, fg: 0.6, r: -12 })];
  over.dash = [p([4, 34], [18, 55], [16, 0], [-14, 3], [44, 30], 0, [-16, 34], { b: -3, fg: 0.6, r: -10 }), p([6, 33], [22, 53], [22, 2], [-18, 2], [50, 28], 0, [-20, 36], { b: -3, fg: 0.6, r: -12 }), p([6, 33], [22, 53], [22, 2], [-18, 2], [50, 28], 0, [-20, 36], { b: -3, fg: 0.6, r: -12 }), p([4, 34], [18, 56], [18, 0], [-14, 0], [44, 24], -6, [-14, 32], { b: -3, fg: 0.6, r: -10 })];

  // ---------------------------------------------------------------- CLIPS of its own
  function clip(n, d, o, poses) { G.clip(n, d, o); over[n] = poses; }
  O.clip = function (n, d, o, poses) { if (o.quiet === undefined) o.quiet = true; clip(n, d, o, poses); }; O.p = p; O.mv = mv; O.STILL = ST0; O.poses = over;      // for the files with its blows
  function mv(q, d) { var r = {}, k; for (k in q) r[k] = q[k]; for (k in d) r[k] = d[k]; return r; }
  // c_glide: it comes nearer and its legs are doing something else, somewhere else. They step backwards, and too slowly
  clip('c_glide', [260, 260, 260, 260], { loop: true, even: 1, quiet: true, fast: 0.2 }, [
    mv(ST0, { f: [13, 0], g: [-13, 0], a: [31, 3] }), mv(ST0, { f: [4, 0], g: [-3, 9], a: [30, 4] }), mv(ST0, { f: [-12, 0], g: [11, 0], a: [31, 3] }), mv(ST0, { f: [-2, 9], g: [4, 0], a: [32, 4] })]);
  // c_still: it hangs from its own neck. For the forms without legs, and in the air
  clip('c_still', [900, 900], { loop: true, quiet: true, fast: 0.3 }, [mv(ST0, { h: [-4, 40], n: [6, 66], a: [27, 10], s: -70, o: [2, 22] }), mv(ST0, { h: [-4, 40.8], n: [6, 66.8], a: [27, 9], s: -72, o: [2, 22] })]);
  // c_look: the head goes round, all of it, and nothing else does (contact when it has come back to you)
  clip('c_look', [500, 500, 500, 160, 700], { quiet: true, contact: 3, fast: 0.1 }, [ST0, mv(ST0, { u: [0, 90, 0.3, 0] }), mv(ST0, { u: [0, 190, 0.7, 0] }), mv(ST0, { u: [0, 360, 1.1, 0], r: -20 }), mv(ST0, { u: [0, 360, 1.2, 0], r: -22 })]);
  // c_neck: only the neck comes. Contact frame 2: the rim is before your face
  clip('c_neck', [420, 380, 120, 700], { quiet: true, contact: 2, fast: 0.12 }, [mv(ST0, { u: [0, 0, 0.6, 0] }), mv(ST0, { u: [0, -30, 1.6, 0], r: -24 }), mv(ST0, { h: [-2, 36], n: [10, 58], u: [0, -40, 3, 0], r: -34 }), mv(ST0, { h: [-2, 36], n: [10, 58], u: [0, 40, 3, 0], r: -34 })]);
  // c_cage: the ribs open (0, 1), go round you (2, contact), and shut (3); 4 holds you
  clip('c_cage', [220, 300, 70, 90, 500], { quiet: true, contact: 2, fast: 0.06, loop: true, loopFrom: 4 }, [mv(over.tell_G[1], { u: [0.5, 0, 0, 0] }), mv(over.tell_G[2], { u: [1, 0, 0, 0], n: [-10, 60] }), p([4, 30], [12, 56], [18, 0], [-16, 0], [40, 60], -20, [34, 40], { b: 2, fg: 1, r: -6, u: [1, 0, 0, 0] }), p([2, 32], [10, 58], [16, 0], [-14, 0], [26, 40], -120, [20, 30], { b: -3, fg: 0.2, r: -24, u: [0.12, 0, 0, 0] }), p([0, 34], [8, 60], [14, 0], [-13, 0], [22, 40], -130, [16, 30], { b: -4, fg: 0.1, r: -34, u: [0.05, 0, 0, 0] })]);
  // c_crawl: low, all of it, on the hand and the points of its feet
  clip('c_crawl', [120, 120, 120, 120], { loop: true, quiet: true, fast: 0.1, even: 1 }, [p([-14, 24], [10, 22], [-2, 0], [-26, 0], [46, 2], -4, [16, 2], { b: 5, fg: 0.8, r: -60, e: 1, oe: 1 }), p([-13, 26], [11, 20], [-10, 4], [-20, 0], [38, 2], -4, [26, 6], { b: 6, fg: 0.8, r: -64, oe: 1 }), p([-14, 24], [10, 22], [-20, 0], [-10, 0], [28, 2], -4, [34, 2], { b: 5, fg: 0.8, r: -60, oe: 1 }), p([-13, 26], [11, 20], [-12, 0], [-24, 4], [40, 10], 10, [24, 2], { b: 6, fg: 0.8, r: -64, oe: 1 })]);
  // c_hang: for the ceiling (a.over): it hangs on its points and the arm comes down
  clip('c_hang', [1200, 1200], { loop: true, quiet: true, fast: 0.3 }, [p([-3, 40], [2, 68], [8, 0], [-10, 0], [6, 128], 88, [-8, 90], { b: 2, fg: 0.5, r: 10, e: -1 }), p([-3, 40], [2, 68.6], [8, 0], [-10, 0], [5, 129], 90, [-8, 91], { b: 2, fg: 0.6, r: 10, e: -1 })]);
  // c_fold / c_heap: down like a carpenter's rule, and what lies there
  clip('c_fold', [140, 130, 120, 900], { quiet: true, contact: 2, fast: 0.05 }, [over.hit[1], p([-6, 22], [10, 40], [16, 0], [-16, 0], [30, 6], -20, [14, 8], { b: -6, r: -50, fg: 1 }), p([-4, 8], [14, 14], [20, 0], [-18, 0], [40, 2], -4, [24, 2], { b: -4, r: -80, fg: 1 }), p([-4, 7], [14, 12], [20, 0], [-18, 0], [42, 2], -4, [24, 2], { b: -4, r: -88, fg: 0.6 })]);
  over.death = [over.hit[0], over.hit[1], over.stagger[2], over.stagger[3], over.kneel[1], over.c_fold[1], over.c_fold[2], over.c_fold[3], over.c_fold[3], over.c_fold[3], over.c_fold[3], over.c_fold[3]];

  // ================================================================ what the endings do to every pose
  function live(P, s, a) {
    var q; if (!s.raw7p) s.raw7p = new Float32Array(P.length); s.raw7p.set(P); LS = s;          // the rig blends from the last pose: it must not find what is added here in it (draw puts it back)
    if (is(1, 'F')) { P[9] = -P[9]; P[10] = -P[10]; }
    if (is(0, 'G') || is(1, 'G')) { q = is(0, 'G') && is(1, 'G') ? 2 : 1; P[1] -= 3 * q; P[3] -= 4 * q; P[2] += 2 * q; }
    if (is(2, 'G')) { P[2] += 5; P[3] -= 4; } if (is(3, 'G')) { P[2] += 5; P[3] -= 5; P[4] -= 3; } if (is(4, 'G')) { P[2] += 3; P[3] -= 5; }
    if (!O.legs) { P[1] += 6; P[3] += 6; }
    if (O.add) O.add(P, s.time, a.clip, a);
    if (s.bt < 0.03 && a.clip === 'idle') s.bd = M.max(s.bd, 0.3);
    s.rest = 0; LAST = a;
  }
  var LAST = null, LS = null, AT = {};
  G.body('pale', {
    px: true, from: 'rival2', poses: 'rival', scale: [1, 1], face: 50, shoulder: 6, hipw: 3, drop: 3, arm: [35, 36], leg: [22, 22], ankle: 0.4, blade: 15, head: [14, 5], armw: [3, 2.4, 2], legw: [3, 2.4, 1.6], cuff: false, manner: false, solid: [0.1, 0.1, 0.1], over: over,
    smearCol: [B5, B4, B2, P7.steel[2]], smearW: 10, hub: [-6, 20], mat: { arm: near, armF: far, glove: near, gloveF: far, leg: near, legF: far, boot: near, bootF: far },
    cloth: [{ id: 'rag', chain: true, N: 12, len: 40, w: 6, wid: function (v) { return v < 0.1 ? 3.4 : 7.4 - 2.6 * v; }, dir: [-0.5], ph: 0, air: 2.4, weight: 130, flutter: 3, mem: 0.03, damp: 1, at: hang, col: ragCol, solid: false }],
    live: live,
    draw: function (C, K) {
      var L = O.lone; if (LS) { LS.P.set(LS.raw7p); LS = null; } frame(K); if (LAST) { AT.head = [T.head[0], T.head[1]]; AT.hand = [K.tip[0] * 0.5 + K.hand[0] * 0.5, K.tip[1] * 0.5 + K.hand[1] * 0.5]; AT.handF = [K.handF[0], K.handF[1]]; AT.cage = [spine(0.6)[0] + K.F[0] * 10, spine(0.6)[1] + K.F[1] * 10]; LAST.pale7 = { head: AT.head, hand: AT.hand, handF: AT.handF, cage: AT.cage }; }
      if (L === 'none') return; if (L === 'head') { ringHead(K); return; } if (L === 'arm') { arm(K, false); mask(K); return; }
      if (O.riv === 'cling') rag(K);
      arm(K, true); leg(K, true); tail(K); if (is(5, 'F')) { neckLine(K); ringHead(K); }
      trunk(K); if (L === 'ribs') return; leg(K, false); if (!is(5, 'F')) { neckLine(K); ringHead(K); }
      if (O.riv === 'cling') mask(K); arm(K, false); if (O.riv === 'hold') { rag(K); mask(K); }
    }
  });
  (function () {                                                      // its own times: long before, nothing in between, long after
    var W = { tell_S: [220, 260, 240, 700, 700], tell_G: [220, 260, 260, 700, 700], tell_F: [240, 280, 300, 700, 700], strike: [160, 120, 40, 90, 320], guard: [120, 90, 160, 240], feint: [90, 70, 60, 50, 110, 260], hit: [60, 220, 260], rise: [260, 320, 420, 320], land: [90, 200, 300], kneel: [900, 900] }, k, d, i;
    for (k in W) { d = R.Art.anim('pale', k); if (!d || d.n !== W[k].length) continue; d.dur = W[k]; d.total = 0; if (d.tail) d.tail = 0; for (i = 0; i < d.n; i++) { d.total += d.dur[i]; if (d.loop && d.loopFrom && i >= d.loopFrom) d.tail += d.dur[i]; } }
  })();
  R.Art.paleAt7 = function (a, part) { var q = a.pale7 && a.pale7[part || 'hand']; if (!q) return { x: a.x, y: a.y - 40 }; return { x: a.x + (a.flip ? -q[0] : q[0]), y: a.over ? a.y + q[1] : a.y - q[1] }; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
