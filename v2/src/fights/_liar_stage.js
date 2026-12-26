// SHOW ME MY RIVAL 2.0 - what is only the liar's to look at: his seven rooms, and the pictures of his gun, your gun
// and the call. Loaded before liar.js. The rooms are painted scenery that is taken away stage by stage, until you
// see the seats behind you, and then your own button from the front.
//   R.LiarStage.step(n)                      which of his rooms stands (1..7); the arena of R.Places7 draws it
//   R.LiarStage.room(n, def)                 a room of his own file (_liar_stage_a.js ..): all fields optional
//     pal: { name: '#rrggbb' }   colours of its own (give them a prefix; they are merged into the arena's palette)
//     back(d, S)                 the whole ground behind the two, floor included
//     over(D, o, S)              drawn over the two bodies; o.he / o.you hold their anchors (head, hand, tip, chest ..), o.cam
//     pose(dr, S)                -> a changed drawing { you, he, .. }: how he (or you) stands wrong here, in every drawing
//     still: true                nothing in it moves by itself (default: it is drawn anew twelve times a second)
//     *enter(sc, S, api)         how this room comes to be out of the one before (S.from), 2 to 4 seconds
//     *wrapped(sc, res, S, api)  the exchange in which he throws the wrapped blow, played your way; call api.hit() once
//   S, the state a room may react to: { n, from, t (seconds in the room), k (0..1 its own free scratch), turn, thrown (his
//     blows gone from this hand, 0..6), hp: { p, r } (shares 0..1), hit: { who: 'p'|'r' (hurt), n, t } or null, hits: { p, r },
//     pick ('S'|'G'|'F' while your thumb is on a button), pickT (S.t when it went down), got (room.got), cloth, out (the lie is out), hole, mem: {} }
//   yield* R.LiarStage.shotAtYou(sc, o)      he draws and fires.   o: { fire: function () at the flash }
//   yield* R.LiarStage.shotAtHim(sc, o)      you draw and fire into his blow. o: { kind, fire }
//   yield* R.LiarStage.caught(sc, o)         you take his wrist and tear the cloth off. o: { tear }
// Each leaves the stage standing as it was before (the camera locked again by the caller's lock).
(function (R) {
  'use strict';
  var STEP = 1, FX = null, M = Math;
  var LS = R.LiarStage = { step: function (n) { if (n) STEP = n; return STEP; }, fx: function (f) { FX = f || null; }, muzzle: null };
  var A = R.Places7 && R.Places7.look && R.Places7.look.arenas.liar, k;

  // ---------------------------------------------------------------- the rooms
  var PAL = {
    eve: '#dcae6c', eve2: '#bd7644', eve3: '#efd3a0',      // II   evening: the cloth hangs crooked
    nig: '#5d779f', nig2: '#43597f', nig3: '#e6dcb4',      // III  night: a painted town with lit windows
    raw: '#a8957a', raw2: '#7d6a52', raw3: '#c9b99c',      // IV   the back of the scenery
    hou: '#9a5552', hou2: '#6f3638', hou3: '#c58a78',      // V    the house: rows of empty seats, and one that is taken
    btn: '#cfc6ae', btn2: '#9c937c', btn3: '#b9b098'       // VI   your own button, from the front, with the hole in it
  };
  function holed() { var d = R.Save && R.Save.data && R.Save.data.liar; return (d && d.hole) || 'F'; }
  var S = null, ROOMS = {};
  LS.room = function (n, def) { if (def) { ROOMS[n] = def; if (A && def.pal) for (var q in def.pal) A.pal[q] = def.pal[q]; } return ROOMS[n] || null; };
  LS.begin = function (n, from) { STEP = n; S = LS.S = { n: n, from: from || 0, t: 0, k: 0, turn: 0, thrown: 0, hp: { p: 1, r: 1 }, hit: null, hits: { p: 0, r: 0 }, pick: null, pickT: 0, got: null, cloth: true, out: false, hole: holed(), mem: {} }; return S; };
  LS.tick = function (dt) { if (!S) return false; var a = M.floor(S.t * 12); S.t += dt; var r = ROOMS[STEP]; return !!r && !r.still && M.floor(S.t * 12) !== a; };
  LS.pose = function (dr) { var r = ROOMS[STEP]; return r && r.pose && S && !dr.asis ? r.pose(dr, S) : dr; };
  var ROOM = [null, null,
    function (d) {                                          // II
      var i; d.fill('eve3');
      d.poly([-150, 26, 112, 6, 124, 178, -138, 214], 'eve'); d.disc(-34, 62, 40, 'eve2');
      for (i = 0; i < 5; i++) d.poly([-148 + i, 26 + i * 9, 90 - i * 30, 8 + i * 11, 90 - i * 30, 12 + i * 11, -148 + i, 30 + i * 9], 'eve2');
      d.poly([112, 6, 124, 178, 132, 176, 118, 4], 'eve2');
      d.box(-92, 200, 2, 60, 'ink'); d.poly([88, 184, 90, 184, 108, 260, 106, 260], 'ink');
      d.floor('ink');
    },
    function (d) {                                          // III
      var i, j, H = [[-130, 34, 62], [-92, 26, 92], [-62, 30, 54], [20, 30, 74], [54, 24, 50], [82, 40, 96]];
      d.fill('nig'); d.disc(-4, 158, 22, 'nig3'); d.disc(5, 163, 19, 'nig');
      for (i = 0; i < 11; i++) d.box(-116 + (i * 67) % 232, 118 + (i * 41) % 86, 2, 1, 'nig3');
      for (i = 0; i < H.length; i++) { d.box(H[i][0], 0, H[i][1], H[i][2], 'nig2'); for (j = 0; j < 3; j++) if ((i + j) % 3) d.box(H[i][0] + 6 + (j % 2) * 11, H[i][2] - 16 - j * 15, 5, 7, 'nig3'); }
      d.floor('ink');
    },
    function (d) {                                          // IV
      var i; d.fill('raw3'); d.box(-104, 0, 208, 168, 'raw');
      for (i = 0; i < 4; i++) d.box(-104 + i * 67, 0, 7, 168, 'raw2'); d.box(-104, 161, 208, 7, 'raw2'); d.box(-104, 78, 208, 6, 'raw2');
      d.poly([-97, 84, -91, 84, -37, 161, -43, 161], 'raw2'); d.poly([97, 84, 91, 84, 37, 161, 43, 161], 'raw2');
      for (i = 0; i < 3; i++) { d.box(-72 + i * 72, 176, 2, 60, 'ink'); d.poly([-79 + i * 72, 178, -63 + i * 72, 178, -61 + i * 72, 160, -66 + i * 72, 154, -76 + i * 72, 154, -81 + i * 72, 160], 'ink'); }
      d.floor('ink');
    },
    function (d) {                                          // V
      var r, i, y, w; d.fill('hou2'); d.box(-130, 176, 260, 50, 'hou'); d.box(-130, 172, 260, 4, 'hou3');      // the balcony
      for (r = 4; r >= 0; r--) { y = 14 + r * 30; w = 27 - r * 2.6; for (i = -6; i < 7; i++) { d.box(i * w + (r % 2) * w / 2 - w * 0.4, y, w * 0.8, 19 - r * 1.6, 'hou'); d.box(i * w + (r % 2) * w / 2 - w * 0.4, y + 17 - r * 1.6, w * 0.8, 3, 'hou3'); } }
      d.disc(0, 112, 6, 'ink'); d.poly([-10, 92, 10, 92, 7, 107, -7, 107], 'ink'); d.box(-4, 94, 8, 11, 'mask');      // one seat is taken: somebody holding something bright, upright, in both hands
      d.floor('ink');
    },
    function (d) {                                          // VI and beyond
      var h = holed(), n; d.fill('btn'); d.box(-112, 4, 3, 204, 'btn2'); d.box(109, 4, 3, 204, 'btn2'); d.box(-112, 205, 224, 3, 'btn2');
      if (h === 'S') { d.poly([-80, 74, -72, 66, 34, 178, 40, 192, 26, 186], 'btn3'); d.poly([-84, 96, -76, 104, -44, 72, -52, 64], 'btn3'); }
      else if (h === 'G') d.poly([-70, 186, 50, 186, 50, 110, -10, 58, -70, 110], 'btn3');
      else { d.disc(-14, 122, 64, 'btn3'); d.disc(16, 122, 56, 'btn'); }
      d.disc(-14, 122, 25, 'btn2'); d.disc(-14, 122, 22, 'ink');
      for (n = 0; n < 7; n++) { var a = n * 0.92 + 0.3, l = 34 + (n * 13) % 17; d.poly([-14 + M.cos(a - 0.1) * 21, 122 + M.sin(a - 0.1) * 21, -14 + M.cos(a + 0.1) * 21, 122 + M.sin(a + 0.1) * 21, -14 + M.cos(a) * l, 122 + M.sin(a) * l], 'ink'); }
      d.floor('ink');
    }];
  if (A) {
    var first = A.back;
    for (k in PAL) A.pal[k] = PAL[k];
    A.back = function (d, cam, n, place) { var r = ROOMS[STEP]; if (r && r.back) { r.back(d, S || LS.begin(STEP)); if (FX && FX.tear) tear(d, FX.tear); return; } var f = ROOM[M.min(6, STEP)]; if (f) f(d); else first(d, cam, n, place); };
  }

  // ---------------------------------------------------------------- what is drawn over the two bodies: dark metal, cloth, the shot
  LS.over = function (D, o) {
    var f = FX, h, c, s, t, i, x, y, r = ROOMS[STEP]; if (r && r.over && S) r.over(D, o, S); if (!f) return;
    function gun(b, m, ang) {                               // m 1 points right. Always dark with a pale edge: it has to be seen on him and on you
      h = b.hand; c = M.cos(ang || 0) * m; s = M.sin(ang || 0);
      function q(u, v) { return [h[0] + c * u - s * v * m, h[1] + s * u + M.abs(c) * v]; }
      function part(g, col) { var p = [q(-3 - g, 3.6 + g), q(14 + g, 3.6 + g), q(14 + g, -0.2 - g), q(2 + g, -0.2 - g), q(0.5 + g, -7 - g), q(-4 - g, -7 - g)], z = [], j; for (j = 0; j < p.length; j++) z.push(p[j][0], p[j][1]); D.poly(z, col); }
      part(1.4, 'mask'); part(0, 'edge'); t = q(15, 1.8); LS.muzzle = [D.X(t[0]), D.Y(t[1])]; return t;
    }
    if (f.gun === 'he') t = gun(o.he, -1, f.ang); if (f.gun === 'you') t = gun(o.you, 1, f.ang);
    if (f.flash) {
      var m = f.gun === 'he' ? -1 : 1, L = m * 300;
      D.poly([t[0], t[1] - 1.6, t[0] + L, t[1] - 1.6, t[0] + L, t[1] + 1.6, t[0], t[1] + 1.6], 'red');
      D.poly([t[0], t[1], t[0] + m * 9, t[1] + 11, t[0] + m * 13, t[1] + 4, t[0] + m * 27, t[1], t[0] + m * 13, t[1] - 4, t[0] + m * 9, t[1] - 11], 'mask');
    }
    if (f.smoke) for (i = 0; i < 3; i++) D.disc(t[0] + (f.gun === 'he' ? -1 : 1) * (4 + i * 3), t[1] + 5 + i * 7 + f.smoke * 9, 2.5 + i, 'mid');
    if (f.cloth === 'on') {                                 // his blade wound in cloth
      var a = o.he.hand, b = o.he.tip, dx = b[0] - a[0], dy = b[1] - a[1], l = M.sqrt(dx * dx + dy * dy) || 1, nx = -dy / l, ny = dx / l;
      for (i = 0; i < 5; i++) { x = a[0] + dx * (0.24 + i * 0.16); y = a[1] + dy * (0.24 + i * 0.16); D.poly([x + nx * 5, y + ny * 5, x + dx / l * 8 + nx * 4, y + dy / l * 8 + ny * 4, x + dx / l * 8 - nx * 5, y + dy / l * 8 - ny * 5, x - nx * 4, y - ny * 4], i % 2 ? 'accent' : 'mask'); D.poly([x + nx * 5, y + ny * 5, x + dx / l * 1.4 + nx * 5, y + dy / l * 1.4 + ny * 5, x + dx / l * 1.4 - nx * 4, y + dy / l * 1.4 - ny * 4, x - nx * 4, y - ny * 4], 'edge'); }
    }
    if (f.fly !== undefined) {                              // the cloth in the air, one long strip
      var u = f.fly, px = f.at[0], py = f.at[1], P = [], Q = [];
      for (i = 0; i < 9; i++) { x = px - i * 9 - u * 26; y = py + u * 22 - u * u * 70 + M.sin(i * 0.9 + u * 7) * (6 + i * 1.3) + i * 2; P.push(x, y + 5); Q.unshift(x, y - 5); }
      D.poly(P.concat(Q), 'edge'); P = []; Q = [];
      for (i = 0; i < 9; i++) { x = px - i * 9 - u * 26; y = py + u * 22 - u * u * 70 + M.sin(i * 0.9 + u * 7) * (6 + i * 1.3) + i * 2; P.push(x, y + 3.6); Q.unshift(x, y - 3.6); }
      D.poly(P.concat(Q), 'mask');
    }
  };

  // a won stage: the blow that beat him goes on into the picture behind him, and there is another picture under it
  var UNDER = [null, null, ['eve', 'eve2'], ['nig', 'nig3'], ['raw', 'raw2'], ['hou', 'hou3'], ['btn', 'ink'], ['mask', 'red']];
  function tear(d, o) {                                     // o: { u: how far open 0..1, k: the blow, size, n: the room under it }
    var c = UNDER[M.min(7, o.n)] || UNDER[7], w = 16 + o.size * 34, j, a, r, p, q, g, W = [1, 0.7, 1.25, 0.8, 1.1, 0.75, 1.2, 0.85, 1.05, 0.7, 1.15, 0.9];
    for (g = 1; g >= 0; g--) {                              // first its edge, then what lies under
      p = []; q = [];
      if (o.k === 'G') { r = (26 + o.size * 74) * o.u + g * 4; for (j = 0; j < 12; j++) { a = j * M.PI / 6; p.push(6 + M.cos(a) * r * W[j], 112 + M.sin(a) * r * W[j]); } }      // a guard bursts it
      else for (j = 0; j <= 8; j++) {                       // a strike cuts it from corner to corner, a feint goes round
        a = j / 8; if (a > o.u * 1.02) break;
        var x = o.k === 'F' ? 6 - M.cos(a * 3.3) * 78 : -118 + a * 236, y = o.k === 'F' ? 92 + M.sin(a * 3.3) * 92 : 44 + a * 158, h = (M.sin(a * M.PI) * w * o.u + (j % 2 ? 2 : 0)) * 0.5 + g * 3;
        p.push(x, y + h); q.unshift(x, y - h);
      }
      p = p.concat(q); if (p.length > 5) d.poly(p, g ? 'edge' : c[0]);
    }
    if (o.u >= 1) { if (o.k === 'G') d.disc(6, 112, 7 + o.size * 16, c[1]); else if (o.k === 'S') d.disc(6, 124, 4 + o.size * 9, c[1]); }
  }

  // ---------------------------------------------------------------- the pictures
  function P(o, x, f) { var q = {}, j; for (j in B) q[j] = B[j]; for (j in o) q[j] = o[j]; q.x = x; q.f = f; return q; }
  var B = { y: 45, t: 84, tw: 0.2, h: 0, af: [-60, 10], ab: [-110, -60], b: 40, lf: [13, 0], lb: [-13, 0], c: -100, cl: 0.9 };
  var HE = {
    ready: { af: [-50, 25], ab: 'grip', b: 34 },
    reach: { t: 88, af: [-80, -170], ab: [-116, -80], b: null, b2: -78, h: -4 },              // the hand goes into the coat, the blade hangs
    aim: { t: 92, y: 46, af: [0, 0], ab: [-116, -80], b: null, b2: -78, lf: [10, 0], lb: [-10, 0] },
    kick: { t: 98, y: 46, af: [28, 38], ab: [-120, -84], b: null, b2: -80, lf: [10, 0], lb: [-10, 0], c: 170 },
    lunge: { t: 60, y: 38, tw: 0.7, af: [70, 100], ab: 'grip', b: 128, lf: [27, 0], lb: [-24, 2], c: 175, cl: 1.3 },
    shot: { t: 116, y: 40, h: 24, af: [120, 100], ab: [160, 140], b: 150, lf: [16, 5], lb: [-10, 0], c: 5, cl: 1.2 },
    held: { t: 100, y: 43, h: -10, af: [58, 92], ab: [-120, -70], b: 96, lf: [15, 0], lb: [-12, 0], c: -80 },
    torn: { t: 108, y: 41, h: 16, af: [78, 104], ab: [-150, -120], b: 118, lf: [18, 2], lb: [-12, 0], c: -40, cl: 1.2 },
    knee: { y: 24, t: 62, h: -22, af: [-70, -88], ab: [-100, -80], b: -86, lf: [14, 0], lb: [-18, 0], c: -100, cl: 0.8 }
  };
  var YOU = {
    ready: { af: [-50, 25], ab: 'grip', b: 34 },
    hit: { t: 112, y: 41, h: 22, tw: 0.3, af: [140, 110], ab: [160, 140], b: 150, lf: [15, 6], lb: [-12, 0], c: 5, cl: 1.2 },
    reach: { t: 80, y: 41, af: [-84, -96], ab: [-118, -84], b: null, b2: -76 },
    aim: { t: 88, y: 42, af: [2, 2], ab: [-120, -90], b: null, b2: -80, lf: [17, 0], lb: [-15, 0], c: -120 },
    kick: { t: 95, y: 42, af: [26, 36], ab: [-122, -92], b: null, b2: -80, lf: [17, 0], lb: [-15, 0], c: 176 },
    dash: { t: 44, y: 35, tw: 0.5, af: [-20, 10], ab: [-150, -170], b: null, b2: 176, lf: [26, 0], lb: [-26, 4], c: 178, cl: 1.4 },
    hold: { t: 74, y: 42, af: [38, 44], ab: [-130, -100], b: null, b2: -112, lf: [18, 0], lb: [-16, 0], c: -150 },
    pull: { t: 104, y: 41, af: [-10, -40], ab: [-140, -110], b: null, b2: -118, lf: [17, 0], lb: [-17, 0], c: 20, cl: 1.2 }
  };
  var CAM = { x: 0, y: 56, z: 0.74 }, NEAR = { x: 10, y: 60, z: 1.12 };
  function has(sc) { return !!(sc.stage && sc.stage.show && sc.stage.lock); }
  function* pic(sc, you, he, sec, cam, fx, front) { sc.stage.show({ you: you, he: he, raw: true, cam: cam || CAM, fx: fx || {}, front: front || 'he' }); yield sec; }
  function done(sc) { FX = null; sc.stage.show(null); }
  LS.HE = HE; LS.YOU = YOU; LS.CAM = CAM; LS.NEAR = NEAR; LS.pic = pic; LS.P = P; LS.done = done;

  // he is beaten, plainly, for as long as it takes to believe it. Then the picture turns out to be one. won: see the end of FIGHT7.md
  var LIE = { y: 13, t: 14, h: -8, af: [-10, -4], ab: [-150, -160], b: 4, lf: [-26, 3], lb: [-34, 0], c: 178, cl: 0.6 };
  LS.won = function* (sc, over, won) {
    if (!has(sc) || !S) return;
    var z = won.size || 0, k = won.blow || 'S', T = { u: 0, k: k, size: z, n: M.min(7, S.n + 1) }, i, A2 = { x: 0, y: 56 + z * 12, z: 0.86 - z * 0.24 };
    function snd(n, o) { try { R.Audio.sfx(n, o || {}); } catch (e) { /* silent */ } }
    sc.stage.lock(null); if (sc.stage.setHand) sc.line = null;
    yield* pic(sc, P(YOU.dash, 26, 1), P(HE.shot, 4, -1), 0.12, NEAR);
    yield* pic(sc, P(YOU.dash, 38, 1), P(HE.knee, 0, -1), 0.55, NEAR);
    snd('step', { pitch: 0.6 }); yield* pic(sc, P(YOU.ready, 42, 1), P(LIE, 0, -1), 0.09, NEAR);
    yield* pic(sc, P(YOU.ready, 42, 1), P(LIE, 0, -1), 0.9 + z * 0.5, CAM);                       // he is down. Nothing else
    FX = { tear: T }; snd('swing', { pitch: 0.7 }); 
    for (i = 1; i <= 4; i++) { T.u = [0, 0.3, 0.62, 0.94, 1][i]; yield* pic(sc, P(YOU.ready, 42, 1), P(LIE, 0, -1), i === 4 ? 0.1 : 0.06, A2, i === 4 ? { shake: [3, 2] } : {}); }
    snd('guard_break', { vol: 0.6 + z * 0.4, pitch: 1.1 - z * 0.4 }); R.Engine.shake(2 + M.round(z * 4), 0.3);
    yield* pic(sc, P(YOU.ready, 42, -1), P(LIE, 0, -1), 1.3 + z * 0.8, A2);                       // you turn round and see it
    FX = null;
  };

  LS.shotAtYou = function* (sc, o) {
    if (!has(sc)) { o.fire(); yield 1.2; return; }
    var X = o.x || 58, Y = -X;
    yield* pic(sc, P(YOU.ready, Y, 1), P(HE.reach, X, -1), 0.4);
    FX = { gun: 'he' }; yield* pic(sc, P(YOU.ready, Y, 1), P(HE.aim, X, -1), o.wait || 0.55);
    FX = { gun: 'he', flash: 1 }; yield* pic(sc, P(YOU.hit, Y - 3, 1), P(HE.aim, X, -1), 0.02);
    o.fire(LS.muzzle);
    yield* pic(sc, P(YOU.hit, Y - 3, 1), P(HE.aim, X, -1), 0.09, CAM, { inv: 1, hit: [Y + 2, 62, 24, 180, 'cut'] });
    FX = { gun: 'he', ang: 0.5, smoke: 0.1 }; yield* pic(sc, P(YOU.hit, Y - 7, 1), P(HE.kick, X, -1), 0.45, CAM, { hit: [Y - 2, 62, 16, 180, 'cut'] });
    FX = { gun: 'he', smoke: 0.6 }; yield* pic(sc, P(HE.knee, Y - 7, 1), P(HE.aim, X, -1), 0.75);
    done(sc);
  };
  LS.shotAtHim = function* (sc, o) {
    if (!has(sc)) { o.fire(); yield 1.2; return; }
    yield* pic(sc, P(YOU.reach, -40, 1), P(HE.ready, 46, -1), 0.28);
    FX = { gun: 'you' }; yield* pic(sc, P(YOU.aim, -40, 1), P(HE.lunge, 26, -1), 0.16, CAM, { lines: -1 }, 'you');      // he comes with his blow all the same
    yield* pic(sc, P(YOU.aim, -40, 1), P(HE.lunge, 8, -1), 0.3, { x: -8, y: 60, z: 1 }, null, 'you');
    FX = { gun: 'you', flash: 1 }; yield* pic(sc, P(YOU.aim, -40, 1), P(HE.lunge, 8, -1), 0.02, { x: -8, y: 60, z: 1 }, null, 'you');
    o.fire(LS.muzzle);
    yield* pic(sc, P(YOU.kick, -40, 1), P(HE.shot, 14, -1), 0.1, { x: -8, y: 60, z: 1 }, { inv: 1, hit: [10, 66, 34, 0, 'cut'] }, 'you');
    if (sc.stage.wound) sc.stage.wound({ at: 'chest', k: 'hole', size: 6, c: 'ink' });
    FX = { gun: 'you', ang: 0.45, smoke: 0.1 }; yield* pic(sc, P(YOU.kick, -40, 1), P(HE.shot, 40, -1), 0.5, CAM, { lines: 1 }, 'you');
    FX = { gun: 'you', smoke: 0.6 }; yield* pic(sc, P(YOU.aim, -40, 1), P(HE.knee, 52, -1), 0.8, CAM, null, 'you');
    done(sc);
  };
  LS.caught = function* (sc, o) {
    if (!has(sc)) { o.tear(); yield 1.2; return; }
    var i, at = [18, 104];
    FX = { cloth: 'on' }; yield* pic(sc, P(YOU.ready, -52, 1), P(HE.held, 36, -1), 0.3);
    yield* pic(sc, P(YOU.dash, -16, 1), P(HE.held, 36, -1), 0.12, CAM, { lines: 1 }, 'you');
    yield* pic(sc, P(YOU.hold, 9, 1), P(HE.held, 36, -1), 0.95, NEAR, null, 'you');           // you have his wrist. Nothing moves
    FX = { fly: 0, at: at }; yield* pic(sc, P(YOU.pull, 4, 1), P(HE.torn, 38, -1), 0.09, NEAR, { inv: 1 }, 'you');
    o.tear();
    for (i = 1; i < 9; i++) { FX = { fly: i / 8, at: at }; yield* pic(sc, P(YOU.pull, 4 - i, 1), P(HE.torn, 38 + i, -1), 0.1, NEAR, null, 'you'); }
    FX = null; yield* pic(sc, P(YOU.ready, -40, 1), P(HE.knee, 46, -1), 0.9);
    done(sc);
  };

  // ---------------------------------------------------------------- the hand: every drawing of his finishing blow on you, by its second
  var ST = { y: 46, t: 86, tw: 0.2, h: 0, af: [-82, -86], ab: [-100, -86], b: -86, lf: [8, 0], lb: [-8, 0], c: -95, cl: 0.8 };
  function Q(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  var HH = {
    stand: Q(ST, {}), stepA: Q(ST, { t: 82, lf: [15, 0], lb: [-13, 2], c: -120 }), stepB: Q(ST, { t: 82, lf: [-11, 2], lb: [13, 0], c: -120 }),
    offer: Q(ST, { y: 38, t: 60, h: -14, af: [-28, -22], lf: [15, 0], lb: [-14, 0], c: -110 }),
    lift: Q(ST, { y: 45, t: 84, af: [-34, -4], lf: [12, 0], lb: [-10, 0] }),
    aim: Q(ST, { t: 88, af: [150, 180], tw: -0.3, b: null }), bow: Q(ST, { y: 42, t: 48, h: -22, c: -80, cl: 0.6 })
  };
  var YY = {
    down: { y: 7, t: 172, tw: 0.2, h: 0, af: [170, 150], ab: [-160, -170], b: 160, lf: [26, 0], lb: [14, 0], c: 180, cl: 0.7 },
    kneel: { y: 24, t: 58, tw: 0.3, h: -24, af: [-70, -88], ab: [-100, -80], b: -86, lf: [14, 0], lb: [-18, 0], c: -100, cl: 0.8 },
    reach: { y: 26, t: 64, tw: 0.3, h: 10, af: [30, 40], ab: [-100, -80], b: -86, lf: [14, 0], lb: [-18, 0], c: -100, cl: 0.8 },
    stand: Q(ST, { af: [-84, -88] }), up: Q(ST, { af: [-30, 0] }), hit: Q(ST, { t: 108, h: 20, af: [150, 120], ab: [160, 140], lf: [4, 0], lb: [-14, 0], c: 170, cl: 1.1 }),
    fall: { y: 8, t: 6, tw: 0.2, h: -8, af: [10, -20], ab: [-20, -30], b: 10, lf: [-24, 0], lb: [-12, 0], c: 0, cl: 0.7 }
  };
  function mixPose(a, b, u) {
    var o = {}, k, v; u = u < 0 ? 0 : u > 1 ? 1 : u; u = u * u * (3 - 2 * u);
    for (k in a) {
      v = b[k] === undefined ? a[k] : b[k];
      if (typeof a[k] === 'number' && typeof v === 'number') o[k] = a[k] + (v - a[k]) * u;
      else if (a[k] && v && a[k].length === 2 && v.length === 2) o[k] = [a[k][0] + (v[0] - a[k][0]) * u, a[k][1] + (v[1] - a[k][1]) * u];
      else o[k] = u < 0.5 ? a[k] : v;                    // no blade, a thing in the hand: these switch, they do not blend
    }
    for (k in b) if (!(k in a)) o[k] = u < 0.5 ? undefined : b[k];
    return o;
  }
  function at(pose, x, f) { var q = Q(pose, {}); q.x = x; q.f = f; return q; }
  for (var k0 in HH) HH[k0].b = null;                       // his hands are empty: the gun is the only thing he ever holds
  for (k0 in YY) if (k0 !== 'down') YY[k0].b = null;        // and you leave your blade on the floor to take his hand
  LS.hand = function (t) {
    var YX = -34; FX = null;
      var he, you, cam = { x: 4, y: 54, z: 0.74 }, fx = {}, hx, w;
      if (t < 2.5) { he = at(HH.stand, 62, -1); you = at(YY.down, YX, 1); }
      else if (t < 7) { w = (t - 2.5) / 4.5; hx = 62 - 44 * w; he = at(Math.floor(t / 0.36) % 2 ? HH.stepA : HH.stepB, hx, -1); you = at(YY.down, YX, 1); }
      else if (t < 9) { he = at(mixPose(HH.stand, HH.offer, (t - 7) / 0.8), 18, -1); you = at(mixPose(YY.down, YY.kneel, (t - 8) / 0.9), YX, 1); cam.z = 1.05; cam.x = -8; cam.y = 50; }
      else if (t < 10) { he = at(HH.offer, 18, -1); you = at(mixPose(YY.kneel, YY.reach, (t - 9) / 0.5), YX, 1); cam.z = 1.05; cam.x = -8; cam.y = 50; }
      else if (t < 12.5) { he = at(mixPose(HH.offer, HH.lift, (t - 10) / 0.8), 18, -1); you = at(mixPose(YY.reach, YY.up, (t - 10.2) / 1.2), YX, 1); cam.z = 1.05; cam.x = -8; cam.y = 50; }
      else if (t < 16.5) { w = (t - 12.5) / 4; hx = 18 + 50 * w; he = at(Math.floor(t / 0.36) % 2 ? HH.stepA : HH.stepB, hx, 1); you = at(YY.stand, YX, 1); cam.x = -8 + 12 * w; cam.z = 1.05 - 0.31 * w; cam.y = 50 + 4 * w; }
      else if (t < 18.6) { he = at(mixPose(HH.stand, HH.aim, (t - 17) / 0.9), 68, 1); you = at(YY.stand, YX, 1); }
      else if (t < 21) { he = at(mixPose(HH.aim, HH.stand, (t - 19.4) / 1), 68, 1); you = at(mixPose(YY.hit, YY.fall, (t - 18.9) / 0.7), YX - 10 * Math.min(1, (t - 18.6) / 1), 1);
        if (t < 18.75) { fx.inv = 1; fx.hit = [YX + 4, 34, 22, 0, 'cut']; } if (t < 19) fx.shake = [Math.floor(t * 24) % 2 ? 2 : -2, 0]; }
      else { he = at(mixPose(HH.stand, HH.bow, (t - 21.6) / 1), 68, t > 21.3 ? -1 : 1); you = at(YY.fall, YX - 10, 1); }
      if (t >= 17.5 && t < 19.8) FX = { gun: 'he', flash: t >= 18.6 && t < 18.7 ? 1 : 0, smoke: t >= 18.7 ? t - 18.6 : 0 };
      return { you: you, he: he, cam: cam, fx: fx, front: 'you' };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
