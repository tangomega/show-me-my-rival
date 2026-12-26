// SHOW ME MY RIVAL 2.0 - the Rope Bridge: its name, words and options, and its place. Two black cliffs, a bone coloured gap between them, a pale thread of river far below, and one sagging line of twelve planks.
// Options (S.o), kept in line with the rule (bridge.rule.js) by start / hit / turn below:
//   planks  12 x true / false: which are still there      left: how many      ropes 0..2: how many hand ropes are torn (by itself at 7 and at 3 left; a move may tear one: R.BridgeRoom.tear(S))
//   wave    list of { x, v, t }: what runs along the ropes now (t: the clock when it began). Do not push into it: R.BridgeRoom.hit does
//   sway    0..1 how much the whole bridge swings. A move sets it, it calms down by itself (never quite, the fewer planks the less)
//   more, all 0 / false at rest:
//   down    0..1, downT its goal: the eye goes down into the gap (bridge and bodies move up in the picture). After every plank it looks down a little and comes back by itself, unless keep is true
//   keep    true: this move breaks its planks itself with drop(): nothing breaks by itself at the blow. What it forgets still falls when the move is over
//   cut     0..1 the bridge is torn through at world x cutX (180): both halves swing down and slap against the cliffs. Bodies are yours then
//   grip    { p: false, r: false }: true: this body does not ride on the ropes now (he hangs, falls, sits on a cliff): he is drawn exactly where x and y say
//   quiet   true: the place makes no sound of its own
//
// R.BridgeRoom:   X(i) world x of plank i     Y(x, t) how far the bridge hangs down at world x (units, + is down; t may be left out). Two bodies at rest stand at about 3 to 6
//   Bodies ride on it by themselves: a.y = 0 is "feet on the bridge", in the air the ride fades out. Things you draw at the feet: add Y(x) to fy
//   hit(S, x, v)   a wave from world x: v 0.3 a step, 1 a blow, 2 a fall. Landings and steps make their own small ones
//   drop(S, i)     plank i breaks in two, turns over and falls to the river     next(S) the one that goes next, or -1     tear(S) a hand rope     strand(S, x) one strand springs open at x
//   under(x)       the index of the plank under world x, or -1 when there is only rope
//   HAND           how high the hand rope hangs over the deck: 25      EL, ER    world x of the two cliff ends of the bridge; the ground there is GY = -14 (up)
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.place || !R.Lens7) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, h = R.Grit.h, fill = R.Grit.kit.fill, B = R.BridgeRoom = R.BridgeRoom || {}, S = null, A = null, now = 0;
  var EL = 102, ER = 258, MID = 180, LEN = ER - EL, PITCH = 13, GY = -14, HAND = 25, PW = 10, C = 210;      // PW: how wide a plank is, C: how fast a wave runs
  function X(i) { return MID + (i - 5.5) * PITCH; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function fresh() { A = { t: -1, age: 0, load: { p: 0, r: 0 }, air: { p: 0, r: 0 }, fall: [], strands: [], rings: [], loose: 0, creak: 1, tearT: [9, 9], pulse: 0, scare: 0, n: 0, own: [], due: [], red: [] }; }
  fresh();
  function sfx(n, p, v) { if (!S || !S.o.quiet) H.sfx(n, p, v); }

  // ================================================================ the ropes. Everything is reckoned from here: planks, feet, hand ropes
  function pack(s) { return M.cos(s * 0.13) * M.exp(-s * s / 620); }
  function Y(x, t) {
    var o = S && S.o, u, y, i, q, a, w = 0, e; if (t === undefined) t = now; if (x <= EL || x >= ER || !o || !o.planks) return GY; u = (x - MID) / (LEN / 2); e = 1 - u * u;
    y = GY + 17 * e + (12 - o.left) * 0.42 * e;
    for (i = 0; i < 2; i++) { q = i ? 'r' : 'p'; a = i ? S.V : S.P; if (A.load[q] > 0.01) y += A.load[q] * (i ? 4.6 : 3.4) * M.max(0, 1 - M.abs(x - a.x) / 58) * M.min(1, e * 2.4); }
    for (i = 0; i < o.wave.length; i++) {
      q = o.wave[i]; a = t - q.t; if (a < 0 || a > 2.2) continue;
      // out to both sides, and back from the cliffs upside down
      w += q.v * 6.4 * M.min(1, 0.35 + a / 0.05) * M.exp(-2 * a) * (pack(M.abs(x - q.x) - C * a) + M.cos(a * 17) * M.exp(-7 * a) * M.exp(-(x - q.x) * (x - q.x) / 900) - 0.8 * pack(x - 2 * EL + q.x - C * a) - 0.8 * pack(2 * ER - q.x - x - C * a) + 0.5 * pack(x - 2 * EL + 2 * ER - q.x - C * a) + 0.5 * pack(2 * LEN + q.x - x - C * a));
    }
    w += M.sin(t * 2.3 + x * 0.021) * (0.7 + 3.4 * o.sway) + M.sin(t * 3.7 - x * 0.05) * 1.6 * o.sway;
    return y + cl(w, -19, 24) * M.min(1, e * 3.2);
  }
  // where a point of the bridge is now, also when it is torn through: -> P0 = [x, y, slope]
  var P0 = [0, 0, 0];
  function at(x, up) {
    var o = S.o, k = o.cut || 0, y = Y(x), cx = o.cutX || MID, l, r, a, c, s; P0[0] = x; P0[1] = y - (up || 0); P0[2] = (Y(x + 3) - Y(x - 3)) / 6; if (k <= 0) return P0;
    l = x < cx; r = l ? x - EL : ER - x; a = M.min(1, k) * (1.5 + 0.1 * M.sin(now * 5 + r * 0.03)) * (1 - 0.1 * r / 90) + (k >= 1 ? 0.05 * M.sin(now * 2.2 + r * 0.05) : 0); c = M.cos(a); s = M.sin(a); y -= GY;
    P0[0] = (l ? EL : ER) + (l ? 1 : -1) * (r * c - (y - (up || 0)) * s * 0.4 + (up || 0) * s * 0.3); P0[1] = GY + r * s + (y - (up || 0)) * c; P0[2] = (l ? 1 : -1) * M.tan(M.min(1.35, a)); return P0;
  }
  B.X = X; B.Y = Y; B.HAND = HAND; B.EL = EL; B.ER = ER; B.GY = GY;
  B.under = function (x) { var i = M.round((x - MID) / PITCH + 5.5); return S && S.o.planks[i] && M.abs(x - X(i)) < 8 ? i : -1; };
  B.hit = function (Z, x, v) { var o = Z.o; o.wave.push({ x: cl(x, EL + 6, ER - 6), v: v, t: now }); if (o.wave.length > 7) o.wave.shift(); if (v > 0.9) { o.sway = M.min(1, o.sway + v * 0.22); A.scare = 1; } };
  // from the middle outwards, but the two you both stand on go last. In a group first the one next to him who strikes: who hits breaks his own ground
  var TIER = [[5, 6, 4, 7], [0, 11], [1, 10], [2, 9], [3, 8]];
  B.next = function (Z) { var o = Z.o, a = Z.st && Z.st.top === 'r' ? Z.V : Z.P, i, l; for (i = 0; i < TIER.length; i++) { l = TIER[i].filter(function (n) { return o.planks[n]; }); if (l.length) return l.sort(function (u, v) { return M.abs(X(u) - a.x) - M.abs(X(v) - a.x); })[0]; } return -1; };
  B.drop = function (Z, i) {
    var o = Z.o, x = X(i), y, j, d; if (!(i >= 0) || !o.planks[i]) return; at(x); x = P0[0]; y = P0[1]; o.planks[i] = false; o.left--; d = i & 1 ? 1 : -1;
    for (j = 0; j < 2; j++) A.fall.push({ x: x + (j ? 2.8 : -2.8), y: y, vx: (j ? 1 : -1) * (12 + 16 * h(i, j, 3)), vy: j ? -34 - 30 * h(i, 5, 3) : 14, a: 0, va: (j ? 1 : -1) * (5 + 5 * h(i, j, 4)), r: h(i, j, 5) * 3, w: j ? PW * 0.44 : PW * 0.62, s: 1, t: 0, n: i * 2 + j });      // two halves: one jumps, one just goes
    for (j = 0; j < 7; j++) A.fall.push({ x: x + (h(i, j, 6) - 0.5) * PW, y: y, vx: (h(i, j, 7) - 0.5) * 120, vy: -40 - 90 * h(i, j, 8), a: 0, va: 9, r: 0, w: 1 + 2 * h(i, j, 9), s: 1, t: 0, n: -1 });
    B.hit(Z, x, 0.9); o.sway = M.min(1, o.sway + 0.25); if (!o.keep) A.pulse = 1; A.scare = 1; sfx('crack', 0.75 + 0.3 * h(i, 1, 11), 1); sfx('stone', 1.5, 0.45);
    if (o.left <= 7 && o.ropes < 1 || o.left <= 3 && o.ropes < 2) B.tear(Z);
  };
  B.tear = function (Z) { if (Z.o.ropes > 1) return; A.tearT[Z.o.ropes] = 0; Z.o.ropes++; sfx('crack', 1.7, 0.7); sfx('swing', 0.5, 0.9); };
  B.strand = function (Z, x) { A.strands.push({ x: x, t: 0, d: h(M.round(x), A.n++, 12) < 0.5 ? -1 : 1, l: 9 + 11 * h(M.round(x), 2, 12) }); if (A.strands.length > 12) A.strands.shift(); };

  // ================================================================ what moves by itself
  function step(o, t) {
    var dt = t - A.t, i, q, a, k, g, st = S.st; if (dt === 0) return; if (dt < 0 || dt > 0.3) dt = 0.016; A.t = now = t; A.age += dt;
    for (i = o.wave.length - 1; i >= 0; i--) if (t - o.wave[i].t > 2.2 || o.wave[i].t > t + 0.1) o.wave.splice(i, 1);
    k = o.left <= 3 ? 0.4 : o.left <= 7 ? 0.2 : 0.08; o.sway += (k - o.sway) * M.min(1, dt * 0.9); A.scare = M.max(0, A.scare - dt * 0.4);
    for (i = 0; i < 2; i++) {
      q = i ? 'r' : 'p'; a = i ? S.V : S.P; g = !a.hidden && !o.grip[q] && a.x > EL && a.x < ER && a.y > -2 && a.y < 3; A.load[q] += ((g ? 1 : 0) - A.load[q]) * M.min(1, dt * (g ? 16 : 9));
      if (a.y < -3) A.air[q] = M.min(A.air[q], a.y); else { if (A.air[q] < -7 && g) B.hit(Z(), a.x, cl(0.3 - A.air[q] * 0.022, 0.4, 1.9)); A.air[q] = 0; }
      if (g && M.abs(a.vx || 0) > 26 && (A.own[i] = (A.own[i] || 0) - dt) < 0) { A.own[i] = 0.2; B.hit(Z(), a.x, M.min(0.4, 0.12 + M.abs(a.vx) * 0.0011)); }
    }
    for (i = A.fall.length - 1; i >= 0; i--) {
      q = A.fall[i]; q.t += dt; q.vy += 250 * dt; q.vy *= 1 - 0.8 * dt; q.vx *= 1 - 0.7 * dt; q.x += q.vx * dt * q.s; q.y += q.vy * dt * (0.25 + 0.75 * q.s); q.a += q.va * dt; q.r += dt * 7; if (q.y > 40) { q.s *= 1 - 1.05 * dt; q.x += (MID + 4 - q.x) * dt * 0.7; }
      if (q.s < 0.12 || q.y > 290) { if (q.n >= 0 && !(q.n & 1)) { A.rings.push({ x: q.x, y: q.y, t: 0 }); sfx('splash', 1.7, 0.12); } A.fall.splice(i, 1); }
    }
    for (i = A.strands.length - 1; i >= 0; i--) { A.strands[i].t += dt; if (A.strands[i].t > 14) A.strands.splice(i, 1); } for (i = A.rings.length - 1; i >= 0; i--) if ((A.rings[i].t += dt) > 0.9) A.rings.splice(i, 1);
    A.tearT[0] += dt; A.tearT[1] += dt; for (i = A.due.length - 1; i >= 0; i--) if ((A.due[i] -= dt) <= 0) { A.due.splice(i, 1); B.drop(S, B.next(S)); }
    if (o.left <= 5 && !o.cut && (A.creak -= dt * (o.left <= 3 ? 1.7 : 0.8)) < 0) { A.creak = 0.6 + 1.1 * M.random(); a = M.random() < 0.5 ? S.P : S.V; B.strand(S, cl(a.x + (M.random() - 0.5) * 60, EL + 8, ER - 8)); sfx('stone', 2.2 + M.random(), 0.16); sfx('crack', 2.4 + M.random() * 0.8, 0.14); }
    // the eye goes down after a plank, and comes back
    A.pulse = M.max(0, A.pulse - dt / 0.75); k = M.max(o.downT || 0, 0.42 * M.sin(PI * M.min(1, A.pulse))); o.down += (k - o.down) * M.min(1, dt * (k > o.down ? 8 : 4)); if (M.abs(k - o.down) < 0.004) o.down = k; st.rise = -M.round(o.down * 78);
    k = st.cam; if (!k.zf) k.zf = 1;      // far, from the side: all twelve planks in the picture, unless a move asks for more
    k = st.behind; if (!k || !k.rope || !st.front || !st.front.rope) hook(st, k);
  }
  function Z() { return S; }
  function on() { var q = R.Scenes && R.Scenes.nfight; return !!(S && q && q.stage === S && S.st); }
  // the bodies stand on the ropes: every picture of them is let down by as much as the bridge hangs there
  function ride(a) { var o = S.o, q = a === S.V ? 'r' : 'p', y; if (o.grip[q]) return 0; y = Y(a.x); return a.y < 0 ? y * M.max(0, 1 + a.y / 46) : a.y > 0 ? y * M.max(0, 1 - a.y / 20) : y; }
  B.ride = ride;
  (function (raw) { R.Art.live7 = function (g, a, x, y, clock, mode, col) { var z, f; if (S && (a === S.P || a === S.V) && on()) { f = R.Lens7.state(); z = f.sw > 80 ? 180 / f.sw : 1; y += M.round(ride(a) * z) / z; } return raw.call(this, g, a, x, y, clock, mode, col); }; })(R.Art.live7);

  // ================================================================ painting. Sheets are laid from row -TOP (above the bridge) to DEEP
  var TOP = 230, DEEP = 330, HH = TOP + DEEP, CW = 150;
  function line(l, y) { var i = 0; while (i < l.length - 4 && y > l[i + 2]) i += 2; return l[i + 1] + (l[i + 3] - l[i + 1]) * cl((y - l[i]) / (l[i + 2] - l[i]), 0, 1); }
  // how far each cliff stands into the gap, measured from the end of the bridge
  var EDGE = [[-230, 58, -178, 46, -150, 40, -128, 22, -104, 17, -82, 12, -60, 0, -44, -4, -15, -5, -13, 1, 6, 7, 26, 9, 34, 21, 70, 27, 112, 33, 124, 46, 210, 52, 330, 64], [-230, 34, -196, 40, -166, 24, -136, 26, -112, 9, -70, 7, -52, -3, -15, -6, -13, 1, 14, 3, 22, 15, 58, 19, 72, 32, 150, 39, 172, 55, 330, 68]];
  function rough(K, y, s) { return (K.big(y, s, 13) - 0.5) * 7 + (h(M.floor(y / 7), s, 21) - 0.5) * 4; }
  function cliff(K, s) {                                               // the edge lies at column 80
    return K.sheets(CW, HH, function (x, y, v) {
      var Y0 = y - TOP, e = 80 + line(EDGE[s], Y0) + rough(K, Y0, s * 50) * (Y0 > -60 && Y0 < 2 ? 0.25 : 1), d = e - x + (K.fl(x + v * 37, y) - 0.5) * 2.2, f = K.fl(x + v * 19, y), b = K.st(x * 1.4 + v * 13 + s * 40, y * 0.6 + v * 29), n; if (d < 0) return -1;
      if (Y0 > -16 && Y0 < -12 && d < 30) return f > 0.25 ? 5 : 3;                                                        // the ledge the bridge is tied to
      if (d < 2) return f > 0.5 ? 4 : f > 0.24 ? 2 : 0; n = (y + x * 0.46 + 11 * K.big(x, y, 23)) % 37; b = K.big(x * 0.7 + v * 0.3, y * 0.5, 7);                    // it broke along slanting lines; each slab has a little light on its upper lip
      if (n < 1.6 && b > 0.42) return d < 26 ? 4 : 3; if (n < 4 + 6 * b && b > 0.55 && f > 0.4 && d < 60) return 2; if (d < 7 && b > 0.62) return 3; return b > 0.8 && f > 0.55 ? 1 : 0;
    });
  }
  function build(K) {
    return {
      left: cliff(K, 0), right: cliff(K, 1),
      // the gap: bone, laid on with strokes that fall; it turns grey and then dark on its way down
      gap: K.sheets(260, HH, function (x, y, v) {
        var Y0 = y - TOP, u = x + y * 0.16, n = K.big(u, y * 0.13 + 7, 15), n2 = K.big(u * 1.7 + v * 0.4, y * 0.22 + 90, 6), f = K.fl(x + v * 31, y), t = (Y0 < -110 ? 5.5 + (Y0 + 110) / 110 : Y0 < 36 ? 5.7 : 5.7 - (Y0 - 36) / 27) + (n - 0.5) * (Y0 < 36 ? 1.5 : 2.6) + (n2 - 0.5) * (Y0 < 36 ? 0.8 : 1.5) + (f - 0.5) * 0.5; return cl(M.round(t), Y0 < 40 ? 4 : Y0 > 170 ? 0 : 1, 6);
      }),
      // the walls further back, one on each side: pale, and only down there
      walls: K.sheets(260, HH, function (x, y, v) {
        var Y0 = y - TOP, u = x - 130, a = M.abs(u), s = u < 0 ? 3 : 5, f = (K.fl(x + v * 31, y) - 0.5) * 2, w = line(u < 0 ? [-230, 60, -90, 96, 30, 90, 44, 66, 84, 56, 96, 36, 150, 28, 170, 15, 330, 9] : [-230, 80, -120, 90, 0, 96, 34, 70, 70, 62, 82, 44, 124, 34, 140, 20, 330, 8], Y0) + rough(K, y, s) * 1.1, n = K.big(x + y * 0.5, y * 0.4, 8), n2 = K.big(x, y, 19);
        if (a + f < w) return -1; if (a + f < w + 1.8) return Y0 > 110 ? 3 : 4; n += (n2 - 0.5) * 0.5 - cl((Y0 - 60) / 300, 0, 0.45); return n > 0.68 ? 3 : n > 0.3 ? 2 : 1;
      })
    };
  }
  // Between once and twice its size the lens shows a place pixel for pixel (as in draught_place.js): the bridge is laid out for the size that is about to be shown. X(world x) is the column, Z how many pixels a unit has
  var LP = null, RAW = 0;
  function scale(p) { var q = R.Lens7.state(), z = p.Z = q.gl && !q.dead && q.sw > 90 && q.sw < 180 ? 180 / q.sw : 1; p.X = function (x) { return 90 + (x - RAW - 90) * z; }; return p; }
  function back(p, strip) {                                                 // strip: only the rows round the floor are wanted
    var g = p.g, q = p.q, v = p.v, m = p.m, fy = p.fy, o = p.o, dn = o.down * 78, i, x, y, n, Zm = p.Z, deep = M.round(fy + dn * 0.45), cx = p.cx + 90 - MID;
    fill(g, m[1], 0, 0, 180, 700); x = M.round(90 - 130 - cx * 0.12); g.drawImage(q.gap[v].get(p.hue === 2 ? 'bridgegold' : p.hue), x, deep - TOP); if (!strip) river(p, 90 - cx * 0.16, deep);
    g.drawImage(q.walls[v].get(p.hue), M.round(90 - 130 - cx * 0.3), M.round(fy + dn * 0.25) - TOP); if (!strip) { birds(p, deep); stuff(p, false); }
    // the cliffs: their edge is where the bridge ends
    g.drawImage(q.left[v].get(p.hue), M.round(p.X(EL)) - 80, fy - TOP + M.round(GY * (Zm - 1))); g.save(); g.scale(-1, 1); g.drawImage(q.right[v].get(p.hue), -M.round(p.X(ER)) - 80, fy - TOP + M.round(GY * (Zm - 1))); g.restore();
    x = M.round(p.X(EL)) - 80; if (x > 0) fill(g, m[0], 0, 0, x, 700); x = M.round(p.X(ER)) + 80; if (x < 180) fill(g, m[0], x, 0, 180 - x, 700); if (fy + DEEP < 700) fill(g, m[0], 0, fy + DEEP - 2, 180, 200);
  }
  function river(p, x, fy) {                                            // a thread, a hand wide where it is nearest. It glitters
    var g = p.g, m = p.m, y, w, X0, n = M.floor(p.t * 7), i, q; for (y = 92; y < 300; y++) { X0 = x + M.sin(y * 0.052) * (3 + (y - 92) * 0.045) + M.sin(y * 0.021 + 2) * 6; w = 1 + (y - 92) * 0.012 + (h(y >> 2, p.v, 31) > 0.7 ? 1 : 0); fill(g, h(y, n, 32) > 0.93 ? m[3] : m[6], X0 - w / 2, fy + y, w, 1); if (h(y >> 1, n, 33) > 0.9) fill(g, m[4], X0 + (h(y, 1, 33) - 0.5) * 12, fy + y, 2, 1); }
    for (i = 0; i < A.rings.length; i++) { q = A.rings[i]; w = 2 + q.t * 13; y = M.min(250, q.y) + fy; X0 = p.X(q.x); fill(g, m[6], X0 - w, y, w * 0.8, 1); fill(g, m[6], X0 + w * 0.2, y, w * 0.8, 1); if (q.t < 0.3) fill(g, m[6], X0, y - 6 * M.sin(q.t * 10), 1, 5); }
  }
  function birds(p, fy) {                                               // they circle in the depth: small, so you know how deep it is. A plank scares them up
    var i, a, x, y, w, k; for (i = 0; i < 6; i++) { a = p.t * (0.34 + 0.08 * h(i, 1, 41)) * (i & 1 ? 1 : -1) + i * 1.9; k = 1 + A.scare * 0.8; x = p.X(MID) + M.cos(a) * (18 + 16 * h(i, 2, 41)) * k; y = fy + 66 + 26 * h(i, 3, 41) + M.sin(a) * 7 - A.scare * 16 * h(i, 4, 41); w = M.sin(p.t * (6 + 6 * A.scare) + i * 2) > 0 ? -1 : 1; fill(p.g, p.m[0], x - 2, y + (w < 0 ? -1 : 0), 2, 1); fill(p.g, p.m[0], x, y, 1, 1); fill(p.g, p.m[0], x + 1, y + (w < 0 ? -1 : 0), 2, 1); }
  }
  // planks on their way down: edge, face, edge, smaller and smaller
  function stuff(p, near) {
    var g = p.g, m = p.m, i, q, w, hh, c, s, j, x, y, z; for (i = 0; i < A.fall.length; i++) {
      q = A.fall[i]; if ((q.s > 0.55) !== near) continue; z = p.Z * q.s; x = p.X(q.x); y = p.fy + q.y * p.Z; if (q.n < 0) { fill(g, m[0], x, y, q.w * z, 1); continue; }
      w = q.w * z; hh = (1.6 + 4.6 * M.abs(M.sin(q.r))) * z; c = M.cos(q.a); s = M.sin(q.a); for (j = -w / 2; j <= w / 2; j += 0.8) { fill(g, m[0], x + j * c, y + j * s - hh / 2, 1.6, M.max(1, hh)); if (hh > 3 && h(M.round(j), q.n, 44) > 0.45) fill(g, m[3], x + j * c, y + j * s - hh / 2 + 1, 1, 1); }
    }
  }
  function rope(g, c, l, th) { var i, n, k, x, y, a = l[0], b = l[1]; for (i = 2; i < l.length; i += 2) { x = l[i] - a; y = l[i + 1] - b; n = M.max(1, M.ceil(M.max(M.abs(x), M.abs(y)))); for (k = 0; k < n; k++) fill(g, c, a + x * k / n, b + y * k / n, 1, th); a = l[i]; b = l[i + 1]; } }
  function run(p, up, dx, dy, a, b) { var l = [], x, c = p.o.cutX || MID; for (x = a; x <= b; x += 4) { if (p.o.cut > 0 && x > c - 3 && x < c + 3) { if (l.length > 3) p.lines.push(l); l = []; continue; } at(x, typeof up === 'function' ? up(x) : up); l.push(p.X(P0[0]) + dx, p.fy + P0[1] * p.Z + dy); } if (l.length > 3) p.lines.push(l); }
  function handUp(x) { var u = (x - MID) / (LEN / 2); return HAND + 5 * u * u; }
  function deck(p) {
    var g = p.g, m = p.m, o = p.o, z = p.Z, i, j, x, y, s, w, a, n;
    // the far hand rope and what ties it to the deck
    if (o.ropes < 1) { p.lines = []; run(p, handUp, 0, -3, EL, ER); p.lines.forEach(function (l) { rope(g, m[0], l, 1); }); for (i = 0; i < 12; i += 1) { at(X(i) + 6, 0); a = P0[0]; y = P0[1]; at(X(i) + 6, handUp(X(i))); rope(g, m[2], [p.X(a), p.fy + y * z - 2, p.X(P0[0]), p.fy + P0[1] * z - 3], 1); } } else whip(p, 0);
    p.lines = []; run(p, 0, 0, -M.round(z), EL, ER); run(p, 0, 0, M.round(3 * z), EL, ER); p.lines.forEach(function (l) { rope(g, m[0], l, M.round(z)); });
    for (i = 0; i < 12; i++) if (o.planks[i]) {
      at(X(i)); x = p.X(P0[0]); y = p.fy + P0[1] * z; s = cl(P0[2], -9, 9); if (o.cut > 0 && M.abs(s) > 1) { n = PW * z * 0.5; a = M.atan(s); for (j = -n; j <= n; j++) fill(g, m[0], x + j * M.cos(a) - 1, y + j * M.sin(a), 4 * z, 1); continue; }
      n = PW * z; for (j = 0; j < n; j++) { w = h(j >> 1, i, 51) * 1.4; a = M.round(y + (j - n / 2) / z * s * z); fill(g, m[0], x - n / 2 + j, a, 1, 4.6 * z + w); if (h(j >> 1, i, 52 + p.v) > 0.3) fill(g, m[h(j >> 2, i, 53) > 0.6 ? 4 : 3], x - n / 2 + j, a, 1, 1); }      // one board, light along its upper edge
      if (A.red[i]) for (j = 0; j < n; j++) { w = h(j, i, 57); if (w < 0.45 * A.red[i]) fill(g, R.Pal.R7.cloth[w < 0.12 ? 3 : 2], x - n / 2 + j, M.round(y + (j - n / 2) / z * s * z), 1, w < 0.1 ? 4 * z : 1); }      // blood is on the wood, and goes with it
      fill(g, m[0], x - n / 2 + 1, y - z, 2 * z, 1); fill(g, m[0], x + n / 2 - 3 * z, y - z, 2 * z, 1);
    } else if (h(i, 1, 54) > 0.3) { at(X(i) - 4 + 8 * h(i, 2, 54)); n = (3 + 6 * h(i, 3, 54)) * z; for (j = 0; j < n; j++) fill(g, m[0], p.X(P0[0]) + M.sin(p.t * 3 + i + j * 0.2) * j * 0.16, p.fy + (P0[1] + 3) * z + j, 1, 1); }      // the end of the cord that held it
    for (i = 0; i < A.strands.length; i++) { a = A.strands[i]; at(a.x); x = p.X(P0[0]); y = p.fy + P0[1] * z; n = a.l * M.min(1, a.t * 9) * z; s = a.t < 0.6 ? M.sin(a.t * 40) * (0.6 - a.t) * 3 : 0; for (j = 0; j < n; j++) { w = j / n; fill(g, m[0], x + a.d * (M.sin(w * 2.6) * n * 0.55) + s * j * 0.4, y - M.sin(w * 3.4 + 0.2) * n * 0.6, 1, 1); } if (a.t < 0.12) { fill(g, m[0], x - 4, y - 5, 2, 2); fill(g, m[0], x + 3, y - 7, 2, 1); } }
    posts(p); stuff(p, true);
  }
  function posts(p) { var i, x, y, z = p.Z, j, w; for (i = 0; i < 2; i++) { x = p.X(i ? ER + 1 : EL - 1); y = p.fy + (GY + 2) * z; for (j = 0; j < 36 * z; j++) { w = (j > 33 * z ? 3 : 4) + (h(j >> 2, i, 55) > 0.6 ? 1 : 0); fill(p.g, p.m[0], x - w / 2 + (i ? 1 : -1) * j * 0.05, y - j, w, 1); if (h(j >> 1, i, 56 + p.v) > 0.5) fill(p.g, p.m[4], x + (i ? -w / 2 : w / 2 - 1), y - j, 1, 1); } for (j = 0; j < 4; j++) fill(p.g, p.m[3], x - 3, y - (30 - j * 2) * z, 6, 1); } }
  // a torn hand rope: what is left of it hangs from both posts and swings
  function whip(p, n) { var i, j, x, y, a, z = p.Z, t = A.tearT[n], L = n ? 50 : 62, l; for (i = 0; i < 2; i++) { x = i ? ER : EL; y = GY - 28 + n * 5; l = [p.X(x), p.fy + y * z]; for (j = 1; j < 10; j++) { a = M.min(1, t * 2.4 - j * 0.03) * 1.45 + M.sin(now * 1.9 - j * 0.5 + i + n) * (0.07 + 0.2 * p.o.sway) + (t < 1.4 ? M.sin(t * 17 - j) * (1.4 - t) * 0.35 : 0); a = M.max(0.1, a); x += (i ? -1 : 1) * M.cos(a) * L / 9 * (i ? 0.7 : 1); y += M.sin(a) * L / 9 * (i ? 0.7 : 1); l.push(p.X(x), p.fy + y * z); } rope(p.g, p.m[0], l, 1); fill(p.g, p.m[0], l[18] - 1, l[19], 3, 2); } }
  // the near hand rope passes before the bodies. This layer grows with them: units are units here
  function nearRope(g, ox, fy) {
    var o = S.o, x, i, y, c = R.Grit.stain.HUES[R.Grit.stain.k >= 0.6 ? R.Grit.stain.hue : 0][0]; if (R.Grit.rush.k || o.cut > 0) return; g.fillStyle = R.Pal.hex[c]; if (o.ropes > 1) return;
    for (x = EL; x < ER; x++) { y = M.round((Y(x) - handUp(x) + 4) * 2) / 2; g.fillRect(M.round((x - ox) * 2) / 2, fy + y, 1, 1); } for (i = 0; i < 13; i += 2) { x = X(i) - 6.5; y = Y(x); g.fillRect(M.round(x - ox), M.round(fy + y - handUp(x) + 4), 1, M.round(handUp(x))); }
  }

  var place = R.Grit.place({ id: 'bridge', bounds: [10, 350], flakes: 9, wind: 0.25, rush: function (p) { var m = p.m; return [m[5], m[4], m[6], m[3], m[5], m[0]]; }, build: build,
    back: function (p) { LP = scale(p); back(p); }, floor: function () { /* the bridge is laid over what the stage puts on a floor: see hook */ } });
  function arena(o) { var q = place(o), b = q.back; q.back = function (g, t, cam, op) { RAW = cam && cam.x || 0; if (!S || S.o !== o || !o.planks) return; step(o, t); LP = null; b.call(q, g, t, cam, op); }; return q; }
  // there is no floor for a shadow, dust or blood to lie on: what the stage laid there is painted over with the depth
  function hook(st, next) {
    var f = st.front, w, q; if (!next || !next.rope) { w = function (g, ox, fy, hh) { if (LP && LP.g === g && !R.Grit.rush.k) { q = R.Grit.stain.k; if (!(q > 0 && q < 1)) { g.save(); g.beginPath(); g.rect(0, fy - 1, 180, 7); g.clip(); back(LP, true); g.restore(); } deck(LP); } if (next) next(g, ox, fy, hh); }; w.rope = true; st.behind = w; }
    if (!f || !f.rope) { w = function (g, ox, fy) { if (on()) nearRope(g, ox, fy); if (f) f(g, ox, fy); }; w.rope = true; st.front = w; }
  }
  // and no dust: nothing here has any. (The stage's puffs are taken out before they are drawn; slabs and cracks in a floor as well)
  if (R.Art.fx7 && R.Art.fx7.front) (function (f) { R.Art.fx7.front = function (g, pool) { var i, l, e; if (on()) { for (i = 0; i < pool.dust.t.length; i++) pool.dust.t[i] = 9; l = R.Art.hit7 && R.Art.hit7._ev; if (l) for (i = 0; i < l.length; i++) { e = l[i]; if (e.on && (e.k === 'wall' || e.k === 'slab' || e.k === 'gash' || e.k === 'dust')) e.on = false; } } return f.apply(this, arguments); }; })(R.Art.fx7.front);

  // no floor for blood and scars either: what lies there is on the planks (A.red)
  // the colour of an ending comes as a torn stain, never with edges as long as a ruler. And gold is gold here, not cream: the gap is the largest pale thing in the game
  (function (f) { R.Grit.kit.torn = function (g, x, y, r) { var i, a, q, s, n = 420, b = R.Grit.beat(); if (r < 40 || !on()) return f.apply(this, arguments); g.beginPath(); for (i = 0; i < n; i++) { a = i / n; q = r * (0.8 + 0.3 * (R.Grit.kit.big(a * 46 % 46 < 23 ? a * 46 : 46 - a * 46, 5, 1) * 0.7 + 0.3 * h(M.floor(a * 90), 1, 91))) + 9 * h(i, 2, 91) + 5 * h(i, b, 92); s = a * M.PI * 2; g.lineTo(M.round(x + M.cos(s) * q), M.round(y + M.sin(s) * q)); } g.closePath(); }; })(R.Grit.kit.torn);
  R.Grit.stain.HUES.bridgegold = [0, 0, 0, 1, 2, 3, 4].map(function (i, j) { return j ? R.Pal.R7.gold[i] : R.Pal.R7.night[0]; });
  if (R.Art.fx7 && R.Art.fx7.floor) (function (f) { R.Art.fx7.floor = function () { if (!on()) f.apply(this, arguments); }; })(R.Art.fx7.floor);

  // the rule has broken planks: the first goes at once, the others a moment after each other
  function sync(Z, n, all) { var o = Z.o, j = 0, i; A.due.length = 0; while (o.left - A.due.length > n) { if (!j++ || all) { i = B.next(Z); if (i < 0) break; B.drop(Z, i); } else A.due.push(0.13 * (j - 1)); } }

  F.room('bridge', { phrases: false, name: 'THE ROPE BRIDGE', arena: arena, who: R.Rig7.BODY.bridge ? 'bridge' : 'r1', near: 65, far: 73, mid: 180, span: [172, 188], walkSpeed: 24, music: 'room_draught',
    options: function () { return { planks: [true, true, true, true, true, true, true, true, true, true, true, true], left: 12, ropes: 0, wave: [], sway: 0.08, down: 0, downT: 0, keep: false, cut: 0, cutX: MID, grip: { p: false, r: false }, quiet: false }; }, text: {
      look: 'HE CLIMBS UP BY THE LAST ROPE.', says: '"IT HELD US BOTH. LONGER THAN I THOUGHT."',
      break: { act: 'YOU CUT THE ROPE.', after: ['HE TOOK THE POLE WITH HIM.', 'NOBODY WILL CROSS HERE AGAIN.'] },
      letup: { act: 'YOU HOLD THE ROPE. HE WALKS HOME ON IT.', after: ['ONE ROPE, AND BOTH OF YOU ON IT.', 'IT HOLDS.'] },
      betray: { act: 'YOU HOLD THE ROPE. THEN YOU OPEN YOUR HANDS.', after: ['THE POLE CAUGHT ITSELF BETWEEN THE CLIFFS.', 'HE DID NOT REACH FOR IT.'] } } });
  // with three planks or fewer neither of you wants to land the next blow, and both show it while you choose
  R.Classic.sets.f_bridge.rest = function (Z) { if (Z.o.left > 3 || Z.o.cut > 0 || !(Z.o.left > 0)) return; [Z.P, Z.V].forEach(function (a) { if (a.clip === 'idle') Z.kit.play(a, 'br_worry', 0.3); }); };
  F.on('bridge', {
    floors: function (L, HI) { return [M.max(M.min(L.y - 40, 140), L.y - 84), M.min(HI - 60, M.round(HI * 0.55))]; },
    start: function (Z, F0) { var o = Z.o, n = F0 && F0.planks !== undefined ? F0.planks : 12, i; S = Z; fresh(); o.wave.length = 0; for (i = 0; i < 12; i++) o.planks[i] = true; o.left = 12; o.ropes = 0; while (o.left > n && (i = B.next(Z)) >= 0) { o.planks[i] = false; o.left--; } o.ropes = o.left <= 3 ? 2 : o.left <= 7 ? 1 : 0; if (Z.kit && !Z.kit.bone) (function (f) { Z.kit.bone = true; Z.kit.spark = function (x, y, n, d, sp, v, a, b) { if (on()) { a = R.Pal.R7.bone[5]; b = R.Pal.R7.bone[3]; } return f.call(this, x, y, n, d, sp, v, a, b); }; })(Z.kit.spark); if (Z.st) { Z.st.rise = 0; R.NightSets.place(Z, MID, 32.5); hook(Z.st, null); } },
    hit: function (Z, F0, r) { var L = r.won === 'p' ? Z.V : Z.P; if (!r.won) return; var q = B.under(L.x); if (q >= 0 && r.dmg > 0) A.red[q] = M.min(1, (A.red[q] || 0) + 0.25 * r.dmg); B.hit(Z, L.x, 0.7 + 0.25 * (r.dmg || 1)); if (!Z.o.keep) sync(Z, F0.planks); },
    turn: function (Z, F0) { Z.o.keep = false; Z.o.downT = 0; Z.o.grip.p = Z.o.grip.r = false; sync(Z, F0.planks, true); }
  });

  // ================================================================ the upper row: the bridge itself, small. White planks are there, the others have left a thread
  R.NightRooms.add('bridge', { top: function (g, F0, y, sc, U) {
    var W = R.Soot, i, n = F0.planks, k, low = n <= 3, c = low && M.floor(R.Engine.real * 4) & 1 ? W.ASH : W.WHITE, gone = 12 - n, ord = [5, 6, 4, 7, 0, 11, 1, 10, 2, 9, 3, 8], on1 = [], x, q; R.NightRooms.row(g, F0, y, sc, U);
    for (i = 0; i < 12; i++) on1[i] = S && S.F0 === F0 ? S.o.planks[i] : ord.indexOf(i) >= gone; for (i = 0; i < 48; i++) { q = (i - 23.5) / 24; fill(g, W.DUST, 67 + i, y + 3 + M.round(6 * (1 - q * q)), 1, 1); }
    for (i = 0; i < 12; i++) { q = (i * 4 + 1 - 23.5) / 24; k = y + 3 + M.round(6 * (1 - q * q)); x = 67 + i * 4; if (on1[i]) { fill(g, W.INK, x - 1, k - 2, 5, 6); fill(g, c, x, k - 1, 3, 4); } }
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
