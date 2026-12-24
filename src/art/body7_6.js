// SHOW ME MY RIVAL - THE MARIONETTE (k6), the Rival of the Wager: a puppet of himself, hung in the puppet theatre.
// He does not stand. The strings hold his shoulders, his elbows, his wrists and his head; everything below that lags behind,
// toes brushing the boards. A pull is sudden, the loose limbs follow, then he hangs dead still. See ART7.md, "Bodies".
// K.u = [near foot, far foot: degrees away from tiptoe (- hangs, + flat or kicked up), strings cut 0..7, slack 0..1]
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, RAD = M.PI / 180;
  var CL = P7.cloth, AU = P7.gold, BO = P7.bone, NI = P7.night, WO = P7.wood, ST = P7.steel, VI = P7.violet;
  function hash(n) { n = M.imul(n + 11, 374761393); n = M.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) % 1000 / 1000; }
  var HT = new Float32Array(1024), hi; for (hi = 0; hi < 1024; hi++) HT[hi] = hash(hi);
  function pick(r, t) { var n = r.length - 1; return r[t < 0 ? 0 : t > n ? n : t | 0]; }

  // ---------------------------------------------------------------- lacquer: turned wood, red and black, worn to the grain where it rubs
  var RED = [NI[0], CL[0], CL[1], CL[2], CL[3], CL[4]], REDF = [NI[0], CL[0], CL[1], CL[1], CL[2]], SN = P7.stone, BLK = [NI[0], SN[0], SN[1], SN[3], SN[4], SN[5]], BLKF = [NI[0], SN[0], SN[1], SN[2], SN[3], SN[4]];
  // one long reflection down the lit side is what makes it lacquer and not cloth
  function gloss(t, along, side) { return side > 0.12 && side < 0.42 && along > 2 && along < 19 ? t + 1.3 : t > 3.9 ? 3.9 : t; }
  function wornEnd(t) { return t; }
  var red = mat(RED, 0.7, 4.2, gloss), redF = mat(REDF, 0.3, 4.4, wornEnd), blk = mat(BLK, 0, 4.2, gloss), blkF = mat(BLKF, 0.2, 4.4, gloss), ball = mat([AU[0], AU[1], AU[2], AU[3], AU[4]], 0.3, 4.2), ballF = mat([AU[0], AU[0], AU[1], AU[2], AU[3]], 0, 4), pale = mat([BO[0], BO[1], BO[2], BO[3], BO[4]], 0.6, 4), paleF = mat([BO[0], BO[0], BO[1], BO[2], BO[3]], 0.4, 3.6);
  // one bone: slim at its ends, full in the middle, a ring of the other lacquer near each joint
  function bone(ax, ay, bx, by, r0, rm, r1, m, ring) {
    var dx = bx - ax, dy = by - ay, mx = ax + dx * 0.42, my = ay + dy * 0.42;
    C.next(); C.cap(mx, my, rm, bx, by, r1, m); C.cap(ax, ay, r0, mx, my, rm, m);
    C.cap(ax + dx * 0.80, ay + dy * 0.80, r1 + 0.35, ax + dx * 0.84, ay + dy * 0.84, r1 + 0.35, ring);
  }
  function joint(x, y, r, m) { C.next(); C.cap(x, y, r, x, y, r, m); }

  // ---------------------------------------------------------------- the harlequin coat
  var TURN = 0, COAT = [VI[0], VI[0], VI[1], VI[2], AU[1], AU[1], AU[2], AU[3]];
  function loz(p, q) { return (M.floor(p + q) + M.floor(p - q)) & 1; }
  var bodice = mat(COAT, 0.8, 3.7, function (t, along, side) {
    var lon = M.asin(M.max(-1, M.min(1, side))) / RAD - TURN; if (t < 0) t = 0; if (t > 3) t = 3;
    if (M.abs(lon) < 7) return along % 5 < 2 ? 7.5 : 0;                                    // the front edge, and its buttons
    return loz(lon / 44 + 40, along / 8 + 0.25) ? t + 4 : t;
  });
  var PUFF = [VI[0], VI[0], VI[1], VI[2], AU[0], AU[1], AU[2], AU[3]];
  function puffSh(k) { return mat(PUFF, 0, 4.2 - k * 0.8, function (t, along, side) { if (t < 0) t = 0; if (t > 3) t = 3; var s = M.asin(M.max(-1, M.min(1, side))) * 1.5 + 20.1; return s - (s | 0) < 0.36 ? t + 4 : t; }); }
  var puff = puffSh(0), puffF = puffSh(1);
  function tailLen(th) { var b = 0.5 - 0.5 * M.cos(th * RAD); return 9 + 27 * b * b; }
  function tailsCol(U, V, T, inner) {
    var k = M.min(3, U * 4 | 0), f = U * 4 - k, a = HT[k + 9], t, w; if (V > 0.80 + 0.2 * a) return 0;
    if (V > 0.30) { w = (V - 0.30) * (0.45 + 0.4 * HT[k + 31]) + (V > 0.66 && HT[(V * 30 | 0) + k * 50] < 0.3 ? 0.1 : 0); if (M.abs(f - 0.5) * 2 > 1 - w) return 0; }
    if (inner) return pick(LINING, V > 0.77 + 0.2 * a ? 3.4 : 1.5 + T * 1.6 + M.sin(U * 44 + V * 2) * 1.3);
    t = 1.9 + T * 1.9 + M.sin(U * 38) * (0.2 + V * 0.5); t = t < 0 ? 0 : t > 3 ? 3 : t;
    if (V > 0.75 + 0.2 * a) return AU[t < 1.4 ? 1 : 2];
    return COAT[(loz(U * 4 + 20.5, V * 3.4) ? t + 4 : t) | 0];
  }
  var LINING = [NI[0], CL[0], CL[0], CL[1], CL[2]];
  function bowCol(U, V, T, inner) { return V > 0.9 && U > 0.5 ? 0 : pick(RED, (inner ? 1 : 2.2) + T * 1.6); }
  function bowW(v) { return 1.3 + 0.9 * M.sin(v * 4) + v * 0.5; }

  // coins sewn to the torn ends: [column, row]. They swing with the cloth; their light never changes
  var COINS = [1, 5, 3, 6, 5, 6, 7, 6, 9, 6, 11, 5];
  function coins(q, near) {
    var i, o, x, y;
    for (i = 0; i < COINS.length; i += 2) {
      o = COINS[i + 1] * q.C + COINS[i]; if (q.z[o] >= 0 !== near) continue; x = q.x[o]; y = q.y[o] - 1.6; if (y < 1.2) y = 1.2;
      C.next(); C.cap(x, y, 1.25, x, y, 1.25, near ? COIN : COINF); C.px(x - 0.2, y - 0.1, AU[1]);
    }
  }
  var COIN = mat([AU[1], AU[2], AU[3]], 1.2, 1.6), COINF = mat([AU[0], AU[1], AU[2]], 1, 1.4);

  // ---------------------------------------------------------------- the ruff: a wheel of starched pleats
  var RUFF = C.grid(25, 3, { sub: 1, col: function (U, V, T, inner) {
    var a = U * 24, k = a | 0, f = a - k, t = k & 1 ? 4.6 - f * 0.9 : 1.5 + f * 1.3; if (V > 0.88) return BO[k & 1 ? 4 : 3]; if (V < 0.34) t -= 1.6; if (U > 0.5) t -= 0.7; return pick(BO, t);
  } }), PT = [0, 0, 0], NECK = { pin: 'neck' };
  function ruff(K) {
    var i, j, r, o;
    for (j = 0; j < 25; j++) for (i = 0; i < 3; i++) {
      r = 2.4 + 3.1 * i; o = i * 25 + j; C.ringPt(NECK, K, j * 15 * RAD, r, r * 1.05, -1.2 + (j & 1 ? 0.9 : -0.9) * i * 0.6 - (i === 1 ? 0.4 : 0), PT);
      RUFF.x[o] = PT[0]; RUFF.y[o] = M.max(0.3, PT[1] - PT[2] * 0.36); RUFF.z[o] = PT[2];
    }
  }

  // ---------------------------------------------------------------- the face: one half laughs, the other weeps, and they do not quite meet
  function skull(v) { return M.sqrt(M.max(0, 1 - v * v)) * (v < 0 ? 1 + v * 0.24 : 1); }
  var RX = 4.7, RY = 6.6, HAIR = [NI[0], SN[0], SN[1], SN[2], SN[3]];
  function hairSh(lon, v, l) { return pick(HAIR, 0.4 + l * 2.8 + M.sin(v * 11 + M.abs(lon) * 0.05) * 0.8); }
  function shade(lon, l, k) { var t = k + l * 2.3; if (M.abs(lon) > 58) t -= 1; return BO[t < 1 ? 1 : t > 4 ? 4 : t | 0]; }
  function laugh(lon, v, l) {
    var y = v * RY * 2, u, e, w; if (lon >= 0) return 0; if (lon < -78) return hairSh(lon, v, l);
    if (lon > -5) return AU[l > 0.45 ? 4 : 3];
    u = (lon + 29) / 17; if (u > -1 && u < 1) { e = 3.4 - u * u * 3.4; w = 1.5 - u * u * 0.6; if (y > e - w && y < e + w * 0.8) return NI[0]; if (y >= e + w * 0.8 && y < e + w * 0.8 + 1) return BO[2]; }
    u = (lon + 27) / 21; if (u > -1 && u < 1) { e = 8.4 - u * u * 2.4; if (y > e - 0.6 && y < e + 0.6) return BO[1]; }
    u = lon / -56; if (u < 1) { e = -5.6 + u * u * 5.4; w = 2.3 * (1 - u * u * 0.75); if (y > e - w && y < e + w) return y > e + w - 1.7 && (-lon % 11) > 2.4 && u < 0.8 ? BO[3] : NI[0]; if (y <= e - w && y > e - w - 1) return BO[2]; }
    return shade(lon, l, 2.9);
  }
  function weep(lon, v, l) {
    var y = v * RY * 2, u, e, w; if (lon < 0) return 0; if (lon > 78) return hairSh(lon, v, l);
    if (lon < 3) return AU[2];
    u = (lon - 26) / 16; if (u > -1 && u < 1) { e = 2.2 - u * 1.8; w = 1.5 - u * u * 0.8; if (y > e - w && y < e + w * 0.7) return NI[0]; if (u > -0.2 && u < 0.3 && y <= e - w && y > e - w - 3) return AU[3]; }
    u = (lon - 25) / 20; if (u > -1 && u < 1) { e = 6 - u * 2.4; if (y > e - 0.6 && y < e + 0.6) return BO[0]; }
    u = lon / 46; if (u < 1) { e = -5 - u * u * 4; w = 1.7 * (1 - u * u * 0.7); if (y > e - w && y < e + w) return NI[0]; }
    return shade(lon, l, 1.9);
  }
  // a wig carved out of one block and lacquered
  var WIG = [4.0, 4.6, 3.2, 6.8, 0.6, 8.2, -3.2, 8.6, -6.2, 6.2, -7.2, 2, -6.6, -2.6, -4.4, -4.6, -2, 0], ROLL = mat(HAIR, 0.4, 4);
  function wigSh(x, y) { return pick(HAIR, 1.3 + y * 0.17 + M.sin(x * 1.25 - y * 1.25 + 0.6) * 1.1); }
  function face(K) {
    var x = M.round(K.head[0] * 2) / 2, y = M.round(K.head[1] * 2) / 2, a = K.r * RAD, yaw = C.near(0, 12 + K.look), c = M.cos(a), s = M.sin(a), f = M.abs(yaw) > 90 ? -1 : 1;
    C.next(); C.poly(WIG, wigSh, x, y, K.r, f, 1); C.egg(x - 0.7 * c * f, y + 0.4, K.r, yaw, RX + 0.6, RY + 0.6, skull, hairSh);
    C.next(); C.egg(x + s * 0.35, y - c * 0.35, K.r, yaw, RX, RY, skull, weep); C.egg(x - s * 0.35, y + c * 0.35, K.r, yaw, RX, RY, skull, laugh);
    if (f > 0) { C.next(); C.cap(x - c * 4.6 + s * 1.2, y - s * 4.6 - c * 1.2, 1.5, x - c * 5.4 + s * 1.2, y - s * 5.4 - c * 1.2, 1.5, ROLL); C.next(); C.cap(x - c * 4.2 + s * 4, y - s * 4.2 - c * 4, 1.3, x - c * 5 + s * 4, y - s * 5 - c * 4, 1.3, ROLL); }
  }

  // ---------------------------------------------------------------- the block of the body: a chest, a ball, a pelvis. You can see between them
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, w = 0.84 + 0.16 * M.abs(K.cos), dx, dy, L;
    TURN = 52 - K.yaw; TURN = C.near(0, TURN);
    dx = m[0] - h[0]; dy = m[1] - h[1]; L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    C.next(); C.cap(h[0] + dx * 1.6, h[1] + dy * 1.6, 2.7 * w, h[0] - dx * 0.4, h[1] - dy * 0.4, 3.1 * w, blk);
    C.next(); C.cap(h[0] + dx * 4, h[1] + dy * 4, 1.2, m[0], m[1], 1.2, blk);
    C.next(); C.cap(n[0] - U[0] * 5, n[1] - U[1] * 5, 4.7 * w, m[0] + dx * 1.2, m[1] + dy * 1.2, 2.2 * w, bodice); joint(m[0] - dx * 1.9, m[1] - dy * 1.9, 1.6, ball);
    C.next(); C.cap(n[0] - U[0] * 1.5, n[1] - U[1] * 1.5, 1.7, n[0] + (K.head[0] - n[0]) * 0.5, n[1] + (K.head[1] - n[1]) * 0.5, 1.5, blk);
  }

  // ---------------------------------------------------------------- limbs
  
  function fl(y) { return y < 0.4 ? 0.4 : y; }
  function hand(x, y, a, m, spread) {                        // carved fingers. They hang from the wrist unless something spreads them
    var k, b, c, s, x1, y1, down = C.near(a, -90), col = m.r[3], col2 = m.r[4];
    a += down * 0.55 * (1 - spread); c = M.cos(a * RAD); s = M.sin(a * RAD); C.next(); C.cap(x, y, 1.15, x + c * 1.7, M.max(1.5, y + s * 1.7), 1.45, m);
    for (k = -1; k < 3; k++) {
      b = a + (k - 0.5) * (9 + 14 * spread) + (k < 0 ? -26 : 0); x1 = x + c * 1.8 - s * (k - 0.5) * 0.75; y1 = y + s * 1.8 + c * (k - 0.5) * 0.75; c = M.cos(b * RAD); s = M.sin(b * RAD);
      C.line(x1, fl(y1), x1 + c * 2.1, fl(y1 + s * 2.1), k === 2 ? col2 : col); x1 += c * 2.1; y1 += s * 2.1; b += C.near(b, -90) * 0.4 * (1 - spread) - 10 * spread; if (k >= 0) C.line(x1, fl(y1), x1 + M.cos(b * RAD) * 1.9, fl(y1 + M.sin(b * RAD) * 1.9), k === 2 ? col : m.r[2]);
      c = M.cos(a * RAD); s = M.sin(a * RAD);
    }
  }
  function arm(K, far, what) {                               // 1 the upper arm and its sleeve, 2 the forearm and hand, 0 both
    var s = far ? K.shF : K.sh, e = far ? K.elF : K.el, h = far ? K.handF : K.hand, dx, dy, L, b = far ? ballF : ball;
    if (what !== 2) {
      bone(s[0], s[1], e[0], e[1], 1.5, 1.9, 1.2, far ? blkF : red, far ? redF : blk);
      dx = e[0] - s[0]; dy = e[1] - s[1]; L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
      C.next(); C.cap(s[0], s[1], 2.7, s[0] + dx * 3, s[1] + dy * 3, 3.3, far ? puffF : puff); C.cap(s[0] + dx * 6, s[1] + dy * 6, 2.0, s[0] + dx * 6.1, s[1] + dy * 6.1, 2.0, b);
    }
    if (what === 1) { joint(e[0], e[1], 1.45, b); return; }
    dx = h[0] - e[0]; dy = h[1] - e[1]; L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    bone(e[0], e[1], h[0] - dx * 1.4, h[1] - dy * 1.4, 1.2, 1.85, 1.0, far ? blkF : red, far ? redF : blk); joint(e[0], e[1], 1.45, b); joint(h[0] - dx * 1.2, h[1] - dy * 1.2, 1.15, b);
    if (far) hand(h[0], h[1], M.atan2(dy, dx) / RAD, paleF, K.fg); else { C.next(); C.cap(h[0] - dx * 0.2, h[1] - dy * 0.2, 1.4, h[0] + dx * 0.8, h[1] + dy * 0.8, 1.35, pale); C.px(h[0] + 0.4, h[1] - 0.6, BO[1]); }
  }
  var SHOE = [-1.2, 1.3, 0.2, 1.7, 2.6, 1.5, 5.6, 0.5, 6.3, -0.2, 5.4, -0.7, 2.4, -0.9, -0.4, -1.4, -1.5, -0.4];
  function shoeN(x, y) { return x > 0.7 && x < 1.5 ? AU[2] : x > 5.3 ? AU[3] : pick(BLK, y > 0.7 ? 4 : y > -0.1 ? 3 : 2); }
  function shoeF(x, y) { return x > 0.7 && x < 1.5 ? AU[1] : x > 5.3 ? AU[2] : pick(BLKF, y > 0.7 ? 3 : 2); }
  function leg(K, far) {
    var h = far ? K.hipF : K.hipN, k = far ? K.knF : K.kn, f = far ? K.ftF : K.ft, b = far ? ballF : ball, y = f[1] + BODY.ankle, g = -52 + (far ? K.u[1] : K.u[0]), q;
    q = y + M.sin(g * RAD) * 5.8; if (q < 0.4 && y < 6) g = -M.asin(M.min(1, M.max(0, (y - 0.4) / 5.8))) / RAD;                  // toes do not go through the boards
    bone(h[0], h[1], k[0], k[1], 1.7, 2.3, 1.3, far ? blkF : red, far ? redF : blk); joint(h[0], h[1], 1.5, b);
    bone(k[0], k[1], f[0], y, 1.3, 2.05, 1.0, far ? blkF : red, far ? redF : blk); joint(k[0], k[1], 1.65, b);
    C.next(); C.poly(SHOE, far ? shoeF : shoeN, f[0], y, g); joint(f[0], y, 1.0, b);
  }
  // the hilt of a baton: a pear of black lacquer with a gold collar
  function guard(C, K) {
    var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1];
    C.next(); C.cap(x - c * 1, y - s * 1, 0.8, x - c * 3.6, y - s * 3.6, 1.35, blk); C.cap(x - c * 4.6, y - s * 4.6, 0.8, x - c * 4.7, y - s * 4.7, 0.8, ball); C.next(); C.cap(x + c * 1.9 - s * 0.9, y + s * 1.9 + c * 0.9, 0.9, x + c * 1.9 + s * 0.9, y + s * 1.9 - c * 0.9, 0.9, ball);
  }

  // ================================================================ the strings
  // order: near wrist, far wrist, near elbow, far elbow, near shoulder, far shoulder, head. Where they are tied above, out of the picture
  var TIE = [-13, 15, -20, 22, -6, 7, 1], CUT = [3, 4, 0, 1, 5, 6, 2], TOP = 104, live = null, TH = [BO[2], BO[2], BO[2], BO[1], BO[1], BO[0]];
  function tieOf(K, j) { return j === 0 ? K.hand : j === 1 ? K.handF : j === 2 ? K.el : j === 3 ? K.elF : j === 4 ? K.sh : j === 5 ? K.shF : K.head; }
  function strings(C, K) {
    var j, q, x, y, ax, i, n, u, sag, X, Y, cx, w, end, over, hx = K.head[0], hy = K.head[1], z, st = live; live = null;
    cx = st ? st.L[0] : K.neck[0] * 0.6;
    for (j = 0; j < 7; j++) {
      q = tieOf(K, j); x = q[0]; y = q[1] + (j === 6 ? 7.4 : j > 1 ? 1.4 : 0.8); if (j === 6) { x -= M.sin(K.r * RAD) * 7; y += M.cos(K.r * RAD) * 7 - 7; }
      ax = cx + TIE[j] * 0.45 + (x - cx) * 0.6; sag = (st ? st.L[2 + j] : 0) + K.u[3] * (4 + j); w = M.max(0, M.min(1, K.u[2] - CUT[j])); end = w * 0.8; n = (TOP - y) * 2 | 0; if (n < 2) continue; over = !(j & 1) && j < 4;
      for (i = 0; i < n; i++) {
        u = i / n; if (u < end) continue;
        X = x + (ax - x) * u + sag * M.sin(u * M.PI) * (j & 1 ? 1 : -1) + sag * 0.5 * M.sin(u * 6.28 + K.t * 1.7 + j) + (w > 0 ? w * 7 * M.sin((u - end) * 16 + K.t * 9 + j) * (1 - u) : 0); Y = y + i * 0.5;
        if (over) { z = (X - hx) * (X - hx) + (Y - hy) * (Y - hy); if (z < 66) continue; }
        if (u > 0.72 && (i % 7) > 7 - (u - 0.72) * 20) continue;                                      // it goes into the dark up there
        C.glow(C.X0 + X * 2, C.Y0 - Y * 2, TH[M.min(5, u * 5.4 | 0)], over);
      }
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
    dt = t - L[40]; dx = (a.x - s.px) * (a.flip ? -1 : 1); if (M.abs(dx) > 46) dx = 0;
    if (a.clip === 'idle' || a.clip === 'taunt2' || a.clip === 'taunt') {                            // he hangs in a slow draught; now and then a string is tried
      e = M.sin(t * 1.15); P[0] += e * 1.0; P[2] += e * 0.7; P[3] += M.sin(t * 2.3) * 0.25; P[11] += e * 0.8; P[25] += e * 0.8; P[16] += e * 1.1; P[5] += e * 1.9; P[7] += M.sin(t * 1.15 - 0.4) * 2.1; P[14] += M.sin(t * 1.15 - 0.7) * 3;
      if (a.clip === 'idle') {
        n = t / 2.7 | 0; q = t - n * 2.7; h = HT[n * 37 & 1023]; e = q < 0.07 ? q / 0.07 : M.exp((0.07 - q) * 4.5);
        if (h < 0.3) { P[17] += e * 7; P[16] += e * 2; } else if (h < 0.6) P[20] += e * (h < 0.45 ? 22 : -16); else if (h < 0.8) { P[6] += e * 6; P[5] += e * 2; } else { P[1] += e * 1.4; P[3] += e * 1.8; }
      }
    } else if (a.clip === 'tell_S') { P[5] += M.sin(t * 2) * 0.6; P[6] += M.sin(t * 1.6) * 0.4; }
    if (L[40] < 0 || dt > 0.4) { for (i = 0; i < 8; i++) { L[16 + i * 2] = P[LOOSE[i]]; L[17 + i * 2] = 0; } L[0] = P[2] * 0.6; L[1] = 0; dt = 0; }
    L[40] = t;
    for (i = 0; i < 8; i++) {
      o = 16 + i * 2; k = LOOSE[i]; if (dt > 0) { L[o] -= dx * LAG[i]; for (n = 0; n < 2; n++) { L[o + 1] += ((P[k] - L[o]) * STIFF[i] - L[o + 1] * DAMP[i] * 1.6) * dt / 2; L[o] += L[o + 1] * dt / 2; } }
      w = i < 2 ? BOTH[a.clip] ? 0 : 1 : i < 6 ? free : i === 6 ? 0.8 : free * 0.6; e = L[o] - P[k]; q = i === 6 ? 40 : 11; if (e > q) { e = q; L[o] = P[k] + q; } else if (e < -q) { e = -q; L[o] = P[k] - q; } P[k] += e * w;
    }
    if (P[6] < 0) P[6] = 0; if (P[8] < 0) P[8] = 0;
    L[1] += ((P[2] * 0.6 - L[0]) * 60 - L[1] * 9) * dt; L[0] += L[1] * dt - dx * 0.55; e = P[2] * 0.6; if (L[0] > e + 26) L[0] = e + 26; if (L[0] < e - 26) L[0] = e - 26;
    L[41] = dt; live = s; s.L = L;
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
  function hang(p) { return mix({ h: [-1.2, 16.4], n: [0.4, 28], b: 0.5, f: [3, 0.2], g: [-2.6, 0.7], k: [1, -1], a: [-9.8, 19.6], e: -1, s: -104, o: [10.6, 19.4], oe: 1, of: 1, r: -13, u: HU }, p); }
  over.idle = [hang({}), hang({ r: -14 }), hang({ h: [-1.2, 16.3] }), hang({ r: -13 }), hang({ r: -12 }), hang({})];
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
  clip('launch', [{ fg: 0, k: [1, -1], o: [10, 36], oe: 1, u: [-30, -30, 0, 1] }, { fg: 0, k: [1, -1], o: [-14, 34], u: [-36, -36, 0, 1] }]);
  clip('tumble', [{ k: [1, -1], u: [-30, -30, 0, 1] }, { k: [1, -1], u: [-30, -30, 0, 1] }, { k: [1, -1], u: [-30, -30, 0, 0.6] }, { k: [1, -1], o: [9, 14], oe: 1, r: -36 }]);
  clip('skid', [{ k: [1, -1], o: [11, 16], oe: 1, r: -14 }, { k: [1, -1], o: [11, 17], oe: 1, r: -12 }]);
  over.kneel = [limp({}), limp({ h: [-2.6, 8.4], r: -48 })];
  over.rise = [limp({ r: -36 }), limp({ h: [-2, 13], n: [0, 24], a: [-11, 30], o: [11, 30], r: -30 }), hang({ n: [0, 28.6], a: [-10, 25], r: 10 }), hang({})];
  clip('bow', [hang({ s: -80 }), hang({ h: [-4, 15.6], n: [5, 23.6], b: -1, k: [1, 1], a: [-10, 24], e: 1, s: 164, o: [5, 14], r: -26, f: [5, 0], g: [-4, 0] }), hang({ h: [-5, 15.4], n: [6.4, 20], b: -1.8, k: [1, 1], a: [-10, 26], e: 1, s: 160, o: [4, 9], r: -56, f: [5, 0], g: [-4, 0] }), hang({ h: [-3, 16], n: [4, 24], k: [1, 1], a: [-10, 22], e: 1, s: 176, o: [7, 14], r: 8, f: [5, 0], g: [-4, 0] })]);
  clip('sheathe', [{ k: [1, -1], o: [10, 22], oe: 1 }, { k: [1, -1] }, { k: [1, -1] }, { k: [1, 1], u: FL }]);
  clip('iai', [{ o: [-10, 22], oe: 1, u: FL }, { o: [-10, 20], oe: 1, u: FL }, { o: [-7, 19], oe: 1, k: [1, -1], u: FL }]);

  var BODY = {
    from: 'rival2', poses: 'rival', scale: [1.45, 1.66], face: 38, shoulder: 7.2, hipw: 2.6, drop: 3.4, arm: [11.8, 12], leg: [13.2, 13.8], ankle: 4.8, blade: 35.4, head: [8.4, 1.4],
    bladew: [2, 1], guard: guard, over: over, solid: [4.2, 3, 2.4],
    mat: { arm: red, armF: redF, glove: blk, gloveF: blkF, leg: red, legF: redF, boot: blk, bootF: blkF },
    cloth: [
      { id: 'tails', C: 13, N: 8, th: [48, 312], pin: 'hip', top: [2.9, 3.5], drop: -2.6, hem: [7.4, 7.4], len: tailLen, mem: 0.014, air: 2.9, col: tailsCol, sub: 2 },
      { id: 'bow', chain: true, N: 7, len: 13, w: 2, wid: bowW, ph: 1, air: 3, mem: 0.01, at: function (K, o) { var a = K.r * RAD; o[0] = K.head[0] - M.cos(a) * 6.8 + M.sin(a) * 1; o[1] = K.head[1] - M.sin(a) * 6.8 - M.cos(a) * 1; o[2] = 0; }, col: bowCol, solid: false, sub: 1 }
    ],
    live: loosen,
    draw: function (C, K) {
      var B = this; if (live) slacken(K, live.L); ruff(K);
      C.sheet(K.bow, 0); C.next(); C.sheet(K.tails, -1); coins(K.tails, false);
      if (!K.swN || K.sb) { arm(K, false, 0); C.blade(K, B); }
      arm(K, true, K.off ? 1 : 0);
      leg(K, true); leg(K, false); torso(K);
      C.next(); C.sheet(K.tails, 1); coins(K.tails, true);
      if (K.off) arm(K, true, 2);
      if (K.swN && !K.sb) arm(K, false, 1);
      C.next(); C.sheet(RUFF, -1); face(K); C.next(); C.sheet(RUFF, 1);
      if (K.swN && !K.sb) { C.blade(K, B); arm(K, false, 2); }
    },
    after: strings
  };
  G.body('k6', BODY);
})(globalThis.RIVAL = globalThis.RIVAL || {});
