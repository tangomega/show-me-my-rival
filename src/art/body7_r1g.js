// SHOW ME MY RIVAL - THE ONE THAT CAME BACK (r1g): the duelist (body7_r1.js) you killed in the last run, stood up again in fight 4.
// The colour has run out of him, only the lining and the scarf remember red. The cape hangs in long strips, the scarf hangs dead, one arm too,
// a corner of the face is missing and there is nothing behind it. Six wounds in six fixed places, each in the shape and colour of the blow that
// made it: a cut is a slanting line, a broken guard a cross that has burst, a feint a ring with a hole in it, bleeding a short mouth that runs.
// Wounds and eyes are painted in marker indices (MW, ME) that mean nothing to the palette; the actor's map7 gives them their
// colours each frame, so they beat, flash and burn while the body itself stands still between two steps.
// What it shows is the look object of R.GhostLook (src/art/ghost.js), found on the actor as a.glook. Drawn on the grid that is shown (px). See ART7.md, "Bodies".
(function (R) {
  'use strict';
  var G = R.Rig7, C = G.C, P7 = C.P7, mat = C.mat, M = Math, CL = P7.cloth, BO = P7.bone, NI = P7.night, ST = P7.steel, EM = P7.ember, FACE = G.visage, V = FACE.V;
  // The body: night 0; steel 0, 1, 2, 3, 5; bone 0 .. 3; cloth 0, 1. Then the move colours of the game (R.Pal.move) in the wounds, and one ember in the eyes.
  var MW = 128, ME = 152, MS = 154, RAD = M.PI / 180;           // wound w, tone t: MW + w * 4 + t (torn edge, dark, light, core). eye: rim, core. MS: a smouldering cut
  // What a wound's four tones are at rest (its core beats between two), and open again (core: two more)
  var REST = { S: [NI[0], 17, 18, 19, 18], G: [NI[0], 26, 27, 28, 27], F: [NI[0], 29, 30, 30, 29], B: [NI[0], 16, 17, 18, 17] };
  var BURN = { S: [NI[0], 18, 19, BO[4], 19], G: [NI[0], 27, 28, BO[4], 28], F: [NI[0], 29, 30, BO[4], 30], B: [NI[0], 17, 18, 19, 18] };
  var LAMP = { S: [1, 0.36, 0.2], G: [0.45, 0.85, 0.95], F: [0.75, 0.42, 1], B: [0.9, 0.16, 0.14] };
  var SAMPLE = { scars: ['S', 'G', 'F', 'B', 'S', 'G'], burn: 2, heat: 1, eyes: 1, lit: 6, dim: 1, flash: [0, 0, 0, 0, 0, 0] };      // what a still shows
  var look = null, st = null, scars = SAMPLE.scars;

  // ---------------------------------------------------------------- the wounds, set pixel by pixel: large for the body, small for the face. 0 torn edge, 1 dark, 2 light, 3 core, . nothing
  var MARK = {
    S: ['....023', '...0232', '..0332.', '.0332..', '0232...', '232....'],
    G: ['2.0.2', '0232.', '.3333', '0232.', '2.0.2'],
    F: ['.0220.', '022220', '220022', '220032', '023320', '.0220.'],
    B: ['22322', '03130', '.3.2.', '.3.1.', '.2...', '.3...', '.2...']
  }, SMALL = { S: ['..3', '.3.', '32.', '2..'], G: ['2.2', '.3.', '2.2'], F: ['.3.', '3.3', '.3.'], B: ['333', '.2.', '.3.', '.2.'] };
  function dab(w, x, y, small) {                                       // only where there is already something to wound
    var m = (small ? SMALL : MARK)[scars[w]], D = C.D, h = m.length, n = m[0].length, W = M.round(n * D), H = M.round(h * D), X0 = M.floor(C.X0 + x * D) - (W >> 1), Y0 = M.floor(C.Y0 - y * D) - (H >> 1), i, j, c;
    for (j = 0; j < H; j++) for (i = 0; i < W; i++) { c = m[M.floor(j / D)].charCodeAt(M.floor(i / D)); if (c !== 46 && C.at(X0 + i, Y0 + j)) C.set(X0 + i, Y0 + j, MW + w * 4 + c - 48); }
  }
  function onCape(K, w, i) {                                           // on the near side of the cape, whichever that is now
    var q = K.cape, a = i * 15 + 3, b = i * 15 + 11; if (q.z[b] > q.z[a]) a = b; if (q.z[a] > -2) dab(w, q.x[a], q.y[a] + 1, false);
  }

  // ---------------------------------------------------------------- cloth: seven strips, each torn off where it tore. [to U, how far down it goes, tone]
  var STRIP = [0.09, 0.66, 1, 0.25, 0.98, 2, 0.36, 0.74, 1, 0.50, 1, 2, 0.64, 0.80, 1, 0.78, 0.97, 2, 0.90, 0.66, 1, 1.01, 0.88, 1], TEAR = 0.34;
  function strip(U, V, k) {                                            // -> 0 nothing, 1 its dark edge, 2 cloth, 3 cloth that takes the light
    var i = 0, a = 0, e, d; while (U > STRIP[i]) { a = STRIP[i]; i += 3; } e = STRIP[i + 1]; d = STRIP[i] - U;
    if (V > e - (U - a) * 0.8) return 0; if (V < TEAR) return STRIP[i + 2] > 1 ? 3 : 2;
    if (d < (V - TEAR) * k) return 0; return U - a < 0.03 ? 1 : STRIP[i + 2] > 1 ? 3 : 2;
  }
  function capeCol(U, V, T, inner) { var s = strip(U, V, 0.11); return !s ? 0 : inner ? V < 0.8 ? CL[1] : CL[0] : V < 0.2 ? ST[2] : ST[s - 1]; }
  function coatCol(U, V, T, inner) { if (V > 0.2 && U > 0.47 && U < 0.55 || V > 0.72 + 0.28 * (U * 5 - (U * 5 | 0))) return 0; return inner ? NI[0] : (U * 5 | 0) & 1 ? BO[0] : ST[0]; }
  function scarfCol(U, V, T, inner) { return V > 0.86 && U < 0.5 ? 0 : inner || V > 0.4 && V < 0.6 ? CL[0] : CL[1]; }
  function scarfW(v) { return 2.6 + v; }

  // ---------------------------------------------------------------- the face: the same mask, after
  function ruin(D, bare) {
    var t = V.t, c = V.c, e = V.e, n = V.n, x, y, k; if (V.side) x = V.w; else x = c + t;
    for (y = e + M.round(3 * D); y < V.h; y++) for (k = x - M.round((y - e) * 0.22); k < V.w; k++) FACE.dot(k, y, 0);                                  // what is gone: the far corner of the jaw. Behind it is no one
    FACE.row(c - n - t, e - t, n + (V.side ? t : 0), NI[0], 3 * t); FACE.row(c - n, e, n - t, ME + 1, t); FACE.row(c - n - t, e, t, ME, t);          // the eyes: hollows now, and something in them
    if (!V.side) { FACE.row(c + t, e - t, 2 * t, NI[0], 3 * t); FACE.row(c + t, e, 2 * t, ME + 1, t); }
    if (!bare) { FACE.row(c - 2 * t - (V.side ? 0 : t), e + 2 * t, t, BO[1], M.round(3 * D)); FACE.row(c - M.round(1.6 * D), M.round(V.h * 0.8), M.round(1.8 * D), BO[0], t); }      // soot, where tears would run
  }
  function face(K) {
    var v = FACE.head(K, NI[0], BO[3], BO[2], BO[1], ruin), e, i, u, w, c, s, D = C.D; if (st) { e = st.geye; e[2] = e[5] = 0; e[0] = e[3] = K.head[0]; e[1] = e[4] = K.head[1]; } if (!v) return; c = M.cos(v.a * RAD); s = M.sin(v.a * RAD);
    u = -2.2; w = 3.4; dab(5, v.x + (v.yaw < 0 ? -1 : 1) * u * c - w * s, v.y + u * s + w * c, true); if (!e) return;
    for (i = 0; i < 2; i++) { u = ((i ? v.c + 1.5 * v.t : v.c - 0.5 * v.n) - v.w / 2) / D * (v.yaw < 0 ? -1 : 1); w = (v.h / 2 - v.e - 0.5) / D; e[i * 3] = v.x + u * c - w * s; e[i * 3 + 1] = v.y + u * s + w * c; e[i * 3 + 2] = i && v.side ? 0 : 1; }
  }

  // ---------------------------------------------------------------- the body under it
  var mail = mat([NI[0], ST[0], ST[1]], 0, 3), mailF = mat([NI[0], NI[0], ST[0]], 0, 3), plate = mat([ST[1], ST[2], ST[3]], 0, 3), plateF = mat([NI[0], ST[1], ST[2]], 0, 3);
  var hose = mat([NI[0], ST[0], ST[0]], 0, 3), hoseF = mat([NI[0], NI[0], ST[0]], 0, 3), boot = mat([BO[0], BO[0], BO[1]], 0, 3), bootF = mat([NI[0], BO[0], BO[0]], 0, 3), cuff = mat([BO[0], BO[1], BO[2]], 0, 3);
  function leg(K, B, far) {
    var k = far ? K.knF : K.kn, f = far ? K.ftF : K.ft, dx = f[0] - k[0], dy = f[1] + 2 - k[1], L = M.sqrt(dx * dx + dy * dy) || 1; dx /= L; dy /= L;
    C.leg(K, B, far); C.next(); C.cap(k[0] + dx * 0.6, k[1] + dy * 0.6, 2.4, k[0] + dx * 1.6, k[1] + dy * 1.6, 2.4, far ? bootF : cuff);
  }
  function torso(K) {
    var h = K.hip, m = K.mid, n = K.neck, U = K.U, w = 0.82 + 0.18 * M.abs(K.cos);
    C.next(); C.cap(m[0], m[1], 3.2 * w, h[0], h[1] + 0.6, 3.4 * w, mail); C.cap(n[0] - U[0] * 5.2, n[1] - U[1] * 5.2, 4.7 * w, m[0], m[1], 3.2 * w, mail);
    C.next(); C.line(h[0] - 3.4, h[1] + 2.4, h[0] + 3.4, h[1] + 2.4, BO[0], 2);
  }
  function wrap(K) { var n = K.neck, U = K.U, F = K.F, k = K.sin; C.next(); C.cap(n[0] - F[0] * 2.4 + U[0] * 0.4, n[1] - F[1] * 2.4 + U[1] * 0.4, 1.9, n[0] + F[0] * (1.2 + 1.6 * k), n[1] + F[1] * (1.2 + 1.6 * k), 2.1, WRAP); }
  var WRAP = mat([CL[0], CL[1], CL[1]], 0, 3), IRON = mat([ST[1], ST[2], ST[2]], 0, 3);
  function hilt(C, K) {
    var c = M.cos(K.s * RAD), s = M.sin(K.s * RAD), x = K.grip[0], y = K.grip[1];
    C.line(x - c * 4, y - s * 4, x + c, y + s, BO[0], 2); C.next(); C.line(x + c * 1.6 + s * 3.4, y + s * 1.6 - c * 3.4, x + c * 1.6 - s * 3.4, y + s * 1.6 + c * 3.4, ST[2], 2); C.cap(x - c * 5, y - s * 5, 1, x - c * 5, y - s * 5, 1, IRON);
  }

  G.body('r1g', {
    px: true, from: 'rival', poses: 'rival', scale: [1.42, 1.58], face: 38, shoulder: 6.8, hipw: 2.4, drop: 3, arm: [10.4, 10.8], leg: [13.6, 13.6], ankle: 2, blade: 34, head: [7.6, 1.2],
    armw: [2.4, 1.8, 1.5], legw: [2.8, 2.1, 1.8], bladeu: 1.7, cuff: false, guard: hilt,
    mat: { arm: mail, armF: mailF, glove: plate, gloveF: plateF, leg: hose, legF: hoseF, boot: boot, bootF: bootF },
    solid: [5, 4.7, 3.7],
    // he does not wait on his sword, he hangs from it: bent, the head fallen forward and to the side, the left arm dead
    tweak: { idle: [{ n: [2.2, 25.6], b: -1.5, r: -15, q: [0.8, -0.6], t: -9, o: [3.4, 9.6], of: 0 }, { n: [2.3, 25.7], b: -1.5, r: -15, q: [0.8, -0.6], t: -9, o: [3.5, 9.5], of: 0 }, { n: [2.4, 25.3], b: -1.6, r: -18, q: [0.9, -0.8], t: -9, o: [3.6, 9.4], of: 0 }, { n: [2.4, 25.2], b: -1.7, r: -17, q: [0.9, -0.8], t: -4, o: [3.6, 9.3], of: 0 }] },
    cloth: [
      { id: 'coat', C: 13, N: 6, th: [62, 298], pin: 'hip', top: [3.7, 4.4], drop: -1.5, hem: [8.4, 8.2], len: function (th) { return 13 + 6 * (0.5 - 0.5 * M.cos(th * RAD)); }, mem: 0.045, air: 2.2, col: coatCol, sub: 2 },
      { id: 'cape', C: 15, N: 8, th: [34, 330], pin: 'neck', top: [2.6, 3.6], drop: 0.8, yoke: [5, 9.4, 2.4, 0.8], hem: [10.5, 12.6], len: function (th) { var b = 0.5 - 0.5 * M.cos(th * RAD); return 25 + 9 * b; }, mem: 0.026, air: 2.8, follow: 0.45, col: capeCol, sub: 2 },
      { id: 'scarf', chain: true, N: 9, len: 27, w: 3, wid: scarfW, ph: 0, air: 2.6, mem: 0.008, at: function (K, o) { o[0] = K.neck[0] - K.F[0] * 3.6 * K.sin / 0.62; o[1] = K.neck[1] - K.F[1] * 3.6; o[2] = -1; }, col: scarfCol, solid: false }
    ],
    live: function (P, s, a) { st = s; look = a.glook || null; if (!s.geye) { s.geye = new Float32Array(6); s.gat = new Float32Array(24); } scars = look ? look.scars : SAMPLE.scars; },
    draw: function (C, K) {
      var B = this, near = K.swN && !K.sb; if (!st) scars = SAMPLE.scars;
      if (K.cos >= 0) C.sheet(K.scarf, 0);
      C.next(); C.sheet(K.cape, -1, -4.5);
      if (!K.swN || K.sb) { C.arm(K, B, false, 0); C.blade(K, B); }
      if (!K.off) C.arm(K, B, true, 0);
      C.next(); C.sheet(K.coat, -1);
      leg(K, B, true); dab(3, K.knF[0] * 0.6 + K.ftF[0] * 0.4 - 1, K.knF[1] * 0.6 + K.ftF[1] * 0.4, false); leg(K, B, false);
      dab(0, K.kn[0] * 0.5 + K.ft[0] * 0.5, K.kn[1] * 0.5 + K.ft[1] * 0.5 + 0.6, false);
      torso(K);
      C.next(); C.sheet(K.coat, 1); dab(2, K.hipN[0] * 0.4 + K.kn[0] * 0.6 + 0.6, K.hipN[1] * 0.4 + K.kn[1] * 0.6, false);
      if (near) C.arm(K, B, false, 1);
      if (K.off) C.arm(K, B, true, 1);
      C.next(); C.sheet(K.cape, 2, -4.5);
      if (K.cos < 0) wrap(K);
      C.next(); C.sheet(K.cape, 1);
      onCape(K, 4, 2); onCape(K, 1, 5);
      if (K.cos >= 0) wrap(K); else { C.next(); C.sheet(K.scarf, 0); }
      if (near && K.clip === 'tell_S') { C.blade(K, B); C.arm(K, B, false, 2); near = false; }
      face(K);
      if (K.off) C.arm(K, B, true, 2);
      if (near) { C.blade(K, B); C.arm(K, B, false, 2); }
    },
    // where the wounds have come to lie (for what runs out of them), or, in a still, their colours
    after: function (C, K) {
      var X, Y, c, w, q, D = C.D, x0 = M.max(1, C.X0 - 60 * D | 0), x1 = M.min(C.W - 1, C.X0 + 60 * D | 0), live = !!st, m = SMAP;
      if (live) { q = st.gat; q.fill(0); } else tones(m, SAMPLE, 0.4);
      for (Y = 1; Y < C.Y0 + 6; Y++) for (X = x0; X < x1; X++) { c = C.at(X, Y); if (c < MW) continue; if (!live) { C.glow(X, Y, m[c], true); continue; } if (c < ME && ((c - MW) & 3) > 1) { w = (c - MW) >> 2; q[w * 4] += X + 0.5; q[w * 4 + 1] += Y + 0.5; q[w * 4 + 2]++; } }
      if (live) {                                                        // x, y in game units, how much of it is seen; the fallback is the place on the skeleton
        for (w = 0; w < 6; w++) if (q[w * 4 + 2] > 0) { q[w * 4] = (q[w * 4] / q[w * 4 + 2] - C.X0) / D; q[w * 4 + 1] = (C.Y0 - q[w * 4 + 1] / q[w * 4 + 2]) / D; } else { X = w === 0 ? K.kn : w === 1 || w === 2 ? K.hip : w === 3 ? K.knF : w === 4 ? K.sh : K.head; q[w * 4] = X[0]; q[w * 4 + 1] = X[1]; }
      }
      st = null; look = null; scars = SAMPLE.scars;
    }
  });

  // ================================================================ in the game: the look object on the actor
  var SMAP = ident(new Uint8Array(256)), live0 = R.Art.live7;
  function ident(m) { for (var i = 0; i < 256; i++) m[i] = i; return m; }
  function eyeCol(h, k) { return h > 0.6 ? k ? EM[3] : CL[4] : h > 0.3 ? k ? CL[4] : CL[3] : k ? CL[3] : CL[2]; }
  function gutter(L, t) { return L.heat <= 0.3 && M.sin(t * 23) + M.sin(t * 7.3) > 1.1; }
  // the colours of the markers now -> true if one changed
  function tones(m, L, t) {
    var w, k, r, o, c, ch = false, burn, beat, on;
    for (w = 0; w < 6; w++) {
      burn = w < L.burn; r = (burn ? BURN : REST)[L.scars[w]]; beat = M.sin(t * (burn ? 7 : 3) - w * 1.05) > 0.2;
      for (k = 0; k < 4; k++) { c = w >= L.lit ? L.dim < 1 ? 1 : k > 1 ? ST[1] : NI[0] : L.flash[w] > 0 ? (k > 1 ? BO[4] : r[2]) : k < 3 ? r[k] : beat ? r[3] : r[4]; o = MW + w * 4 + k; if (m[o] !== c) { m[o] = c; ch = true; } }
    }
    on = L.eyes > 0 && !gutter(L, t); for (k = 0; k < 2; k++) { c = on ? eyeCol(L.heat, k) : NI[0]; if (m[ME + k] !== c) { m[ME + k] = c; ch = true; } }
    c = M.sin(t * 9) > 0 ? CL[3] : CL[2]; if (m[MS] !== c) { m[MS] = c; ch = true; }
    return ch;
  }
  // everything loose is set on the grid of the body: whole pixels, twelve drawings a second
  var DD = 1;
  function grid(v) { return M.round(v * DD) / DD; }
  function px(g, x, y, w, h) { g.fillRect(grid(x), grid(y), w, h); }
  // the flame of the eyes runs back over the head, as long as it has life in it: one unbroken line, two pixels thick at the eye, whose end breaks off
  function flames(g, s, L, x, y, dir, t) {
    var i, j, n, e = s.geye, h = L.heat, a, b, T = M.floor(t * 12), hex = R.Pal.hex;
    if (L.eyes <= 0 || h <= 0.1 || gutter(L, t)) return; DD = s.d || 1;
    for (i = 0; i < 2; i++) {
      if (e[i * 3 + 2] < 0.12) continue; n = M.round(3 + h * (i ? 3 : 8)) + (T + i) % 2;
      for (j = 2; j <= n; j++) {
        if (j === n - 1 && n > 5) continue; g.fillStyle = hex[eyeCol(h, j < n * 0.5 ? 1 : 0)];
        a = e[i * 3] - j; b = e[i * 3 + 1] + M.floor(j * 0.28 + (M.sin(T * 1.7 - j * 0.8) > 0.4 ? 1 : 0)); px(g, x + dir * a - 0.5, y - b - 0.5, 1, j < n * 0.4 && h > 0.6 ? 2 : 1);
      }
    }
  }
  // an open wound leaks: light goes up out of it, blood goes down. Two at a time and no more
  function leaks(g, L, ax, ay, i, x, y, dir, t, d) {
    var b = L.scars[i], hot = L.flash[i] > 0, j, u, a, v, r = BURN[b], hex = R.Pal.hex, T = M.floor(t * 12) / 12;
    if (i >= L.lit || !(hot || i < L.burn)) return; DD = d || 1;
    for (j = 0; j < 2; j++) {
      u = (T * (b === 'B' ? 1.4 : 0.8) + j * 0.5 + i * 0.21) % 1; if (u > 0.8) continue; a = ax + (j ? 1 : -1); v = b === 'B' ? ay - 4 - u * u * 18 : ay + 3 + u * 11; if (v < 0) continue;
      if (b === 'F') a += M.sin(u * 9 + j) * 2; if (b === 'G') a += (j ? 5 : -5) * u; g.fillStyle = hex[hot ? BO[4] : u < 0.5 ? r[2] : r[1]];
      px(g, x + dir * a - 0.5, y - v, b === 'G' && u < 0.5 ? 2 : 1, b === 'B' || b === 'S' && u < 0.5 ? 2 : 1);
    }
  }
  function lamps(L, x, y, dir, q) {                                      // one lamp for all of it, small: the last wound that opened, or the one that flashes
    var i, w = L.burn - 1, k = 0.1 + L.burn * 0.035; if (!R.Lens7 || !R.Lens7.light) return;
    for (i = 0; i < 6; i++) if (L.flash[i] > 0) { w = i; k = 0.75; }
    if (w >= 0 && w < L.lit) R.Lens7.light(x + dir * q[w * 4], y - q[w * 4 + 1], k > 0.5 ? 52 : 34, k, LAMP[L.scars[w]], false);
  }

  // what it was a moment ago: the picture itself, steeped in one colour. Called by the scene, ten times a second
  function shade(a, q, col) {
    var s = a.rig7, cv = q.cv, g; if (typeof document === 'undefined' || !s || !s.cv || !(s.w > 1)) { q.has = false; return; }
    if (!cv) { cv = q.cv = document.createElement('canvas'); cv.width = G.W; cv.height = G.H; q.g = cv.getContext('2d'); }
    g = q.g; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; if (q.has) g.clearRect(q.left, q.y0, q.w, q.h);
    q.left = s.left; q.y0 = s.ry0; q.w = s.w; q.h = s.h; q.d = s.d; q.dir = s.dir; q.has = true; g.drawImage(s.cv, s.left, s.ry0, s.w, s.h, s.left, s.ry0, s.w, s.h);
    g.globalCompositeOperation = 'source-atop'; g.fillStyle = R.Pal.hex[SHADOW[col] || ST[0]]; g.fillRect(s.left, s.ry0, s.w, s.h);      // one flat colour, ash when it stands
  }
  var SHADOW = { 16: CL[0], 18: CL[1], 27: 26, 29: P7.violet[1] };                                 // dark: it must never be louder than the body it follows
  function put(g, q, x, y) { var d = q.d, c = q.dir < 0 ? G.W - G.X0 : G.X0; g.drawImage(q.cv, q.left, q.y0, q.w, q.h, M.round(x * d) / d + (q.left - c) / d, M.round(y * d) / d + (q.y0 - G.Y0) / d, q.w / d, q.h / d); }

  // ---------------------------------------------------------------- coming apart
  // The body as it stands, cut along its wounds: every block of three by three goes with the wound nearest to it, so the breaks are clean steps. -> six of { img: { h }, low, ... } (game units; img.h - 1 - low = how far it can fall)
  function split(a) {
    var s = a.rig7, out = [], b, i, x, y, o, X, Y, m, d, q, w = 0, h = 0, own, at;
    for (i = 0; i < 6; i++) out.push({ img: { h: 1 }, low: 0, x0: 1e4, y0: 1e4, x1: -1, y1: -1, n: 0 });
    if (!s || !(s.x1 >= s.x0) || !s.gat) return out;
    w = s.x1 - s.x0 + 1; h = s.y1 - s.y0 + 1; own = new Uint8Array(w * h); at = s.gat;
    for (y = 0, o = 0; y < h; y++) for (x = 0; x < w; x++, o++) {
      if (!s.ix[o]) { own[o] = 9; continue; } X = M.floor((s.x0 + x - G.X0) / 6) * 3 + 1; Y = M.floor((G.Y0 - s.y0 - y - 1) / 6) * 3 + 1; m = 1e9; b = 0;
      for (i = 0; i < 6; i++) { d = M.abs(at[i * 4] - X) + M.abs(at[i * 4 + 1] - Y); if (i === 5) d = s.geye && d > 10.5 ? 1e8 : d * 0.55; if (d < m) { m = d; b = i; } }
      own[o] = b; q = out[b]; q.n++; if (x < q.x0) q.x0 = x; if (x > q.x1) q.x1 = x; if (y < q.y0) q.y0 = y; if (y > q.y1) q.y1 = y;
    }
    for (i = 0; i < 6; i++) {
      q = out[i]; if (!q.n) continue; q.w = q.x1 - q.x0 + 1; q.h = q.y1 - q.y0 + 1; q.ix = new Uint8Array(q.w * q.h);
      for (y = 0; y < q.h; y++) for (x = 0; x < q.w; x++) {
        o = (y + q.y0) * w + x + q.x0; if (own[o] !== i) continue; b = s.ix[o];
        if (b < MW && b !== NI[0] && (x + q.x0 < w - 2 && own[o + 2] !== i && own[o + 2] < 9 || y + q.y0 < h - 2 && own[o + 2 * w] !== i && own[o + 2 * w] < 9)) b = MS;      // the cut edge smoulders
        q.ix[y * q.w + x] = b;
      }
      q.left = s.x0 + q.x0; q.top = s.y0 + q.y0; q.img.h = 1 + M.max(0, (G.Y0 - q.top - q.h) / 2 | 0); q.low = 0;
      if (typeof document === 'undefined') continue; q.cv = document.createElement('canvas'); q.cv.width = q.w; q.cv.height = q.h; q.g = q.cv.getContext('2d'); q.id = q.g.createImageData ? q.g.createImageData(q.w, q.h) : null; q.gone = -1;
    }
    return out;
  }
  function layBit(q, m, gone) {                                          // gone 0..1: how much of it is ash by now
    var i, c, r, n = q.w * q.h, d = q.id && q.id.data; if (!d) return;
    for (i = 0; i < n; i++) { c = q.ix[i]; if (c && gone > 0 && (M.imul(((i % q.w) >> 2) + ((i / q.w | 0) >> 2) * 31 + 11, 2654435761) >>> 24) < gone * 256) c = 0; r = i * 4; if (!c) { d[r + 3] = 0; continue; } c = R.Pal.rgb[m[c]]; d[r] = c[0]; d[r + 1] = c[1]; d[r + 2] = c[2]; d[r + 3] = 255; }
    q.g.putImageData(q.id, 0, 0);
  }
  function pieces(g, L, s, x, y, dir, t, ch) {
    var i, p, b, k, X, Y, P = L.pieces;
    for (i = 0; i < 6; i++) {
      p = P.list[i]; b = P.bits[i]; if (!p.on || !b.cv) continue; k = p.y > p.max ? M.min(1, (p.y - p.max) / 14) : 0;
      if (ch || b.gone !== k) { layBit(b, s.gmap, k); b.gone = k; }
      X = M.round(x + dir * M.round(p.x)); Y = M.round(y + M.min(p.y, p.max) + k * 3);                                                    // it does not sink: it goes to ash where it lies
      g.save(); g.translate(X, Y); g.scale(dir, 1); g.drawImage(b.cv, 0, 0, b.w, b.h, (b.left - G.X0) / 2, (b.top - G.Y0) / 2, b.w / 2, b.h / 2); g.restore();
      if (k > 0) continue; leaks(g, L, s.gat[i * 4], s.gat[i * 4 + 1], i, X, Y, dir, t, s.d); if (i === 5) flames(g, s, L, X, Y, dir, t);
    }
  }

  // It moves in steps: between two of them it stays where it was, and only the wounds and the eyes go on. look.free: no steps (a blow must land on time)
  R.Art.live7 = function (g, a, x, y, clock, mode, col) {
    var L = a.glook, s, H, t, dir, ax, ay;
    if (!L || a.who !== 'r1g') { live0(g, a, x, y, clock, mode, col); return; }
    s = G.stateOf(a); H = L.hold; t = R.GhostLook.now(); dir = a.flip ? -1 : 1;
    if (!s.gmap) s.gmap = ident(new Uint8Array(256));
    if (L.pieces && L.pieces.bits) { if (mode === 1 || mode === 2) return; pieces(g, L, s, x, y, a.flip ? -1 : 1, t, tones(s.gmap, L, t)); return; }
    if (mode !== 3) {
      if (L.free || L.due || !H.name || H.who !== a.who || s.clock < 0) { a.hold7 = false; H.who = a.who; H.name = a.clip; H.x = a.x; H.y = a.y; H.flip = a.flip; L.due = false; } else a.hold7 = true;
    }
    if (!L.free) { x += H.x - a.x; y += H.y - a.y; ax = a.x; ay = a.y; a.x = H.x; a.y = H.y; body(g, a, L, s, x, y, clock, mode, col, t, dir); a.x = ax; a.y = ay; } else body(g, a, L, s, x, y, clock, mode, col, t, dir);      // it stands where it stood, on the same pixels
  };
  function body(g, a, L, s, x, y, clock, mode, col, t, dir) {
    var ch, i, q, k, mv;
    if (mode === 1 || mode === 2) { live0(g, a, x, y, clock, mode, col); return; }
    if (mode === 0) {
      ch = tones(s.gmap, L, t); if (s.gdim !== L.dim < 1) { s.gdim = L.dim < 1; ch = true; for (i = 1; i < MW; i++) s.gmap[i] = s.gdim ? 1 : i; }
      if (ch) s.mode = ''; a.map7 = s.gmap; k = a.alpha;
      if (L.dim < 1) { if (k > 0.02) a.alpha = 1; }
      else if (k === 1 && !(a.white > 0)) for (i = L.shades.length - 1; i >= 0; i--) {      // its own colours when it has moved, ash when it stands
        q = L.shades[i]; if (!q.on || !q.has) continue; mv = M.abs(q.x - a.x) + M.abs(q.y - a.y); if (i && mv <= 7) continue;
        put(g, q, x + q.x - a.x - dir * (mv > 7 ? 2 : 2 + (M.sin(t * 2.3) > 0 ? 1 : 0)), y + q.y - a.y);
      }
    }
    if (L.slip && s.geye) {                                              // for a blink it is not where it is: cut across, and the upper part beside the lower
      i = M.round(y - s.geye[1] - 1 + L.slipAt * 1.25); g.save(); g.beginPath(); g.rect(x - 100, i, 200, 160); g.clip(); live0(g, a, x, y, clock, mode, col); g.restore();
      g.save(); g.beginPath(); g.rect(x - 100, i - 200, 200, 200); g.clip(); live0(g, a, x + dir * L.slip, y, clock, 3, col); g.restore();
    } else live0(g, a, x, y, clock, mode, col);
    if (mode === 0) a.alpha = k; if (mode === 3 || a.white > 0 || k < 1 && L.dim >= 1 || k <= 0.02 || !s.gat) return;
    for (i = 0; i < 6; i++) if (s.gat[i * 4 + 2] > 0) leaks(g, L, s.gat[i * 4], s.gat[i * 4 + 1], i, x, y, dir, t, s.d);
    flames(g, s, L, x + dir * L.slip, y, dir, t); lamps(L, x, y, dir, s.gat);
  }
  R.Ghost7 = { split: split, shade: shade, SAMPLE: SAMPLE };
})(globalThis.RIVAL = globalThis.RIVAL || {});
