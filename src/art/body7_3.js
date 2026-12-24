// SHOW ME MY RIVAL - THE HOLLOW (k3), the Rival in the Thief's void: a tall coat of red-brown lacquer, stiff as a cupboard, with one plain hole through the chest.
// What is wrong with him: it is not a wound. It is a round hole, neatly made, and you see the world behind him through it. Half of his face has been taken out as neatly.
// One arm is far too long, and from the elbow down it is gilded: the only gold on him, and the hand that takes your move.
// Drawn on the grid that is shown (px). See ART7.md, "Bodies". The great arm is his own: K.u = [wrist x, wrist y, angle of the hand, curl 0 open .. 1 fist] in game units,
// K.fg = which way its elbow goes and how far (-1 back .. 1 forward). An actor with .held = 'S' | 'G' | 'F' has an ember in the fist: steady, and only while it is shut.
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180;
  var CL = P7.cloth, AU = P7.gold, BO = P7.bone, NI = P7.night, WO = P7.wood, ST = P7.steel, VI = P7.violet;

  // Sixteen colours and no more: night 0; wood 0, 1, 2, 3, 5; cloth 1, 2, 3; gold 1 .. 4; bone 3, 5; steel 3.
  // ---------------------------------------------------------------- the coat: boards, not cloth. Three planes of lacquer and one long light down its front edge; a straight hem
  var LQ = [CL[1], CL[2], CL[3]], COATF = C.folds([0, 0, 0.10, 1, 0.20, 0, 0.34, -1, 0.5, 0, 0.62, -1, 0.80, 0, 0.90, 1]);
  function coatCol(U, V, T, inner) {
    if (inner) return V > 0.94 ? CL[1] : WO[0];
    if (U < 0.03 || U > 0.97) return CL[3];
    return V > 0.93 ? CL[2] : LQ[1 + COATF(U)];
  }

  // ---------------------------------------------------------------- the face: one half of a mask, cut down the middle as with a saw, and nothing beside it
  var KEY = { w: BO[5], l: BO[3], k: WO[0], n: BO[3], d: CL[1], s: WO[0] };
  var FRONT = ['..wwwd..', '.lwwwdd.', 'lwwwwddd', 'lwwwwsss', 'lwwwwsss', 'lkkkwsss', 'lwwwwsss', 'lwwwnsss', 'lwwwwss.', '.lwkkss.', '..llls..'];
  var SIDE = ['..wwwd.', '.lwwwdd', 'lwwwwdd', 'lwwwwss', 'lwwwwss', 'lkkkwss', 'lwwwwss', 'lwwwnss', 'lwwwwss', '.lwkks.', '..lls..'];
  var BENT = ['..wwwd..', '.lwwwdd.', 'lwwwwddd', 'lwwwwsss', 'lwwwwsss', 'lkkkwsss', 'lwwwwsss', 'lwwwwsss', 'lwwwwss.', '.lwwwss.', '..llls..'];
  var FB = new Uint8Array(24 * 30), SKULL = [-4, -4.6, -5.2, -1, -5, 3, -3.2, 5.8, 0, 6.8, 3, 5.8, 4.4, 3, 4.4, -1, 2, -5.2, -1.6, -5.6];
  function skullSh(x, y) { return y > 3 && x < 1 ? CL[2] : CL[1]; }
  function face(K) {
    var yaw = C.near(0, 27 + K.look), a = C.step(K.r, 12), D = C.D, s = M.sin(yaw * RAD), x = K.head[0], y = K.head[1], side = M.abs(yaw) > 58, m = s < 0 ? -1 : 1, L, w, h, i, j, n, c, o;
    C.next(); C.poly(SKULL, skullSh, x - 0.9 * s, y, a, m); if (M.abs(yaw) > 104) return;
    L = side ? SIDE : M.abs(a) > 20 ? BENT : FRONT; n = L[0].length; w = M.round(n * D); h = M.round(11 * D);
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) { c = L[M.min(10, M.floor(j / D))][M.min(n - 1, M.floor((yaw < 0 ? w - 1 - i : i) / D))]; FB[j * w + i] = c === '.' ? 0 : KEY[c]; }
    o = side ? 1.4 * m : 0.7 * s; C.next(); C.stamp(FB, w, h, x + o * M.cos(a * RAD), y - 0.5 + o * M.sin(a * RAD), a);
  }

  // ---------------------------------------------------------------- the body: a board with square shoulders, a high stiff collar behind the head
  var lacq = mat(LQ, 0, 3), lacqF = mat([CL[1], CL[1], CL[2]], 0, 3), hose = mat([WO[0], CL[1], WO[2]], 0, 3), hoseF = mat([WO[0], WO[0], CL[1]], 0, 3), glove = mat([BO[3], BO[5], BO[5]], 0, 3), neckM = mat([WO[0], WO[0], WO[2]], 0, 3);
  var BOARD = [-9.4, 2.2, -8.4, 4.2, 7.8, 4.2, 8.8, 2.2, 7.6, -8, 6.4, -19, -6.2, -19, -7.8, -8], COLLAR = [-5.6, -1, -7, 8, -4.6, 9, -0.6, 2.6, 2.4, 2.2, 4.4, 4.4, 5, 3.4, 4, -1];
  function boardSh(x, y) { return x > 5.6 ? CL[3] : x > -5.4 ? CL[2] : CL[1]; }
  function boardBack(x, y) { return x > 3 ? CL[1] : CL[2]; }
  function torso(K) {
    var h = K.hip, n = K.neck, U = K.U, L = M.sqrt((n[0] - h[0]) * (n[0] - h[0]) + (n[1] - h[1]) * (n[1] - h[1])), a = M.atan2(n[1] - h[1], n[0] - h[0]) / RAD - 90, w = 0.72 + 0.28 * M.abs(K.cos), b = K.cos < 0;
    C.next(); C.poly(BOARD, b ? boardBack : boardSh, n[0] - U[0] * 5, n[1] - U[1] * 5, a, w, M.max(0.4, (L - 4) / 17));
  }
  function collar(K) { var b = K.cos < 0; C.next(); C.poly(COLLAR, b ? CL[2] : CL[1], K.neck[0] - K.U[0] * 2, K.neck[1] - K.U[1] * 2, M.atan2(K.U[1], K.U[0]) / RAD - 90, b ? -1 : 1); }
  // The hole goes through whatever he has on, and through him. It is round; as he turns it closes like a coin. Its far edge shows how thick he is
  function hole(K) {
    var n = K.neck, U = K.U, F = K.F, D = C.D, x = M.round(C.X0 + (n[0] - U[0] * 10 - F[0] * 0.4) * D), y = M.round(C.Y0 - (n[1] - U[1] * 10 - F[1] * 0.4) * D), r = M.round(5 * D), w = M.round(r * M.max(0.45, M.min(1, 0.3 + 0.88 * M.abs(K.cos)))), X, Y, u, v, k = K.cos < 0 ? -1 : 1, t = M.max(1, M.round(D * 0.8)); C.next();
    for (Y = -r; Y < r; Y++) for (X = -w; X < w; X++) {
      u = (X + 0.5) / w; v = (Y + 0.5) / r; if (u * u + v * v > 1) continue;
      u = (X + 0.5 + k * t * 0.5) / (w - t * 1.5); v = (Y + 0.5 - t * 0.5) / (r - t * 1.5); C.set(x + X, y + Y, u * u + v * v > 1 ? k * X < 0 && Y > -r * 0.4 ? WO[3] : WO[5] : 0);
    }
  }

  // ---------------------------------------------------------------- the great arm: lacquer to the elbow, then gold: a long bracer that widens to the wrist, a hand as big as his head
  var B1 = 17, B2 = 16, EL = [0, 0], WR = [0, 0], HELD = '', heldIn = '', EMB = { S: [CL[3], CL[4]], G: [ST[2], ST[3]], F: [VI[2], VI[4]] };
  var gild = mat([AU[2], AU[3], AU[4]], 0, 3), dull = mat([AU[1], AU[2], AU[3]], 0, 3);
  function solveArm(K) {
    var s = K.shF, dx = K.u[0] - s[0], dy = K.u[1] - s[1], d = M.sqrt(dx * dx + dy * dy) || 0.01, p, h, L = B1 + B2 - 0.3, D = C.D;
    if (d > L) { dx *= L / d; dy *= L / d; d = L; }
    WR[0] = s[0] + dx; WR[1] = M.max(3, s[1] + dy); p = (d * d + B1 * B1 - B2 * B2) / (2 * d); h = M.sqrt(M.max(0, B1 * B1 - p * p)) * K.fg;
    EL[0] = s[0] + dx / d * p - dy / d * h; EL[1] = M.max(3, s[1] + dy / d * p + dx / d * h);
    EL[0] = M.round(EL[0] * D) / D; EL[1] = M.round(EL[1] * D) / D; WR[0] = M.round(WR[0] * D) / D; WR[1] = M.round(WR[1] * D) / D;
  }
  var CUFF = [-16, -1.8, -4, -3.6, 0.6, -3, 0.6, 3, -4, 3.6, -16, 1.8];
  function cuffSh(x, y) { return x > -1.4 ? AU[1] : y > 0.8 ? AU[4] : y > -1.4 ? AU[3] : AU[2]; }
  var PALM = [0, -3, 0, 3, 3, 4.6, 8, 4.6, 8.4, -3.6, 4, -4.2];
  function palmSh(x, y) { return y > 2 ? AU[4] : y > -2 ? AU[3] : AU[2]; }
  // three fingers and a thumb: where it leaves the palm (along, across), length, how far it points aside
  var FING = [[7.6, -2.6, 0.9, -20], [8.2, 0.4, 1.06, 0], [7.4, 3.4, 0.98, 20]];
  function finger(x, y, a, len, c1, c2, m) {
    var c = M.cos(a * RAD), s, x1, y1; a += c1; c = M.cos(a * RAD); s = M.sin(a * RAD); x1 = x + c * 5.4 * len; y1 = M.max(1.4, y + s * 5.4 * len); C.next(); C.cap(x, y, 1.6, x1, y1, 1.4, m);
    a += c2; c = M.cos(a * RAD); s = M.sin(a * RAD); C.cap(x1, y1, 1.4, x1 + c * 5 * len, M.max(1, y1 + s * 5 * len), 0.9, m);
  }
  var FLAME = [0, -2.4, 1.8, -1, 1.5, 1, 0.3, 3.4, -0.5, 1.6, -1.6, 1, -1.9, -1];
  var FIST = [0, -3, 0, 3, 2.6, 4.8, 8.4, 4.8, 10, 3, 10, -3.4, 7.6, -5, 2.6, -4.4];
  function fistSh(x, y) { return x > 5.4 && (M.abs(y - 1.4) < 0.5 || M.abs(y + 1.8) < 0.5) ? AU[1] : palmSh(x, y); }
  function greatHand(K) {                                                 // the hand has five drawings from open to shut, no more
    var a = C.step(K.u[2], 6), cu = C.step(M.max(0, M.min(1, K.u[3])), 0.25), c = M.cos(a * RAD), s = M.sin(a * RAD), x = WR[0], y = WR[1], i, f, e = EMB[HELD], hx = x + c * 9, hy = y + s * 9;
    if (e && cu > 0.4) { C.next(); C.poly(FLAME, e[0], hx - s * 6, hy + c * 6, 0, 1.6, 1.6); C.poly(FLAME, e[1], hx - s * 6, hy + c * 6 - 0.6, 0, 0.8, 0.8); }
    if (cu > 0.7) { C.next(); C.poly(FIST, fistSh, x, y, a); C.next(); C.cap(x + c * 3 + s * 3.4, y + s * 3 - c * 3.4, 1.5, x + c * 7.4 + s * 2.6, y + s * 7.4 - c * 2.6, 1.5, gild); return; }
    finger(x + c * 2.4 + s * 3, M.max(1.4, y + s * 2.4 - c * 3), a - 58, 0.8, 0, 24 + cu * 50, dull);
    for (i = 0; i < 3; i++) { f = FING[i]; finger(x + c * f[0] - s * f[1], M.max(1.4, y + s * f[0] + c * f[1]), a + f[3] * (1 - cu), f[2], -cu * 44, -14 - cu * 90, i ? gild : dull); }
    C.next(); C.poly(PALM, palmSh, x, y, a);
  }
  function greatArm(K, what) {                                             // 1 the upper arm, 2 the rest
    var s = K.shF, dx = WR[0] - EL[0], dy = WR[1] - EL[1];
    if (what !== 2) { C.next(); C.cap(s[0], s[1], 2.8, EL[0], EL[1], 2.2, lacqF); } if (what === 1) return;
    greatHand(K); C.next(); C.poly(CUFF, cuffSh, WR[0], WR[1], M.atan2(dy, dx) / RAD);
  }
  function limb(K, what) {
    var s = K.sh, e = K.el, h = K.hand, dx = h[0] - e[0], dy = h[1] - e[1], L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    if (what !== 2) { C.next(); C.cap(s[0], s[1], 2.6, e[0], e[1], 2, lacq); } if (what === 1) return;
    C.next(); C.cap(e[0], e[1], 2, h[0] - dx * 2, h[1] - dy * 2, 1.6, lacq); C.next(); C.cap(h[0], h[1], 1.5, h[0], h[1], 1.5, glove);
  }
  function guard(C, K) { var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0] + c * 1.6, y = K.grip[1] + s * 1.6; C.line(x + s * 2.6, y - c * 2.6, x - s * 2.6, y + c * 2.6, BO[3], 2); }

  // ================================================================ how he moves. The great hand goes first; the rest of him is dragged after it
  // [wrist x, y, angle, curl] and the elbow, for every frame of every clip
  var REST = [14, 20.6, -90, 0.25], over = {};
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function clip(name, rows) { over[name] = rows.map(function (q, i) { return q.h ? q : mix(G.POSE.rival[name][i], q); }); }
  function idl(dy, dn, r, u, a) { return { h: [0, 16.2 + dy], n: [0.4, 28 + dn], b: 0.2, f: [2.6, 0], g: [-2.8, 0], a: [-9.6, 16.4 + a], e: -1, s: 236, of: 1, fg: 0.35, r: r, u: u }; }
  clip('idle', [idl(0, 0, 0, REST, 0), idl(0, 0, 0, REST, 0)]);                       // straight up, like a thing that has been put there; the great hand hangs to the floor
  clip('tell_S', [
    { u: [22, 22, -50, 0.4], fg: 1, of: 1 }, { u: [27, 34, -5, 0.2], fg: 0.8, of: 1, a: [-3, 38], e: 1 }, { u: [30, 41, 22, 0.02], fg: 0.6, of: 1, gl: 0, a: [-9.4, 37.4], e: 1 }, { u: [29.4, 40, 18, 0.06], fg: 0.6, of: 1, gl: 0, a: [-8.6, 38], e: 1 }, { u: [29.6, 40.5, 20, 0.04], fg: 0.6, of: 1, gl: 0, a: [-9, 37.6], e: 1 }]);
  clip('tell_G', [
    { u: [22, 16, -30, 0.4], fg: 1, of: 1 }, { u: [25, 14, 40, 0.2], fg: -0.6, of: 1 }, { u: [25, 15, 92, 0], fg: -1, of: 1, gl: 0 }, { u: [25, 16, 89, 0.03], fg: -1, of: 1, gl: 0 }, { u: [25, 15.5, 90, 0.02], fg: -1, of: 1, gl: 0 }]);
  clip('tell_F', [
    { u: [18, 12, -60, 0.5], fg: 1, of: 1 }, { u: [17, 8, -30, 0.35], fg: 1, of: 1 }, { u: [16, 6.4, -14, 0.3], fg: 1, of: 1, gl: 0 }, { u: [16, 6.6, -14, 0.32], fg: 1, of: 1, gl: 0 }, { u: [16, 6.5, -14, 0.31], fg: 1, of: 1, gl: 0 }]);
  clip('strike', [
    { u: [28, 40, 20, 0.04], fg: 0.6, of: 1 }, { u: [24, 38, 0, 0.2], fg: 0.5, of: 1 }, { u: [14, 26, -60, 0.3], fg: 0.2 }, { u: [-20, 34, -168, 0.15], fg: -0.4 }, { u: [-21, 31, -165, 0.2], fg: -0.4 }]);
  clip('guard', [{ u: [20, 20, 10, 0.4], fg: 0.3, of: 1 }, { u: [21, 24, 70, 0.15], fg: -0.8, of: 1 }, { u: [22, 25, 84, 0.05], fg: -0.9, of: 1 }, { u: [20, 19, 0, 0.4], fg: 0.2, of: 1 }]);
  clip('feint', [{ u: [21, 18, -60, 0.4], fg: 1, of: 1 }, { u: [25, 10, -28, 0.3], fg: 1, of: 1 }, { u: [25, 6.5, -12, 0.25], fg: 1, of: 1 }, { u: [23, 6.5, -14, 0.3], fg: 1, of: 1 }, { u: [-18, 24, -165, 0.2], fg: -0.4 }, { u: [-14, 20, -150, 0.3], fg: -0.4 }]);
  clip('hit', [{ u: [22, 36, 34, 0.06], fg: 0.5, of: 1 }, { u: [21, 30, 8, 0.15], fg: 0.6, of: 1 }, { u: [19, 16, -76, 0.5], fg: 1, of: 1 }]);
  clip('stagger', [{ u: [21, 44, 56, 0.05], fg: 0.4, of: 1 }, { u: [20, 36, 22, 0.1], fg: 0.5, of: 1 }, { u: [20, 20, -50, 0.3], fg: 0.9, of: 1 }, { u: [23, 8, -20, 0.32], fg: 1, of: 1, a: [-6, 12], s: 208, l: 20, e: 1 }, { u: [25, 6.4, -12, 0.3], fg: 1, of: 1, a: [-6, 9], s: 196, l: 20, e: 1 }, { u: [25, 6.4, -12, 0.3], fg: 1, of: 1, a: [-6, 9.2], s: 196, l: 20, e: 1 }, { u: [25, 6.4, -12, 0.32], fg: 1, of: 1, a: [-6, 8.8], s: 195, l: 20, e: 1 }]);
  clip('clash', [{ u: [18, 12, -50, 0.45], fg: 0.9, of: 1 }, { u: [18, 9, -36, 0.4], fg: 1, of: 1 }, { u: [18, 11, -48, 0.45], fg: 1, of: 1 }, { u: [20, 19, -40, 0.45], fg: 0.5, of: 1 }]);
  // the sword goes first and nobody minds it. The hand is the last thing to let go
  clip('death', [{ u: [22, 38, 40, 0.05], fg: 0.4, of: 1 }, { u: [22, 32, 20, 0.15], fg: 0.5, of: 1, a: [3, 20], s: -40 }, { u: [21, 24, -10, 0.3], fg: 0.7, of: 1, a: [-3, 13], s: -110 }, { u: [23, 14, -20, 0.4], fg: 1, of: 1, a: [-7, 7], s: 196 }, { u: [27, 6.4, -12, 0.5], fg: 1, of: 1, a: [-8, 2.4], s: 182, w: [-10, 0.8] }, { u: [31, 4.6, -3, 0.5], fg: 0.8, of: 1, a: [-6, 1.4], s: 180, w: [-10, 0.5] }, { u: [33, 3.6, 2, 0.02], fg: 0.5, of: 1, a: [-6, 1], s: 180, w: [-10, 0.5] }]);
  clip('dash', [{ u: [24, 22, -24, 0.4], fg: 0.8, of: 1 }, { u: [37, 28, 6, 0.1], fg: 0.4, of: 1 }, { u: [38, 26, 4, 0.08], fg: 0.4, of: 1 }, { u: [37, 27, 4, 0.12], fg: 0.4, of: 1 }]);
  clip('leap', [{ u: [21, 6.5, -14, 0.3], fg: 1, of: 1 }, { u: [16, 22, -84, 0.2], fg: 0.3, of: 1 }, { u: [26, 50, 40, 0.1], fg: 0.4, of: 1 }]);
  clip('air', [{ u: [29, 48, 24, 0.06], fg: 0.4, of: 1 }, { u: [29, 50, 28, 0.08], fg: 0.4, of: 1 }]);
  clip('fall', [{ u: [24, 62, 48, 0.05], fg: -0.5 }, { u: [24, 62, 50, 0.08], fg: -0.5 }]);
  clip('land', [{ u: [28, 6.2, -10, 0.2], fg: 1, of: 1 }, { u: [27, 6.3, -12, 0.26], fg: 1, of: 1 }, { u: [22, 13, -56, 0.5], fg: 1, of: 1, a: [-5, 13], s: 214, e: 1 }]);
  clip('spin', [{ u: [24, 34, 6, 0.1], fg: 0.5, of: 1 }, { u: [-26, 28, -172, 0.1], fg: 0.2 }, { u: [-22, 22, -160, 0.2], fg: -0.3 }, { u: [-14, 17, -130, 0.4], fg: -0.4 }]);
  clip('slash2', [{ u: [22, 10, -36, 0.4], fg: 1, of: 1 }, { u: [6, 9, -120, 0.3], fg: 0.3 }, { u: [-18, 26, -160, 0.12], fg: -0.3 }, { u: [-20, 32, -168, 0.12], fg: -0.3 }, { u: [2, 17, -110, 0.45], fg: 0.3 }]);
  clip('thrust', [{ u: [28, 38, 6, 0.06], fg: 0.5, of: 1 }, { u: [-20, 34, -168, 0.12], fg: -0.3 }, { u: [-21, 34, -170, 0.12], fg: -0.3 }, { u: [2, 17, -110, 0.4], fg: 0.3 }]);
  clip('parry', [{ u: [-19, 26, -168, 0.2], fg: -0.3 }, { u: [-20, 25, -165, 0.25], fg: -0.3 }, { u: [-10, 18, -130, 0.5], fg: -0.3 }]);
  clip('lock', [{ u: [21, 20, 62, 0.3], fg: -0.9, of: 1 }, { u: [22, 21, 64, 0.34], fg: -0.9, of: 1 }]);
  clip('skid', [{ u: [22, 6.2, -10, 0.36], fg: 1, of: 1 }, { u: [22, 6.2, -10, 0.4], fg: 1, of: 1 }]);
  clip('kneel', [{ u: [24, 6.4, -12, 0.32], fg: 1, of: 1 }, { u: [24, 6.5, -12, 0.36], fg: 1, of: 1 }]);
  clip('bow', [{ u: [21, 20, -40, 0.4], fg: 0.9, of: 1 }, { u: [21, 22, -30, 0.2], fg: 0.8, of: 1 }, { u: [21, 10, -30, 0.2], fg: 1, of: 1 }, { u: [21, 12, -50, 0.4], fg: 1, of: 1 }]);
  clip('sheathe', [{ u: [20, 17, -80, 0.6], fg: 1, of: 1 }, { u: [21, 14, -60, 0.5], fg: 1, of: 1 }, { u: [23, 9, -30, 0.35], fg: 1, of: 1 }, { u: [25, 6.4, -12, 0.3], fg: 1, of: 1 }]);
  clip('iai', [{ u: [-16, 24, -165, 0.12], fg: -0.3 }, { u: [-16, 26, -168, 0.14], fg: -0.3 }, { u: [-10, 20, -140, 0.3], fg: -0.3 }]);
  // he looks at what he holds, opens the hand a little, and shuts it again
  function show(u, r, n) { var p = idl(0, n, r, u, 0.2); p.fg = -1; return p; }
  clip('taunt', [idl(0, 0, -9, REST, 0), show([20, 22, -10, 0.6], -8, 0.1), show([19, 25, 50, 0.6], -6, 0.3), show([18, 27, 72, 0.5], -5, 0.4), show([18, 28, 80, 0.2], -4, 0.5), show([18, 28, 82, 0.12], -4, 0.5), show([18, 28, 82, 0.2], -5, 0.4), show([18, 27.4, 78, 0.6], -8, 0.2), show([18, 27, 76, 0.95], -11, 0), show([18, 27, 76, 1], -12, 0), show([19, 23, 10, 0.8], -10, 0), idl(0, 0, -9, REST, 0)]);
  // come: one finger after the other
  clip('taunt2', [show([22, 24, 30, 0.3], -8, 0), show([24, 27, 40, 0], -4, 0.3), show([23, 27, 48, 0.8], -10, 0), show([24, 27, 40, 0.05], -4, 0.3), show([21, 23, 0, 0.6], -8, 0)]);
  clip('victory', [idl(0, 0, -7, REST, 0), { u: [24, 26, 0, 0.2], fg: 0.8, of: 1, a: [-9, 19], s: 190, e: 1 }, { u: [28, 32, 10, 0.05], fg: 0.6, of: 1 }, { u: [20, 14, -40, 0.3], fg: 1, of: 1 }, { u: [20, 10, -40, 0.35], fg: 1, of: 1 }, { u: [20, 11, -44, 0.4], fg: 1, of: 1 }]);
  clip('unmask', [{ u: [18, 34, 96, 0.3], fg: -1, of: 1, a: [-8.4, 15], s: 218, l: 20, e: 1 }, { u: [17, 34, 104, 0.45], fg: -1, of: 1, a: [-7.6, 14.4], s: 216, l: 20, e: 1 }, { u: [20, 34, 90, 0.4], fg: -1, of: 1, a: [-8.6, 15], s: 218, l: 20, e: 1 }, { u: [25, 26, 20, 0.5], fg: 0.4, of: 1, a: [-7, 13.6], s: 214, l: 20, e: 1 }, { u: [25, 12, -30, 0.4], fg: 1, of: 1, a: [-7, 10], s: 204, l: 20, e: 1 }, { u: [23, 7, -16, 0.35], fg: 1, of: 1, a: [-8, 8], s: 198, l: 20, e: 1 }, { u: [21, 12, -60, 0.5], fg: 1, of: 1, a: [-8, 11], s: 206, l: 20, e: 1 }, { u: REST, fg: 1, of: 1, a: [-8.4, 14], s: 214, l: 20, e: 1 }]);

  // The world behind him is nearly black, so his red may never end in black: his outline is lacquer too; ahead and above the lamp makes it light
  var RED = new Uint8Array(256); RED[CL[1]] = RED[CL[2]] = RED[CL[3]] = 1;
  function after(C, K) {
    var D = C.D, X, Y, c, x0 = M.max(2, C.X0 - M.ceil(72 * D)), x1 = M.min(C.W - 3, C.X0 + M.ceil(72 * D)), y0 = M.max(2, C.Y0 - M.ceil(104 * D)), y1 = M.min(C.H - 3, C.Y0 + 8), l, rr, u, d, dark = NI[0], d0 = CL[0];
    for (Y = y0; Y < y1; Y++) for (X = x0; X < x1; X++) {
      c = C.at(X, Y); if (c !== dark && c !== d0) continue; l = C.at(X - 1, Y); rr = C.at(X + 1, Y); u = C.at(X, Y - 1); d = C.at(X, Y + 1); if (l && rr && u && d) continue;
      if (!rr && RED[l] || !u && RED[d] || !l && RED[rr] || !d && RED[u]) C.glow(X, Y, CL[1], true);
    }
  }

  G.body('k3', {
    px: true, from: 'rival2', poses: 'rival', scale: [1.45, 1.66], face: 38, shoulder: 7.6, hipw: 2.5, drop: 3.2, arm: [11, 11.4], leg: [14.2, 14.2], ankle: 2, blade: 35.4, head: [8.4, 1.6],
    armw: [2.6, 2, 1.6], legw: [2.4, 1.9, 1.5], bladeu: 1.2, quillon: 3, cuff: false, guard: guard, steel: [NI[0], ST[1], ST[2], ST[3], BO[3], BO[5]],
    mat: { arm: lacq, armF: lacqF, glove: glove, gloveF: lacqF, leg: hose, legF: hoseF, boot: hose, bootF: hoseF },
    greatArm: true, solid: [5, 4.8, 3.2], over: over, after: after,
    cloth: [
      { id: 'coat', C: 13, N: 6, th: [8, 352], pin: 'hip', top: [4.4, 5.6], drop: -2, hem: [7.4, 9.6], len: 25, mem: 0.10, air: 1.6, flutter: 0.4, still: true, col: coatCol, sub: 2 }
    ],
    live: function (P, s, a) { heldIn = a.held || ''; },
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb; HELD = heldIn; heldIn = ''; solveArm(K);
      if (K.cos >= 0) collar(K);
      if (!near) { limb(K, 0); C.blade(K, B); }
      if (!K.off) greatArm(K, 0); else greatArm(K, 1);
      C.next(); C.sheet(K.coat, -1); C.leg(K, B, true); C.leg(K, B, false); C.next(); C.sheet(K.coat, 1);
      torso(K); hole(K);
      C.next(); C.cap(K.neck[0] - K.U[0], K.neck[1] - K.U[1], 2.2, K.neck[0] + K.U[0] * 3, K.neck[1] + K.U[1] * 3, 1.9, neckM);
      if (near) limb(K, 1);
      face(K); if (K.cos < 0) collar(K);
      if (K.off) greatArm(K, 2);
      if (near) { C.blade(K, B); limb(K, 2); }
    }
  });
  // A tall cupboard, pushed. Nothing in him bends: he tips on his heels, comes down flat in one piece, once more, hard, and lies as he stood; the great arm is the door that swings after.
  // And as he went down he comes up, on the same hinge, past the middle and back
  function board(deg, x, m) { var c = M.cos(deg * RAD), s = M.sin(deg * RAD), y = 5.4 * s; return mix({ h: [x - s * 25 / 1.45, (y + c * 27) / 1.66], n: [x - s * 44.6 / 1.45, (y + c * 46.6) / 1.66], b: 0, f: [x + 1.4 * c + 3 * s * s, y * 0.2 / 1.66], g: [x - 2 * c + 3 * s * s, y * 0.7 / 1.66], r: deg, y: 0, t: 0, a: [x - s * 29 / 1.45 - 6 * c, (y + c * 27 - 3 * s) / 1.66], e: -1, s: 236 + deg }, m); }
  function lift(deg, h, x, m) { var p = board(deg, x, m); ['h', 'n', 'f', 'g', 'a'].forEach(function (k) { p[k] = [p[k][0], p[k][1] + h]; }); return p; }
  var FLAT = { u: [-14, 9, -12, 0.35], fg: 1, of: 1 };
  G.fall('k3', {
    launch: [
      { h: [-8, 15], n: [0, 22], b: -3.8, f: [8, 5], g: [4, 2], a: [10, 15], s: -24, r: -42, u: [30, 30, -6, 0], fg: 0.4, of: 1 },
      lift(6, 3, -3, { u: [24, 44, 10, 0], fg: 0.4, of: 1 }), lift(16, 4, 0, { u: [18, 50, 24, 0], fg: 0.4, of: 1 }), lift(26, 3.4, 2, { u: [10, 50, 30, 0], fg: 0.4, of: 1 }), lift(36, 1.6, 2, { u: [2, 48, 40, 0], fg: 0.4, of: 1 })],
    tumble: [board(52, 6, { u: [-6, 46, 50, 0], fg: 0.4, of: 1 }), board(90, 10, { u: [-28, 34, 84, 0], fg: 0.4, of: 1 }), lift(82, 4.4, 10, { u: [-30, 40, 96, 0], fg: 0.4, of: 1 }), board(90, 10, { u: [-16, 30, 40, 0.1], fg: 0.6, of: 1 }), board(90, 10, FLAT)],
    rise: [board(90, 10, FLAT), board(62, 8.4, { u: [-6, 22, -50, 0.35], fg: 1, of: 1 }), board(24, 4, { u: [8, 24, -80, 0.3], fg: 0.6, of: 1 }), board(-7, 1, { u: [22, 24, -64, 0.25], fg: 0.5, of: 1 }), idl(0, 0, 0, REST, 0)]
  }, { tumble: [50, 50, 60, 50, 130], rise: [150, 90, 80, 100, 110] }, { tumble: [0, 0.6, 0.3, 0.5, 0], rise: [0.7, 0.2, 0.2, 0.5, 0] });
})(globalThis.RIVAL = globalThis.RIVAL || {});
