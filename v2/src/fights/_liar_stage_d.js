// SHOW ME MY RIVAL 2.0 - the liar's seventh room and what leads out of it (artist D). Nothing is left but a grey page, a red
// ground whose edge is not level, and two figures. What is wrong here is HE: he has no thickness. Now and then he turns and is a
// line; his mask hangs beside his head until your thumb goes down; he copies how you stand, first late, in the end before you do it.
// Every hit takes something: the rim, a side of it, your shadow, and each time the horizon tips further, until it stands upright
// between the two and passes over: then all is red.
//   R.LiarStage.unmask(sc, api)   the seven rooms as seven sheets of card seen from the side, and he is the last one. About 5 seconds
(function (R) {
  'use strict';
  var LS = R.LiarStage, M = Math; if (!LS || !LS.room) return;
  var P = LS.P, YOU = LS.YOU, HE = LS.HE, FAR = 5000, DEG = M.PI / 180;
  var PAL = { dPage: '#8f99a3', dRed: '#d23b22', dRim: '#6f7984', dBack: '#cdd2d6', dNight: '#16141f', dLow: '#221f2e', dLine: '#403e52', dFig: '#9c8f76' };
  var CARD = { dA: '#cbd6c3', dB: '#dcae6c', dB2: '#bd7644', dC: '#43597f', dC2: '#e6dcb4', dD: '#a8957a', dD2: '#7d6a52', dE: '#6f3638', dE2: '#c58a78', dF: '#cfc6ae', dF2: '#9c937c' };
  for (var c0 in CARD) PAL[c0] = CARD[c0];
  function ease(u) { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); }
  function mixin(a, b) { var q = {}, k; for (k in a) q[k] = a[k]; for (k in b) q[k] = b[k]; return q; }

  // ---------------------------------------------------------------- how much is gone: 0..7
  function loss(S) { var p = S.hp.p, r = S.hp.r; return M.min(7, M.max(S.hits.p + S.hits.r, M.round(5 * (2 - p - r)), M.round(7 * (1 - M.min(p, r))))); }
  var TILT = [6, 13, 23, 36, 54, 90, 124];
  function gone(S) {                                          // the loss, and how long ago it last grew
    var m = S.mem, L = loss(S);
    if (m.L === undefined) { m.L = m.was = L; m.lt = -9; } if (L !== m.L) { m.was = m.L; m.L = L; m.lt = S.t; }
    return L;
  }

  // ---------------------------------------------------------------- one body, drawn by this room: narrow as it likes, cut, or folded
  var WHITE = { ink: 'blade', mask: 'ink', red: 'blade' };
  function clip(p, y, up) {                                   // the part of a shape above (or below) a level crease
    var o = [], n = p.length, i, ax, ay, bx, by, a, b;
    for (i = 0; i < n; i += 2) {
      ax = p[i]; ay = p[i + 1]; bx = p[(i + 2) % n]; by = p[(i + 3) % n]; a = up ? ay >= y : ay <= y; b = up ? by >= y : by <= y;
      if (a) o.push(ax, ay); if (a !== b) o.push(ax + (bx - ax) * (y - ay) / (by - ay), y);
    }
    return o;
  }
  // o: { s: width 1..0 (a line), z: zoom, map, fold: 0..1 (the upper half comes over), at: the crease, k: size, x, y: put elsewhere }
  function figure(D, pose, who, o) {
    var B = R.Beats.body(pose, who), s = o.s === undefined ? 1 : o.s, cx = pose.x, k = o.k || 1, ox = o.x === undefined ? cx : o.x, oy = o.y || 0, z = o.z || 0.7, j, i, q, h, top = 0;
    function X(x) { return ox + (x - cx) * s * k; } function Y(y) { return oy + y * k; }
    function col(c) { return (o.map && o.map[c]) || c; }
    for (j = 0; j < B.length; j++) for (i = 1; i < B[j].p.length; i += 2) if (B[j].k === 'poly' && B[j].p[i] > top) top = B[j].p[i];      // (an arm at full stretch can be NaN)
    if (s < 0.06) {                                           // edge-on: one white stroke, and the blade that sticks out of it
      h = B.hand; q = B.tip; D.line(X(cx), Y(0), X(cx), Y(top), 2 / z, col('ink'));
      if (!o.bare) { D.line(ox, Y(h[1]), ox + (q[0] - h[0]) * 0.55 * k, Y(h[1] + (q[1] - h[1])), 3.6 / z, 'edge'); D.line(ox, Y(h[1]), ox + (q[0] - h[0]) * 0.55 * k, Y(h[1] + (q[1] - h[1])), 2 / z, 'blade'); }
      return B;
    }
    function part(sh, up, bend) {
      var p = o.fold === undefined ? sh.p : clip(sh.p, o.at, up), v = [], c = col(sh.c); if (p.length < 6) return;
      for (i = 0; i < p.length; i += 2) v.push(X(p[i]), Y(bend === undefined ? p[i + 1] : o.at + (p[i + 1] - o.at) * bend));
      D.poly(v, bend !== undefined && bend < 0 ? 'dBack' : c);
    }
    function all(up, bend) {
      for (j = 0; j < B.length; j++) {
        var sh = B[j]; if (sh.k === 'poly' || sh.k === 'smear' || sh.k === 'lit') { part(sh, up, bend); continue; }
        if (o.bare || o.fold !== undefined) continue;
        q = sh.p; if (sh.k === 'blade') D.line(X(q[0]), Y(q[1]), X(q[2]), Y(q[3]), 4 / z, 'edge');
        D.line(X(q[0]), Y(q[1]), X(q[2]), Y(q[3]), 2 / z, sh.k === 'hilt' ? col('ink') : col('blade'));
      }
    }
    if (o.fold === undefined) all(); else { all(false); all(true, 1 - 2 * o.fold); D.line(X(cx - 9), Y(o.at), X(cx + 9), Y(o.at), 1 / z, 'edge'); }
    return B;
  }
  var SHAPE = [[-0.55, 1], [0.55, 1], [0.72, 0.35], [0.5, -0.55], [0, -1], [-0.5, -0.55], [-0.72, 0.35]];      // R.Mask.shape
  function mask(D, x, y, h, tilt, c) { var S0 = SHAPE, p = [], i, a = (tilt || 0) * DEG; for (i = 0; i < S0.length; i++) p.push(x + (S0[i][0] * M.cos(a) - S0[i][1] * M.sin(a)) * h / 2, y + (S0[i][0] * M.sin(a) + S0[i][1] * M.cos(a)) * h / 2); D.poly(p, c || 'ink'); }

  // ---------------------------------------------------------------- the ground: a red half that tips
  function half(d, x, y, a, c) { var u = M.cos(a * DEG) * 700, v = M.sin(a * DEG) * 700, nx = v, ny = -u; d.poly([x - u, y - v, x + u, y + v, x + u + nx, y + v + ny, x - u + nx, y - v + ny], c); }
  function shadow(d, x, w, len) { if (len > 0) d.poly([x - w, -1, x + w, -1, x + w * 1.5 - 34 * len, -78 * len, x - w * 1.5 - 34 * len, -78 * len], 'ink'); }
  function page(d, S) {
    var m = S.mem, L = gone(S), V = m.v || {}, dt = S.t - m.lt, a = TILT[M.min(6, L)], b = TILT[M.min(6, m.was)], look = !!S.pick, w, i, f;
    w = dt < 0.09 ? 0 : dt < 0.18 ? 0.45 : dt < 0.3 ? 1.18 : dt < 0.45 ? 0.93 : 1; a = b + (a - b) * w;      // it is knocked round, goes too far, comes back
    if (!look && dt > 0.6) a += [0, 0.8, 1.6, 2, 1.6, 0.8, 0, -0.4][M.floor(S.t * 2.5) % 8] * (1 + L * 0.25);
    if (L >= 7 && dt > 0.18) { d.fill('dRed'); return; }
    d.fill('dPage');
    // the rim of the picture: each hit takes a side
    var RIM = [[-113, 205, 226, 3, 1], [110, -90, 3, 298, 3], [-113, -90, 3, 298, 4]];
    for (i = 0; i < 3; i++) { f = RIM[i]; if (L < f[4]) d.box(f[0], f[1], f[2], f[3], 'dRim'); else if (L === f[4] && dt < 0.5) d.poly(i ? [f[0], 208, f[0] + 3, 208, f[0] + 3 + (i === 1 ? 30 : -30) * dt * 4, -90, f[0] + (i === 1 ? 30 : -30) * dt * 4, -90] : [-113, 205 - dt * 120, 113, 205 - dt * 420, 113, 208 - dt * 420, -113, 208 - dt * 120], 'dRim'); }
    half(d, 6, -3 + M.min(5, S.thrown || 0) * 0.8, a, 'dRed');      // with every blow he throws it stands a little higher
    // the shadows: yours is a man's and grows short; his is a hair, and broad only while he is turned away
    if (V.yx !== undefined && V.yx > -400) shadow(d, V.yx, 7, L >= 5 ? 0 : 1 - L * 0.17);
    if (V.hx !== undefined && L < 5) shadow(d, V.hx, V.sq < 0.1 ? 7 : 0.8, 1 - L * 0.17);
  }
  function back(d, S) {
    var m = S.mem;
    if (m.um) { sheets(d, m.um); return; }
    if (m.en) {
      if (m.en.hole !== undefined) {                          // the room before, and the hole in it growing
        var r6 = LS.room(6), ok = false; if (r6 && r6.back && S.from === 6) { try { m.s6 = m.s6 || mixin(S, { n: 6, mem: {}, hit: null }); r6.back(d, m.s6); ok = true; } catch (e) { ok = false; } }
        if (!ok) { d.fill('dF'); d.disc(-14, 122, 25, 'dF2'); d.floor('ink'); }
        d.disc(-14, 122, m.en.hole, 'ink');
      } else {                                                // out of the line the page unfolds
        page(d, S); var w = m.en.slit, x = m.en.x; d.box(x - 600, -200, 600 - w, 700, 'ink'); d.box(x + w * 0.35, -200, 600, 700, 'ink');
      }
      return;
    }
    page(d, S);
  }

  // ---------------------------------------------------------------- how he stands: whole, a line, or a man who has let go of his mask
  var LOW = { ab: 'grip', af: [-82, -48], b: -34, h: -12 }, TENSE = { af: [-34, 34], ab: 'grip', b: 66 };
  function wrong(S) {                                         // what is the matter with him in this drawing
    var L = gone(S), T = L < 3 ? 8.4 : L < 5 ? 6.4 : 5.2, t = S.t % T, q = { sq: 1 }, off = L < 3 ? 0.5 : L < 5 ? 0 : -0.5, g = L < 3 ? 3.4 : 2.9, e = [1.3, 2.3];
    if (S.pick) { q.y = q.h = TENSE; return q; }              // you look: he is whole, he is masked, he has never moved
    if (S.hit && S.t - S.hit.t < 0.8) return q;
    if (t >= e[0] && t < e[1]) q.sq = t < e[0] + 0.09 ? 0.45 : t < e[1] - 0.17 ? 0 : t < e[1] - 0.08 ? 0.3 : 1.08;
    if (t >= g && t < g + 0.75) q.y = LOW; if (t >= g + off && t < g + off + 0.75) q.h = LOW;
    if (L >= 1 && t > T - 1.6 && t < T - 0.2) q.mask = M.min(1, (t - T + 1.6) * 5);
    return q;
  }
  var UCAM = { x: 0, y: 84, z: 0.7 };
  function pose(dr, S) {
    var m = S.mem, f = dr.fx || {}, V = m.v = { yx: dr.you.x, hx: dr.he.x, sq: 1 }, o = mixin(dr, {}), q;
    if (m.um) { o.cam = UCAM; o.you = mixin(dr.you, { x: -FAR }); o.he = mixin(dr.he, { x: FAR }); o.fx = {}; o.tag = false; V.he = null; return o; }      // the sheets draw everything themselves, and stay until the shared scene covers them
    if ('tag' in dr && !dr.k && !dr.raw && !(dr.he.y < 30 || dr.you.y < 30)) {
      q = wrong(S); V.sq = q.sq; V.mask = q.mask; if (q.y) o.you = mixin(dr.you, q.y); if (q.h) o.he = mixin(dr.he, q.h);
    } else if (f.sq !== undefined) V.sq = f.sq;
    V.fold = f.fold; V.packet = f.packet; V.bare = f.bare; V.neg = f.neg; V.hmask = f.hmask; V.front = dr.front;
    if (f.inv) { o.fx = mixin(f, { inv: 0 }); V.neg = 1; }    // the changed-over drawing of a heavy hit: this page has no paper to change
    if (V.sq < 0.99 || V.fold !== undefined || V.packet || f.nohe) { V.he = f.nohe ? null : o.he; o.he = mixin(o.he, { x: FAR }); }
    if (f.noyou) o.you = mixin(o.you, { x: -FAR });
    return o;
  }
  function over(D, o, S) {
    var V = S.mem.v || {}, z = o.cam.z, h, f, px, i, a, b, c, q;
    if (V.packet) {                                           // he, folded twice: a square of paper with a corner of black
      f = V.packet; q = function (a, c) { for (var o2 = [], j = 0; j < a.length; j += 2) o2.push(f[0] + a[j], f[1] + a[j + 1]); D.poly(o2, c); };
      q([-11, 0, 11, 0, 10, 17, -10, 15], 'edge'); q([-10, 1, 10, 1, 9, 16, -9, 14], 'blade'); q([-10, 1, 10, 1, 1, 9], 'dBack'); q([2, 16, 9, 16, 8, 9], 'ink');
    } else if (V.he) figure(D, V.he, 'rival', { s: V.sq, z: z, map: WHITE, fold: V.fold, at: 40, bare: V.bare });
    if (V.mask !== undefined || V.hmask !== undefined) {      // no face where the mask was; it hangs beside him in the air
      h = o.he.head; f = o.he.head[0] > o.you.head[0] ? -1 : 1; a = V.mask === undefined ? V.hmask : V.mask;
      D.disc(h[0] + f * 1.5, h[1], 5.6, 'blade'); mask(D, h[0] + f * (2 + 18 * a), h[1] + 1 + (V.mask === undefined ? 0 : M.floor(S.t * 3) % 2), 12 + 6 * a, -f * 14 * a);
    }
    if (V.neg) { px = D.px(); a = D.pal.dPage; b = D.pal.dRed; c = D.pal.ink; for (i = 0; i < px.length; i++) px[i] = px[i] === a || px[i] === b || px[i] === D.pal.dRim ? c : px[i] === c ? b : px[i]; }
  }

  // ---------------------------------------------------------------- in: the hole takes the picture. One line is left of him, and out of it the page unfolds
  var CAM = { x: 0, y: 56, z: 0.7 };                          // the camera of the resting picture: a scene begins and ends in it without a jump
  function rest(x, f) { return P(R.Beats.stances.A, x, f); }
  function* open(sc, S, api, y, h, from) {                    // the page unfolds out of the line he is
    var m = S.mem, O = [[1.5, 0.14], [5, 0.24], [16, 0.09], [46, 0.09], [110, 0.09]], i;
    for (i = from; i < O.length; i++) { m.en = { slit: O[i][0], x: 60 }; if (i === 2) api.sfx('whoosh_f', { pitch: 0.6 }); yield* api.pic(sc, y, h, O[i][1], CAM, i < 3 ? { sq: 0, noyou: 1 } : { sq: 0 }); }
    m.en = null;
  }
  function* enter(sc, S, api) {
    var m = S.mem, y = rest(-60, 1), h = rest(60, -1), i, G = [[23, 0.4], [29, 0.3], [27, 0.22], [44, 0.08], [84, 0.08], [150, 0.08]];
    for (i = 0; i < G.length; i++) { m.en = { hole: G[i][0] }; if (i === 1) api.sfx('seal', { pitch: 0.5, vol: 0.5 }); if (i === 3) api.sfx('whoosh_s', { pitch: 0.5 }); yield* api.pic(sc, y, h, G[i][1], CAM); }
    m.en = { hole: 400 }; yield* api.pic(sc, y, h, 0.4, CAM, { noyou: 1 });
    yield* api.pic(sc, y, h, 0.09, CAM, { sq: 0.4, noyou: 1 }); api.sfx('seal', { pitch: 1.8, vol: 0.5 });
    yield* api.pic(sc, y, h, 0.7, CAM, { sq: 0, noyou: 1 });
    yield* open(sc, S, api, y, h, 0); yield* api.pic(sc, y, h, 0.45, CAM, { sq: 0 });
    yield* api.pic(sc, y, h, 0.08, CAM, { sq: 0.35 }); api.sfx('tick'); yield* api.pic(sc, y, h, 0.4, CAM);
  }

  // ---------------------------------------------------------------- the wrapped blow
  var THRU = { t: 40, y: 34, tw: 0.6, af: [-8, 4], ab: 'grip', b: 2, lf: [26, 0], lb: [-26, 2], c: 178, cl: 1.4 },
    SEEK = { t: 92, y: 44, h: 8, af: [-60, -30], ab: 'grip', b: -20, lf: [13, 0], lb: [-14, 0], c: -100 },
    BLOW = { t: 58, y: 37, tw: 0.7, af: [-6, -24], ab: 'grip', b: -38, sw: -120, lf: [25, 0], lb: [-23, 2], c: 175, cl: 1.3 },
    FLUNG = { t: 32, y: 38, h: -20, tw: 0.3, af: [60, 80], ab: [30, 50], b: 100, lf: [-4, 5], lb: [-22, 0], c: 150, cl: 1.2 },
    STILL = { t: 90, y: 46, af: [-84, -88], ab: [-100, -86], b: null, b2: -82, lf: [8, 0], lb: [-8, 0], c: -96, cl: 0.8 },
    PINCH = { t: 86, y: 45, af: [4, 8], ab: [-104, -84], b: null, b2: -82, lf: [10, 0], lb: [-10, 0], c: -100, cl: 0.8 },
    PRESS = { t: 74, y: 42, h: -14, af: [-24, -8], ab: [-60, -12], b: null, lf: [14, 0], lb: [-14, 0], c: -110, cl: 0.9 },
    CARDP = { t: 90, y: 46, af: [-70, -50], ab: [-110, -90], b: 30, lf: [9, 0], lb: [-9, 0], c: -92, cl: 0.7 };
  function* wrapped(sc, res, S, api) {
    var i, y = rest(-60, 1), h = rest(60, -1), W = CAM, F0 = [46, 92], near = { x: 2, y: 56, z: 1.12 };
    LS.fx({ cloth: 'on' }); yield* api.pic(sc, y, P(HE.held, 60, -1), 0.6, W);
    api.sfx('tick'); LS.fx({ fly: 0.05, at: F0 });      // he turns, and the cloth has nothing left to hang on
    yield* api.pic(sc, y, h, 0.09, W, { sq: 0.4 });
    if (res.won === 'r') {
      for (i = 1; i < 4; i++) { LS.fx({ fly: i * 0.18, at: F0 }); yield* api.pic(sc, y, h, 0.1, W, { sq: 0 }); }
      LS.fx(null); api.sfx('whoosh_f'); yield* api.pic(sc, P(THRU, -14, 1), P(HE.ready, 22, -1), 0.09, W, { sq: 0, lines: 1 }, 'you');
      yield* api.pic(sc, P(THRU, 4, 1), P(HE.ready, 22, -1), 0.55, W, { sq: 0 }, 'you');      // your blade is through it, and there is nothing to be through
      yield* api.pic(sc, P(SEEK, 16, 1), P(HE.ready, -14, 1), 0.7, W, { sq: 0 }, 'you');      // nobody opposite you. The line stands behind you
      api.sfx('tick'); yield* api.pic(sc, P(SEEK, 16, 1), P(BLOW, -20, 1), 0.08, W, { sq: 0.4, bare: 1 });
      yield* api.pic(sc, P(FLUNG, 24, 1), P(BLOW, -16, 1), 0.02);
      api.hit(); yield* api.pic(sc, P(FLUNG, 24, 1), P(BLOW, -16, 1), 0.1, W, { neg: 1, hit: [14, 56, 26, -40, 'cut'] });
      yield* api.pic(sc, P(FLUNG, 30, 1), P(BLOW, -14, 1), 0.34, W, { hit: [18, 54, 15, -40, 'cut'], shake: [3, 0] });
      yield* api.pic(sc, P(HE.knee, 32, 1), P(CARDP, -18, 1), 0.36, W);
      yield* api.pic(sc, P(HE.knee, 32, 1), P(CARDP, -18, 1), 0.4, W, { sq: 0, bare: 1 });    // he does not step back. He is only no longer there
      S.mem.en = { slit: 0, x: 60 }; api.sfx('tick'); yield* api.pic(sc, y, h, 0.14, W, { nohe: 1, noyou: 1 });      // the page shuts on him, and opens with him where he was
      yield* open(sc, S, api, y, h, 2); yield* api.pic(sc, y, h, 0.08, W, { sq: 0.35 }); yield* api.pic(sc, y, h, 0.2, W);
    } else {
      LS.fx({ fly: 0.3, at: F0 }); yield* api.pic(sc, y, h, 0.12, W, { sq: 0 });
      LS.fx({ fly: 0.6, at: F0 }); yield* api.pic(sc, P(STILL, -36, 1), h, 0.4, W, { sq: 0 }); LS.fx(null);      // you put the blade down
      for (i = 0; i < 3; i++) { api.sfx('tick', { pitch: 1 + i * 0.2 }); yield* api.pic(sc, P(STILL, -36, 1), P(R.Beats.stances.A, 44 - i * 15, -1), 0.13, W, { sq: 0 }); }      // it comes at you, upright, without a step
      api.sfx('seal', { pitch: 1.6 }); yield* api.pic(sc, P(PINCH, -29, 1), P(CARDP, 1, -1), 0.65, near, { sq: 0, bare: 1 }, 'you');      // between two fingers
      api.sfx('type'); yield* api.pic(sc, P(PINCH, -29, 1), P(CARDP, 8, -1), 0.4, near, { sq: 0.8, bare: 1 }, 'you');
      yield* api.pic(sc, P(PRESS, -24, 1), P(CARDP, 8, -1), 0.12, near, { fold: 0.3 }, 'you');
      yield* api.pic(sc, P(PRESS, -22, 1), P(CARDP, 8, -1), 0.02, near, { fold: 0.92 }, 'you');
      api.hit(); yield* api.pic(sc, P(PRESS, -22, 1), P(CARDP, 8, -1), 0.1, near, { fold: 0.92, neg: 1 }, 'you');
      yield* api.pic(sc, P(PRESS, -22, 1), P(CARDP, 8, -1), 0.35, near, { fold: 0.92 }, 'you');
      api.sfx('type', { pitch: 0.7 }); yield* api.pic(sc, P(PRESS, -24, 1), P(CARDP, 8, -1), 0.3, near, { packet: [6, 48], nohe: 1 }, 'he');
      api.sfx('step'); yield* api.pic(sc, P(STILL, -31, 1), P(CARDP, 8, -1), 0.55, near, { packet: [8, 0], nohe: 1 });      // and laid down
      api.sfx('whoosh_s', { pitch: 1.5 }); yield* api.pic(sc, y, h, 0.09, W, { sq: 0.3 });
      yield* api.pic(sc, y, h, 0.4, W, { hmask: 0.8 });   // he is back, but not everything in its place
    }
    LS.fx(null);
  }

  // ---------------------------------------------------------------- out: seven sheets of card
  // u: { open: which sheet is turned to us (-1 none), w: how far, fell: how many lie flat, tip: 0..1 the one that falls now, on: how many stand, bg, he: his width, kneel }
  var X0 = -4, DX = 7, HX = 51, DARK = { ink: 'dLow', mask: 'dF', red: 'dLow' }, PALE = { ink: 'dFig', you: 'dD2', paper: 'dNight' }, FACE = ['dA', 'dB', 'dC', 'dD', 'dE', 'dF', 'dPage'];
  function card(d, i, w, z) {                                 // one room, as big as a door: what you fought in was painted on this
    var x = X0 + i * DX, W = 58, H = 196; function p(u, v) { return [x + u * W * w, v * H]; }
    function Q(a, c) { for (var o = [], k = 0, e; k < a.length; k += 2) { e = p(a[k], a[k + 1]); o.push(e[0], e[1]); } d.poly(o, c); }
    Q([-1, -0.02, 1, -0.02, 1, 1.025, -1, 1.025], 'edge'); Q([-0.96, 0, 0.96, 0, 0.96, 1.01, -0.96, 1.01], FACE[i]);
    if (i === 0) { Q([-0.96, 0.62, 0.1, 0.62, 0.1, 0.5, -0.96, 0.5], 'mid'); Q([-0.7, 0.9, -0.2, 0.9, 0, 0.8, -0.2, 0.7, -0.7, 0.7, -0.9, 0.8], 'mid'); }
    if (i === 1) { Q([-0.96, 0.99, 0.96, 0.8, 0.96, 0.99], 'dB2'); Q([-0.5, 0.6, -0.1, 0.72, 0.3, 0.6, 0.3, 0.4, -0.1, 0.28, -0.5, 0.4], 'dB2'); }
    if (i === 2) { Q([-0.8, 0.8, -0.35, 0.8, -0.35, 0.58, -0.8, 0.58], 'dC2'); Q([-0.1, 0.92, 0.3, 0.92, 0.3, 0.72, -0.1, 0.72], 'dC2'); }
    if (i === 3) { Q([-0.96, 0.7, 0.96, 0.7, 0.96, 0.65, -0.96, 0.65], 'dD2'); Q([-0.6, 0, -0.45, 0, -0.45, 0.99, -0.6, 0.99], 'dD2'); Q([0.3, 0.6, 0.33, 0.6, 0.33, 0.99, 0.3, 0.99], 'ink'); }
    if (i === 4) for (var r = 0; r < 4; r++) Q([-0.9, 0.3 + r * 0.17, 0.9, 0.3 + r * 0.17, 0.9, 0.38 + r * 0.17, -0.9, 0.38 + r * 0.17], 'dE2');
    if (i === 5) { Q([-0.55, 0.72, -0.25, 0.86, 0.15, 0.86, 0.4, 0.72, 0.15, 0.56, -0.25, 0.56], 'ink'); }
    if (i === 6) Q([-0.96, 0, 0.96, 0, 0.96, 0.34, -0.96, 0.06], 'dRed'); else Q([-0.96, 0, 0.96, 0, 0.96, 0.1, -0.96, 0.1], 'ink');
    if (w > 0.2) figure(d, mixin(CARDP, { x: 0, f: -1 }), 'rival', { s: w, x: x + 8 * w, y: 0.1 * H, z: z, map: WHITE, bare: 1 });      // the same man on every one
  }
  function sheets(d, u) {
    var i, x, a, z = 0.7, H = 196, n = 7; d.fill(u.dark ? 'dNight' : 'dRed');
    if (u.drop !== undefined) { d.fill('dNight'); d.poly([-140, 210 - u.drop * 210, 140, 224 - u.drop * 180, 140, -90, -140, -90], 'dRed'); }      // the last page falls too
    if (u.dark) { d.floor('dLow'); d.box(-140, -1, 280, 0.8, 'dLine'); }
    for (i = n - 1; i >= 0; i--) {
      if (i >= u.on) continue; x = X0 + i * DX;
      if (i < u.fell) { if (!u.dark) d.line(x, 1 + i * 0.3, x + 74, 1 + i * 0.3, 2 / z, 'edge'); continue; }
      a = i === u.fell && u.tip ? u.tip * 90 * DEG : 0; if (i === u.open) continue;
      d.line(x, 0, x + M.sin(a) * H, M.cos(a) * H, 5 / z, 'edge'); d.line(x, 1, x + M.sin(a) * H, M.cos(a) * (H - 1), 3 / z, FACE[i]);
    }
    if (u.open >= 0) card(d, u.open, u.w, z);
    figure(d, P(STILL, -71, 1), 'you', { z: z, map: u.dark || u.drop > 0.5 ? PALE : null });
    if (u.open < 0) figure(d, P(u.kneel ? HE.knee : CARDP, HX, -1), 'rival', { s: u.he, z: z, map: u.out ? DARK : WHITE, bare: 1 });
  }
  LS.unmask = function* (sc, api) {
    if (!sc.stage || !sc.stage.show) return;
    var S = LS.S && LS.step() === 7 ? LS.S : LS.begin(7, LS.step()), i, y = P(STILL, -71, 1), h = P(CARDP, HX, -1), T = [0.36, 0.28, 0.2, 0.15, 0.12, 0.1, 0.3], cam = UCAM;
    function* say(u, s) { S.mem.um = u; yield* api.pic(sc, y, h, s, cam); }
    LS.fx(null);
    yield* say({ open: -1, on: 0, fell: 0, he: 1 }, 0.25); api.sfx('tick');
    yield* say({ open: -1, on: 0, fell: 0, he: 0.35 }, 0.08); yield* say({ open: -1, on: 0, fell: 0, he: 0 }, 0.35);
    api.sfx('type'); yield* say({ open: -1, on: 7, fell: 0, he: 0 }, 0.3);      // and he is not the only one who is as thin as that
    for (i = 0; i < 7; i++) { api.sfx('type', { pitch: 0.8 + i * 0.1 }); yield* say({ open: i, w: 0.45, on: 7, fell: 0, he: 0 }, 0.06); yield* say({ open: i, w: 1, on: 7, fell: 0, he: 0 }, T[i]); }
    yield* say({ open: -1, on: 7, fell: 0, he: 0 }, 0.1);
    for (i = 0; i < 7; i++) { if (i % 2 === 0) api.sfx('step', { pitch: 1.2 - i * 0.05 }); yield* say({ open: -1, on: 7, fell: i, tip: 0.5, he: 0 }, 0.04); }      // they go down like a row of dominoes
    yield* say({ open: -1, on: 7, fell: 7, he: 0 }, 0.2);
    yield* say({ open: -1, on: 0, fell: 7, he: 0, drop: 0.45 }, 0.08);
    api.sfx('guard_break', { vol: 0.5, pitch: 0.6 }); yield* say({ open: -1, on: 0, fell: 7, he: 0, dark: 1 }, 0.4);      // he is the last sheet
    yield* say({ open: -1, on: 0, fell: 7, he: 0.4, dark: 1 }, 0.08); yield* say({ open: -1, on: 0, fell: 7, he: 1, dark: 1 }, 0.22);
    api.sfx('step', { pitch: 0.7 }); yield* say({ open: -1, on: 0, fell: 7, he: 1, kneel: 1, dark: 1 }, 0.25); yield* say({ open: -1, on: 0, fell: 7, he: 1, kneel: 1, out: 1, dark: 1 }, 0.35);
  };

  LS.room(7, { pal: PAL, back: back, pose: pose, over: over, enter: enter, wrapped: wrapped });
})(globalThis.RIVAL = globalThis.RIVAL || {});
