// SHOW ME MY RIVAL 2.0 - the liar's rooms I and II. Loaded after _liar_stage.js, which describes what a room is.
//   I   morning: he stands there, polite, his blade lowered. His shadow falls towards the sun, holds a gun, and is not his.
//   II  evening: he is painted on a cloth, and the cloth hangs crooked because he is on it. When he strikes he leaves a hole in the paint.
// S.mem.a is the part a scene is playing (null at rest). Nothing here knows more than S.
(function (R) {
  'use strict';
  var M = Math, DEG = M.PI / 180, LS = R.LiarStage; if (!LS || !LS.room) return;
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function Q(a, b) { return Object.assign({}, a, b); }
  function late(S) { return clamp(M.max(S.turn / 12, (1 - S.hp.r) * 1.15, (1 - S.hp.p) * 0.95)); }
  function rest(dr) { return !dr.raw && !dr.k && !(dr.fx && dr.fx.hit); }
  function since(S) { return S.hit ? S.t - S.hit.t : 99; }
  // one fighter as flat colour, every point of him sent through T. col: one colour, or a map of his colours. g: how much fatter; bare: no spines, no tails
  function fig(d, p, who, T, col, g, bare) {
    var L = R.Beats.body(p, who), n = g ? 8 : 1, one = typeof col === 'string', q = one ? n : 1, i, j, m, s, o, a, b, dx, dy;
    for (i = 0; i < q; i++) for (dx = g ? M.cos(i * 0.785) * g : 0, dy = g ? M.sin(i * 0.785) * g : 0, j = 0; j < L.length; j++) {
      s = L[j]; if (s.k === 'smear' || (bare && (s.c === 'red' || s.p.length === 6))) continue;
      for (o = [], m = 0; m < s.p.length; m += 2) { a = T(s.p[m], s.p[m + 1]); o.push(a[0] + dx, a[1] + dy); }
      if (o.length === 4) { b = s.k === 'hilt' ? 4 : 3; if (!one && s.k === 'blade') d.line(o[0], o[1], o[2], o[3], b + 2.6, 'edge'); d.line(o[0], o[1], o[2], o[3], b, one ? col : col[s.c] || s.c); }
      else d.poly(o, one ? col : col[s.c] || s.c);
    }
    return L;
  }
  function shape(d, pts, T, col) { for (var o = [], i = 0, a; i < pts.length; i += 2) { a = T(pts[i], pts[i + 1]); o.push(a[0], a[1]); } d.poly(o, col); }
  function face(d, x, y, s, col) { d.poly([x - s * 0.62, y + s, x + s * 0.62, y + s, x + s * 0.8, y + s * 0.3, x + s * 0.5, y - s * 0.6, x, y - s, x - s * 0.5, y - s * 0.6, x - s * 0.8, y + s * 0.3], col); }

  // ================================================================ I. The shadow
  var POLITE = { x: 60, f: -1, y: 47, t: 91, tw: 0.1, h: 0, af: [-84, -70], ab: [-100, -84], b: -58, lf: [6, 0], lb: [-7, 0], c: -94, cl: 0.8 };
  var AIM = { f: -1, y: 45, t: 86, tw: 0.4, h: 0, af: [4, 0], ab: [-112, -70], b: null, lf: [13, 0], lb: [-13, 0], c: -100, cl: 0.8 };
  var UP = { af: [70, 92], ab: [112, 88], b: null, t: 92, h: 8 };                              // your hands, high. Not yours: your shadow's
  function wide(p) { return p.x + 35 * M.max(-1, M.min(1, p.x / 30)); }                      // where the lock puts them
  function gunAt(d, h, T) { var x = h[0], y = h[1]; shape(d, [x + 4, y + 6, x - 24, y + 6, x - 24, y - 1, x - 6, y - 1, x - 3, y - 14, x + 6, y - 14], T, 'ink'); }
  function lay(x0, off, skew, sq) { return function (x, y) { return [x0 + off + (x - x0) + y * skew, -5 - y * sq]; }; }
  LS.room(1, {
    pal: { aSky: '#93b3a6', aSun: '#f6e7b4', aHil: '#7a9a90', aFlo: '#e4dcc3', aSha: '#a49c86' },
    pose: function (dr, S) {
      var m = S.mem, he = dr.he, q = dr;
      if (rest(dr) && (he.y === undefined || he.y > 30)) q = Q(dr, { he: Q(POLITE, { x: he.x < 0 ? -60 : 60, f: he.x < 0 ? 1 : -1 }) });
      m.dr = { you: q.you, he: q.he, raw: dr.raw, rest: rest(dr) };
      (m.log || (m.log = [])).push([S.t, q.he]); while (m.log.length > 1 && m.log[1][0] <= S.t - 0.3) m.log.shift();      // it does what he did, a beat ago
      return q;
    },
    back: function (d, S) {
      var g = late(S), m = S.mem, a = m.a || {}, D0 = m.dr, u = since(S), T, p, x, h, L, sun = a.sun === undefined ? 1 : a.sun, i, look, he;
      d.fill(a.flash ? 'red' : 'aSky');
      if (sun > 0) d.disc(-88, -34 + sun * (88 - 34 * g), 46, 'aSun');                        // late in the morning the sun goes back down
      d.poly([-140, 0, -140, 9, -70, 15, 10, 8, 84, 19, 140, 12, 140, 0], a.flash ? 'red' : 'aHil');
      d.floor('aFlo');
      if (!D0 || sun <= 0) return;
      // yours. It does all you do, until it gives up
      p = a.you || D0.you; x = D0.raw ? p.x : wide(p);
      if (D0.rest && !m.a && g > 0.62) p = Q(p, UP);
      p = Q(p, { x: x, sw: 0 }); if (!a.gone) fig(d, p, 'you', lay(x, 0, 0.3 + 0.06 * g, 0.66), 'aSha');
      // his
      he = a.he || (D0.raw ? D0.he : m.log[0][1]); x = D0.raw ? he.x : wide(he); if (a.x !== undefined) x = a.x;
      i = M.floor(S.t * 12); p = Q(a.he || (D0.rest ? AIM : Q(he, { af: AIM.af, ab: AIM.ab })), { x: x, sw: 0, b: null });
      if (!a.he) { p.f = x > 0 ? -1 : 1; p.y = (p.y || 45) + M.sin(S.t * 2.1) * 2; p.af = [AIM.af[0] + M.sin(S.t * 1.3) * 5, M.sin(S.t * 1.3 + 0.7) * 6]; }
      var off = a.off !== undefined ? a.off : -42 * clamp((g - 0.3) / 0.6), sk = a.sk !== undefined ? a.sk : -(0.5 + 0.035 * S.thrown + 0.12 * g), sq = a.sq || 0.7;
      if (!m.a && u < 0.6 && u > 0.12) off += (S.hit.who === 'p' ? -13 : 9) * (u < 0.36 ? 1 : 0.4);      // you are hurt: it comes nearer
      T = lay(x, off, sk, sq);
      if (a.cut) { cutShadow(d, p, T, a.cut); return; }
      L = fig(d, p, 'rival', T, 'ink', 0.9, 1);
      if (!a.noGun) { h = L.hand; if (p.f < 0) gunAt(d, h, T); else gunAt(d, [0, h[1]], function (xx, y) { return T(h[0] - xx, y); }); }
      if (a.arm) armTo(d, T(L.chest[0], L.chest[1] + 5), a.arm);
      look = a.look || (S.pick ? { S: -5, G: 0.01, F: 5 }[S.pick] : 0); h = T(L.head[0], L.head[1]);      // your thumb is down: it looks out at you, at that thumb
      if (look) { d.disc(h[0] + look * 0.6, h[1] - 1, 12, 'ink'); face(d, h[0] + look, h[1] - (S.pick && S.t - S.pickT < 0.1 ? 0 : 2), 8, 'blade'); }
    },
    // The sun comes up. Both shadows fall as they should. Then his changes its mind.
    enter: function* (sc, S, api) {
      var you = api.P(LS.YOU.ready, -95, 1), he = Q(POLITE, { x: 95 }), H = Q(POLITE, { b: null }), a = S.mem.a = { sun: 0, he: H, x: 95, off: 0, noGun: 1, sk: 0.34, sq: 0.6 }, i, SK = [0.1, -0.2, -0.5];
      function show(s) { return api.pic(sc, you, he, s, RC); }
      yield* show(0.3); a.sun = 0.45; yield* show(0.12); a.sun = 1; api.sfx('step', { vol: 0.4, pitch: 0.7 }); yield* show(0.72);
      for (i = 0; i < 3; i++) { a.sk = SK[i]; if (!i) api.sfx('whoosh_f', { vol: 0.35, pitch: 0.6 }); yield* show(0.08); }
      yield* show(0.34); a.he = AIM; a.noGun = 0; api.sfx('tick', { vol: 0.9, pitch: 0.6 }); yield* show(0.55);
      S.mem.a = null;
    },
    // Nobody moves. The shadows do.
    wrapped: function* (sc, res, S, api) {
      var Y = -95, X = 95, off = -42 * clamp((late(S) - 0.3) / 0.6), you = api.P(LS.YOU.ready, Y, 1), he = Q(POLITE, { x: X }), i, k,
        LOOK = Q(AIM, { af: [-70, -84] }), REACH = Q(AIM, { y: 41, t: 66, af: [-30, 0], lf: [20, 0], lb: [-20, 0] }), a = S.mem.a = { he: AIM, x: X, off: off, sk: -0.55 };
      function show(y, h, s, fx) { return api.pic(sc, y, h, s, RC, fx, 'you'); }
      yield* show(you, he, 0.35);
      a.he = LOOK; a.noGun = 1; a.look = 0.01; api.sfx('tick', { vol: 0.6, pitch: 0.5 }); yield* show(you, he, 0.55);      // it puts the gun away. This it does by hand
      a.look = 0; a.he = REACH;
      if (res.won === 'r') {
        var N = [Y + 28, -51], HANG = { y: 66, t: 97, tw: 0.2, h: 26, af: [120, 60], ab: [150, 100], b: null, lf: [6, 14], lb: [-4, 10], c: -92, cl: 0.8 };
        a.arm = [N[0] + 62, N[1] + 6, 0]; api.sfx('whoosh_f', { vol: 0.5, pitch: 0.5 }); yield* show(you, he, 0.16);
        a.arm = [N[0] + 22, N[1] + 2, 0]; yield* show(you, he, 0.3);                          // it waits, open, beside your neck
        a.arm = [N[0], N[1], 1]; a.you = api.P(HANG, Y, 1); a.flash = 1; api.hit(); yield* show(api.P(HANG, Y, 1), he, 0.1);
        a.flash = 0;
        for (i = 0; i < 4; i++) { k = api.P(Q(HANG, { y: 68 - (i % 2) * 2, lf: [i % 2 ? 9 : 2, 14 + i % 2 * 4], lb: [i % 2 ? -7 : -1, 12], c: -92 + (i % 2) * 14 }), Y, 1); a.you = k; yield* show(k, he, i < 2 ? 0.16 : 0.34); }      // you hang from nothing. He has not lifted a finger
        a.arm = [N[0] + 30, N[1] + 4, 0]; a.you = null; api.sfx('step', { vol: 0.9, pitch: 0.6 }); yield* show(api.P(LS.HE.knee, Y, 1), he, 0.12, { shake: [0, 2] });
        a.arm = null; a.he = AIM; a.noGun = 0; yield* show(api.P(LS.HE.knee, Y, 1), he, 0.85);
      } else {
        var STAB = { y: 33, t: 52, tw: 0.5, h: -14, af: [-46, -62], ab: 'grip', b: -84, bl: 64, lf: [20, 0], lb: [-24, 0], c: 130, cl: 1.2 }, LEAP = { y: 70, t: 70, tw: 0.5, h: -10, af: [70, 100], ab: 'grip', b: 128, lf: [16, 34], lb: [-20, 28], c: 178, cl: 1.4 },
          HURT = { f: -1, y: 45, t: 122, h: 30, af: [130, 90], ab: [160, 130], b: 120, lf: [14, 0], lb: [-10, 0], c: 10, cl: 1.2 }, DOWN = { f: -1, y: 7, t: 172, tw: 0.2, af: [170, 150], ab: [-160, -170], b: 160, lf: [26, 0], lb: [14, 0], c: 180, cl: 0.7 };
        a.sk = -0.85; a.arm = [-52, -52, 0]; api.sfx('whoosh_f', { vol: 0.5, pitch: 0.5 }); yield* show(you, he, 0.3);
        yield* show(api.P(LEAP, -52, 1), he, 0.16); api.sfx('whoosh_s', { vol: 0.8 }); yield* show(api.P(LEAP, -8, 1), he, 0.1);      // not at him
        a.arm = null; a.cut = 0.01; a.flash = 1; api.hit(); yield* show(api.P(STAB, 8 + off, 1), Q(HURT, { x: X }), 0.1);
        a.flash = 0; a.cut = 0.4; yield* show(api.P(STAB, 8 + off, 1), Q(HURT, { x: X + 3 }), 0.5);
        a.cut = 1; api.sfx('step', { vol: 0.9, pitch: 0.5 }); yield* show(api.P(STAB, 8 + off, 1), Q(DOWN, { x: X + 6 }), 0.95);
        a.cut = 0; a.he = Q(LOOK, { t: 70, y: 40 }); a.off = off; a.sk = -0.55; yield* show(api.P(LS.YOU.ready, -60, 1), Q(LS.HE.knee, { x: X, f: -1 }), 0.45);
        a.he = AIM; a.noGun = 0; yield* show(you, he, 0.3);
      }
      S.mem.a = null;
    }
  });
  // the long arm on the floor, to = [x, y, closed]
  function armTo(d, s, to) {
    var x = to[0], y = to[1], mx = (s[0] + x) / 2 + 8, my = M.min(s[1], y) - 7, i, q = to[2] ? [[-7, 5], [-9, 0], [-7, -5]] : [[-12, 10], [-15, 1], [-11, -9]];
    d.poly([s[0], s[1] + 4, s[0], s[1] - 4, mx, my - 3, mx, my + 3], 'ink'); d.poly([mx, my + 3, mx, my - 3, x, y - 2.5, x, y + 2.5], 'ink'); d.disc(x, y, 5, 'ink');
    for (i = 0; i < 3; i++) d.poly([x + 1, y + 3 - i * 2.4, x + 1, y + 0.4 - i * 2.4, x + q[i][0], y + q[i][1]], 'ink');
  }
  // the shadow in two: everything above the belt slides off the rest. u: how far
  function cutShadow(d, p, T, u) {
    var L = R.Beats.body(p, 'rival'), j, m, s, y, n = 0; for (j = 0; j < 2; j++) {
      for (m = 0; m < L.length; m++) {
        s = L[m]; for (y = 0, n = 0; n < s.p.length; n += 2) y += s.p[n + 1]; y /= s.p.length / 2;
        if ((y > 48) !== !!j || s.p.length < 7 || s.c === 'red') continue;
        shape(d, s.p, function (a, b) { var q = T(a, b); return j ? [q[0] - 7 - u * 22, q[1] - 5 - u * 5] : q; }, 'ink');
      }
    }
  }
  var RC = { x: 0, y: 56, z: 0.7 };

  // ================================================================ II. The cloth
  var AT = [200, -146], TILT = [4, 7, 10.5, 14], WHITE = { ink: 'blade', mask: 'ink', red: 'blade' };
  var PAINT = { x: 0, f: -1, y: 44, t: 82, tw: 0.3, h: 0, af: [-62, 0], ab: 'grip', b: 38, lf: [14, 0], lb: [-13, 0], c: -110, cl: 0.9 };
  function gone(S) { var h = S.hits.p + S.hits.r; return h >= 7 ? 3 : h >= 4 ? 2 : h >= 1 ? 1 : 0; }      // ropes that have let go
  function hang(S) {                                                                          // how the cloth hangs now
    var a = S.mem.a || {}, n = gone(S), u = since(S), t = a.ang === undefined ? TILT[n] : a.ang;
    if (!S.mem.a && u < 1.6) t += M.sin(u * 9) * 3.4 * (1 - u / 1.6);
    if (!a.still) t += M.sin(S.t * 1.1) * 0.5;
    return { t: t * DEG, n: a.ropes === undefined ? n : a.ropes, sq: a.sq === undefined ? 1 : a.sq, dy: a.dy || 0 };
  }
  function cloth(H) { var c = M.cos(H.t), s = M.sin(H.t); return function (u, v) { var w = v * H.sq; return [-108 + u * c + w * s, 196 + H.dy - u * s + w * c]; }; }
  function onIt(T, dx, dy) { return function (x, y) { return T(AT[0] + x + (dx || 0), AT[1] + y + (dy || 0)); }; }
  function lean(S) { return S.pick ? (S.t - S.pickT < 0.1 ? 5 : 11) : 0; }                    // your thumb is down: he is half out of it already
  LS.room(2, {
    pal: { aWal: '#b7a489', aCan: '#f3e6c6', aEve: '#dd9048', aDsk: '#f4c777', aHll: '#8a4636', aFl2: '#4a2723' },
    pose: function (dr, S) {
      var m = S.mem, he = dr.he, H, p, u; m.rest = rest(dr); m.raw = !!dr.raw;
      if (!m.rest || he.y < 30) { m.rest = false; return dr; }
      H = hang(S); u = lean(S); p = cloth(H)(AT[0] - u, AT[1] - u * 0.5);
      // the body stands at p in the picture: lifted off the floor, turned with the cloth (feet given from the hip, so that they turn too)
      p = Q(PAINT, { x: p[0] - 28 + 44 * M.sin(H.t), y: p[1] + 44 * M.cos(H.t), r: H.t / DEG, lf: [14, -42.5, 1], lb: [-13, -42.5, 1] });
      return Q(dr, { he: p });
    },
    back: function (d, S) {
      var H = hang(S), T = cloth(H), a = S.mem.a || {}, i, q, x, inIt = a.in !== undefined ? a.in : S.mem.rest, W = 226, B = -178;
      d.fill(a.flash ? 'red' : 'aWal'); d.box(-140, 0, 280, 8, 'aHll');
      for (i = 0; i < 4; i++) {                                                             // four ropes; the right one lets go first
        x = 8 + i * 70; q = T(x, 0);
        if (i < 4 - H.n) d.line(q[0], q[1], q[0] + 3, 260, 2, 'ink');
        else { d.line(-104 + x, 260, -104 + x + M.sin(S.t * 1.7 + i) * 3, 214 - i * 5, 2, 'ink'); d.disc(-104 + x + M.sin(S.t * 1.7 + i) * 3, 212 - i * 5, 3, 'ink'); }
      }
      if (a.old !== undefined) { d.box(-140, a.old, 280, 260, 'aSky'); d.box(-140, a.old + 232, 280, 4, 'aCan'); d.disc(-88, 54 + a.old, 46, 'aSun'); d.box(-140, a.old, 280, 12, 'aHil'); }
      if (a.none) { d.floor('aFl2'); heap(d, a.heap || 1); return; }
      function c(p, col) { shape(d, p, T, col); }
      c([-3, 3, W + 3, 3, W + 3, B - 3, -3, B - 3], 'aHll'); c([0, 0, W, 0, W, B, 0, B], 'aCan'); c([6, -7, W - 6, -7, W - 6, B + 7, 6, B + 7], 'aEve');
      q = T(92, -96); d.disc(q[0], q[1], 27, 'aDsk');
      c([6, B + 7, 6, -150, 60, -142, 110, -158, 160, -147, 185, -143, 214, -143, W - 6, -147, W - 6, B + 7], 'aHll');
      c([6, -108, 40, -108, 34, -112, 6, -112], 'aDsk'); c([128, -72, 190, -72, 180, -76, 136, -76], 'aDsk');
      if (inIt || a.hole || !S.mem.raw) {
        q = onIt(T); fig(d, PAINT, 'rival', q, 'aHll', 2.6);                                 // the brush line round him belongs to the cloth
        if (!inIt || lean(S) || a.out) fig(d, PAINT, 'rival', q, 'aCan');                     // and this is where no one painted
      }
      if (a.in) fig(d, a.in, a.who || 'rival', onIt(T), a.who ? {} : WHITE);
      d.floor('aFl2');
    },
    over: function (D, o, S) {                                                              // the cloth stirs, and he stirs with it, as paint does
      var a = S.mem.a, px = D.px(), W = D.W, y1 = M.min(D.H, M.round(D.Y(0))) - 4, x, y, k, col = []; if (a ? !a.in || a.still : !S.mem.rest) return;
      for (x = 84; x < W; x++) {
        k = M.round(M.sin(x * 0.085 - S.t * 2.6) * 1.7 * M.min(1, (x - 84) / 22)); if (!k) continue;
        for (y = 0; y < y1; y++) col[y] = px[y * W + x];
        for (y = 0; y < y1; y++) px[y * W + x] = col[M.max(0, M.min(y1 - 1, y + k))];
      }
    },
    // The morning was a cloth too, and it drops. The next one comes down straight, with a hole in it the shape of him. He steps in. It takes his weight badly.
    enter: function* (sc, S, api) {
      var Y = -88, you = api.P(LS.YOU.ready, Y, 1), a = S.mem.a = { ang: 0, ropes: 0, dy: 240, hole: 1, still: 1 }, UPR = Q(POLITE, { x: 70 }), STEP = { x: 86, f: -1, y: 78, t: 98, h: 10, af: [-110, -90], ab: [-60, -30], b: -100, lf: [10, 32], lb: [-10, 40], c: -60, cl: 1 }, i, W = [9, 2, 6, 4];
      function show(h, s, fx) { return api.pic(sc, you, h || OUT, s, RC, fx, 'you'); }
      a.old = 0; yield* show(UPR, 0.35); a.old = -70; api.sfx('tick', { vol: 0.9, pitch: 0.7 }); yield* show(UPR, 0.08); a.old = -170; yield* show(UPR, 0.08); a.old = undefined; yield* show(UPR, 0.3); a.dy = 90; api.sfx('whoosh_f', { vol: 0.7, pitch: 0.6 }); yield* show(UPR, 0.07); a.dy = -6; api.sfx('hit', { vol: 0.5, pitch: 0.6 }); yield* show(UPR, 0.1, { shake: [0, 2] });
      a.dy = 0; yield* show(UPR, 0.65);                                                     // that is your size, he thinks
      yield* show(STEP, 0.14); a.in = PAINT; api.sfx('seal', { vol: 0.8 }); yield* show(null, 0.5);
      for (i = 0; i < 4; i++) { a.ang = W[i]; if (!i) api.sfx('guard_break', { vol: 0.6, pitch: 0.7 }); yield* show(null, i ? 0.12 : 0.18, i ? null : { shake: [0, 2] }); }
      yield* show(null, 0.35); S.mem.a = null;
    },
    // Lost: he comes out, and it is you who goes into the picture. Won: you pull the picture down with him on it.
    wrapped: function* (sc, res, S, api) {
      var Y = -88, t0 = TILT[gone(S)], a = S.mem.a = { ang: t0, in: PAINT }, you = api.P(LS.YOU.ready, Y, 1), i;
      function show(y, h, s, fx, front) { return api.pic(sc, y || OUT, h || OUT, s, RC, fx, front || 'he'); }
      yield* show(you, null, 0.5);
      if (res.won === 'r') {
        var LUNGE = { f: -1, y: 34, t: 48, tw: 0.8, h: 8, af: [2, 0], ab: [170, 160], b: -2, bl: 50, lf: [30, 0], lb: [-28, 3], c: 176, cl: 1.4 }, FLY = { x: 0, f: 1, y: 40, t: 128, h: 20, af: [150, 120], ab: [70, 100], b: 150, lf: [20, 10], lb: [4, 24], c: 20, cl: 1.2 },
          STUCK = { x: 0, f: -1, y: 44, t: 92, h: -20, af: [60, 80], ab: [110, 95], b: null, lf: [10, 0], lb: [-10, 0], c: -92, cl: 0.7 }, BACK = Q(POLITE, { x: Y + 4, f: 1 });
        a.ang = t0 - 5; yield* show(you, null, 0.12); a.ang = t0 + 5; api.sfx('whoosh_s', { vol: 0.8, pitch: 0.7 }); a.in = null; a.hole = 1;      // the cloth throws him
        yield* show(you, Q(LUNGE, { x: 20, y: 60, lf: [30, 34], lb: [-28, 40] }), 0.09, { lines: -1 });
        a.flash = 1; api.hit(); yield* show(api.P(LS.YOU.hit, Y + 4, 1), Q(LUNGE, { x: -14 }), 0.1, { hit: [Y + 14, 66, 24, 180, 'cut'] }); a.flash = 0;
        yield* show(api.P(LS.YOU.hit, Y, 1), Q(LUNGE, { x: -14 }), 0.3, { hit: [Y + 12, 66, 15, 180, 'cut'] });
        a.ang = t0; yield* show(Q(FLY, { x: 10, y: 80 }), Q(LUNGE, { x: Y + 26, f: 1, af: [40, 20], b: 30 }), 0.12, { lines: 1 });      // over his shoulder
        a.in = STUCK; a.who = 'you'; a.ang = t0 + 4; api.sfx('seal', { vol: 1, pitch: 0.8 }); yield* show(null, Q(LUNGE, { x: Y + 26, f: 1, af: [40, 20], b: 30 }), 0.16, { shake: [2, 0] });
        a.ang = t0; yield* show(null, BACK, 1.25);                                          // he looks at you as one looks at a picture
        a.in = null; a.who = null; api.sfx('step', { vol: 0.8, pitch: 0.7 }); yield* show(Q(LS.HE.knee, { x: 60, f: -1 }), BACK, 0.55, { dust: [70, 1, 50, -1] }); a.in = PAINT; yield* show(you, null, 0.25);
      } else {
        var GRAB = { f: 1, y: 40, t: 82, tw: 0.3, af: [60, 80], ab: [70, 85], b: null, lf: [16, 0], lb: [-14, 0], c: -120, cl: 1 }, PULL = { f: -1, y: 34, t: 58, tw: 0.4, af: [170, 178], ab: [160, 172], b: null, lf: [24, 0], lb: [-22, 0], c: 176, cl: 1.2 };
        a.still = 1; yield* show(api.P(LS.YOU.dash, -30, 1), null, 0.1, { lines: 1 }, 'you'); yield* show(Q(GRAB, { x: -20 }), null, 0.55, null, 'you');      // you do not strike the man. You take hold of the picture
        a.ang = t0 + 3; a.dy = -8; yield* show(Q(PULL, { x: -34 }), null, 0.14, null, 'you');
        a.ang = 2; a.ropes = 4; a.dy = -96; a.sq = 0.5; a.flash = 1; api.hit(); yield* show(Q(PULL, { x: -48 }), null, 0.1, null, 'you'); a.flash = 0;
        a.dy = -186; a.sq = 0.16; a.none = 1; a.in = null; api.sfx('whoosh_f', { vol: 0.9, pitch: 0.5 }); a.heap = 1.5; yield* show(Q(PULL, { x: -62 }), null, 0.1, { shake: [0, 2] }, 'you');
        a.heap = 1; yield* show(Q(PULL, { x: -72 }), null, 0.35, null, 'you'); yield* show(you, null, 0.95);      // a bare wall, and a heap
        a.none = a.heap = a.still = 0; a.in = PAINT; a.ropes = gone(S); a.sq = 0.62; a.dy = -60; a.ang = t0 + 5; api.sfx('tick', { vol: 0.9, pitch: 0.7 }); yield* show(you, null, 0.13); a.sq = 1; a.dy = 0; a.ang = t0 - 4; yield* show(you, null, 0.13); a.ang = t0; yield* show(you, null, 0.35);      // somebody hoists it again
      }
      S.mem.a = null;
    }
  });
  var OUT = { x: 900, f: 1 };
  function heap(d, u) {                                                                      // the picture on the floor, and what of him still shows
    function p(q, c) { for (var o = [], i = 0; i < q.length; i += 2) o.push(q[i], q[i + 1] * u); d.poly(o, c); }
    p([-44, -4, -36, 14, -10, 11, 8, 27, 30, 19, 50, 34, 78, 25, 96, 31, 122, 8, 126, -4], 'aHll'); p([-41, -4, -33, 11, -10, 8, 8, 24, 30, 16, 50, 31, 78, 22, 96, 28, 119, 6, 122, -4], 'aCan');
    p([-24, -4, -8, 5, 8, 19, 22, 12, 14, -4], 'aEve'); p([42, -4, 38, 14, 50, 25, 66, 18, 72, -4], 'aEve'); p([92, -4, 90, 17, 98, 21, 110, 8, 112, -4], 'aHll');
    d.line(74, 20 * u, 80, 40 * u, 5, 'blade'); d.line(80, 40 * u, 70, 50 * u, 4, 'blade'); d.line(70, 50 * u, 60, 47 * u, 3, 'blade'); face(d, 28, 14 * u, 6, 'ink');
  }
})(globalThis.RIVAL = globalThis.RIVAL || {});
