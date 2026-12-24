// SHOW ME MY RIVAL - THE WAKE (ROOMS.md): a chapel at night, somebody laid out under a shroud, three tapers, one for each of your
// dead who gets up to fight. Drawn by "The classic pixel" (ART7.md): one pixel a unit, flat tones.
//
// The one who lies there casts a shadow on the wall, and the shadow stands. It shows the habit before the ghost does: THAT is the
// rule of the room, and the biggest thing in it. The light it stands in is one round of light for each taper that burns.
//
// Options: laid 0..3 (each one laid to rest takes a taper with it, a mourner lies down, and its echo stands behind you), shown ('S' 'G' 'F' '':
// the announced habit), habit 0..1 (it is being announced; the mourners look up), shade 0..1 (the shadow rises, 1 when left out), pose (a pose
// of the shadow that outranks the habit), lit 0..3 (how many tapers have been lit so far, 3 when left out), trust (its taper stands still and
// the round is brighter), turn (the shroud sinks, everybody stands, moonlight), end, snuff, flash (the crows go), mk / mx / mf (a mourner
// among the fighters), hw / hx / hold (two pallbearers), grave (it is you who lies there).
(function (R) {
  'use strict';
  var K = R.Art.kit6c, M = Math, Q = R.Pal.R7, cl = K.cl, num = K.num, half = K.half, rnd = K.rnd, box = K.box;
  var N = Q.night, V = Q.violet, C = Q.cloth, S = Q.steel, WO = Q.wood, BO = Q.bone, G = Q.gold, ST = Q.stone, T = Q.teal, HEX = R.Pal.hex;
  var W = { crow: [], m: [], shade: {} }, EYE = 88, TAPER = [53, 70, 128], TH = [70, 77, 72], WIN = 72, SHX = 100;

  // ---------------------------------------------------------------- the chapel: a dark wall, two windows, two columns and the arch between them
  // a pointed arch: < 0 inside, in units from its edge. y = where it stands, h = its height, w = its width
  function arch(X, Y, x, y, w, h) { var u = M.abs(X - x), k = y - h + w * 0.86; if (Y > y) return M.max(u - w / 2, Y - y); return Y >= k ? u - w / 2 : M.sqrt(M.pow(u + w / 2, 2) + M.pow(Y - k, 2)) - w; }
  function wall() {
    W.wall = K.pic(-60, -200, 240, 0, function (x, y) { var u = M.abs(x + 0.5 - 90), k; if (y > -24) return N[0]; if (y === -24) return ST[2]; k = M.floor(-y / 12); return (k === 4 || k === 9) && u > 100 && K.mod(-y, 12) === 0 ? N[0] : N[1]; });
    W.pier = K.pic(-60, -200, 240, 0, function (x, y) {           // over the light: columns and the arch
      var u = M.abs(x + 0.5 - 90), d = arch(x + 0.5, y + 0.5, 90, 0, 100, 158), c; if (u > 50 && u < 58) c = u < 52 ? ST[3] : u < 56 ? ST[2] : N[0]; else if (d > 0 && d < 7 && u < 51) c = d < 2 ? ST[3] : d < 5 ? ST[2] : N[0]; else c = 0;
      if (y > -134 && y < -126 && u > 48 && u < 60) c = y < -132 ? ST[3] : y > -128 ? N[0] : ST[2]; if (u > 88 && u < 100) c = u < 90 ? ST[2] : u < 97 ? N[2] : N[0]; return c;
    });
    [[N[2], N[3], N[3]], [N[3], S[2], S[3]]].forEach(function (L, i) {
      W['win' + i] = K.pic(-19, -154, 19, -62, function (x, y) {
        var X = x + 0.5, Y = y + 0.5, d = arch(X, Y, 0, -68, 28, 80), e; if (y >= -68) return y < -66 ? ST[3] : M.abs(X) < 17 ? ST[2] : 0; if (d > 3) return 0; if (d > 1) return ST[2]; if (d > 0) return N[0];
        if (M.abs(X) < 1) return N[0]; e = M.sqrt(X * X + M.pow(Y + 127, 2)); if (e < 6) return e > 5 ? N[0] : L[2]; if (y === -92 || y === -116) return N[0]; return y > -100 + X * 1 ? L[0] : L[1];
      });
    });
    W.beam = K.pic(-34, -68, 30, 14, function (x, y) { var c = -0.5 * (y + 68) + 16, a = M.abs(x + 0.5 + 0 - c * 0.6); return a < 12 && y < -24 + 0 ? N[2] : 0; });
  }
  // ---------------------------------------------------------------- the shadow: the body's own outline, half as large again, its edge drawn again on whole pixels
  var POSE = { idle: ['idle', 0], bow: ['bow', 2], S: ['tell_S', 1], G: ['tell_G', 3], F: ['tell_F', 2] }, SW = 112, SH = 88, SAX = 62, SAY = 84;
  function castP(key) { var c = document.createElement('canvas'), g, p = POSE[key]; c.width = SW * 2; c.height = SH * 2; g = c.getContext('2d'); g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false; K.person(g, 'ash7', p[0], p[1], SAX, SAY, true); W.shade[key] = g; }
  function shadeP(key) {
    var g = W.shade[key], d, m, x, y; d = g.getImageData(0, 0, SW * 2, SH * 2).data; m = function (X, Y) { return X < 0 || Y < 0 || X >= SW || Y >= SH ? 0 : d[(Y * 2 * SW * 2 + X * 2) * 4 + 3] > 100 ? 1 : 0; };
    W.shade[key] = K.pic(-SAX * 1.5, -SAY * 1.5, (SW - SAX) * 1.5, (SH - SAY) * 1.5, function (X, Y) {
      X = M.floor((X + 0.5) / 0.75); Y = M.floor((Y + 0.5) / 0.75);
      var a, b, l, r, e; x = M.floor(X / 2) + SAX; y = M.floor(Y / 2) + SAY; e = m(x, y); a = m(x, y - 1); b = m(x, y + 1); l = m(x - 1, y); r = m(x + 1, y);
      if (a !== b && l !== r) { if (X & 1) { l = r; } if (Y & 1) { a = b; } if (a === l) e = a; } return e ? N[0] : 0;
    });
  }
  // ---------------------------------------------------------------- the bier: two steps, a chest under its pall, the shroud, three tapers
  function bier() {
    W.bier = K.pic(24, -58, 156, -12, function (x, y) {
      var u = M.abs(x + 0.5 - 90), f; if (y >= -18) return u > 64 ? 0 : y < -16 ? ST[3] : u > 63 ? N[0] : ST[2]; if (y >= -26) return u > 54 ? 0 : y < -24 ? ST[3] : u > 53 ? N[0] : ST[2];
      if (u > 41 + (y > -50 ? 1 : 0) + (y > -38 ? 1 : 0)) return 0; if (y < -56) return V[2]; if (y < -54) return V[1]; if (y >= -31 && y < -29) return G[2]; f = K.mod(x + 6 + (y > -44 ? 1 : 0) + (y > -34 ? 1 : 0), 21); return f < 3 ? N[1] : V[1];
    });
    // linen with somebody in it: head, folded hands, feet
    var SHAPE = [0, 0, 2, -5, 5, -10, 9, -12, 13, -12, 17, -9, 20, -6, 25, -8, 30, -9, 36, -8, 44, -6, 54, -5, 58, -9, 61, -10, 64, -9, 67, -3, 68, 0], FLAT = [0, 0, 3, -2, 12, -3, 20, -2, 40, -3, 60, -2, 66, -2, 68, 0];
    ['shroud', 'empty'].forEach(function (key, i) {
      W[key] = K.pic(0, -13, 68, 3, function (x, y) {
        var L = i ? FLAT : SHAPE, h = M.round(K.along(L, x + 0.5)), rise = K.along(L, x + 3) - K.along(L, x - 2), d = y - h, b = 1 + (K.mod(x, 14) < 8 ? 1 : 0); if (d < 0 || y > b) return 0;
        if (!i && (x === 21 || x === 22 || x === 39 || x === 40 || x === 55 || x === 56)) return ST[4]; if (y > b - 1) return ST[4]; if (d < 2 + (rise < -0.5 ? 2 : 0)) return BO[4]; return rise > 1.5 && d < 7 || d > 6 || y > -1 ? ST[5] : BO[3];
      });
    });
    W.fold = K.pic(0, 0, 14, 28, function (x, y) { if (y > 23 + (x > 8 ? 3 : 0) - (x < 3 ? 4 : 0)) return 0; return x < 3 ? ST[5] : x < 7 ? BO[4] : x < 9 ? ST[4] : BO[3]; });
    W.taper = K.pic(-5, 0, 5, 28, function (x, y) { if (y >= 14) return y < 16 ? (x > -5 && x < 4 ? G[3] : 0) : y > 25 ? G[2] : x > -3 && x < 2 ? (x < 0 ? G[3] : G[2]) : 0; if (x === 2 && y > 1 && y < 7) return BO[3]; return x < -2 || x > 1 ? 0 : x < 0 ? BO[4] : x < 1 ? BO[3] : WO[4]; });
    // lilies: two leaves, one flower, set down three sizes of bunch
    var FLOWER = ['.w..w.', '.wwww.', 'wwgwww', '.sgws.', '..ss..'], L = [2, 9, 9, 3, 17, 8, 25, 2, 34, 7, 42, 2, 48, 9], im = [];
    W.lily = K.pic(0, 0, 56, 22, function (x, y) { var i, u, v, c; for (i = 0; i < L.length; i += 2) { u = x - L[i]; v = y - L[i + 1]; if (u >= 0 && u < 6 && v >= 0 && v < 5) { c = FLOWER[v][u]; if (c !== '.') return c === 'w' ? BO[4] : c === 'g' ? G[3] : ST[5]; } } i = M.abs(x - 28); v = 21 - y; return v < 13 - i * 0.28 && K.mod(x + (x < 28 ? v >> 1 : -(v >> 1)), 7) < 3 + (v < 4 ? 3 : 0) ? (K.mod(x + v, 7) < 2 ? T[1] : T[0]) : 0; });
  }
  function floorP() {
    W.floor = K.pic(-190, -13, 370, 56, function (x, y) {
      var q = K.slabs(x, y, EYE, 34), s = 1 + (y + 0.5) / EYE, a = M.abs(x + 0.5 - 90) / s; if (a < 21) return a > 20 ? N[0] : a > 17 && a < 18.4 ? G[2] : a > 17 ? V[1] : V[1];
      if (q.joint) return N[0]; return y < -11 ? ST[3] : K.mod(M.round(q.u / 34 + q.n), 2) && q.n < 4 ? ST[2] : N[1];
    });
  }
  // ---------------------------------------------------------------- the living: stills of a body with no sword (body7_wake.js), near row and far row
  // 0 bowed, 1 head up, 2 looking at us, 3 rising, 4 standing, 5 laid down
  var POSES = [['kneel', 0], ['kneel', 1], ['idle', 1], ['idle', 2], ['idle', 3], ['death', 99]], MX = 27, MY = 50;
  function mourner(far, i) {
    var c = K.sheet(108, 108), g = c.getContext('2d'), p = POSES[i]; g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false; K.person(g, 'w_mourn', p[0], p[1], MX, MY, false);
    if (far) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = HEX[N[0]]; g.globalAlpha = 0.5; g.fillRect(0, 0, 54, 54); } W.m[far * 6 + i] = c;
  }
  function crowsP() {
    [['.....oo..', '....oooob', '....ooo..', '..ooooo..', '.oooooo..', 'oooooo...', 'oo.b.b...', '...b.b...'], ['.........', '.........', '..oooo...', '.ooooooo.', '.oooooooo', 'ooooo.oob', 'oo.b.b..b', '...b.b...'], ['...oo....', '.booo....', '...ooo...', '..ooooo..', '.oooooo..', 'oooooo...', 'oo.b.b...', '...b.b...'],
      ['.oo..oo....', '..oo.ooo...', '...ooooo...', 'ooooooooob.', '...ooo.....'], ['...........', 'ooo...oo...', '.oooooooo..', 'ooooooooob.', '...........'], ['...........', 'ooooooooob.', '..oooooo...', '.ooo.ooo...', '.oo...oo...']].forEach(function (a) { var p = K.stamp(a, { o: N[0], b: ST[3] }); p.x = -(p.w >> 1); p.y = -p.h; W.crow.push(p); });
  }
  function backs() {                                            // the pew in front of us: hoods from behind, flat and dark
    W.back = K.pic(-20, 0, 20, 50, function (x, y) { var a = K.along([0, 1, 4, 5, 9, 8, 16, 8, 19, 9, 24, 15, 32, 18, 50, 18], y), u = x + 0.5 + (y < 6 ? (6 - y) * 0.5 : 0); if (M.abs(u) > a) return 0; return y > 0 && M.abs(u) > a - 1.5 && u > 0 && y < 26 || y < 2 ? N[2] : N[0]; });
  }
  var STEPS = [wall, bier, floorP, crowsP, backs], BUILD, i0;
  ['idle', 'bow', 'S', 'G', 'F'].forEach(function (p) { STEPS.push(castP.bind(null, p), shadeP.bind(null, p)); });
  for (i0 = 0; i0 < 12; i0++) STEPS.push(mourner.bind(null, i0 > 5 ? 1 : 0, i0 % 6));
  BUILD = K.painted(STEPS);

  // ================================================================ what moves
  // Who mourns: [x, feet row, parallax, ghost it stands for (-1 none), faces left]. Drawn in this order.
  var ROW = [[-40, -12, 0.7, -1, 0], [-12, -12, 0.7, -1, 0], [16, -12, 0.7, -1, 0], [164, -12, 0.7, -1, 1], [192, -12, 0.7, -1, 1], [220, -12, 0.7, -1, 1],
    [-54, -5, 0.86, -1, 0], [-24, -5, 0.86, 0, 0], [4, -5, 0.86, 1, 0], [176, -5, 0.86, 2, 1], [204, -5, 0.86, -1, 1], [234, -5, 0.86, -1, 1]];
  var MK = [0, 0, 3, 4, 1];                                     // o.mk: a mourner among the fighters, 1 kneels, 2 rises, 3 stands, 4 looks up
  function sit(g, cv, x, y, flip) { g.save(); g.translate(half(x), M.round(y)); if (flip) g.scale(-1, 1); g.drawImage(cv, -MX, -MY, 54, 54); g.restore(); }

  // ---- the ones laid to rest stand behind you and do what you do a moment late: your own pixels, kept, in their colours
  var DEADS = ['w_ash', 'w_drowned', 'w_mirror'], EN = 24, CAP = 24000, Ec = { i: 0, t: -1, off: 0, at: null }, ECV = null, EG = null, EID = null, EU = null, ELUT = null, EW = 220, EH = 170;
  function echoes(g, t, cx, fy, a, n) {
    var i, j, q, s, to = a.flip ? 1 : -1, x, y, w, L, c, d; if (!R.Rig7 || !a.def || !a.def.hd || !R.Art.dead7) return;
    if (!Ec.at) { Ec.at = []; for (i = 0; i < EN; i++) Ec.at.push({ d: new Uint8Array(CAP), x: 0, y: 0, l: 0, u: 0, w: 0, h: 0, dir: 1, on: false, idle: false }); ECV = K.sheet(EW, EH); EG = ECV.getContext('2d'); EID = EG.createImageData(EW, EH); EU = new Uint32Array(EID.data.buffer); K.buf.begin(); ELUT = DEADS.map(function (w) { var T = R.Art.dead7[w], o = new Uint32Array(256), k; for (k = 1; k < 256; k++) o[k] = K.buf.c[T[k]]; return o; }); }
    if (t < Ec.t || t - Ec.t > 0.5) { Ec.off = to; for (i = 0; i < EN; i++) Ec.at[i].on = false; }
    if (t !== Ec.t) {
      Ec.off += M.max(-0.09, M.min(0.09, to - Ec.off)); Ec.t = t; Ec.i = (Ec.i + 1) % EN; q = Ec.at[Ec.i]; s = R.Rig7.stateOf(a); w = s.x1 - s.x0 + 1; i = s.y1 - s.y0 + 1; q.on = !a.hidden && w > 0 && w * i <= CAP && w < EW && i < EH;
      if (q.on) { for (j = 0; j < w * i; j++) q.d[j] = s.ix[j]; q.w = w; q.h = i; q.l = s.x0 - R.Rig7.X0; q.u = s.y0 - R.Rig7.Y0; q.dir = s.dir; q.x = a.x; q.y = a.y; q.idle = a.clip === 'idle' || a.clip === 'kneel' || a.clip === 'victory'; }
    }
    for (i = M.min(n, 3) - 1; i >= 0; i--) {
      q = Ec.at[(Ec.i + EN - 6 - i * 7) % EN]; if (!q.on) continue; L = ELUT[i]; d = q.d;
      for (y = 0, j = 0; y < q.h; y++) for (x = 0, c = y * EW + (q.dir < 0 ? q.w - 1 : 0); x < q.w; x++, j++, c += q.dir) EU[c] = d[j] ? L[d[j]] : 0;
      EG.putImageData(EID, 0, 0, 0, 0, q.w, q.h); g.globalAlpha = q.idle ? 0.3 : 0.5; x = q.x - cx + Ec.off * (15 + i * 12); g.drawImage(ECV, 0, 0, q.w, q.h, half(x) + (q.dir < 0 ? -q.l - q.w : q.l) / 2, half(fy + q.y - 1 - i) + q.u / 2, q.w / 2, q.h / 2); g.globalAlpha = 1;
    }
  }

  // ---- crows: they shuffle, and when o.flash strikes they go. They come back in their own time
  var Cr = { t: -1, off: [-9, -9, -9, -9, -9, -9, -9], up: false }, PERCH = [22, 46, 131, 158, 55, 127], CN = 6;      // five on the beam, two on the bier itself
  function crows(g, t, o, cx, y0, fy) {
    var i, a, x, y, fr, s, im, fl = num(o.flash) > 0.55, fx;
    if (t < Cr.t) for (i = 0; i < CN; i++) Cr.off[i] = -9;
    if (fl && !Cr.up) for (i = 0; i < CN; i++) if (t - Cr.off[i] > 7) Cr.off[i] = t + i * 0.05;
    Cr.up = fl; Cr.t = t;
    for (i = 0; i < CN; i++) {
      a = t - Cr.off[i]; s = i & 1 ? 1 : -1; x = PERCH[i] - cx * (i < 4 ? 0.55 : 0.5); y = i < 4 ? y0 : fy - 56; fx = s;
      if (a >= 0 && a < 7) {                                    // away: up and out, then nothing, then a glide home
        if (a > 1.6 && a < 6.2) continue;
        if (a < 1.6) { x += s * (a * 34 + a * a * 30); y += -a * 44 + a * a * 10 + M.sin(a * 9 + i) * 3; } else { a = (7 - a) / 0.8; x += s * a * 50; y -= a * a * 34; fx = -s; }
        im = W.crow[3 + M.floor(t * 13 + i) % 3];
      } else {
        fr = K.h32(i, M.floor(t * 0.9 + i * 0.37), 131) % 7; if (i < 4) x += [0, 0, 1, 1, 2, 1, 0][K.h32(i, M.floor(t * 0.31 + i * 0.6), 132) % 7]; if (fr === 3 && M.floor(t * 6) & 1) y -= 1;
        im = W.crow[fr === 1 ? 1 : fr === 2 || fr === 4 ? 2 : 0]; fx = i & 1 ? -1 : 1;
      }
      g.save(); g.translate(half(x), M.round(y)); g.scale(fx, 1); g.drawImage(im.cv, im.x, im.y, im.w, im.h); g.restore();
    }
  }
  function smoke(g, x, y, t, i) { for (var j = 0, q; j < 3; j++) { q = K.mod(j * 6 + t * 8, 18); box(g, x - 1 + (M.floor(q / 5 + i) & 1), y - 2 - q, 2, 2, q > 10 ? ST[3] : ST[4]); } }

  function bg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = M.round(o.floorY - num(cam && cam.y)), top = num(o.top) - fy, turn = cl(num(o.turn)), end = cl(num(o.end)), laid = M.max(0, M.min(3, num(o.laid))), habit = cl(num(o.habit)), out = num(o.snuff) > 0.5, trust = num(o.trust) > 0.5, lit = o.lit === undefined ? 3 : num(o.lit), cold = turn > 0.5, i, j, m, p, x, y, q, f, by, r, a, on;
    if (typeof document === 'undefined') return; if (!BUILD.ready) BUILD.prime(); g.imageSmoothingEnabled = false;
    K.put(g, W.wall, cx, fy, 0.3);
    // the light on the wall: one round for each taper that burns, two flat tones. Its flame breathes, and the round with it
    for (j = 0; j < 2; j++) for (i = 0; i < 3; i++) {
      on = !out && laid - i < 0.5 && i < lit; if (!on) continue; q = trust && i === M.floor(laid) ? 0 : [0, 1, 0, -1][M.floor(t * 3 + i * 1.3) & 3]; r = (cold ? 48 : 40) - j * 9 + q + (trust ? 3 : 0) - M.round(8 * end);
      g.fillStyle = HEX[cold ? (j ? N[3] : N[2]) : j ? (trust ? WO[4] : WO[3]) : WO[2]]; K.disc(g, (cold ? SHX : SHX + (TAPER[i] - SHX) * 0.4) - cx * 0.4, fy - 96, r, fy - 57);
    }
    // and in it the shadow of the one who lies there. It stands
    q = o.shade === undefined ? 1 : cl(num(o.shade)); if (!out && q > 0 && laid < 2.5 && end < 0.5 && lit > 0) { f = o.pose || (habit > 0.25 && o.shown) || 'idle'; p = W.shade[f]; g.drawImage(p.cv, half(SHX - (f === 'F' ? 8 : 0) - cx * 0.4) + p.x, fy - 56 + p.y + M.round((1 - q) * 66), p.w, p.h); }
    K.put(g, W.pier, cx, fy, 0.3); for (i = -1; i < 2; i += 2) { p = cold ? W.win1 : W.win0; g.drawImage(p.cv, half(90 + i * WIN - cx * 0.3) + p.x, fy + p.y, p.w, p.h); }
    f = cx * 0.5;
    for (i = 0; i < 3; i++) g.drawImage(W.taper.cv, half(TAPER[i] - f) - 5, fy - TH[i] - 4, 10, 28);
    q = num(o.grave) ? 1 : cl(turn * 2); K.put(g, W.bier, cx, fy, 0.5);      // the shroud sinks flat: nobody is under it
    if (o.grave) K.person(g, 'ash7', 'death', 99, 92 - f, fy - 56, false, 1); else if (q < 0.75) g.drawImage(W.shroud.cv, 0, 0, 68, 13 - M.round(q * 8), half(56 - f), fy - 70 + M.round(q * 8), 68, 13 - M.round(q * 8)); else K.put(g, W.empty, cx, fy - 57, 0.5, 56);
    if (turn > 0.5 && !o.grave) { j = M.max(1, M.round(28 * cl(turn * 2 - 1))); g.drawImage(W.fold.cv, 0, 0, 14, j, half(101 - f), fy - 57, 14, j); }
    for (i = 0; i < 3; i++) {                                   // three flames, one for each ghost
      p = cl(laid - i); x = TAPER[i] - f; y = fy - TH[i] - 4; box(g, x - 1, y - 2, 1, 2, N[0]); if (out || i >= lit) continue;
      if (p < 0.95) K.flame(g, x - 1, y - 1, trust && i === M.floor(laid) ? 2 : end > 0.5 || p > 0.6 ? 0 : p > 0.25 ? 1 : 2, 0, t, 60 + i, trust && i === M.floor(laid));      // it trusts you: its flame stands still
      else smoke(g, x, y - 1, t, i);
    }
    K.ground(g, W.floor, cx, fy, EYE);
    for (i = 0; i < 2; i++) { x = (i ? 122 : 2) - cx * 0.62; g.drawImage(W.lily.cv, half(x), fy - 32, 56, 22); }
    for (i = 0; i < ROW.length; i++) {
      m = ROW[i]; x = m[0] - cx * m[2]; if (x < -26 || x > 206) continue;
      q = habit * 1.7 - rnd(i, 1, 141) * 0.7; p = turn * 1.8 - rnd(i, 2, 141) * 0.8; j = q > 0.85 ? 2 : q > 0.3 || trust ? 1 : 0;
      if (p > 0.75) j = 4; else if (p > 0.3) j = 3; if (m[3] >= 0 && laid - m[3] > 0.5) j = 5; else if (end > 0.5 && j < 3) j = 0;
      sit(g, W.m[j + (i < 6 ? 6 : 0)], x, fy + m[1] + (j === 0 && M.sin(t * 1.1 + i * 2.3) > 0.55 ? 1 : 0), m[4]);
    }
    if (o.mk > 0) { p = POSES[MK[o.mk]]; K.person(g, 'w_mourn', p[0], p[1], o.mx - cx, fy, o.mf < 0); }
    if (o.you && laid >= 1) echoes(g, t, cx, fy, o.you, M.floor(laid));
    if (o.hold > 0) for (i = 0; i < 2; i++) K.person(g, o.hw, 'tell_G', 3, o.hx - cx + (i ? 1 : -1) * (17 + M.round((1 - o.hold) * 26)), fy, i === 1, o.hold);      // the pallbearers
    by = top < -112 ? M.max(-140, top + 8) : top - 24; box(g, 0, fy + by - 4, 180, 7, N[0]); box(g, 0, fy + by - 4, 180, 1, ST[2]);
    crows(g, t, o, cx, fy + by - 4, fy);
  }
  var BACKS = [-52, -20, 12, 168, 200, 232, 46, 76, 104, 134];
  function fg(g, t, cam, o) {
    var cx = num(cam && cam.x), fy = M.round(o.floorY - num(cam && cam.y)), top = num(o.top) - fy, h = (num(o.bottom) || fy + 44) - fy, turn = cl(num(o.turn)), habit = cl(num(o.habit)), i, x, y, q, side;
    if (typeof document === 'undefined') return; if (!BUILD.ready) BUILD.prime(); g.imageSmoothingEnabled = false;
    for (i = 0; i < BACKS.length; i++) {
      x = BACKS[i] - cx * 1.2; side = i < 6; if (x < -24 || x > 204) continue; q = cl(habit * 1.6 - rnd(i, 3, 142) * 0.6);
      y = fy + h - (side ? 24 : 12) - q * 2 + (q < 0.5 && M.sin(t * 0.9 + i * 1.9) > 0.6 ? 1 : 0); if (side) y -= cl(turn * 1.5 - rnd(i, 4, 142) * 0.5) * 8; g.save(); g.translate(half(x), M.round(y)); if (i & 1) g.scale(-1, 1); g.drawImage(W.back.cv, -20, 0, 40, 50); g.restore();
    }
    for (i = 0; i < 6; i++) { y = top + K.mod(rnd(i, 5, 143) * 200 + t * (4 + (i % 4) * 1.5), 20 - top); x = K.mod(rnd(i, 6, 143) * 200 + M.sin(t * 0.7 + i) * 7 - cx, 200) - 10; box(g, x, fy + y, 2, 1 + (M.floor(t * 2 + i) & 1), ST[5]); }      // petals, very slow
  }
  R.Art.ROOMS.wake = { bg: bg, fg: fg, prime: BUILD.prime, warm: BUILD.warm };

  // ================================================================ the light: the place is shown as it is painted, the bodies stand in what is left of three tapers
  var PAL = N.slice(0, 5).concat(V.slice(1, 4), [C[2], C[3], C[4], ST[2], ST[3], ST[4], ST[5], BO[3], BO[4], T[1], T[2], T[3], Q.patina[2]], WO.slice(1), [S[2], S[3], S[5], G[2], G[3], G[4], Q.ember[3]]);
  var GOLD = [1, 0.62, 0.27], MOON = [0.5, 0.66, 1];
  R.Art.LIGHT6 = R.Art.LIGHT6 || {};
  R.Art.LIGHT6.wake = function (q, t, cx, fy, o) {
    var out = num(o.snuff) > 0.5 || o.lit === 0, cold = num(o.turn) > 0.5, trust = cl(num(o.trust));
    q.con = 1; q.pal = PAL; q.amb = [1.04, 1.04, 1.04]; q.body = cold ? [0.88, 0.94, 1.08] : [0.98, 0.93, 0.94]; q.sky = cold ? [0.3, 0.42, 0.6] : [0.4, 0.27, 0.16];
    if (out) { q.amb = [0.5, 0.54, 0.7]; q.body = [0.3, 0.32, 0.5]; q.sky = [0.1, 0.16, 0.3]; return; }
    R.Lens7.light(90 - cx * 0.5, fy - 80, 120, cold ? 0.3 : 0.34, cold ? MOON : GOLD, true, 0);
    if (trust > 0.05 && o.who && !o.who.hidden) R.Lens7.light(o.who.x - cx, fy - 50, 60, 0.5 * trust, GOLD, true, 0);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
