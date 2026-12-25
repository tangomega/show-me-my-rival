// SHOW ME MY RIVAL 2.0 - THE SMITH (smith), the Rival of the Kiln, on the first game's body rig (v2/show/art/rig7.js, ART7.md "Bodies").
// Burnt stone with iron riveted over it, an oven where the chest was, a flue on the hump, a leather apron, a torn red scarf, and a hammer whose head is as
// big as his chest. The mask is small and blank: it hangs on him, there is nobody behind it.
// The fire (oven, flue, cracks, the hot face of the hammer) answers how fast the hammer goes. It has flat tones and hard edges, no glow.
// His own clips besides the shared ones: smithHeavy (the overhead blow, contact frame 5), smithWalk (24 units a second), smithRun (100 units a second), smithLift (he hauls the hammer out of the floor).
//   R.Art.smith7 = { rim: -1 the fire is behind him | 1 before him | 0 none, heat: 0..1 what the fire has at least }.  R.Art.smithHead7(a) -> [x, y up] of the hammer's head as drawn, from his feet, x ahead
// Poses are in game units (scale 1). u: [1 both hands on the shaft, how far the far hand is from the near one towards the head, 1 the hammer goes behind the body, 1 the butt stands on the floor]
(function (R) {
  'use strict';
  if (!R.Rig7) return;
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180;
  // His colours and no more
  var INK = P7.night[0], N1 = P7.night[1], S1 = P7.stone[1], S2 = P7.stone[2], S3 = P7.stone[3], I0 = P7.steel[0], I1 = P7.steel[1], I2 = P7.steel[2], I3 = P7.steel[3], E0 = P7.ember[0], E1 = P7.ember[1], E2 = P7.ember[2], E3 = P7.ember[3], E4 = P7.ember[4];
  var R0 = P7.cloth[1], R1 = P7.cloth[2], R2 = P7.cloth[3], R3 = P7.cloth[4], L0 = P7.wood[0], L1 = P7.wood[1], L2 = P7.wood[2], L3 = P7.wood[3], WHITE = P7.bone[5], SHADE = P7.bone[3];
  var OPT = R.Art.smith7 = { rim: -1, heat: 0 };

  // ---------------------------------------------------------------- the fire: what it has now, 0.2 .. 1, and its clock
  var HEAT = 0.3, FT = 0, SIDE = 1, RAW = NaN, LEN = NaN, HOT = { strike: 1, smithHeavy: 1, slash2: 0.9, thrust: 0.8, feint: 0.7, clash: 0.8, lock: 0.8, spin: 0.8, tell_S: 0.55, tell_G: 0.35, tell_F: 0.2, death: 0.05, victory: 0.6, smithLift: 0.5, stagger: 0.2, hit: 0.5, launch: 0.4, kneel: 0.2 };
  var FW = 1, FH = 1, TG = [0, 0, 0, 0, 0, 0];
  function tongues(w, h, heat, ph) {                          // three of them: each has a place, and a height that goes up slowly and falls quickly
    var i, k; FW = w; FH = h; for (i = 0; i < 3; i++) { k = FT * (1.7 + i * 0.37 + heat * 1.3) + ph + i * 0.43; k -= M.floor(k); TG[i * 2] = (i - 1) * w * 0.58 + M.sin(FT * (5 + i) + i * 2 + ph) * w * 0.16; TG[i * 2 + 1] = M.min(1, heat * 6) * h * (0.42 + heat * 0.42) * (0.5 + 0.62 * (k < 0.7 ? k / 0.7 : (1 - k) / 0.3)) * (i === 1 ? 1.25 : 0.95); }
  }
  function flame(x, y) {                                      // y from the bed of the fire
    var i, t = 0, q, w = FW * 0.62; for (i = 0; i < 3; i++) { q = 1 - M.abs(x - TG[i * 2] - M.sin(FT * 9 + y * 0.5 + i) * 0.5) / w; if (q > 0) { q = TG[i * 2 + 1] * (q > 0.6 ? 1 : 0.35 + q * 1.08); if (q > t) t = q; } }
    t = y / (t + 0.01); return t < 0.44 ? E4 : t < 0.74 ? E3 : t < 1 ? E2 : 0;
  }

  // ---------------------------------------------------------------- the body: his own frame, y up from the hip along the spine, x ahead
  function warm() { return HEAT > 0.5 ? E3 : HEAT > 0.1 ? E2 : E0; }
  var TX = 0, TY = 0, TA = 0, TW = 1, TB = false, OX = 0, OW = 1;
  function frame(K) {
    var dx = K.neck[0] - K.hip[0], dy = K.neck[1] - K.hip[1], f = 14 * K.sin, d = 10 * K.cos;
    TX = K.hip[0]; TY = K.hip[1]; TA = M.atan2(dy, dx) / RAD - 90; TW = M.sqrt(f * f + d * d) / 12.9; TB = K.sin < 0.12; OX = K.cos * 7.6; OW = M.max(0.3, M.min(1, K.sin * 1.12)); SIDE = K.cos < 0 ? -1 : 1;
  }
  function at(x, y, o) { var c = M.cos(TA * RAD), s = M.sin(TA * RAD); o[0] = TX + x * c - y * s; o[1] = TY + x * s + y * c; return o; }
  var Q0 = [0, 0], Q1 = [0, 0];
  function crack(l, c, dx, k) { for (var i = 0; i + 3 < l.length; i += 2) { at((l[i] + dx) * k, l[i + 1], Q0); at((l[i + 2] + dx) * k, l[i + 3], Q1); C.line(Q0[0], Q0[1], Q1[0], Q1[1], c, 1); } }
  // one lump of burnt stone: narrow at the hip, all of it in the shoulders, the hump behind higher than the head
  var LUMP = [-6.6, -3, 6.6, -3, 8.4, 3, 11.4, 9, 12.4, 16, 10, 21.6, 5, 24, 1, 26.6, -4, 30, -9.6, 29, -13, 23.6, -13.6, 16, -11.4, 8.4, -8.2, 3];
  function lumpSh(x, y) {
    if (y > 25.6 - x * 0.18 && x > -10.4) return S3; if (x > 9 && y > 12) return S3;
    if (x < -8.6 - (y - 14) * 0.12 && y < 25 || y < 4.6 + x * 0.25) return S1;
    return S2;
  }
  // iron over it: a belly band and the plate that holds the oven
  var BAND = [-9.6, 5.8, -8.4, 1.4, 8.4, 1.4, 9.8, 5.8], PLATE = [-8.4, -7.6, 8.4, -7.6, 9.2, -4, 9.2, 5, 6.4, 9, -6.4, 9, -9.2, 5, -9.2, -4];
  function bandSh(x, y) { return y > 4.6 ? I2 : x < -5 ? I0 : I1; }
  function plateSh(x, y) { return y > 7.6 ? I3 : x < -6.8 || y < -6 ? I0 : I1; }
  // the mouth of the oven, an arch, and the grate before it
  var ARCH = [-5.8, -5.4, 5.8, -5.4, 5.8, 1.6, 4, 5, 1.6, 6.2, -1.6, 6.2, -4, 5, -5.8, 1.6];
  function archSh(x, y) { return flame(x, y + 5.4) || (HEAT > 0.6 ? E1 : HEAT < 0.1 ? INK : E0); }
  function oven(K) {
    var x, y, i, a = TA, k = OW, c = M.cos(a * RAD), s = M.sin(a * RAD); at(OX, 13.4, Q0); x = Q0[0]; y = Q0[1];
    C.next(); C.poly(PLATE, plateSh, x, y, a, k); tongues(5.8, 11.4, HEAT, 0); C.next(); C.poly(ARCH, archSh, x, y, a, k);
    for (i = -1; i < 2; i++) C.line(x + (i * 3.1 * k) * c + 5.4 * s, y + (i * 3.1 * k) * s - 5.4 * c, x + (i * 3.1 * k) * c - (i ? 4.8 : 6) * s, y + (i * 3.1 * k) * s + (i ? 4.8 : 6) * c, I0, 1);
    C.line(x - 5.4 * k * c + 1.2 * s, y - 5.4 * k * s - 1.2 * c, x + 5.4 * k * c + 1.2 * s, y + 5.4 * k * s - 1.2 * c, I0, 1);
    for (i = 0; i < 4; i++) rivet(x, y, (i & 1 ? 7.4 : -7.4) * k, i < 2 ? 5 : -5.6, c, s, I3);
  }
  function rivet(x, y, u, v, c, s, col) { C.px(x + u * c - v * s, y + u * s + v * c, col); }
  var LICK = [-4.4, 0, 4.4, 0, 4.4, 14, -4.4, 14];
  function lickSh(x, y) { return flame(x, y + 1); }
  // the flue: a bent iron pipe on the hump, and its own small flame
  var PIPE = [-2.6, 0, 2.6, 0, 2.6, 5, 3.4, 5, 3.4, 7.4, -3.4, 7.4, -3.4, 5, -2.6, 5];
  function pipeSh(x, y) { return y > 5 ? x > 0.6 ? I3 : I2 : x > 0.6 ? I2 : I1; }
  function flue(K) {
    var a; at(-6.6 * TW * SIDE, 27, Q0); a = TA * 0.6 + 14 * SIDE; tongues(2.4, 3.4 + HEAT * 11, HEAT, 0.6);
    C.next(); C.poly(LICK, lickSh, Q0[0] - M.sin(a * RAD) * 7, Q0[1] + M.cos(a * RAD) * 7, a * 0.5 + M.max(-50, M.min(50, K.vx * 0.16)), 0.7); C.next(); C.poly(PIPE, pipeSh, Q0[0], Q0[1], a);
  }
  var CR1 = [-9.6, 26, -7.4, 21.6, -9.4, 17.6, -7.4, 13.6, -9.2, 9.4], CR2 = [-7.4, 21.6, -3.6, 23.4, -2, 27], CR3 = [9.4, 20, 10.6, 15.4, 8.6, 11.4], BK1 = [6, 25, 2, 19, 5, 14, -1, 8, 1, 4], BK2 = [2, 19, -5, 17.6, -8, 12], BK3 = [5, 14, 10, 12.4];
  function torso(K) {
    C.next(); C.poly(LUMP, lumpSh, TX, TY, TA, TW * SIDE);
    var c = HEAT > 0.62 ? E4 : HEAT > 0.34 ? E3 : HEAT > 0.1 ? E2 : E0;
    if (TB) { crack(BK1, c, 0, 1); crack(BK2, warm(), 0, 1); crack(BK3, E2, 0, 1); C.next(); C.poly(BAND, bandSh, TX, TY, TA, TW * SIDE); return; }
    crack(CR1, c, 0, TW * SIDE); crack(CR2, warm(), 0, TW * SIDE);
    C.next(); C.poly(BAND, bandSh, TX, TY, TA, TW * SIDE); oven(K); crack(CR3, c, 1, TW * SIDE);
  }

  // ---------------------------------------------------------------- iron on the arms. The near gauntlet is a bucket, the far one is only a cuff
  var stoneN = mat([S1, S2, S3], 0, 3), stoneF = mat([INK, S1, S2], 0, 3), greave = mat([I0, I1, I1], 0, 3), greaveF = mat([INK, I0, I0], 0, 3), fist = mat([I0, I1, I2], 0, 3), fistF = mat([I0, I0, I1], 0, 3);
  var PAUL = [-8.6, -3.4, -8, 1.6, -5, 5.4, 0, 6.8, 5, 5.4, 8, 1.6, 8.6, -3.4, 4, -5.2, -4, -5.2], PFAR = false, UP = 1;
  function paulSh(x, y) { if (PFAR) return y > 4 ? I2 : y < -2.6 || x < -2 ? I0 : I1; return y > 5.3 && x > -4 ? I3 : y > 2.2 - M.abs(x - 1.5) * 0.12 ? I2 : y < -3.2 ? I2 : y < -2.2 ? I0 : x < -5 ? I0 : I1; }
  function paul(K, far) {
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, a = C.near(-90, M.atan2(e[1] - s[1], e[0] - s[0]) / RAD), c, n, k = far ? 0.8 : 1; a = C.step(TA * 0.6 + M.max(-50, M.min(70, a)) * 0.45, 6); c = M.cos(a * RAD); n = M.sin(a * RAD); PFAR = far;
    C.next(); C.poly(PAUL, paulSh, s[0] - n, s[1] + 1, a, k, k); rivet(s[0] - n, s[1] + 1, -5.4 * k, -1 * k, c, n, far ? I2 : I3); rivet(s[0] - n, s[1] + 1, 5.4 * k, -1 * k, c, n, far ? I2 : I3); if (!far) rivet(s[0] - n, s[1] + 1, 0, -1, c, n, I3);
  }
  var BIG = [-13.4, -5, -11, -5.8, -4, -4.4, -2.4, -4.4, -2.4, 4.4, -4, 4.4, -11, 5.8, -13.4, 5], SMALL = [-11.6, -3.6, -10, -4.4, -2, -3.2, -2, 3.2, -10, 4.4, -11.6, 3.6];
  function bigSh(x, y) { y *= UP; return x < -11.4 ? y > 1 ? I3 : I2 : x < -10.2 || x > -5.4 && x < -4.2 ? I0 : y > 2.4 ? I2 : y < -2.2 ? I0 : I1; }
  function smallSh(x, y) { y *= UP; return x < -9.4 ? I1 : y > 1.8 ? I1 : I0; }
  function arm(K, far, what) {                               // 1 the upper arm, 2 forearm and hand, 3 only the hand
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, h = far ? K.handF : K.hand, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1, a = M.atan2(dy, dx) / RAD; dx /= L; dy /= L;
    if (what === 1) { C.next(); C.cap(s[0], s[1], far ? 4.6 : 5.2, e[0], e[1], far ? 3.6 : 4.4, far ? stoneF : stoneN); if (!far) { C.line(s[0] + (e[0] - s[0]) * 0.45 - 1.4, s[1] + (e[1] - s[1]) * 0.45, s[0] + (e[0] - s[0]) * 0.75 + 1, s[1] + (e[1] - s[1]) * 0.75, warm(), 1); } return; }
    if (what === 2) { UP = M.cos(a * RAD) >= 0 ? 1 : -1; C.next(); if (far) C.poly(SMALL, smallSh, h[0], h[1], a); else { C.poly(BIG, bigSh, h[0], h[1], a); rivet(h[0], h[1], -8.4, 1.6, dx, dy, I0); } }
    if (what === 2 && K.fg > (far ? 0.5 : 1.5)) { C.hand(h[0], h[1], a, far ? fistF : fist, true, 0); return; }
    C.next(); C.cap(h[0], h[1], far ? 3 : 3.6, h[0] + dx, h[1] + dy, far ? 2.8 : 3.4, far ? fistF : fist);
  }

  // ---------------------------------------------------------------- the hammer. x along the shaft from the middle of the head, y across it; the hot face is at -y, the side that leads when it comes down
  var HEADP = [-6.6, -9.6, -5, -11.4, 5, -11.4, 6.6, -9.6, 6.6, 8.6, 4.6, 10.6, -4.6, 10.6, -6.6, 8.6], HL = 27, HT = 6.6, HW = 11, SHAFT = 36, HA = 0, HX = 0, HY = 0, GX = 0, GY = 0, BUTT = 0, LU = 0, LV = 1, FLAT = 0;
  function headSh(x, y) {
    if (y < -9.8) return HEAT > 0.45 ? E4 : E3; if (y < -7.6) return HEAT > 0.45 ? E3 : E2; if (y < -5.8) return E1; if (y < -4.6) return INK;
    if (LU > 0.4 && x > 4.4 || LU < -0.4 && x < -4.4 || LV > 0.4 && y > 8.4) return I3;
    if (y > 5 && y < 6.4) return I0;
    if (LU > 0.4 && x < -3.4 || LU < -0.4 && x > 3.4 || LV < -0.4 && y > 7.4) return I0;
    return I1;
  }
  var LEAN = { kneel: 1, death: 1, stagger: 1, rise: 1, land: 1, crouchland: 1 };
  function setHammer(K) {                                    // where it is now: the angle as it was posed, not as a blade would lie; the head never goes through the floor, the hands slide on the shaft instead
    var a = RAW === RAW ? RAW : K.s, L = RAW === RAW ? LEN * HL : K.L, c, s, e, n, q; RAW = NaN; a = C.near(0, a); GX = K.grip[0]; GY = K.grip[1];
    a = C.step(a, 3); for (n = 0; n < 40; n++) { c = M.cos(a * RAD); s = M.sin(a * RAD); q = C.near(-90, a); FLAT = 0; e = M.abs(s) * HT + M.abs(c) * HW; if (q > -17 && q < 17 && LEAN[K.clip]) { FLAT = 1; e = HT; } else if (a > -19 && a < 19 && GY < 24) { FLAT = 2; e = HW - 0.4; } if (GY + s * L >= e - 0.4 || GY < 3) break; if (L > 13 && s < -0.55) L -= 1; else a += c >= 0 ? 2 : -2; }
    HX = GX + c * L; HY = GY + s * L; if (FLAT === 1 && HY < HT + 2.4) HY = HT; else if (FLAT === 2 && HY < HW + 1.2) HY = HW - 0.4; else FLAT = 0; HA = a; if (HY < HT && M.abs(s) < 0.3) HY = HT; BUTT = M.min(10, SHAFT - L); if (K.u[3] > 0.5 && s > 0.3) BUTT = M.max(2, (GY - 0.6) / s);
    if (NOW) { NOW.hx7 = HX; NOW.hy7 = HY; NOW = null; }
  }
  function hammer(K) {
    if (R.Art.smithBare7) return;
    var c = M.cos(HA * RAD), s = M.sin(HA * RAD), b = BUTT, ex, ey, a = FLAT === 1 ? -90 : FLAT ? 0 : HA; ex = GX - c * b; ey = GY - s * b; if (ey < 1.4) { b = M.max(3, s > 0.05 ? (GY - 1.4) / s : b); ex = GX - c * b; ey = M.max(1.4, GY - s * b); }
    C.next(); C.cap(ex, ey, 1.35, HX, HY, 1.35, shaft); C.next(); C.cap(ex, ey, 2, ex + c * 1.4, ey + s * 1.4, 2, greave);
    C.next(); C.cap(HX - c * 9.4, HY - s * 9.4, 2.4, HX - c * 7, HY - s * 7, 2.4, greave);
    LU = M.sin(a * RAD); LV = M.cos(a * RAD); C.next(); C.poly(HEADP, headSh, HX, HY, a); C.px(HX + 1.6 * M.cos(a * RAD), HY + 1.6 * M.sin(a * RAD), I3);
  }
  var shaft = mat([L1, L2, L3], 0, 3);
  function bothHands(K, B) {                                 // the far hand finds the shaft by itself; where it cannot reach, it slides to where it can
    var w = K.u[0], o = K.u[1], c = M.cos(HA * RAD), s = M.sin(HA * RAD), x, y, dx, dy, d, L1_ = B.arm[0], L2_ = B.arm[1], p, h, n, sd, ax = K.shF[0], ay = K.shF[1]; if (w < 0.02) return;
    for (n = 0; n < 24; n++) { x = GX + c * o; y = GY + s * o; dx = x - ax; dy = y - ay; d = M.sqrt(dx * dx + dy * dy); if (d < L1_ + L2_ - 0.4 || M.abs(o) < 1) break; o -= o > 0 ? 1 : -1; if (M.abs(o) < 5 && n > 0) o = o > 0 ? -5 : 5 * 0.2; }
    x = K.handF[0] + (x - K.handF[0]) * w; y = K.handF[1] + (y - K.handF[1]) * w; if (y < 2) y = 2; dx = x - ax; dy = y - ay; d = M.sqrt(dx * dx + dy * dy) || 0.01; if (d > L1_ + L2_) { x = ax + dx / d * (L1_ + L2_); y = ay + dy / d * (L1_ + L2_); d = L1_ + L2_; dx = x - ax; dy = y - ay; }
    p = (d * d + L1_ * L1_ - L2_ * L2_) / (2 * d); h = M.sqrt(M.max(0, L1_ * L1_ - p * p)); K.handF[0] = x; K.handF[1] = y; sd = K.oe7 > 0 ? 1 : -1; K.elF[0] = ax + dx / d * p - sd * dy / d * h; K.elF[1] = ay + dy / d * p + sd * dx / d * h;
  }

  // ---------------------------------------------------------------- the mask: a blank shield of white, one crack in it. The one clean thing on him
  var HALF = [3.3, 3.6, 3.9, 4, 3.8, 3.4, 3, 2.4, 1.7, 0.9], MB = new Uint8Array(24 * 30), COWL = [-5.4, -5, -6, 0, -5, 4.4, -2, 6.8, 2.4, 6.8, 5, 4, 5.4, -1, 3.4, -5.6, 0, -7];
  function cowlSh(x, y) { return y > 5 ? I1 : I0; }
  function ck(x, y, m, w, t) { for (var l = 0; l < t; l++) if (MB[y * w + x + l * m]) MB[y * w + x + l * m] = INK; }
  function face(K) {
    var yaw = C.near(0, 24 + K.look), a = C.step(K.r, 10), D = C.D, s = M.sin(yaw * RAD), r = a * RAD, m = yaw < 0 ? -1 : 1, side = M.abs(yaw) > 62, w = M.round((side ? 6 : 8) * D), h = M.round(12 * D), t = M.max(1, M.round(0.8 * D)), x, y, l, q, c, ox;
    C.next(); C.poly(COWL, cowlSh, K.head[0] - s * 1.2, K.head[1], a, s < 0 ? -1 : 1); if (M.abs(yaw) > 108) return;
    for (y = 0; y < h; y++) { l = HALF[M.min(9, y / h * 10 | 0)] * (side ? 0.75 : 1) * D; for (x = 0; x < w; x++) { q = x + 0.5 - w / 2; if (m < 0) q = -q; MB[y * w + x] = M.abs(q) > l ? 0 : q < -l + t * 1.4 || y >= h - 2 * t ? SHADE : WHITE; } }
    q = M.floor(w / 2 + m * (side ? 1.6 : 2.5) * D); l = h * 0.44; for (y = 0; y < l; y++) { c = y / D; x = q - m * M.round((c < 3 ? c * 0.3 : c < 4 ? 0.9 + (c - 3) * 1.1 : 2 + (c - 4) * 0.2) * D); ck(x, y, m, w, t); }
    ox = 1.6 * s; C.next(); C.stamp(MB, w, h, K.head[0] + ox * M.cos(r), K.head[1] + ox * M.sin(r) - 0.4, a);
  }

  // ---------------------------------------------------------------- cloth: the apron is thick and slow, the scarf is thin and never lies still
  var NOTCH = new Float32Array(65); (function () { var p = [0, 0.02, 0.12, 0.16, 0.2, 0.03, 0.36, 0.0, 0.44, 0.2, 0.52, 0.04, 0.7, 0.0, 0.78, 0.13, 0.86, 0.02, 1, 0.1], i, k = 0, u; for (i = 0; i < 65; i++) { u = i / 64; while (k + 4 < p.length && p[k + 2] < u) k += 2; NOTCH[i] = p[k + 1] + (p[k + 3] - p[k + 1]) * (u - p[k]) / (p[k + 2] - p[k]); } })();
  var APF = C.folds([0, -1, 0.1, 0, 0.22, 1, 0.32, 0, 0.46, -1, 0.54, 0, 0.7, 1, 0.8, 0, 0.92, -1]), LEA = [L0, L1, L2, L3];
  function apronCol(U, V, T, inner) { if (V > 1 - NOTCH[U * 64 | 0]) return 0; if (inner) return L0; if (V < 0.1) return I2; if (V > 0.88 - NOTCH[U * 64 | 0]) return L1; var t = 2 + (V > 0.14 ? APF(U) : 0); return LEA[t > 3 ? 3 : t]; }
  function scarfCol(U, V, T, inner) { if (V > 0.8 && (U < 0.42 ? V > 0.88 : U > 0.6 ? V > 0.96 : true)) return 0; if (V > 0.46 && V < 0.54 && U < 0.3) return 0; return inner ? R0 : U > 0.6 ? R3 : U > 0.24 ? R2 : R1; }
  function scarfW(v) { return v < 0.12 ? 4.4 : 6.2 - 1.6 * v; }
  function scarfAt(K, o) { at(-9 * SIDE * TW, 25, o); o[2] = 2; }
  function scarfAt2(K, o) { at(-4.4 * SIDE * TW, 22.6, o); o[2] = 4; }
  var WRAP = [-7.6, 0.6, -6.6, 3.4, -2, 3.2, 3, 1.8, 6.6, 1.4, 7.6, -1, 5.4, -3.6, 0.6, -4.6, -4, -3.4];
  function wrapSh(x, y) { return y > 1.6 - x * 0.1 ? R3 : y < -2 ? R1 : x > -3 && x < -1.6 ? R1 : R2; }
  function wrapped(K) { C.next(); C.poly(WRAP, wrapSh, K.neck[0] + K.F[0] * 1.2 * SIDE - K.U[0] * 1, K.neck[1] + K.F[1] * 1.2 - K.U[1] * 1, C.step(TA, 6), SIDE); }

  // ================================================================ how he moves. h hip, n neck, a the hand on the shaft, s where the head of the hammer lies from it, l 20 = 27 units
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  var over = {}, two = { u: [1, 7], of: 1, e: -1, oe: -1 };
  function p(h, n, f, g, a, s, o) { return mix(mix(two, { h: h, n: n, f: f, g: g, a: a, s: s }), o || null); }
  // The first game's movements, for the clips he has no version of: same angles, his own bones. The torso is twice as long, the arms too, the head hangs forward
  function own(q) {
    var r = mix(q, null), hx = q.h[0] * 1.3, hy = M.max(5, q.h[1] * 1.34), dx = q.n[0] - q.h[0], dy = q.n[1] - q.h[1], L = M.sqrt(dx * dx + dy * dy) || 1, N; dx = dx / L * 0.94 + dy / L * 0.2; dy = dy / L * 0.94 - dx * 0.1; N = [hx + dx * 21, M.max(7, hy + dy * 21)];
    function lim(v) { return [N[0] + (v[0] - q.n[0]) * 1.8, M.max(2.6, N[1] + (v[1] - q.n[1]) * 1.75)]; }
    r.h = [hx, hy]; r.n = N; r.b = (q.b || 0) * 0.6; r.f = [q.f[0] * 1.35, q.f[1] * 1.3]; r.g = [q.g[0] * 1.35, q.g[1] * 1.3]; r.a = lim(q.a); r.o = q.o ? lim(q.o) : [r.a[0], r.a[1]]; if (q.w) r.w = lim(q.w); if (q.q) r.q = [q.q[0], q.q[1]]; if (q.r === undefined && q.v) r.r = q.v === 'tiltF' ? -11 : 9;
    r.u = q.o && !(q.of && q.o[1] < q.a[1] + 6 && M.abs(q.o[0] - q.a[0]) < 5) ? [0, 6] : [1, 6]; r.gl = 0; return r;
  }
  (function () { var k; for (k in G.POSE.rival) over[k] = G.POSE.rival[k].map(own); })();

  // standing: bent under it, the shaft over his near shoulder, the head of the hammer behind his back, the other fist hanging. So the oven is open to you
  var ST0 = p([-2, 21], [3, 41], [10.6, 0], [-10.6, 0], [-10, 28], 126, { e: -1, u: [0, 6, 1], o: [18.4, 23], oe: -1, of: 1, y: 2, r: -4 });
  over.idle = [ST0];
  // S: it falls off his shoulder, he stoops after it, it scrapes the floor behind him, and then all of him hauls it up
  over.tell_S = [
    p([-1, 18.6], [3, 38], [11, 0], [-11, 0], [-12, 25], 172, { u: [0.3, 5, 1], o: [10, 24], e: -1, r: -8, y: 6 }),
    p([2, 16], [8, 33.6], [12.6, 0], [-12, 0], [-9, 19], 212, { u: [1, 5], e: 1, r: -14, y: 14 }),
    p([-3, 20.4], [-3, 41.4], [13, 0], [-12, 0], [-12, 44], 158, { oe: 1, u: [1, -6, 1], e: 1, b: 1, r: 4, y: 8 }),
    p([-3.6, 19.6], [-5, 40.2], [13, 0], [-12, 0], [-11, 47], 128, { oe: 1, u: [1, -6, 1], e: 1, b: 1.6, r: 6, y: 4 }),
    p([-3.6, 18.8], [-4.6, 39.2], [13, 0], [-12, 0], [-11.4, 45.4], 133, { oe: 1, u: [1, -6, 1], e: 1, b: 1.4, r: 3, y: 4 })];
  // G: the head of the hammer upright before him like a door, the shaft straight back through both hands
  over.tell_G = [
    p([-3, 20], [1, 40], [10, 0], [-11, 0], [1, 31], 84, { u: [0.6, 8], o: [14, 30], oe: -1, r: -2 }),
    p([-3, 15], [2, 34], [13, 0], [-14, 0], [4.6, 23], 4, { oe: -1, u: [1, 11], r: -6 }),
    p([-2, 12.6], [3.6, 31.4], [15, 0], [-15.6, 0], [5.6, 18.6], 0, { oe: -1, u: [1, 11], r: -10 }),
    p([-2.6, 13.4], [2.8, 32.4], [15, 0], [-15.6, 0], [4.8, 19.8], 0, { oe: -1, u: [1, 11], r: -7 }),
    p([-2.4, 12.8], [3.2, 31.6], [15, 0], [-15.6, 0], [5.2, 19], 0, { oe: -1, u: [1, 11], r: -9 })];
  // F: turned away, the head of it hidden behind all that back. Only the butt looks at you
  over.tell_F = [
    p([-3, 20], [1, 39.6], [10, 0], [-10, 0], [-7, 25], 158, { y: 40, t: -26, u: [0.3, -6, 1], o: [10, 24] }),
    p([-3, 18], [1, 37], [12, 0], [-10, 0], [2, 20], 186, { y: 90, t: -70, l: 13, sb: 1, u: [1, -6], r: -4 }),
    p([-3, 16.4], [0, 35], [14, 0], [-10, 0], [8, 21], 196, { y: 128, t: -100, l: 9.6, sb: 1, u: [1, -6], oe: -1, r: -10 }),
    p([-3, 17.2], [0.6, 36.2], [14, 0], [-10, 0], [8, 22], 194, { y: 122, t: -96, l: 9.6, sb: 1, u: [1, -6], oe: -1, r: -7 }),
    p([-3, 16.6], [0.2, 35.4], [14, 0], [-10, 0], [8, 21.2], 195, { y: 124, t: -98, l: 9.6, sb: 1, u: [1, -6], oe: -1, r: -9 })];
  over.strike = [
    p([-4, 19], [-6, 39.6], [13, 0], [-12, 0], [-12, 46.4], 138, { oe: 1, u: [1, -6, 1], e: 1, b: 1.8, r: 6 }),
    p([-1, 19.4], [-2.6, 40.4], [14, 1.1], [-12, 0], [-7, 50], 146, { oe: 1, u: [1, -6, 1], e: 1, b: 2, r: 4 }),
    p([2.6, 18.6], [6, 38.8], [16, 0], [-13, 0], [10, 48], 78, { u: [1, 5], e: 1, b: 0.4, r: -2 }),
    p([4.4, 15.4], [12, 33.4], [16, 0], [-14.6, 0], [23, 27.6], -12, { oe: -1, u: [1, 6], b: -1.4, r: -12 }),
    p([4, 13.4], [13, 29], [16, 0], [-14, 0], [21, 19], -30, { oe: -1, u: [1, 7], b: -2, r: -18 })];
  // over his head and into the floor. 0 sinks 1 drags 2 hauls 3 stands on his toes with it 4 it goes before he does 5 THE FLOOR 6 jolted 7 stuck 8 torn loose
  over.smithHeavy = [
    p([-4, 16], [2, 34.6], [11, 0], [-12, 0], [-3, 20], -140, { u: [1, 6], r: -12, y: 12 }),
    p([-3, 13.6], [5, 31], [13, 0], [-12, 0], [-11, 19], -168, { u: [1, 5], e: 1, r: -16, y: 18 }),
    p([-2, 19], [-3, 39.6], [13, 0], [-10, 0], [-12, 43], 168, { oe: 1, u: [1, -6, 1], e: 1, b: 1.6, r: 4, y: 6 }),
    p([0, 23], [-2, 44], [12, 0], [-7, 1.1], [-5, 62], 124, { oe: 1, u: [1, -6, 1], e: 1, b: 2.2, r: 14 }),
    p([4, 21], [8, 41], [16, 0], [-10, 1.1], [14, 54], 62, { u: [1, -6], e: 1, oe: 1, b: 0.4, r: 0 }),
    p([6, 12.4], [16.6, 27], [18, 0], [-14, 0], [24, 17], -14, { oe: -1, u: [1, 6], b: -2.4, r: -22 }),
    p([4.6, 14.4], [14, 30.6], [18, 0], [-14, 0], [22, 20], -18, { oe: -1, u: [1, 6], b: -1.4, r: -12 }),
    p([5, 12.6], [15, 28], [18, 0], [-14, 0], [23, 17.6], -15, { oe: -1, u: [1, 6], b: -2, r: -18 }),
    p([-4, 18], [-2, 38.4], [15, 0], [-13, 0], [12, 34], 52, { u: [1, 6], b: 1.2, r: 4 })];
  over.smithLift = [
    p([5, 12.6], [15, 28], [18, 0], [-14, 0], [23, 17.6], -15, { oe: -1, u: [1, 6], b: -2, r: -18 }),
    p([-5, 14], [3, 32], [16, 0], [-15, 0], [18, 17], -16, { oe: -1, u: [1, 8], b: -1, r: -14 }),
    p([-6, 18], [-4, 38.6], [14, 0], [-13, 0], [13, 30], 34, { u: [1, 8], b: 1, r: 4 }),
    p([-3, 20], [0, 40], [11, 0], [-11, 0], [0, 36], 104, { u: [0.4, 6], o: [14, 30], r: 0 })];
  over.guard = [
    p([-3, 18], [1, 37.6], [11, 0], [-12, 0], [6, 26], 44, { oe: -1, u: [1, 10] }),
    p([-3.6, 15], [0.6, 34.4], [14, 0], [-15, 0], [4, 22], 2, { oe: -1, u: [1, 12], b: 0.4, r: -2 }),
    p([-1, 13.4], [6, 32], [15.6, 0], [-16, 0], [9, 20.6], 0, { oe: -1, u: [1, 12], b: -0.8, r: -12 }),
    p([-3, 17], [1.4, 36.6], [13, 0], [-13, 0], [8, 22], -30, { oe: -1, u: [1, 10], r: -6 })];
  // a poke with the butt that means nothing, round behind his back, and the head comes up from below
  over.feint = [
    p([-1, 18], [4, 37], [12, 0], [-11, 0], [14, 28], 186, { l: 11, u: [1, -8], y: 30, t: -18, r: -6 }),
    p([2, 16], [6, 35], [14, 0], [-11, 0], [6, 25], 200, { l: 14, u: [1, -7], y: 40, t: -30, r: -8 }),
    p([2, 14], [4, 32.4], [15, 0], [-12, 0], [-9, 19], 204, { u: [1, 5], e: 1, y: 20, t: -10, r: -14 }),
    p([3, 13.4], [8, 31], [16, 0], [-13, 0], [2, 20], -104, { l: 15, u: [1, 6], y: 6, r: -14 }),
    p([4, 16.6], [8.4, 36.4], [17, 0], [-14, 0], [20, 26], 12, { u: [1, 6], b: 0.6, r: 2 }),
    p([2, 18.4], [2, 39], [15, 0], [-12, 0], [18, 31], 46, { u: [1, 6], b: 1.6, r: 8 })];
  over.clash = [
    p([1, 17], [8, 35.4], [14, 0], [-14, 0], [16, 29], 28, { u: [1, 9], r: -8 }), p([2, 16], [9.6, 34], [14, 0], [-15, 0], [18, 29], 36, { u: [1, 9], b: -1, r: -12 }),
    p([0, 17], [6, 36], [13, 0], [-14, 0], [15, 30], 38, { u: [1, 9], r: -6 }), p([-3, 19], [0, 39], [11, 0], [-12, 0], [11, 28], 16, { u: [1, 8] })];
  over.lock = [p([-1, 16], [6.6, 34.4], [12, 0], [-17, 0], [16, 28], 40, { u: [1, 9], b: -0.6, r: -10 }), p([0.4, 15.6], [8, 33.6], [12, 0], [-17, 0], [17.4, 28.6], 44, { u: [1, 9], b: -1, r: -14 })];
  over.parry = [p([-4, 18], [-6, 38], [12, 0], [-14, 0], [4, 36], 20, { u: [1, 9], b: 1, r: 6 }), p([-6, 17], [-9, 36.6], [11, 0], [-15, 0], [0, 35], 34, { u: [1, 9], b: 1.4, r: 8 }), p([-4, 19], [-1, 39], [11, 0], [-12, 0], [10, 29], -10, { u: [1, 8] })];
  // struck: the stone hardly gives, the head of the hammer keeps him on his feet
  over.hit = [
    p([-1, 18], [-7, 37.4], [10, 0], [-12, 0], [-14, 32], 146, { e: -1, u: [0, 6, 1], o: [12, 44], oe: 1, fg: 1, b: 2.4, r: 26, q: [-1.6, 0] }), p([-3.6, 17], [-9, 35.6], [10, 1], [-13, 0], [-17, 29], 158, { e: -1, u: [0, 6, 1], o: [9, 40], oe: 1, fg: 1, b: 2.6, r: 16, q: [-1, 0] }), p([-4, 18], [2, 36], [10, 0], [-12, 0], [-11, 24], 138, { e: -1, u: [0, 6, 1], o: [14, 21], oe: -1, b: -1.4, r: -16 })];
  over.stagger = [
    p([-1, 18], [-8, 37], [11, 0], [-11, 0], [-12, 38], 112, { u: [0, 6, 1], o: [10, 44], fg: 1, b: 2.8, r: 24 }), p([-4, 17], [-11, 35], [12, 2.6], [-14, 0], [-19, 36], 140, { u: [0, 6, 1], e: 1, o: [6, 42], fg: 1, b: 3, r: 20 }),
    p([-6, 15.6], [-6, 35], [8, 0], [-16, 0], [-14, 24], 206, { u: [0, 6], o: [10, 26], fg: 1, r: 4 }), p([-5, 13], [1, 31], [10, 0], [-15, 0], [6, 22], -108, { u: [0.6, 5], o: [12, 17], b: -1.6, r: -16 }),
    p([-6, 9.6], [2, 28], [11, 0], [-14, 0], [-9, 6], -87, { w: [25, 20.6], u: [1, 1], b: -2, r: -24 }), p([-6, 10.6], [1.2, 29.8], [11, 0], [-14, 0], [-9, 6], -87, { w: [25, 20.6], u: [1, 1], b: -1.6, r: -12 }), p([-6, 9.2], [2.8, 27], [11, 0], [-14, 0], [-9, 6], -87, { w: [25, 20.6], u: [1, 1], b: -2.4, r: -28 })];
  over.kneel = [p([-6, 9.6], [2, 28], [11, 0], [-14, 0], [-9, 6], -87, { w: [25, 20.6], u: [1, 1], b: -2, r: -20 }), p([-6, 10.4], [1.4, 29.6], [11, 0], [-14, 0], [-9, 6], -87, { w: [25, 20.6], u: [1, 1], b: -1.6, r: -12 })];
  over.rise = [p([-6, 9.6], [2, 28], [11, 0], [-14, 0], [-9, 6], -87, { w: [25, 20.6], u: [1, 1], b: -2, r: -20 }), p([-1, 12.4], [7, 30], [11, 0], [-12, 0], [22, 18], -88, { u: [1, -5], b: -2, r: -14 }), p([-1.4, 17.4], [5, 36.4], [10, 0], [-11, 0], [14, 30], 22, { b: -1, r: -8 }), ST0];
  over.land = [
    p([-2, 9.4], [6, 25], [14, 0], [-15, 0], [18, 19], -40, { u: [1, 7], b: -3, r: -24 }), p([-3, 11], [5, 28], [14, 0], [-15, 0], [18, 20], -60, { u: [1, 7], b: -2, r: -18 }), p([-3, 17], [3, 36.4], [11, 0], [-12, 0], [14, 27], -10, { u: [1, 7], r: -8 })];
  over.crouchland = [over.fall[0], over.land[0], p([-3, 8], [6, 23], [14, 0], [-15, 0], [18, 17], -50, { u: [1, 7], b: -3, r: -30 }), p([-3, 9], [5, 25], [14, 0], [-15, 0], [18, 18], -60, { u: [1, 7], b: -2.6, r: -26 }), p([-3, 10], [4, 27.6], [14, 0], [-15, 0], [17, 19], -66, { u: [1, 7], b: -1, r: 6 })];
  over.launch = [
    p([-4, 20], [4, 34], [12, 6], [6, 3], [-4, 34], 128, { u: [0, 6], o: [18, 30], fg: 1, b: -3, r: -34 }),
    p([-3, 24], [-14, 38], [12, 16], [7, 11], [-8, 48], 118, { u: [0, 6], o: [4, 46], fg: 1, oe: 1, b: 2.4, r: 30 }), p([0, 25], [-18, 32], [18, 26], [13, 19], [-16, 48], 112, { u: [0, 6], e: 1, o: [-4, 50], fg: 1, oe: 1, b: 3, r: 58 }),
    p([2, 23], [-18, 24], [22, 28], [16, 24], [-22, 42], 112, { u: [0, 6], e: 1, o: [-12, 44], fg: 1, oe: 1, b: 2.4, r: 78 }), p([2, 17], [-18, 15], [22, 24], [17, 21], [-28, 32], 118, { u: [0, 6], e: 1, o: [-18, 32], fg: 1, oe: 1, b: 1.4, r: 88 })];
  // down like a wall: the back first, a bounce, over on to the arms
  over.tumble = [
    p([3, 11], [-17, 11], [20, 20], [14, 18], [-32, 20], 150, { u: [0, 6], e: 1, o: [-20, 26], fg: 1, oe: 1, r: 84 }), p([1, 15], [-17, 15], [15, 14], [9, 18], [-34, 16], 172, { u: [0, 6], e: 1, o: [-22, 20], fg: 1, oe: 1, b: 2, r: 86 }),
    p([-2, 11], [-20, 13], [14, 3], [8, 6], [-34, 11], 180, { u: [0, 6], e: 1, o: [-10, 9], fg: 1, r: 70 }), p([-6, 9.6], [-8, 27], [10, 0], [-14, 0], [-16, 16], 200, { u: [0, 6], o: [6, 8], of: 1, r: -8 }), p([-5, 9.4], [3, 25.4], [11, 0], [-14, 0], [6, 20], -110, { u: [0.6, 5], o: [11, 12], b: -3, r: -26 })];
  over.slam = [
    p([-1, 13], [-16, 18], [17, 24], [10, 20], [-8, 36], 80, { u: [0, 6], e: 1, o: [2, 34], oe: 1, fg: 1, b: 2, r: 62 }), p([3, 10.6], [-17, 10], [18, 24], [10, 23], [-30, 24], 150, { u: [0, 6], e: 1, o: [-8, 32], oe: 1, fg: 1, r: 90 }),
    p([2, 14.6], [-17, 13], [18, 14], [11, 18], [-32, 16], 172, { u: [0, 6], e: 1, o: [-10, 24], oe: 1, fg: 1, b: 1.6, r: 94 }), p([3, 10.8], [-17, 10], [21, 2], [15, 5], [-34, 11], 180, { u: [0, 6], e: 1, o: [-10, 14], oe: 1, fg: 1, r: 86 }), p([3, 10.4], [-17, 9.6], [21, 0], [14, 0], [-34, 11], 180, { u: [0, 6], e: 1, k: [1, 1], o: [-6, 5], fg: 1, r: 82 })];
  // the fire goes out from the feet up: he stops, sinks against his hammer, the hammer goes, and he comes down on his face like a chimney
  over.death = [
    p([-2, 18], [-8, 36.6], [10, 0], [-12, 0], [-14, 32], 146, { e: -1, u: [0, 6, 1], o: [12, 42], oe: 1, fg: 1, b: 2.6, r: 26 }), p([-4, 17], [-7, 36], [10, 0], [-13, 0], [-16, 24], 186, { u: [0, 6], o: [10, 30], fg: 1, b: 1.4, r: 10 }), p([-4, 15], [2, 33.6], [10, 0], [-13, 0], [2, 20], -120, { u: [0.5, 6], o: [12, 24], b: -1, r: -10 }),
    p([-6, 10], [1.6, 28.6], [10, 0], [-14, 0], [-9, 6], -87, { w: [25, 20.6], u: [1, 1], b: -1.6, r: -16 }), p([-6, 9.4], [2.4, 27.4], [10, 0], [-14, 0], [-9, 6], -87, { w: [25, 20.6], u: [1, 1], b: -2.2, r: -26 }), p([-6, 9.8], [1, 29], [10, 0], [-14, 0], [-9, 6], -87, { w: [25, 20.6], u: [1, 1], b: -1.4, r: 0 }),
    p([-5, 9.4], [4, 25.6], [10, 0], [-14, 0], [-9, 6], -78, { w: [26, 20.6], u: [0.6, 1], o: [16, 14], b: -3, r: -30 }), p([-5, 9.2], [8, 22.6], [10, 0], [-14, 0], [-6, 6], -40, { w: [29, 18], u: [0, 6], o: [18, 8], b: -3, r: -44 }), p([-5, 9], [12, 16], [8, 0], [-15, 0], [-4, 5], -4, { l: 14, w: [35, 11], u: [0, 6], o: [22, 4], b: -2.4, r: -62 }),
    p([-5, 9], [14, 10.4], [6, 0], [-16, 0], [-4, 4], 0, { l: 14, w: [36, 11], u: [0, 6], o: [25, 3], b: -1, r: -26, q: [4, 3.4] }), p([-5, 9.2], [14, 12], [6, 0], [-16, 0], [-4, 4], 0, { l: 14, w: [36, 11], u: [0, 6], o: [25, 3], b: -1.2, r: -20, q: [4, 3.4] }), p([-5, 9], [14, 10.6], [6, 0], [-16, 0], [-4, 4], 0, { l: 14, w: [36, 11], u: [0, 6], o: [25, 3], b: -0.8, r: -28, q: [4, 3] })];
  // walking: the shaft on his shoulder, a foot, the whole weight, the other foot
  function steps(w, up, m) { var L = [], i, k, a, b, q, sg; for (i = 0; i < 6; i++) { k = i % 3; sg = i < 3 ? 1 : -1; a = [w - k * w * 2 / 3, [0.4, 0, 0.6][k]]; b = [[-w, -w * 0.3, w * 0.62][k], [1.4, 1, 0.8][k] * up]; q = m(k, [1, 0.35, -0.6][k] * sg, sg); q.f = i < 3 ? a : b; q.g = i < 3 ? b : a; L.push(q); } return L; }
  over.smithWalk = steps(8.2, 2.2, function (k, s, g) { return p([-1 + g * 0.6, [18.4, 20.4, 21][k]], [3.4 + g, [38, 40.4, 41.2][k]], 0, 0, [-10 - s, [25.4, 27.8, 28.4][k]], 130 + [6, 0, -4][k], { u: [0, 6, 1], e: -1, o: [11 + s * 8, 21 + M.abs(s) * 2], oe: -1, of: 0, y: -8 * s, t: 6 * s, r: [-9, -4, -3][k] }); });
  over.walk = over.smithWalk; over.stalk = steps(7, 2.6, function (k, s) { return p([-2, [16, 17.6, 17.4][k]], [4, [35, 36.8, 36.6][k]], 0, 0, [8, [26, 27.4, 27][k]], -6, { u: [1, 10], y: -4 * s, t: 4 * s, r: -8 }); });
  over.smithRun = steps(12, 7, function (k, s) { return p([0, [16.4, 19.4, 21][k]], [9, [33.4, 36.6, 38.4][k]], 0, 0, [-9 - s * 2, [22, 25, 26][k]], 200 + k * 3, { u: [0, 6], e: 1, o: [14 + s * 5, 27], oe: 1, fg: 1, y: -8 * s, t: 6 * s, r: -12 }); });
  over.sprint = over.smithRun;
  G.clip('smithHeavy', [170, 200, 210, 190, 90, 120, 260, 260, 300], { contact: 5, fast: 0.14, go: [40, 0] });
  G.clip('smithLift', [260, 280, 260, 300], { fast: 0.12, quiet: true });
  G.clip('smithWalk', [228, 228, 228, 228, 228, 228], { loop: true, even: 1, feet: 1, quiet: true, fast: 0.2, go: [24, 0] });
  G.clip('smithRun', [84, 76, 80, 84, 76, 80], { loop: true, even: 1, feet: 1, quiet: true, fast: 0.12, go: [100, 0], wind: -200 });

  // ================================================================ alive: he is never one drawing held
  // Standing he breathes like a bellows, his weight goes from one foot to the other, and now and then he lifts the hammer a hand high and lets it drop
  function stance(P, t, s) {
    var b = 0.5 - 0.5 * M.cos(t * 2.05), w = M.sin(t * 1.02), v = M.sin(t * 1.02 - 0.7), g = (t + 3.2) % 6.4, u = 0, d = 0, k;
    P[0] += 1.7 * w; P[1] += -0.9 * M.abs(w) + 0.5 * b; P[2] += 2.4 * v; P[3] += 1.9 * b - 0.5; P[4] += 1.1 * b - 0.5; P[20] += 3 * b - 4 * v * 0.5; P[11] += 1.4 * v; P[12] += 1.6 * b; P[14] += 4 * v + 3 * b; P[16] += 2 * v - 1; P[17] += 1.6 * b; P[23] += 5 * v; P[33] += 1.2 * M.sin(t * 0.7);
    if (g < 1.5) { u = g < 0.8 ? g / 0.8 : g < 0.95 ? 1 : g < 1.08 ? 1 - (g - 0.95) / 0.13 : 0; k = u * u * (3 - 2 * u); if (g > 1.08) d = M.sin((g - 1.08) / 0.42 * M.PI) * (1.5 - g) * 2.4; P[12] += 5 * k - 1.4 * d; P[11] += 1.4 * k; P[14] -= 14 * k - 5 * d; P[1] += 1.4 * k - 1.2 * d; P[3] += 1.6 * k - 2.6 * d; P[0] -= 1.6 * k; P[2] -= 2 * k; P[20] -= 7 * d; }
    return b * 0.12 + d * 0.5;
  }
  // The stances and their holds are in between at every frame of the screen: the body goes first, the iron comes after it, and in the hold he strains under it
  var ORD = [0, 0, 0.25, 0.25, 0.25, 0, 0, 0, 0, 0, 0, 0.5, 0.5, 0.5, 1, 1, 0.5, 0.5, 0.5, 0.5, 0.25], TP = new Float32Array(37), SELF = { tell_S: 1, tell_G: 1, tell_F: 1, rise: 1, kneel: 1, death: 1 };
  function posed(P, s, a) {
    var d = a.def, L = G.posesOf('smith', a.clip), n = d.n, t = a.t, i, j, u, k, v, q, w, sec = a.seg > 0, hold = 0; if (!L) return;
    if (sec) { n = a.f1 - a.f0 + 1; q = n * t / (a.seg * 1000); i = q | 0; if (i >= n - 1) { i = j = a.f0 + n - 1; u = 0; } else { u = q - i; i += a.f0; j = i + 1; } }
    else { if (t >= d.total) { if (d.loop) t = d.total - (d.tail || d.total) + (t - d.total) % (d.tail || d.total); else t = d.total - 0.01; } for (i = 0; i < n - 1; i++) { if (t < d.dur[i]) break; t -= d.dur[i]; } u = M.min(1, t / d.dur[i]); j = i + 1 < n ? i + 1 : d.loop ? d.loopFrom || 0 : i; }
    for (k = 0; k < 37; k++) { q = ORD[k] || 0; w = (u - q * 0.24) / (1 - 0.24); w = w < 0 ? 0 : w > 1 ? 1 : w; w = w * w * (3 - 2 * w); v = k === 14 || k === 20 ? C.near(L[i][k], L[j][k]) : L[j][k] - L[i][k]; TP[k] = L[i][k] + v * w; }
    if (s.bt < s.bd) { w = s.bt / s.bd; for (k = 0; k < 37; k++) { q = ORD[k] || 0; u = (w - q * 0.2) / 0.8; u = u < 0 ? 0 : u; u = u * u * (3 - 2 * u); v = k === 14 || k === 20 ? C.near(s.Q[k], TP[k]) : TP[k] - s.Q[k]; TP[k] = s.Q[k] + v * u; } }
    for (k = 0; k < 37; k++) P[k] = TP[k]; P[19] = 1;
    if (a.clip === 'death') return; t = s.time; hold = a.clip === 'tell_S' ? 1 : 0.6; P[12] += hold * 0.9 * M.sin(t * 5.1); P[14] += hold * 1.8 * M.sin(t * 5.1 - 0.8); P[3] += 0.8 * M.sin(t * 3.4); P[1] += 0.35 * M.sin(t * 3.4 - 0.5); P[2] += 0.6 * M.sin(t * 2.3);
  }
  function live(P, s, a) {
    var t = s.time, h, dt, q = s.smith || (s.smith = { t: t, heat: 0.3, puff: 0, s: P[14], ft: 0, w: 0 }), base, k; dt = t - q.t; if (!(dt >= 0) || dt > 0.2) dt = 0.016; q.t = t;
    if (s.bt < 0.03 && s.clip === a.clip && !(a.pre > 0)) { if (a.clip === 'idle') s.bd = M.max(s.bd, 0.42); else if (SELF[a.clip]) s.bd = M.max(s.bd, a.clip === 'kneel' ? 0.42 : 0.16); }
    base = HOT[a.clip]; if (base === undefined) base = 0.3;
    if (a.clip === 'idle') { P.set(G.posesOf('smith', 'idle')[0]); h = stance(P, s.it, s); base = 0.26 + h; if (s.bt < s.bd) { k = s.bt / s.bd; k = k * k * (3 - 2 * k); for (h = 0; h < 37; h++) P[h] = s.Q[h] + (h === 14 || h === 20 ? C.near(s.Q[h], P[h]) : P[h] - s.Q[h]) * k; } s.drawn -= 0.03; }
    else if (SELF[a.clip]) { posed(P, s, a); s.drawn -= 0.1; if (a.clip === 'death') base = M.max(0, 0.5 - a.t / a.def.total * 0.8); }
    else { ring(P, a); if (s.slow) s.drawn -= 0.1; }
    k = dt > 0 ? M.abs(C.near(q.s, P[14])) / dt : 0; q.s = P[14]; if (k > 260 && a.clip !== 'death') base = M.max(base, M.min(1, k / 700)); if (a.hurt > 0) base = M.max(base, 0.8);
    base = M.max(base, OPT.heat || 0); q.heat += (base - q.heat) * M.min(1, dt * (base > q.heat ? 16 : 3)); q.ft += dt * (0.75 + q.heat * 0.7); HEAT = q.heat; FT = q.ft; RAW = P[14]; LEN = P[15]; DOWN = a.y > -1; K7 = P[18]; s.rest = 0; NOW = s;
  }
  // after a blow the iron rings on in him, then he heaves once under his own weight
  function ring(P, a) {
    var d = a.def, t, i, e; if (!(d.contact >= 0) || a.seg > 0 || a.pre > 0 && a.t < a.pre) return; t = a.t; for (i = 0; i < d.contact; i++) t -= d.dur[i]; if (t < 30) return; t /= 1000; e = M.exp(-t * 6);
    P[3] += e * 2.2 * M.sin(t * 34); P[1] += e * 1.1 * M.sin(t * 34 - 0.6); P[14] += e * 3 * M.sin(t * 40); t = M.min(1, t / 0.7); P[3] += 1.6 * M.sin(t * M.PI); P[2] -= 0.8 * t;
  }
  var K7 = NaN, NOW = null;

  // ---------------------------------------------------------------- one hard edge of warm light on the side where the fire is: only on stone and iron, only where he ends
  var WARM = new Uint8Array(256); [S1, S2, S3, I0, I1, I2, I3].forEach(function (c) { WARM[c] = 1; });
  function rim(K) {
    var d = OPT.rim, D = C.D, w = M.max(1, M.round(0.8 * D)), x0, x1, y0, y1, X, Y, k, c; if (!d || HEAT < 0.06) return;
    x0 = M.floor(C.X0 + (M.min(K.hip[0], K.neck[0]) - 24) * D); x1 = M.ceil(C.X0 + (M.max(K.hip[0], K.neck[0]) + 24) * D); y0 = M.floor(C.Y0 - (M.max(K.hip[1], K.neck[1]) + 14) * D); y1 = C.Y0; if (x0 < 3) x0 = 3; if (x1 > C.W - 4) x1 = C.W - 4; if (y0 < 3) y0 = 3; if (y1 > C.H - 4) y1 = C.H - 4;
    for (Y = y0; Y <= y1; Y++) for (X = d < 0 ? x0 : x1; d < 0 ? X <= x1 : X >= x0; X -= d) {
      if (!C.at(X, Y)) continue; if (C.at(X + 2 * d, Y)) break;                                            // the first thing in this row, and nothing behind it
      X -= d; for (k = 0; k < w; k++) { c = C.at(X - d * k, Y); if (WARM[c]) C.glow(X - d * k, Y, c === S3 || c === I3 || c === I2 || c === I1 ? E3 : E2, true); else break; } break;
    }
  }

  var DOWN = true;
  function floor(K) { var X, Y, x0 = M.max(1, M.floor(C.X0 + (K.hip[0] - 56) * C.D)), x1 = M.min(C.W - 2, M.ceil(C.X0 + (K.hip[0] + 62) * C.D)); for (Y = C.Y0 + 1; Y < C.Y0 + 12 * C.D && Y < C.H - 1; Y++) for (X = x0; X <= x1; X++) if (C.at(X, Y)) C.glow(X, Y, 0, true); }

  G.body('smith', {
    px: true, from: 'rival2', poses: 'rival', scale: [1, 1], face: 54, shoulder: 12.4, hipw: 4.6, drop: 2.4, arm: [14, 14.6], leg: [10.8, 10.6], ankle: 3.8, blade: HL, head: [2.2, 6.4],
    armw: [5, 4.2, 3.6], legw: [5.4, 4.6, 3.8], cuff: false, manner: false, solid: [10, 8.4, 5.4], over: over, smearCol: [E4, E3, E2, E1], smearW: 14, hub: [-6, 10],
    foot: [-4.4, -0.9, 8, -0.9, 8, 1, 5.4, 3, 3.8, 4.4, -3.6, 4.4, -4.4, 1.6],
    mat: { arm: stoneN, armF: stoneF, glove: fist, gloveF: fistF, leg: stoneN, legF: stoneF, boot: greave, bootF: greaveF },
    cloth: [
      { id: 'apron', C: 11, N: 7, th: [-84, 96], pin: 'hip', top: [8.6, 9.4], drop: 0.4, hem: [11, 11.6], len: function (th) { return 15.4 - 2.4 * M.abs(th - 6) / 90; }, mem: 0.05, air: 1.6, weight: 300, flutter: 1.2, col: apronCol, sub: 2 },
      { id: 'scA', chain: true, N: 10, len: 36, w: 6, wid: scarfW, dir: [-1.7], ph: 0, air: 3, weight: 90, flutter: 3.6, mem: 0.05, at: scarfAt, col: scarfCol, solid: false },
      { id: 'scB', chain: true, N: 7, len: 16, w: 5, wid: scarfW, dir: [-0.8], ph: 2.4, air: 3, weight: 130, flutter: 3, mem: 0.12, damp: 3, at: scarfAt2, col: scarfCol, solid: false }
    ],
    live: live,
    draw: function (C, K) {
      var B = this, ham = K.swN && !K.sb, bk = K.u[2] > 0.5, near = ham, fr = K.u[0] > 0.5 && !bk; K.oe7 = K7 === K7 ? K7 : 1; if (RAW !== RAW) { HEAT = M.max(HOT[K.clip] === undefined ? 0.3 : HOT[K.clip], OPT.heat || 0); FT = K.t; } K7 = NaN; frame(K); setHammer(K); bothHands(K, B);
      flue(K); if (!TB) { C.next(); C.sheet(K.scA, 0); }
      if (!near || bk) hammer(K);
      if (!near) { arm(K, false, 1); arm(K, false, 2); }
      arm(K, true, 1); if (!fr) arm(K, true, 2);
      C.next(); C.sheet(K.apron, -1); C.leg(K, B, true); C.leg(K, B, false);
      torso(K); C.next(); C.sheet(K.apron, 1); paul(K, true); wrapped(K);
      if (near) { if (fr) arm(K, true, 2); }
      if (TB) { face(K); C.next(); C.sheet(K.scA, 0); } else face(K);
      if (near && !bk) { arm(K, false, 1); hammer(K); if (fr) arm(K, true, 3); arm(K, false, 2); } else if (near) { arm(K, false, 1); arm(K, false, 2); }
      C.next(); C.sheet(K.scB, 0); paul(K, !near);
    },
    after: function (C, K) { rim(K); if (DOWN) floor(K); }
  });
  // his own times: long up, one drawing down, long back
  (function () {
    var T = { tell_S: [150, 180, 210, 520, 520], tell_G: [130, 150, 140, 520, 520], tell_F: [130, 150, 150, 520, 520], strike: [110, 100, 60, 110, 240], guard: [90, 120, 140, 160], feint: [80, 80, 80, 60, 110, 190], hit: [70, 130, 190], land: [90, 160, 240], rise: [220, 240, 240, 260], stagger: [70, 120, 160, 200, 190, 460, 460], slam: [60, 100, 90, 130, 260], death: [90, 110, 140, 180, 230, 230, 170, 120, 90, 110, 110, 420] }, k, d, i;
    for (k in T) { d = R.Art.anim('smith', k); if (!d || d.n !== T[k].length) continue; d.dur = T[k]; d.total = d.tail = 0; for (i = 0; i < d.n; i++) { d.total += d.dur[i]; if (d.loop && d.loopFrom && i >= d.loopFrom) d.tail += d.dur[i]; } }
  })();
  R.Art.smithHead7 = function (a) { G.advance(a, a.rig7 ? a.rig7.clock : 0); return [a.rig7.hx7 || 0, a.rig7.hy7 || 0]; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
