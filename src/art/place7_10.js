// SHOW ME MY RIVAL - the seventh fight, version 10, for the one who won by lies: THE SALON. Everything here is kind to you, and none
// of it is true, except the floor. (ART7.md, "The wrongness")
//
// A pale, bright, symmetrical room: windows by day, a door, a clock, candles, one chandelier. Its polished floor shows another one: the same
// room by night with the candles out, him upright with the sword at your neck, and you with your back to us.
// o.k (0 to 1): the two agree less and less: the clock (0.1), one candle that burns below (0.3), the door (0.45), the windows (0.6); at 0.9 they
// have changed places. A step is only taken while the picture is away: behind an impact drawing, in a cut, in the held moment of a blow.
// o.karma = { found, lying, sign } or null. Until you have FOUND his sign the floor copies him, and is wrong in one small thing at a time (half a
// second late; the other hand; he looks at you), whether he lies or not: lying is read in one place only (knows). When you have found it, he
// stands upright in the floor with the sword drawn while he lies, and while he does not lie he nods to you, a hand on the heart, in his own colours, and is half a second ahead of him. And you look round.
//
// Three quiet faults up here: the door has a handle where its hinges are, one window has a wall in it, the chandelier hangs crooked (in the floor it is straight).
// On the ceiling two small figures fight (SCENE); with every step of k they are further on, and in the end nobody is there. Where the floor shows the ceiling
// there are chairs on it, the right way up, and with every step one more is taken (audience). When he bows for long, the one below comes a step nearer (NEAR).
//
// The floor needs 60 units under the feet to show him whole: st.rise = -34. With less, the two in it are drawn foreshortened.
// This file is the first of its four places; the hall upside down, the doors and the room that is only in the floor are in place7_10b.js.
(function (R) {
  'use strict';
  var M = Math, Z = R.Art.paint7, Q = R.Pal.R7, cl = Z.cl, half = Z.half, hex = R.Pal.hex;
  var N = Q.night, S = Q.steel, B = Q.bone, G = Q.gold, V = Q.violet, W = Q.wood;
  var HZ = -10, TOP = -132, PX = 0.5, A = null;                              // HZ: where the wall meets the floor
  var PAL = N.slice(0, 4).concat(W, [Q.stone[2], Q.stone[3]], S.slice(1), B.slice(1), V.slice(1, 4), [G[3], G[4], Q.cloth[3]]);

  // the same room in two lights. wall, its light, its shade; frames; glass and what is in it; gold; the flame
  var DAY = { wall: B[4], hi: B[5], lo: B[3], frame: B[5], edge: B[3], glass: S[4], sky: S[5], pane: S[3], gold: G[3], shine: G[4], wax: B[5], fire: G[4], door: B[5], doorLo: B[3], face: B[5], hand: N[0], line: B[2] };
  var NIGHT = { wall: N[1], hi: N[2], lo: N[0], frame: S[1], edge: N[0], glass: N[0], sky: N[0], pane: N[1], gold: S[2], shine: S[2], wax: S[2], fire: 0, door: N[2], doorLo: N[1], face: S[2], hand: N[0], line: N[1] };

  function box(l, x, y, w, h, c) { Z.box(l, (x + 90) * 2, y * 2, w * 2, h * 2, c); }           // x from the middle axis, y from the foot of the wall
  function two(l, x, y, w, h, c) { box(l, x, y, w, h, c); box(l, -x - w, y, w, h, c); }
  // an arched opening: rows set by hand from the crown down
  function arch(l, x, w, y0, y1, c) { var r = w / 2, j, k; for (j = 0; j < y1 - y0; j++) { k = j < r ? M.round(r - M.sqrt(r * r - (r - j - 0.5) * (r - j - 0.5))) : 0; box(l, x + k, y0 + j, w - 2 * k, 1, c); } }

  function* room(q, clock, open, many, lit) {
    var l = Z.lay(PX, TOP, 0), i, j, x, w; Z.box(l, l.ox, l.oy, l.w, l.h, q.wall);
    Z.box(l, l.ox, TOP * 2, l.w, 32 * 2, q.hi); Z.box(l, l.ox, -100 * 2, l.w, 4, q.lo); Z.box(l, l.ox, -98 * 2, l.w, 2, q.gold); Z.box(l, l.ox, -97 * 2, l.w, 6, q.hi); Z.box(l, l.ox, -94 * 2, l.w, 2, q.lo);      // ceiling and cornice
    for (i = 0; i < 3; i++) {
      x = 64 + i * 64;
      two(l, x - 19, -93, 5, 93, q.hi); two(l, x + 14, -93, 5, 93, q.hi); two(l, x - 14, -93, 1, 93, q.lo); two(l, x + 19, -93, 1, 93, q.lo);                      // flat pillars
      yield; win(l, x, 26, -86, q, i === 0 && q === DAY); win(l, -x, 26, -86, q); yield;
      x -= 32; if (many) { win(l, x, 20, -80, q); win(l, -x, 20, -80, q); } else for (j = -1; j < 2; j += 2) panel(l, j * x, q);
    }
    Z.box(l, l.ox, -6, l.w, 6, q.lo); Z.box(l, l.ox, -8, l.w, 2, q.hi);
    yield; door(l, q, open); dial(l, q, clock);
    for (i = -1; i < 2; i += 2) sconce(l, i * 47.5, q, lit && i < 0);
    yield; return Z.done(l, 0);
  }
  function panel(l, x, q) { box(l, x - 10, -80, 20, 68, q.pane); box(l, x - 10, -80, 20, 1, q.lo); box(l, x - 10, -80, 1, 68, q.lo); box(l, x + 9, -80, 1, 68, q.lo); box(l, x - 10, -13, 20, 1, q.lo); }
  function win(l, x, w, y, q, wall) {
    arch(l, x - w / 2 - 1, w + 2, y - 1, -8, q.edge); arch(l, x - w / 2, w, y, -9, q.frame); arch(l, x - w / 2 + 2, w - 4, y + 2, -11, q.glass);
    if (q.sky !== q.glass) Z.poly(l, [x - w / 2 + 2, -11, x - w / 2 + 2, -34, x + w / 2 - 3, -58, x + w / 2 - 3, -28, x + 2, -11].map(function (v, i) { return i & 1 ? v * 2 : (v + 90) * 2; }), q.sky);      // the day, in one slant
    if (wall) { arch(l, x - w / 2 + 2, w - 4, y + 2, -11, B[3]); for (var j = 0; j < 9; j++) { box(l, x - w / 2 + 2, -18 - j * 7, w - 4, 1, B[2]); box(l, x + [-6, 5][j & 1], -18 - j * 7, 1, 7, B[2]); } }
    box(l, x - 1, y + 2, 2, -13 - y, q.frame); for (var i = 0; i < 3; i++) box(l, x - w / 2 + 2, -62 + i * 17, w - 4, 1, q.frame); box(l, x - w / 2 - 2, -9, w + 4, 2, q.frame); box(l, x - w / 2 - 2, -7, w + 4, 1, q.edge);
  }
  function door(l, q, open) {
    box(l, -17, -54, 34, 54, q.edge); box(l, -16, -53, 32, 53, q.frame); box(l, -14, -51, 28, 51, q.gold); box(l, -13, -50, 26, 50, open ? N[0] : q.door);
    if (!open) { box(l, -0.5, -50, 1, 50, q.doorLo); two(l, 2, -46, 9, 18, q.doorLo); two(l, 3, -45, 7, 16, q.door); two(l, 2, -22, 9, 17, q.doorLo); two(l, 3, -21, 7, 15, q.door); if (q === DAY) { box(l, -4, -27, 2, 3, q.gold); box(l, 11, -27, 2, 3, q.gold); } else two(l, 2, -27, 2, 3, q.gold); }
    else { two(l, 13, -50, 3, 50, q.door); two(l, 10, -47, 3, 47, q.shine); }
    box(l, -19, -56, 38, 2, q.frame); box(l, -19, -54, 38, 1, q.edge);
  }
  var DISC = [3, 5, 6, 6, 7, 7, 7, 7, 7, 7, 6, 6, 5, 3];
  function dial(l, q, late) {                                                 // ten past ten, like every clock in a shop window; or five to twelve
    var j, r, y = -71; for (j = 0; j < 14; j++) { r = DISC[j]; box(l, -r, y + j, r * 2, 1, q.gold); if (j > 0 && j < 13) box(l, -r + 1, y + j, r * 2 - 2, 1, q.face); }
    if (late) { box(l, -0.5, y + 3, 1, 5, q.hand); box(l, -1.5, y + 2, 1, 3, q.hand); } else { box(l, -0.5, y + 7, 1, 1, q.hand); for (j = 1; j < 5; j++) { box(l, j - 0.5, y + 7 - M.ceil(j * 0.6), 1, 1, q.hand); if (j < 4) box(l, -j - 0.5, y + 7 - M.ceil(j * 0.6), 1, 1, q.hand); } }
  }
  function flame(l, x, y, q, lit) { box(l, x - 1, y, 2, 5, q.wax); if (q.fire || lit) { box(l, x - 1, y - 4, 2, 3, q.fire || G[4]); box(l, x - 0.5, y - 5, 1, 1, q.fire || G[4]); } else box(l, x - 0.5, y - 1, 1, 1, N[0]); }
  function sconce(l, x, q, lit) { box(l, x - 1, -44, 2, 10, q.gold); box(l, x - 5, -40, 10, 1, q.gold); box(l, x - 6, -42, 3, 2, q.gold); box(l, x + 3, -42, 3, 2, q.gold); flame(l, x - 4.5, -47, q); flame(l, x + 4.5, -47, q, lit); }
  function lustre(q, bent) {                                                        // the chandelier: a stem, two bowls, six arms, drops
    var l = Z.lay(0, -40, 32, 40, 140), i, j, s, b; box(l, -0.5, -40, 1, 34, q.gold); box(l, -2, -6, 4, 3, q.gold); box(l, -1.5, -3, 3, 8, q.shine); box(l, -4, 4, 8, 3, q.gold); box(l, -2, 7, 4, 2, q.gold); box(l, -0.5, 9, 1, 3, q.shine);
    for (i = 0; i < 3; i++) { j = [9, 17, 25][i]; for (s = -1; s < 2; s += 2) { b = bent ? [1, 1, 2][i] * s : 0; box(l, s < 0 ? -j + 1 : i ? j - 8 : 2, 5 + b, i ? 7 : 6, 1, q.gold); box(l, s < 0 ? -j : j - 2, 4 + b, 2, 1, q.gold); box(l, s * j - 0.5, 1 + b, 1, 3, q.gold); box(l, s * j - 2, b, 4, 1, q.shine); flame(l, s * j, -5 + b, q); if (i) box(l, s < 0 ? 8 - j : j - 8.5, 6 + b, 1, 3, S[4]); } }
    return Z.done(l, 0);
  }

  // ---------------------------------------------------------------- the ceiling, over the cornice: a painting in a golden oval, from which the chandelier hangs
  var UP = -262, OX = 70, OY = 43, OM = -178;
  function* ceiling(q) {
    var l = Z.lay(PX, UP, TOP), y, w, i, day = q === DAY; Z.box(l, l.ox, l.oy, l.w, l.h, q.hi); yield;
    function ring(rx, ry, c, from) { for (y = from === undefined ? -ry : from; y < ry; y++) { w = M.round(rx * M.sqrt(1 - (y + 0.5) * (y + 0.5) / ry / ry)); box(l, -w, OM + y, w * 2, 1, typeof c === 'function' ? c(y) : c); } }
    box(l, -200, -240, 400, 1, q.lo); box(l, -200, -238, 400, 2, q.gold); box(l, -200, -235, 400, 1, q.lo); for (i = 0; i < 2; i++) { two(l, 88 + i * 52, -228, 40, 88, q.lo); two(l, 89 + i * 52, -227, 38, 86, q.hi); two(l, 93 + i * 52, -223, 30, 78, q.lo); two(l, 94 + i * 52, -222, 28, 76, day ? B[4] : N[1]); } yield;
    ring(OX + 5, OY + 5, q.lo); yield; ring(OX + 4, OY + 4, q.gold); ring(OX + 2, OY + 2, q.shine); yield; ring(OX + 1, OY + 1, q.gold); ring(OX, OY, function (y) { return day ? y < -18 ? S[3] : y < 2 ? S[4] : S[5] : y < -18 ? N[0] : y < 2 ? N[1] : N[2]; }); yield;
    for (i = 0; i < CLOUDS.length; i += 4) for (y = 0; y < CLOUDS[i + 3]; y++) { w = CLOUDS[i + 2] - M.max(0, 3 - y) * 3; box(l, CLOUDS[i] - w, OM + CLOUDS[i + 1] + y, w * 2, 1, y > CLOUDS[i + 3] - 3 ? day ? B[3] : N[2] : day ? B[5] : N[3]); }
    ring(OX, OY, function (y) { return day ? y < 26 ? B[5] : B[3] : y < 26 ? N[3] : N[2]; }, 20); yield; for (i = 0; i < 3; i++) box(l, -4 + i, OM - OY - 8 + i * 2, 8 - i * 2, 2, i & 1 ? q.gold : q.shine); return Z.done(l, 0);
  }
  var CLOUDS = [-40,14,22,9,-10,16,17,7,34,13,27,9,-34,-22,15,6,26,-30,19,6];
  // the two up there. h m k s your hood, w v u his coat and sash, d hair, x steel
  function rows(s) { return s.split('/'); }
  var YOU = rows('..hhhh../.hhhmm../.hhmss../.hhmss../..hmm.../.khhhm../khhhhhss/khhhm.../khhhm.../khhhmm../khhhhm../.hh.hm../.ee.ee..'), KNEE = rows('..hhhh.../.hhhmm.../.hhmss.../.hhmss.../.khmm..../khhhhss../khhhm..../khhhhhhm./khhhee.m./.eeee..ee'), LIES = rows('.hhh.........../hhhmmkkkkhh..../hsshhhhhhhhhhee/.mmmmmmmmmmmmee');
  var HE = rows('...dddd../..wdddd../..wwddd../..wwdd.../...ww..../..wwwwv../wwwwwwwv./..wwwwwv./...wwwwv./..uuuuu../..wwwwv../..wwwwv../.wwwwwwv./.wwwwwwv./.wwwwwwvv/wwwwwwwvv/.ee..ee..'), CUTS = rows('w..dddd../ww.wddd../.wwwwdd../.wwwwdd../..wwww...').concat(HE.slice(5, 6), ['..wwwwwv.'], HE.slice(7)), BENT = rows('..dd........../.dddwwww....../.ddwwwwwwv..../.wwwwwwwwwv.../.w..w.wwwwv.../....w..uuuu.../.......wwwv.../.......wwwwv../......wwwwwv../......wwwwwvv./......wwwwwvv./......ee..ee..'), LOOKS = rows('..dddd../.dddddd./.dwwwwd./.wdwwdw./.wwwwww./..wddw../...ww.../.wwwwwv./wwwwwwvv/w.wwwv.v/w.uuuu.v/..wwwv../..wwwv../.wwwwwv./.wwwwwv./wwwwwwvv/wwwwwwvv/.ee..ee.');
  var SCENE = [[YOU,-26, HE,8],[YOU,-24, CUTS,2],[KNEE,-22, CUTS,0],[LIES,-26, BENT,0],[LIES,-26, LOOKS,3], null], INK = { h: W[3], m: W[2], k: W[4], s: W[5], e: W[1], w: B[5], v: B[3], u: V[2], d: N[0], x: S[2], n: N[0], o: N[3], c: S[2], q: S[1] };
  function lettered(a, x, y, im) { a.forEach(function (r, j) { for (var i = 0; i < r.length; i++) if (INK[r[i]]) R.Pix.fill(im, x + i, y + j, 1, 1, INK[r[i]]); }); }
  function scenes(q, n) {                                                     // 64 x 26, the feet at 25
    var im = R.Pix.make(64, 28), i, a, d = im.d; if (!q) return null; lettered(q[0], q[1] + 32, 26 - q[0].length, im); lettered(q[2], q[3] + 32, 26 - q[2].length, im);
    for (i = 0; i < 8; i++) { if (n < 2) R.Pix.fill(im, q[1] + 39 + i, 19 - (i * (n ? 1 : 0.8) | 0), 1, 2, S[2]); if (n === 0) R.Pix.fill(im, 40 - i, 15 - i * 0.6 | 0, 1, 2, S[2]); else if (n < 3) R.Pix.fill(im, q[3] + 32 - i, 9 - (i >> 1), 1, 2, S[2]); } if (n > 2) R.Pix.fill(im, 24, 25, 9, 1, S[2]);
    a = d.slice(); for (i = 64; i < d.length - 64; i++) if (!a[i] && (a[i - 1] || a[i + 1] || a[i - 64] || a[i + 64])) d[i] = N[1]; return R.Pix.toCanvas(im);
  }
  // the chairs on the other ceiling. They stand with their backs to us
  var CHAIR = rows('.cccccccc./ccqqqqqqcc/cqooooooqc/cqooooooqc/cqooooooqc/ccqqqqqqcc/.c......c./.c......c./cccccccccc/qqqqqqqqqq/.c......c./.c......c./.c......c./.c......c./.c......c.'), GUEST = rows('....cccc..../...cooooc.../..coooooo.../..coooooon../..coooooon../...ooooon.../..coooooon../.cooooooonn./.cooooooonn./.cooooooonn.'), SEATS = [-66, 66, -33, 33, 0];
  function seat(who) { var im = R.Pix.make(12, 24); if (who) lettered(GUEST, 0, 0, im); lettered(CHAIR, 1, 9, im); return R.Pix.toCanvas(im); }
  function audience(g, n, cx, y) { for (var i = 0; i < 5; i++) g.drawImage(A.seat[n === 5 ? i > 3 ? 1 : 0 : i < n ? 1 : 0], half(90 + SEATS[i] - cx * 0.6) - 6, y); }

  // ------------------------------------------------------------------------------------------------ the two in the floor: actors of our own, in three cold tones
  function cold(you) {
    var m = new Uint8Array(256), i; for (i = 0; i < 256; i++) m[i] = i;
    if (you) [B[1], B[2], B[3], S[3], S[4], S[5]].forEach(function (c) { m[c] = S[2]; });
    (you ? [[W[0], N[0]], [W[1], N[2]], [W[2], N[3]], [W[3], S[2]], [W[4], S[3]], [W[5], S[3]], [Q.stone[2], N[2]], [Q.stone[3], N[3]]] : [[B[0], N[1]], [G[0], N[0]], [G[1], S[1]], [G[2], S[2]], [G[5], S[4]], [N[0], N[0]], [N[1], N[0]], [B[1], S[1]], [B[2], S[2]], [B[3], S[3]], [B[4], S[4]], [B[5], S[5]], [V[1], N[0]], [V[2], S[1]], [V[3], N[3]], [G[3], S[3]], [G[4], S[3]], [S[1], N[0]], [S[3], S[4]], [S[5], S[5]],
      [W[0], N[0]], [W[1], N[0]], [W[2], N[1]], [W[3], S[1]], [W[4], S[2]], [W[5], S[3]], [Q.stone[2], N[1]], [Q.stone[3], S[1]]]).forEach(function (p) { m[p[0]] = p[1]; }); return m;
  }
  function ghost(who, x, flip) { return { who: who, clip: '', def: null, x: x, y: 0, flip: flip, t: 0, f0: 0, f1: 0, seg: 0, rate: 1, pre: 0, white: 0, hurt: 0, alpha: 1, vx: 0, mask: null, map7: null, wrong: 0, turn: 0 }; }
  function real(t) { return R.Engine && R.Engine.real > 0 ? R.Engine.real : t; }          // the floor keeps real time: it goes on while you think
  // The last seconds of him, for the one who is late
  var PAST = [], LATE = 0.5, H = 64, head = 0; (function () { for (var i = 0; i < H; i++) PAST.push({ at: -9, clip: '', def: null, f0: 0, f1: 0, seg: 0, t: 0, pre: 0, rate: 1, flip: true, hidden: false }); })();
  function same(q, a) { q.clip = a.clip; q.def = a.def; q.f0 = a.f0; q.f1 = a.f1; q.seg = a.seg; q.t = a.t; q.pre = a.pre; q.rate = a.rate; q.flip = a.flip; q.hidden = a.hidden || a.y > 20; }
  function note(a, now) { var q = PAST[head]; if (now < q.at) for (var i = 0; i < H; i++) PAST[i].at = -9; if (now - q.at < 0.014) return; head = (head + 1) % H; q = PAST[head]; q.at = now; same(q, a); }
  function past(now) { var i, q, b = PAST[head]; for (i = 0; i < H; i++) { q = PAST[(head - i + H) % H]; if (q.at < 0) break; b = q; if (now - q.at >= LATE) break; } return b; }
  function knows(o) { var c = o.karma; return !c || !c.found ? 0 : c.lying ? 2 : 1; }      // 0 you do not know, 1 he means it, 2 he lies. Nothing else in here may read o.karma
  var NEAR = 0.9;
  function lie(a, clip) { if (a.clip !== clip) { a.clip = clip; a.def = R.Art.anim(a.who, clip); a.t = 0; a.f0 = 0; a.f1 = a.def.n - 1; a.seg = a.pre = 0; } }
  function show(g, a, src, now, cx, map) {                                    // glued below his feet: a leap up there is no leap down here
    if (!R.Art.live7 || !a.def || a.hidden) return; if (a.map7 !== map) { a.map7 = map; if (a.rig7) a.rig7.mode = ''; } a.x = src.x + (a.near || 0); R.Art.live7(g, a, a.x - cx, 0, now, 0);
  }
  function host(g, now, cx, o, map) {
    var a = A.V, r = A.r, w = knows(o), q, clap; note(r, now); if (r.who && r.who !== 'k10' && r.who !== a.who) return;
    if (w === 2) { lie(a, 'truth10'); a.flip = r.flip; a.hidden = false; a.wrong = 0; }
    else if (a.clip === 'truth10' || a.clip === 'back10' && now >= A.since && now - A.since < 0.14) { if (a.clip === 'truth10') A.since = now; lie(a, 'back10'); a.flip = r.flip; }      // he closes his eyes and lowers it before he goes on
    else { q = w || A.first || A.wrong || (clap = r.clip === 'clap10') ? r : past(now); same(a, q.hidden || !q.def ? r : q); a.hidden = r.hidden || r.y > 20; a.wrong = w ? 3 : A.wrong; if (w || A.first && q === r) a.t += LATE * 1000 * (r.rate || 0); else if (clap) a.t = M.max(0, a.t - 120); }      // found: the floor is ahead of him by as much as it was behind. Unfound it applauds with him, a beat off, and never with the sword of half a second ago in its hand: that is so whether he lies or not
    if (r.clip !== 'host10') A.bows = now; a.near = now - A.bows > NEAR && !r.hidden ? A.p.x < r.x ? -13 : 13 : 0;      // one step, all at once
    if (w === 1) map = null;                                                  // and he has his own colours down there, he alone: it is told at a glance
    q = R.Art.way7 && R.Art.way7.below; if (q && q.r) { told(a, q.r, q, now, r); w = 0; }
    if (R.Art.anim(a.who, a.clip)) show(g, a, r, w === 2 || a.clip === 'back10' ? M.floor(now * 15) / 15 : now, cx, map);
  }
  // For a killing blow (R.Kill10) the two below can be told what to do: way7.below = { p: clip, r: clip, at: 0 }. Nobody chooses anything then
  function told(a, clip, w, now, src) { if (!w.at) w.at = now; lie(a, clip); a.t = (now - w.at) * 1000; a.flip = src.flip; a.hidden = false; a.wrong = 0; }
  function you(g, now, cx, o, map) {
    var a = A.P, p = A.p, w = knows(o), b = R.Art.way7 && R.Art.way7.below; same(a, p); if (b && b.p) told(a, b.p, b, now, p); if (now - A.look > 0.07 || now < A.look) { A.look = now; a.turn = cl(a.turn + (w ? 0.34 : -0.34)); if (a.turn > 0.98) a.turn = 1; }      // you look round in three drawings
    if (R.Art.anim(a.who, a.clip)) show(g, a, p, now, cx, map);
  }
  // the chandelier after a heavy blow: one pixel to the side and back, six times, slower and slower
  var HEAVY = { launch: 1, tumble: 1, stagger: 1, slam: 1, slamwall: 1, death: 1, sink: 1 }, SWAY = [1, 1, 0, -1, -1, 0, 1, 1, 0, 0, -1, -1, 0, 0, 1, 0, 0, -1];
  function sway(now) { var h = HEAVY[A.r.clip] || HEAVY[A.p.clip]; if (h && !A.heavy) A.rung = now; A.heavy = h; h = M.floor((now - A.rung) * 9); return h >= 0 && h < SWAY.length ? SWAY[h] : 0; }

  var steps = [
    function* () { if (R.Art.you10) R.Art.you10(); A = { n: 0, t: -1, still: 0, wrong: 0, looks: 0, seen: -9, at: -9, since: -9, look: 0, rung: -9, bows: 0, heavy: 0, p: { x: 58, flip: false, hidden: false }, r: { x: 122, flip: true, hidden: false }, room: [], P: ghost('ash10', 58, false), V: ghost('k10', 122, true), map: cold(0), me: cold(1) }; yield; A.day = yield* room(DAY, 0, 0, 0, 0); },
    function* () { A.room[0] = yield* room(NIGHT, 0, 0, 0, 0); }, function* () { A.room[1] = yield* room(NIGHT, 1, 0, 0, 0); }, function* () { A.room[2] = yield* room(NIGHT, 1, 0, 0, 1); }, function* () { A.room[3] = yield* room(NIGHT, 1, 1, 0, 1); }, function* () { A.room[4] = yield* room(NIGHT, 1, 1, 1, 1); },
    function () { A.lamp = [lustre(DAY, 1), lustre(NIGHT, 1), lustre(NIGHT), lustre(DAY)]; }, function* () { A.top = [yield* ceiling(DAY)]; A.top[1] = yield* ceiling(NIGHT); }, function* () { A.scene = []; for (var i = 0; i < 6; i++) { A.scene[i] = scenes(SCENE[i], i); yield; } A.seat = [seat(0), seat(1)]; }
  ];
  function build() { Z.all(steps); }
  function state(k) { return k >= 0.9 ? 5 : k >= 0.6 ? 4 : k >= 0.45 ? 3 : k >= 0.3 ? 2 : k >= 0.1 ? 1 : 0; }

  function back(g, t, cx, fy, o) {
    var k = cl(o.k || 0), n = state(k), now = real(t), hz = fy + HZ, bot = o.bottom || fy + 44, up, down, x, i, s, st = A.st;
    if (R.Art.signs10) R.Art.signs10(o.karma && o.karma.signs || null, o.karma && o.karma.sign || null, now);      // the small things about him: body7_10.js draws them, on him
    if (st && st.act === 10) { A.p = st.p; A.r = st.r; }                       // the two as they are now, not as they were a frame ago
    A.still = t === A.t ? A.still + 1 : 0; A.t = t;
    if (A.looks - A.seen > 1 || A.still > 2 || now - A.at > 0.3 || now < A.at || n < A.n) { A.n = n; A.wrong = (o.blows || 0) % 3; }      // the picture was away, or the whole world stood still in a heavy blow
    A.seen = A.looks; A.at = now; n = A.n;
    i = R.Art.step7(o); if (i && R.Art.more10) {
      s = R.Lens7 && R.Lens7.state && R.Lens7.state().sw || 180; s = (bot - fy) * M.min(1, s / 180); s = s >= 54 ? 1 : s >= 41 ? 0.75 : 0.5;
      R.Art.more10(g, i, { A: A, cx: cx, fy: fy, hz: hz, bot: bot, now: now, n: (o.blows || 0) % 5, k: k, turn: R.Art.turn7(o), shown: o.karma && o.karma.shown, sway: sway(now) }); A.first = i === 2 || i === 3;
      g.save(); g.beginPath(); g.rect(0, fy + 1, 180, bot); g.clip(); g.translate(0, fy + 1); g.scale(1, -s); you(g, now, cx, o, i === 2 || i === 3 ? A.me : null); host(g, now, cx, o, i === 2 || i === 3 ? A.map : null); g.restore(); return;
    }
    A.first = false; if (o.karma) n = M.min(n, 1);
    up = n === 5 ? A.room[4] : A.day; down = n === 5 ? A.day : A.room[n]; g.imageSmoothingEnabled = false;
    x = half(up.ox / 2 - cx * PX); g.fillStyle = hex[n === 5 ? NIGHT.hi : DAY.hi]; g.fillRect(0, 0, 180, hz); g.drawImage(up.cv, x, hz + TOP, up.w / 2, up.h / 2);
    if (hz > -TOP) { i = A.top[n === 5 ? 1 : 0]; g.drawImage(i.cv, x, hz + UP, i.w / 2, i.h / 2); if (A.scene[n]) g.drawImage(A.scene[n], half(90 - cx * PX) - 32, hz + OM + 1); }
    i = A.lamp[n === 5 ? 1 : 0]; g.drawImage(i.cv, half(i.ox / 2 - cx * 0.6) + sway(now), half(hz - 80 - 12) + i.oy / 2, i.w / 2, i.h / 2);
    i = R.Art.turn7(o); if (i) { g.globalAlpha = 0.42; g.fillStyle = hex[NIGHT.wall]; s = M.round(180 * i); g.fillRect(180 - s, 0, s, hz); g.globalAlpha = 1; }      // the turn: evening, all at once, from one side to the other
    g.save(); g.beginPath(); g.rect(0, hz, 180, bot - hz); g.clip(); g.translate(0, hz); g.scale(1, -1); g.drawImage(down.cv, x, TOP, down.w / 2, down.h / 2);
    if (bot - hz > 80) { i = A.lamp[n === 5 ? 3 : 2]; g.drawImage(i.cv, half(i.ox / 2 - cx * 0.6), -92 + i.oy / 2, i.w / 2, i.h / 2); } g.restore();
    if (bot - hz > 104) { g.fillStyle = hex[n === 5 ? DAY.hi : NIGHT.hi]; if (bot - hz > 131) g.fillRect(0, hz + 131, 180, bot); audience(g, n, cx, hz + 116); }
    g.fillStyle = hex[n === 5 ? B[2] : N[0]]; g.fillRect(0, hz, 180, 1);
    for (i = 0; i < LINE.length; i++) { s = LINE[i]; x = half(90 + (s[0] - cx) * (1 + s[1] / 60)); g.fillStyle = hex[n === 5 ? B[5] : S[1]]; g.fillRect(x, fy + s[1], s[2], 1); }
    s = R.Lens7 && R.Lens7.state && R.Lens7.state().sw || 180; s = (bot - fy) * M.min(1, s / 180); s = s >= 54 ? 1 : s >= 41 ? 0.75 : 0.5;      // the nearer the camera, the flatter the floor: he stays whole
    g.save(); g.beginPath(); g.rect(0, fy + 1, 180, bot); g.clip(); g.translate(0, fy + 1); g.scale(1, -s);
    you(g, now, cx, o, n === 5 ? null : A.me); host(g, now, cx, o, n === 5 ? null : A.map);
    g.restore();
  }
  var LINE = [[-76, 5, 30], [160, 5, 34], [168, 21, 22]];         // the polish: a few long lights that lie on it
  function front() {}

  R.Art.kit10 = { box: box, two: two, arch: arch, lettered: lettered, scenes: scenes, SCENE: SCENE, audience: audience, DAY: DAY, NIGHT: NIGHT, HZ: HZ, TOP: TOP, PX: PX, YOU: YOU, HE: HE };
  R.Art.PLACE7[10] = { pals: [PAL], build: build, back: back, front: front, steps: steps.concat(function* () { if (R.Art.build10) yield* R.Art.build10(); }) };
  R.Art.LOOK7[10] = function (q, t, cx, fy, o, st) {
    if (A) { A.looks++; if (st && st.p) A.st = st; }
    q.pal = PAL; q.amb = [1.18, 1.18, 1.18]; q.body = [1.12, 1.12, 1.12]; q.sky = [0.1, 0.1, 0.1]; q.ray = null; q.fog = 0; q.con = 1; q.sat = 1;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
