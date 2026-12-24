// SHOW ME MY RIVAL - THE MARIONETTE (k6), the Rival of the Wager: a puppet of himself, hung in the puppet theatre.
// He does not stand. The strings hold his shoulders, his free hand and his head; everything below that lags behind, toes brushing the boards.
// A pull is sudden, the loose limbs follow, then he hangs dead still. Drawn on the grid that is shown (px): pale limbs and plum limbs in turn,
// round joints, a plain ruff, a large face in two halves that do not quite meet. See ART7.md, "Bodies".
// K.u = [near foot, far foot: degrees away from tiptoe (- hangs, + flat or kicked up), strings cut 0..7, slack 0..1]
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180, VI = P7.violet, BO = P7.bone;
  // Thirteen colours and no more
  var INK = P7.night[0], V0 = VI[0], V1 = VI[1], V2 = VI[2], V3 = VI[3], P1 = BO[1], P2 = BO[2], P3 = BO[3], P4 = BO[4], P5 = BO[5], GOLD = P7.gold[3], S2 = P7.steel[2], S4 = P7.steel[4];

  // ---------------------------------------------------------------- lacquer: flat, and one long light on top of every limb
  var pale = mat([P2, P4, P5], 0, 3), paleF = mat([P1, P2, P3], 0, 3), plum = mat([V0, V1, V3], 0, 3), plumF = mat([INK, V0, V1], 0, 3), ball = mat([P1, P3, P4], 0, 3), ballF = mat([P1, P1, P2], 0, 3);
  // one bone: turned on a lathe, slim at its ends and full in the middle
  function bone(ax, ay, bx, by, r0, rm, r1, m) { var mx = ax + (bx - ax) * 0.45, my = ay + (by - ay) * 0.45; C.next(); C.cap(ax, ay, r0, mx, my, rm, m); C.cap(mx, my, rm, bx, by, r1, m); }
  function joint(x, y, r, m) { C.next(); C.cap(x, y, r, x, y, r, m); }

  // ---------------------------------------------------------------- the coat: a block of plum, and two tails cut to a point
  function tailLen(th) { var b = 0.5 - 0.5 * M.cos(th * RAD); return 10 + 22 * b * b; }
  function tailsCol(U, V, T, inner) { var f = U * 2; f -= f | 0; if (V > 0.35 && M.abs(f - 0.5) * 2 > 1 - (V - 0.35) * 1.5) return 0; return inner ? V0 : f < 0.4 ? V2 : V1; }

  // ---------------------------------------------------------------- the ruff: a plate of starched linen. Six pleats and no more
  var RUFF = [-9.4, 0.4, -8, 2, -4, 3, 0, 3.4, 4, 3, 8, 2, 9.4, 0.4, 8.6, -1.6, 6.4, -1.4, 5.4, -3, 3, -2.4, 1.6, -3.8, -0.8, -2.8, -2.6, -3.6, -4.6, -2.2, -6.6, -2.6, -7.4, -1];
  function ruffSh(x, y) { var k = x * 0.31 + 3.5, f = k - (k | 0); return y < -0.6 && f < 0.32 ? P2 : y > 2 ? P3 : P5; }
  function ruff(K) { var a = C.step(M.atan2(K.U[1], K.U[0]) / RAD - 90, 10); C.next(); C.poly(RUFF, ruffSh, K.neck[0] + K.U[0] * 1.4, K.neck[1] + K.U[1] * 1.4, a); }

  // ---------------------------------------------------------------- the face. Both halves are asleep. One is pleased, one is not. What holds them together is gold
  var KEY = { w: P5, s: P3, g: P2, d: P1, k: INK, a: GOLD };
  var FRONT = ['..www......', '.wwwwa.....', 'wwwwwagggg.', 'wwwwwaggggg', 'wwwwwaggggg', 'wkkkwaggggg', 'wwwwwagkkkg', 'wwwwwaggggd', 'wwwwwaggggd', 'wkwwwaggggd', '.wkkkkkkgd.', '.wwwwaggkd.', '..wwwagdd..', '.....add...'];
  var NEARW = ['..wwww..', '.wwwwwww', 'wwwwwwww', 'wwwwwwww', 'wwwwwwww', 'wwwwkkkw', 'wwwwwwww', 'wwwwwwww', 'wwwwwwww', 'wwwkwwww', '.wwwkkkk', '.wwwwwww', '..wwwww.', '...sss..'];
  var NEARG = ['..gggg..', '.ggggggg', 'gggggggg', 'gggggggg', 'gggggggg', 'gggggggg', 'ggggkkkg', 'gggggggg', 'gggggggg', 'gggggggg', '.ggggkkk', '.gggkggg', '..ggggg.', '...ddd..'];
  var FB = new Uint8Array(24 * 32), CAPP = [-6, -3, -6.8, 0.6, -6.4, 4.4, -4, 7.6, 0, 8.8, 4, 7.8, 6.2, 4.8, 5.4, 1, 3, -4, -3, -5], EYELET = [-1.6, 8, -1.6, 11, 1.6, 11, 1.6, 8];
  function capSh(x, y) { return y > 5.4 && x > -3 ? V3 : x < -4.6 ? V0 : V1; }
  function face(K) {
    var yaw = C.near(0, 14 + K.look), a = C.step(K.r, 12), D = C.D, s = M.sin(yaw * RAD), r = a * RAD, x = K.head[0], y = K.head[1], side = M.abs(yaw) > 58, L, w, h, i, j, n, c, o;
    C.next(); C.poly(EYELET, P3, x, y, a); C.next(); C.poly(CAPP, capSh, x - 0.8 * s, y, a, s < 0 ? -1 : 1); if (M.abs(yaw) > 104) return;
    L = !side ? FRONT : yaw < 0 ? NEARG : NEARW; n = L[0].length; w = M.round(n * D); h = M.round(14 * D);
    for (j = 0; j < h; j++) for (i = 0; i < w; i++) { c = L[M.min(13, M.floor(j / D))][M.min(n - 1, M.floor((side && yaw < 0 ? w - 1 - i : i) / D))]; FB[j * w + i] = c === '.' ? 0 : KEY[c]; }
    o = side ? 1.4 * (s < 0 ? -1 : 1) : 1.2 * s; C.next(); C.stamp(FB, w, h, x + o * M.cos(r) + 0.8 * M.sin(r), y + o * M.sin(r) - 0.8 * M.cos(r), a);
  }

  // ---------------------------------------------------------------- the block of the body: a chest, a ball, a pelvis. You can see between them
  var CHEST = [-5.6, 0, -4.4, 2.4, 4.4, 2.4, 5.6, 0, 4.6, -6, 2.4, -11, -2.4, -11, -4.6, -6];
  function chestSh(x, y) { return M.abs(x - 1.6) < 1 && (y < -1.6 && y > -3.6 || y < -5.6 && y > -7.6) ? P4 : x < -2.6 ? V0 : x > 3.4 ? V3 : V1; }
  function chestBack(x) { return x < -2.6 ? V0 : x > 3.4 ? V3 : V1; }
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, w = 0.84 + 0.16 * M.abs(K.cos), dx = m[0] - h[0], dy = m[1] - h[1], L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    C.next(); C.cap(h[0] + dx * 1.6, h[1] + dy * 1.6, 2.8 * w, h[0] - dx * 0.4, h[1] - dy * 0.4, 3.4 * w, plum); joint(h[0] + dx * 5.4, h[1] + dy * 5.4, 2, ball);
    C.next(); C.poly(CHEST, K.sin > 0 ? chestSh : chestBack, n[0] - U[0] * 3.4, n[1] - U[1] * 3.4, M.atan2(U[1], U[0]) / RAD - 90, w, 1);
    C.next(); C.cap(n[0] - U[0], n[1] - U[1], 1.6, n[0] + (K.head[0] - n[0]) * 0.5, n[1] + (K.head[1] - n[1]) * 0.5, 1.5, ballF);
  }

  // ---------------------------------------------------------------- limbs
  function hand(x, y, a, m, spread) {                        // a mitten that hangs from the wrist unless something spreads it
    var down = C.near(a, -90), c, s; a += down * 0.55 * (1 - spread); c = M.cos(a * RAD); s = M.sin(a * RAD); C.next(); C.cap(x, y, 1.5, x + c * 3, M.max(1.2, y + s * 3), 1.1, m);
    if (spread > 0.3) C.line(x + c, y + s, x + c * 1.4 - s * 3, y + s * 1.4 + c * 3, m.r[1]);
  }
  function arm(K, far, what) {                               // 1 the upper arm, 2 the forearm and hand, 0 both
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, h = far ? K.handF : K.hand, dx, dy, L, b = far ? ballF : ball;
    if (what !== 2) { bone(s[0], s[1], e[0], e[1], 2.6, 2.4, 1.5, far ? plumF : plum); joint(s[0], s[1], 2.4, b); }
    if (what === 1) { joint(e[0], e[1], 1.9, b); return; }
    dx = h[0] - e[0]; dy = h[1] - e[1]; L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    bone(e[0], e[1], h[0] - dx * 2, h[1] - dy * 2, 1.4, 2.1, 1.2, far ? paleF : pale); joint(e[0], e[1], 1.9, b);
    if (far) hand(h[0], h[1], M.atan2(dy, dx) / RAD, paleF, K.fg); else { C.next(); C.cap(h[0], h[1], 1.6, h[0], h[1], 1.6, pale); }
  }
  var SHOE = [-1.6, 1.6, 0.4, 2, 3, 1.6, 6.4, 0.2, 6.4, -0.8, 2.4, -1.2, -0.4, -1.6, -1.6, -0.6];
  function shoeN(x, y) { return y > 0.6 ? V3 : V1; }
  function leg(K, far) {
    var h = far ? K.hipF : K.hipN, k = far ? K.knF : K.kn, f = far ? K.ftF : K.ft, b = far ? ballF : ball, y = f[1] + BODY.ankle, g = -52 + (far ? K.u[1] : K.u[0]), q;
    q = y + M.sin(g * RAD) * 5.8; if (q < 0.4 && y < 6) g = -M.asin(M.min(1, M.max(0, (y - 0.4) / 5.8))) / RAD;                  // toes do not go through the boards
    bone(h[0], h[1], k[0], k[1], 2.2, 2.8, 1.6, far ? plumF : plum); bone(k[0], k[1], f[0], y, 1.5, 2.3, 1.2, far ? paleF : pale); joint(k[0], k[1], 2, b);
    C.next(); C.poly(SHOE, far ? V0 : shoeN, f[0], y, C.step(g, 10));
  }
  function guard(C, K) {                                     // a baton: a short bar of plum, a ball at the end
    var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1]; C.line(x + c * 1.6 + s * 2.6, y + s * 1.6 - c * 2.6, x + c * 1.6 - s * 2.6, y + s * 1.6 + c * 2.6, V3, 2); C.next(); C.cap(x - c * 5, y - s * 5, 1.3, x - c * 5, y - s * 5, 1.3, ball);
  }

  // ================================================================ the strings
  // order: near wrist, far wrist, near elbow, far elbow, near shoulder, far shoulder, head. Only the far wrist, the shoulders and the head go up, out of the picture.
  // The sword arm is on none: that he does himself. (What is wrong with him: they are slack while he hangs there, and they go tight a moment
  // before a limb moves: rig7, manner.wait.)
  var UPW = [1, 4, 5, 6], CUT = [3, 4, 0, 1, 5, 6, 2], live = null, slackness = 0;
  function tieOf(K, j) { return j === 0 ? K.hand : j === 1 ? K.handF : j === 2 ? K.el : j === 3 ? K.elF : j === 4 ? K.sh : j === 5 ? K.shF : K.head; }
  function strings(C, K) {
    var D = C.D, j, k, q, x, y, u, sag, X, w, n, i, st = live, a = K.r * RAD; live = null; if (st && st.tops) st.tops[4] = 0; if (st && (st.loose || st.bare)) return; slackness = st ? st.k6[42] : 0.6;
    for (k = 0; k < 4; k++) {
      j = UPW[k]; q = tieOf(K, j); x = q[0]; y = q[1] + 1; if (j === 6) { x -= M.sin(a) * 11; y += M.cos(a) * 11 - 1; }
      w = M.max(0, M.min(1, K.u[2] - CUT[j])); if (w >= 1) continue; sag = ((st ? st.L[2 + j] : 0) * 0.5 + K.u[3] * 5 + slackness * 2) * (j & 1 ? 1 : -1); n = C.Y0 - 3 - M.round(y * D); if (n < 2) continue;
      for (i = M.floor(w * n); i < n; i++) { u = i / n; X = x * (1 - 0.3 * u) + sag * M.sin(u * M.PI) + (w > 0 ? M.sin(u * 9 + K.t * 9) * 5 * w : 0); C.glow(M.floor(C.X0 + X * D), C.Y0 - M.round(y * D) - i, j === 5 ? P2 : P4, false); }
      if (st) { i = st.tops || (st.tops = [0, 0, 0, 0, 0]); i[k] = M.floor(X * D) / 2; i[4] = (C.Y0 - 3) / 2; }      // where they leave his picture: the place draws them on, up out of a tall one (place7_6.js)
    }
  }

  // ================================================================ what hangs, swings
  // state on the actor: L[0,1] the control bar (place, speed), 2..8 slack of each string, 9..15 their last heights, 16.. springs [value, speed] for the loose channels
  var LOOSE = [16, 17, 5, 6, 7, 8, 20, 0], STIFF = [330, 330, 300, 300, 260, 260, 420, 300], DAMP = [9, 9, 9, 10, 8, 9, 10, 15], LAG = [0.5, 0, 0.42, 0, 0.5, 0, -1.1, 0.2];
  // how free feet are in a clip: 1 they dangle, 0 they are where the pose puts them
  var FREE = { idle: 1, tell_S: 1, tell_F: 0.6, hit: 1, dash: 1, leap: 1, air: 1, fall: 1, launch: 1, tumble: 1, spin: 0.6, parry: 0.8, victory: 0.7, taunt: 1, taunt2: 1, stagger: 0.7, bow: 0.6, unmask: 0.8, feint: 0.4, clash: 0.3, guard: 0.3, strike: 0.35, slash2: 0.35, thrust: 0.2, iai: 0.2, flung: 1, caught: 0.8, slamwall: 0.6, aerial: 0.4, kick: 0, wallrun: 0 };
  var BOTH = { guard: 1, clash: 1, lock: 1, sheathe: 1, unmask: 1, catch: 1, hurl: 1, crouchland: 1, deflect: 1, kickoff: 1 };       // here the off hand holds something: it is not loose
  function loosen(P, s, a) {
    var L = s.k6, dt, i, o, k, dx, free = FREE[a.clip], w, t = s.time, n, e, q, h;
    if (free === undefined) free = 0.15;
    if (!L) { L = s.k6 = new Float32Array(48); L[40] = -1; }
    s.loose = !!a.loose;                                         // somebody else holds him (scene7_wager.js)
    dt = t - L[40]; dx = (a.x - s.px) * (a.flip ? -1 : 1); if (M.abs(dx) > 46) dx = 0;
    if (L[40] < 0 || dt > 0.4) { for (i = 0; i < 8; i++) { L[16 + i * 2] = P[LOOSE[i]]; L[17 + i * 2] = 0; } L[0] = P[2] * 0.6; L[1] = 0; dt = 0; }
    L[40] = t; e = s.rdt || dt; L[42] = s.soon > 0 || !s.alone && a.clip !== 'idle' ? 0 : M.min(1, L[42] + e * 1.6);
    for (i = 0; i < 8; i++) {
      o = 16 + i * 2; k = LOOSE[i]; if (dt > 0) { L[o] -= dx * LAG[i]; for (n = 0; n < 2; n++) { L[o + 1] += ((P[k] - L[o]) * STIFF[i] - L[o + 1] * DAMP[i] * 1.6) * dt / 2; L[o] += L[o + 1] * dt / 2; } }
      w = i < 2 ? BOTH[a.clip] ? 0 : 1 : i < 6 ? free : i === 6 ? 0.8 : free * 0.6; e = L[o] - P[k]; q = i === 6 ? 40 : 11; if (e > q) { e = q; L[o] = P[k] + q; } else if (e < -q) { e = -q; L[o] = P[k] - q; } P[k] += e * w;
    }
    if (P[6] < 0) P[6] = 0; if (P[8] < 0) P[8] = 0;
    L[1] += ((P[2] * 0.6 - L[0]) * 60 - L[1] * 9) * dt; L[0] += L[1] * dt - dx * 0.55; e = P[2] * 0.6; if (L[0] > e + 26) L[0] = e + 26; if (L[0] < e - 26) L[0] = e - 26;
    L[41] = dt; live = s; s.L = L; s.bare = !!a.bare;
  }
  function slacken(K, L) {                                     // a joint that rises leaves its string loose; one that drops snaps it tight
    var j, y, v, dt = L[41];
    for (j = 0; j < 7; j++) { y = tieOf(K, j)[1]; v = dt > 0 ? (y - L[9 + j]) / dt : 0; L[9 + j] = y; if (v > 400) v = 0; v = v > 30 ? M.min(9, (v - 30) * 0.05) : 0; if (v > L[2 + j]) L[2 + j] += (v - L[2 + j]) * 0.5; else L[2 + j] *= M.exp(-dt * 5); }
  }

  // ================================================================ how he moves
  var over = {};
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function clip(name, rows) { over[name] = rows.map(function (q, i) { return q.h && q.n && q.a ? q : mix(G.POSE.rival[name][i], q); }); }
  var HU = [-22, -26, 0, 0];
  function hang(p) { return mix({ h: [-1.2, 16.4], n: [0.4, 28], b: 0.5, f: [3, 0.2], g: [-2.6, 0.7], k: [1, -1], a: [-9.8, 19.6], e: -1, s: -104, o: [10.4, 30.4], oe: -1, of: 1, fg: 0.4, r: 0, u: HU }, p); }
  over.idle = [hang({}), hang({})];
  // up: the wrist is hauled over his head, a knee comes with it. The other hand forgets to
  function up(p) { return mix({ h: [-1, 17.6], n: [-1.6, 29], b: 1.5, f: [7.4, 8], g: [-2.4, 0], k: [1, -1], a: [-9.6, 38.6], e: 1, s: 146, o: [12.4, 25], oe: 1, fg: 0, r: 8, u: [-30, 0, 0, 0] }, p); }
  over.tell_S = [hang({ a: [-6, 26], s: 100, o: [11, 21] }), up({ h: [-1, 17], a: [-9.6, 34], s: 112, f: [5, 4] }), up({ r: 14, a: [-9.8, 39.4], s: 152, f: [7.8, 9] }), up({}), up({ r: 7 })];
  // shut: let down between his own knees, the blade upright before him, the other wrist held up behind like a fencer's
  function shut(p) { return mix({ h: [-1, 9], n: [-1.6, 20.6], b: 0.4, f: [9, 0], g: [-11, 0], k: [1, -1], a: [10.4, 18], e: -1, s: 90, o: [-11, 25.6], oe: -1, of: 0, r: -8, u: [10, -10, 0, 0] }, p); }
  over.tell_G = [hang({ h: [-0.6, 13.6], n: [-0.4, 25], a: [8, 19], s: 60, f: [6, 0], g: [-7, 0], o: [-2, 25], oe: -1, of: 0 }), shut({ h: [-1, 10.6], n: [-1.4, 22], s: 82 }), shut({ h: [-1, 8.4], n: [-1.6, 19.8], r: -12 }), shut({}), shut({ h: [-1, 8.8], n: [-1.6, 20.4] })];
  // folded: the string of the head has been let go. He hangs from his own hips, and one hand is behind his back
  function fold(p) { return mix({ h: [-4, 15.6], n: [6, 20.6], b: -1.6, f: [1.6, 0], g: [-7.6, 0], k: [1, 1], a: [-4.6, 22], e: 1, s: 206, l: 9, sb: 1, o: [9.4, 7.4], oe: 1, of: 1, r: -38, u: [0, 0, 0, 0] }, p); }
  over.tell_F = [hang({ h: [-1.4, 16], n: [2, 26.6], a: [-7, 18], s: 230, sb: 1, r: -20 }), fold({ n: [5, 23], l: 14, r: -30, o: [11, 12] }), fold({ n: [6.4, 19.6], r: -46 }), fold({}), fold({ r: -40, n: [6, 20.4] })];

  var FL = [6, -14, 0, 0];                                   // feet in a lunge: the front one flatter, the back one on its point
  clip('strike', [up({ s: 172, a: [-8.6, 39] }), up({ h: [0.4, 16], n: [-0.6, 27], b: 2, f: [9, 5], a: [-7.6, 39.6], s: 190, o: [10, 25] }), { o: [6, 26], oe: 1, k: [1, -1], fg: 0 }, { o: [-10, 28.4], oe: 1, fg: 0, u: FL }, { o: [-11, 24], oe: 1, fg: 0, u: FL }]);
  clip('guard', [{ o: [10, 21], oe: 1, k: [1, -1] }, { k: [1, -1], o: [-7, 30], oe: -1, of: 0, r: 6 }, { k: [1, -1], o: [-9, 31], oe: -1, of: 0, r: -2 }, { o: [9.6, 19], oe: 1, of: 1, k: [1, -1] }]);
  clip('feint', [{ o: [10, 22], oe: 1, k: [1, -1] }, { o: [12, 14], oe: 1, h: [0, 13.4], n: [5.6, 20] }, fold({ h: [-1, 13], n: [7, 18], f: [6, 0], g: [-8, 0], a: [-7, 15], s: 194, l: 20, o: [12, 5], y: 40, t: -20 }), { o: [11, 7], oe: 1, y: 20, t: -10 }, { o: [-9, 25], oe: 1, u: FL }, { o: [-8, 22], oe: 1, u: FL }]);
  clip('hit', [{ f: [8, 3], g: [-1, 1], o: [10, 33], oe: 1, k: [1, -1], u: [-20, -30, 0, 0.6], fg: 1, r: 38 }, { f: [8, 1.4], o: [10, 25], oe: 1, fg: 0, k: [1, -1], u: [-20, -20, 0, 0.4], r: 26 }, { o: [10, 17], oe: 1, r: -20, k: [1, -1] }]);
  // opened: he drops, and is left hanging from his own wrists
  function limp(p) { return mix({ h: [-2.6, 8.6], n: [0.4, 19.6], b: -0.8, f: [5.6, 0], g: [-8.6, 0], k: [1, -1], a: [-10.4, 28], e: 1, s: -112, o: [10.6, 27.4], oe: -1, of: 0, fg: 0, r: -44, q: [1, -0.6], u: [-10, -20, 0, 0] }, p); }
  over.stagger = [mix(G.POSE.rival.stagger[0], { f: [9, 4], g: [-1, 1], o: [10, 36], oe: 1, k: [1, -1], r: 40, u: [-20, -30, 0, 0.6] }), mix(G.POSE.rival.stagger[1], { a: [-11, 34], s: 160, o: [9, 33], oe: 1, k: [1, -1], r: 30, u: [-20, -20, 0, 0.8] }), limp({ h: [-3, 14], n: [-3, 25], s: 220, a: [-12, 28], o: [8, 30], r: 0, u: [-20, -20, 0, 0.6] }), limp({ h: [-2.8, 7], n: [0, 18], r: -34 }), limp({}), limp({ r: -40 }), limp({ h: [-2.4, 8.2], r: -48 })];
  clip('clash', [{ k: [1, -1], o: [-6, 28], oe: 1, of: 0 }, { k: [1, -1], o: [-5, 29], oe: 1, of: 0 }, { k: [1, -1], o: [-6, 29], oe: 1, of: 0 }, { k: [1, -1], o: [9, 20], oe: 1 }]);
  clip('lock', [{ o: [-8, 26], oe: 1, k: [1, -1] }, { o: [-8, 27], oe: 1, k: [1, -1] }]);
  // the strings are cut: elbows, head, wrists. He hangs a moment from his shoulders, looking at nothing. Then those
  function dead(p) { return mix({ h: [-1.6, 15.4], n: [-0.6, 26.8], b: 0, f: [2, 0], g: [-3, 0], k: [1, -1], a: [-7.4, 11], e: -1, s: -96, o: [7, 11], oe: 1, of: 1, r: -50, q: [1, -0.6] }, p); }
  over.death = [
    mix(G.POSE.rival.hit[0], { f: [8, 3], g: [-1, 1], o: [10, 35], oe: 1, k: [1, -1], r: 40, u: [-20, -30, 0, 0] }),
    dead({ n: [-2.6, 27], b: 1.4, a: [-10, 33], e: 1, s: 120, o: [10, 33], oe: -1, r: 26, u: [-10, -10, 1.6, 0] }),
    dead({ a: [-10, 32], e: 1, s: 150, o: [10, 32], oe: -1, r: -30, u: [-10, -10, 2.4, 0] }),
    dead({ a: [-9, 24], e: 1, s: 210, o: [10, 32.6], oe: -1, r: -56, u: [-10, -10, 3.6, 0] }),
    dead({ o: [8, 16], u: [-10, -10, 5, 0] }), dead({ r: -54, u: [-10, -10, 5, 0] }), dead({ n: [-0.8, 26.7], u: [-10, -10, 5, 0] }),
    dead({ h: [-2, 11], n: [-3, 21], b: -1, f: [6, 0], g: [-6, 0], a: [-8, 7], o: [7, 14], r: -40, u: [0, 0, 6, 0] }),
    dead({ h: [-3, 5], n: [-1, 14.4], b: -2, f: [8.6, 0], g: [-9.6, 0], a: [-10, 3], s: 184, o: [7, 6], r: -50, u: [0, 0, 7, 0] }),
    dead({ h: [-4, 3], n: [4, 8], b: -2.4, f: [8, 0], g: [-12, 0], a: [-9, 1.4], s: 181, w: [-10, 0.6], o: [12, 2], r: -76, u: [10, -30, 7, 0] }),
    dead({ h: [-4, 2.4], n: [6.2, 4], b: -1.6, f: [7, 0], g: [-14, 0], a: [-6, 1], s: 180, w: [-10, 0.5], o: [15, 0.8], r: -96, q: [0, 0.4], u: [20, -36, 7, 0] }),
    dead({ h: [-4, 2.4], n: [6.2, 3.8], b: -1.6, f: [7, 0], g: [-14, 0], a: [-6, 1], s: 180, w: [-10, 0.5], o: [15, 0.8], r: -98, q: [0, 0.4], u: [20, -36, 7, 0] })];
  // he beats time with the sword; the free hand turns over, and invites
  over.taunt2 = [hang({ a: [-11, 32], e: 1, s: 104, o: [11, 24], r: 6 }), hang({ a: [-13, 26], e: 1, s: 142, o: [13, 28], fg: 1, r: -16 }), hang({ a: [-11, 34], e: 1, s: 98, o: [11, 22], r: 16 }), hang({ a: [-13, 26], e: 1, s: 144, o: [13.4, 28], fg: 1, r: -14 }), hang({ r: 4 })];
  function clap(o, a, r) { return hang({ a: a, e: -1, s: -90, w: [-15, 21.4], o: o, oe: 1, r: r }); }
  over.taunt = [hang({}), clap([6, 24], [1, 23], 4), clap([4.4, 25], [3, 24.6], -10), clap([8, 26], [0, 23], 8), clap([4.4, 25], [3, 24.6], -12), clap([8, 27], [-1, 24], 14), clap([8, 27], [-1, 24], 16), clap([4.4, 25], [3, 24.6], -8), clap([9, 26], [-2, 23], 10), clap([12, 27], [-6, 24], 12), hang({ r: 8 }), hang({})];
  // the bow at the end of the evening, on three strings; and one eye up at you
  over.victory = [hang({}), hang({ h: [-1, 17], n: [0, 28.8], a: [-12, 30], e: 1, s: 128, o: [13, 31], oe: -1, fg: 1, r: 14 }), hang({ h: [-1.4, 17], n: [0, 28.8], a: [-13, 32], e: 1, s: 140, o: [14, 33], oe: -1, fg: 1, r: 18 }), hang({ h: [-5, 15.4], n: [6, 21.4], b: -1.6, f: [5, 0], g: [-5, 0], k: [1, 1], a: [-10, 25], e: 1, s: 166, o: [5, 10], oe: 1, r: -34 }), hang({ h: [-5.4, 15], n: [6.6, 19.4], b: -2, f: [5, 0], g: [-5, 0], k: [1, 1], a: [-10, 26], e: 1, s: 160, o: [4, 8], oe: 1, r: -60 }), hang({ h: [-5.4, 15], n: [6.4, 20.2], b: -1.8, f: [5, 0], g: [-5, 0], k: [1, 1], a: [-10, 26], e: 1, s: 162, o: [4, 8.4], oe: 1, r: 8 })];

  // hauled along by one wrist, the rest of him behind it
  clip('dash', [{ h: [-4, 14], n: [2.6, 24.6], k: [1, -1], o: [14, 30], oe: -1, of: 0, fg: 0, u: [-20, -30, 0, 0] }, { h: [-3, 14.4], n: [7, 22.6], b: 1, f: [-11, 2.4], g: [-18, 5], k: [0.6, -0.6], a: [-7, 16], s: 193, o: [19, 31], oe: -1, of: 0, fg: 0, r: -20, u: [-26, -30, 0, 0] }, { h: [-3, 14.4], n: [7.4, 21.8], b: 1.2, f: [-13, 3.4], g: [-19, 7.6], k: [0.6, -0.6], a: [-7, 15], s: 188, o: [19.4, 30], oe: -1, of: 0, fg: 0, r: -24, u: [-36, -44, 0, 0] }, { h: [-3, 14.6], n: [7.2, 22.4], b: 1.1, f: [-10, 2.2], g: [-18, 6], k: [0.7, -0.6], a: [-7, 15.6], s: 191, o: [19, 30.6], oe: -1, of: 0, fg: 0, r: -18, u: [-30, -40, 0, 0] }]);
  clip('leap', [{ k: [1, -1], o: [8, 12], oe: 1, of: 1 }, { k: [1, -1], f: [3, 5], g: [-5, 2], o: [8, 44], oe: 1, fg: 0, r: -20, u: [-34, -34, 0, 0] }, { k: [1, -1], f: [5, 9], g: [-5, 6], o: [13, 38], oe: -1, fg: 0, u: [-34, -36, 0, 0] }]);
  clip('air', [{ k: [1, -1], f: [6, 11], g: [-10, 6], o: [14, 33], oe: 1, r: -14, u: [-36, -36, 0, 0] }, { k: [1, -1], f: [7, 12], g: [-11, 7], o: [14, 35], oe: 1, r: -18, u: [-36, -36, 0, 0] }]);
  clip('fall', [{ k: [1, 0.5], f: [-8, 15], g: [-16, 22], o: [-9, 36], oe: 1, fg: 0, u: [-20, -40, 0, 0.5] }, { k: [1, 0.5], f: [-9, 16], g: [-17, 23], o: [-10, 37], oe: 1, fg: 0, u: [-20, -40, 0, 0.5] }]);
  clip('land', [{ k: [1, -1], o: [-8, 22], oe: 1, r: -30, u: [6, -10, 0, 0] }, { k: [1, -1], o: [-9, 20], oe: 1, r: -34, u: [6, -10, 0, 0] }, { k: [1, -1], o: [10, 18], oe: 1 }]);
  // on the point of one shoe, the other foot at his knee
  clip('spin', [{ h: [0, 15.6], n: [-0.4, 26.6], f: [4, 7], g: [-1, 0], k: [1, 1], o: [8, 30], oe: 1, u: [-30, -26, 0, 0] }, { h: [0.6, 15.8], n: [1, 26.8], f: [-3, 7], g: [1, 0], k: [1, 1], o: [-9, 30], oe: 1, u: [-30, -26, 0, 0] }, { o: [-9, 27], oe: 1, k: [1, -1], u: FL }, { o: [-8, 26], oe: 1, k: [1, -1], u: FL }]);
  clip('slash2', [{ o: [8, 22], oe: 1, k: [1, -1] }, { o: [-7, 24], oe: 1, u: FL }, { o: [-8, 20], oe: 1, k: [1, 1], u: FL }, { o: [-9, 22], oe: 1, f: [8, 3], k: [1, 1], u: [-20, -10, 0, 0] }, { o: [10, 21], oe: 1, k: [1, -1] }]);
  clip('thrust', [{ o: [11, 23], oe: 1, fg: 0, k: [1, -1] }, { o: [-11, 26], oe: 1, fg: 0, u: FL }, { o: [-11.6, 23], oe: 1, fg: 0, u: FL }, { o: [-8, 20], oe: 1, k: [1, -1] }]);
  clip('parry', [{ o: [-8, 30], oe: -1, of: 0, f: [7, 2], k: [1, -1], u: [-20, 0, 0, 0] }, { o: [-10, 30], oe: -1, of: 0, f: [7, 4], k: [1, -1], u: [-20, 0, 0, 0] }, { o: [9, 21], oe: 1, k: [1, -1] }]);
  clip('skid', [{ k: [1, -1], o: [11, 16], oe: 1, r: -14 }, { k: [1, -1], o: [11, 17], oe: 1, r: -12 }]);
  over.kneel = [limp({}), limp({ h: [-2.6, 8.4], r: -48 })];
  clip('bow', [hang({ s: -80 }), hang({ h: [-4, 15.6], n: [5, 23.6], b: -1, k: [1, 1], a: [-10, 24], e: 1, s: 164, o: [5, 14], r: -26, f: [5, 0], g: [-4, 0] }), hang({ h: [-5, 15.4], n: [6.4, 20], b: -1.8, k: [1, 1], a: [-10, 26], e: 1, s: 160, o: [4, 9], r: -56, f: [5, 0], g: [-4, 0] }), hang({ h: [-3, 16], n: [4, 24], k: [1, 1], a: [-10, 22], e: 1, s: 176, o: [7, 14], r: 8, f: [5, 0], g: [-4, 0] })]);
  clip('sheathe', [{ k: [1, -1], o: [10, 22], oe: 1 }, { k: [1, -1] }, { k: [1, -1] }, { k: [1, 1], u: FL }]);
  clip('iai', [{ o: [-10, 22], oe: 1, u: FL }, { o: [-10, 20], oe: 1, u: FL }, { o: [-7, 19], oe: 1, k: [1, -1], u: FL }]);

  var BODY = {
    px: true, from: 'rival2', poses: 'rival', scale: [1.45, 1.66], face: 38, shoulder: 8.4, hipw: 2.8, drop: 3.4, arm: [11.8, 12], leg: [13.2, 13.8], ankle: 4.8, blade: 35.4, head: [10.4, 1.4],
    bladeu: 1.2, steel: [INK, INK, S2, S4, S4, P5], guard: guard, over: over, solid: [4.2, 3, 2.4], smearCol: [P5, P4, V3, V1],
    cloth: [
      { id: 'tails', C: 13, N: 7, th: [60, 300], pin: 'hip', top: [2.9, 3.6], drop: -2.6, hem: [7.4, 7.8], len: tailLen, mem: 0.02, air: 2.6, still: true, col: tailsCol, sub: 2 }
    ],
    manner: { wait: 0.1, breath: 0.6 },
    live: loosen,
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb; if (live) slacken(K, live.L);
      C.next(); C.sheet(K.tails, -1);
      if (!near) { arm(K, false, 0); C.blade(K, B); }
      arm(K, true, K.off ? 1 : 0);
      leg(K, true); leg(K, false); torso(K);
      C.next(); C.sheet(K.tails, 1);
      if (K.off) arm(K, true, 2);
      if (near) arm(K, false, 1);
      ruff(K); face(K);
      if (near) { C.blade(K, B); arm(K, false, 2); }
    },
    after: strings
  };
  G.body('k6', BODY);
  // the hand up there lets go for as long as it takes. He comes down on his feet, and that is where it begins: the head, the arms, the waist, the knees, one after another, a heap.
  // Then one string in the middle of the back takes all of him; the rest comes along as it can, the wrists last
  G.fall('k6', {
    launch: [
      { h: [-6, 17], n: [-2, 25.6], b: -3.4, f: [8, 7], g: [5, 4], k: [1, 1], a: [12, 19], s: -46, e: 1, o: [13, 24], oe: 1, fg: 0, r: -60, q: [1.4, -1], u: [10, -20, 0, 0.6] },
      { h: [-4, 18], n: [-8, 28], b: -2, f: [7, 11], g: [1, 6], k: [1, -1], a: [3, 23], s: -70, e: 1, o: [4, 31], oe: -1, fg: 0, r: -34, u: [-30, -40, 0, 1] },
      { h: [-1, 19], n: [-9, 27], b: 2, f: [13, 15], g: [6, 7], k: [-1, 1], a: [-20, 33], s: 236, e: 1, o: [2, 36], oe: 1, fg: 0, r: 44, u: [-36, -10, 0, 1] },
      { h: [-2, 19], n: [-5, 30], b: 1, f: [-7, 6], g: [6, 5], k: [1, 1], a: [-15, 33], s: 236, e: 1, o: [8, 40], oe: 1, fg: 0, r: 30, u: [10, -36, 0, 0.6] },
      { h: [-2, 17], n: [-3, 28.4], b: 0, f: [4, 3], g: [-6, 2], k: [1, -1], a: [-13, 33], s: 230, e: 1, o: [9, 38], oe: -1, fg: 0, r: 8, u: [-20, -30, 0, 0.4] }],
    tumble: [
      { h: [-2, 15], n: [-1.4, 26.4], b: 0, f: [4, 0], g: [-5.4, 0], k: [1, -1], a: [-13, 32], s: 226, e: 1, o: [10, 36], oe: -1, fg: 0, r: -62, q: [1, -0.6], u: [0, -10, 0, 0.6] },
      { h: [-2, 14.4], n: [-1, 25], b: -0.6, f: [4, 0], g: [-6, 0], k: [1, -1], a: [-9, 11], s: 206, o: [8, 10], of: 1, fg: 0, r: -80, q: [1, -1], u: [0, -10, 0, 1] },
      { h: [-3.4, 12.6], n: [5, 15], b: -3, f: [5, 0], g: [-7.4, 0], k: [1, -1], a: [2, 3], s: 184, o: [11, 3], of: 1, fg: 0, r: -96, q: [1, -1], u: [0, -20, 0, 1] },
      { h: [-3, 5], n: [4, 11], b: -3.4, f: [10, 0], g: [-12, 0], k: [1, -1], a: [-6, 1.4], s: 182, o: [13, 1], of: 1, fg: 0, r: -96, q: [1, -1], u: [0, -34, 0, 1] },
      { h: [-3, 2.8], n: [6, 6], b: -2.8, f: [13, 0], g: [-15, 0], k: [1, -1], a: [-7, 1], s: 180, o: [16, 0.8], of: 1, fg: 0, r: -104, q: [0.6, -0.6], u: [0, -40, 0, 1] }],
    rise: [
      { h: [-3, 2.8], n: [6, 6], b: -2.8, f: [13, 0], g: [-15, 0], k: [1, -1], a: [-7, 1], s: 180, o: [16, 0.8], of: 1, fg: 0, r: -104, q: [0.6, -0.6], u: [0, -40, 0, 1] },
      { h: [-6, 14], n: [4.6, 15.6], b: -7, f: [-5, 0.6], g: [-10, 0], k: [1, 1], a: [3, 3], s: 196, o: [10, 3.4], of: 1, fg: 0, r: -92, q: [1, -1], u: [-30, -44, 0, 0.8] },
      { h: [-2.4, 19.6], n: [1.6, 29.6], b: -3, f: [-1, 5], g: [-5, 4], k: [1, 1], a: [1, 15], s: -98, o: [6, 15], of: 1, fg: 0, r: -66, q: [1, -0.6], u: [-40, -44, 0, 0.5] },
      hang({ h: [-1.2, 17], n: [0, 28.6], b: 0.6, a: [-7, 13], o: [8, 14], oe: 1, r: -30, u: [-30, -36, 0, 0.3] }), hang({ a: [-9.8, 23], o: [10.4, 33], r: 6 })]
  }, { tumble: [60, 65, 65, 60, 90], rise: [110, 160, 150, 120, 110] }, { tumble: [0.4, 0.4, 0.35, 0.3, 0], rise: [0.6, 0.45, 0.45, 0.3, 0] });
})(globalThis.RIVAL = globalThis.RIVAL || {});
