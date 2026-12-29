// SHOW ME MY RIVAL - the seventh fight, place 7: THE LATE MIRROR (ART7.md). It went well without you.
//
// A bare, dark green hall. Six tall mirrors hang in it (ROOM), and none of them shows it: each holds a warm room by day, drawn
// like a small screen of an old game, and in the room the one with your hood, who never took up the sword. A room has three
// pictures: the life (LIFE), the one who has come to the glass (visit()), and the drawn curtain. The great one ends otherwise:
// nobody, and a door that stands open.
// o.k moves them on, one picture at a time (ORDER), and only behind a cut, never while somebody looks (turn()).
// Between them hang two plain dark ones (DARK): there o.reflect shows the player as he was a moment ago.
// The great one lays a table, and the table does not stop at the glass: the near end of it stands in the hall, with a plate and a
// chair, for you (outside()). When he has seen you the table is gone; at the end the chair is gone as well.
// There is no ceiling: over the six hang more of them, row over row, each farther off (UP); from the top a row at a time is curtained.
// One frame up there is golden and has nothing in it (OWN). At the end it has: this hall, and the two of you.
// The floor is polished: under the slabs the rooms hang upside down in it (DEEP).
// The daylight falls out of the glass and lies on the floor as slanted shapes; the light of a window lies in it.
//
// How it is drawn: flat shapes with hard edges, colours of PAL only, nothing thinner than a unit. Heads are set pixel by pixel.
(function (R) {
  'use strict';
  var M = Math, sin = M.sin, abs = M.abs, min = M.min, max = M.max, floor = M.floor;
  var Z = R.Art.paint7, Q = R.Pal.R7, cl = Z.cl, half = Z.half, hex = R.Pal.hex;
  var EYE = 56, WP = 0.6, WY = -22, RH = 76, A = null;                            // WY: where the wall meets the floor; RH: how tall a glass is

  // ------------------------------------------------------------------------------------------------ the colours: nothing else is used
  var INK = Q.night[0], T0 = Q.teal[0], P0 = Q.patina[0], P1 = Q.patina[1], P2 = Q.patina[2], P3 = Q.patina[3];      // the hall
  var W1 = Q.wood[1], W2 = Q.wood[2], W3 = Q.wood[3], W4 = Q.wood[4], W5 = Q.wood[5], Z2 = Q.bronze[2], Z3 = Q.bronze[3], Z4 = Q.bronze[4], G3 = Q.gold[3], G5 = Q.gold[5], B3 = Q.bone[3], B4 = Q.bone[4];      // the rooms
  var PAL = [INK, T0, P0, P1, P2, P3, W1, W2, W3, W4, W5, Z2, Z3, Z4, G3, G5, B3, B4, Q.steel[1], Q.steel[2], Q.steel[3], Q.steel[4], Q.steel[5], Q.night[4], Q.cloth[2], Q.cloth[3], Q.violet[3]];

  // ------------------------------------------------------------------------------------------------ the brushes: units in, fine pixels out
  function sheet(x0, y0, x1, y1) { return Z.lay(0, y0, y1, x0, x1); }
  function P(l, q, c, x, y) { Z.poly(l, q.map(function (v, i) { return (v + (i & 1 ? y || 0 : x || 0)) * 2; }), c); }
  function box(l, x, y, w, h, c) { Z.box(l, x * 2, y * 2, w * 2, h * 2, c); }
  function rod(l, x0, y0, x1, y1, w, c) { Z.line(l, x0 * 2, y0 * 2, x1 * 2, y1 * 2, w * 2, w * 2, c); }
  function oval(l, x, y, rx, ry, c) { Z.disc(l, x * 2, y * 2, rx * 2, c, ry * 2); }
  function sp(g, l, x, y) { g.drawImage(l.cv, half(x + l.ox / 2), half(y + l.oy / 2), l.w / 2, l.h / 2); }
  function done(l) { return Z.done(l, 0); }
  // While blades move the day in the rooms goes down two tones, one after the other: every picture that is lit exists three times
  var DOWN = new Uint8Array(256); (function () { var i, q = [G5, Z4, Z4, Z3, Z3, Z2, Z2, W2, B4, B3, B3, W4, W5, W4, W4, W3, W3, W2, W2, W1, G3, Z3, P3, P2, P2, P1, P1, P0]; for (i = 0; i < 256; i++) DOWN[i] = i; for (i = 0; i < q.length; i += 2) DOWN[q[i]] = q[i + 1]; })();
  var DEEP = new Uint8Array(256); [[G5, Z3], [Z4, W2], [Z3, W1], [Z2, W1], [W1, INK], [W2, W1], [W3, W1], [W4, W1], [W5, Z2], [B4, Z2], [B3, W2], [G3, Z2], [P2, P0], [P1, T0]].forEach(function (p) { DEEP[p[0]] = p[1]; });
  function* lit(l, floor) {
    var o = [], i, k, d = l.img.d, m; if (floor) { m = R.Pix.make(l.w, l.h); for (i = 0; i < d.length; i++) m.d[i] = DEEP[d[i]]; o[3] = done({ p: l.p, ox: l.ox, oy: l.oy, w: l.w, h: l.h, img: m, cv: null }); yield; } for (k = 0; k < 3; k++) { m = { p: l.p, ox: l.ox, oy: l.oy, w: l.w, h: l.h, img: R.Pix.make(l.w, l.h), cv: null }; m.img.d.set(d); o[k] = done(m); yield; for (i = 0; i < d.length; i++) d[i] = DOWN[d[i]]; } return o;
  }
  // pixels set by hand, one letter each
  var COL = { h: W3, m: W2, d: W2, t: W2, s: W5, k: W4, e: W1, q: W4, w: B4, v: B3, g: P2, n: P1, c: G3, o: Z3 };
  function dots(l, L, x, y) { var i, j, c; for (j = 0; j < L.length; j++) for (i = 0; i < L[j].length; i++) if ((c = L[j][i]) !== '.') box(l, x + i, y + j, 1, 1, c === 'h' && (i < 2 || L[j][i - 2] === '.') ? W4 : COL[c]); }
  // a figure is drawn on its own and set into the room with a dark line round it
  function into(l, f) {
    var t = sheet(l.ox / 2, l.oy / 2, (l.ox + l.w) / 2, (l.oy + l.h) / 2), d = t.img.d, w = t.w, h = t.h, x, y, i; f(t);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x; if (d[i]) l.img.d[i] = d[i]; else if (x > 1 && d[i - 2] || x < w - 2 && d[i + 2] || y > 1 && d[i - 2 * w] || y < h - 2 && d[i + 2 * w]) l.img.d[i] = W1; }
  }
  // a limb on a figure: its own thin shadow under it, so that an arm is seen before a coat
  function arm(t, q, w, c) { var i; for (i = 0; i + 3 < q.length; i += 2) Z.line(t, q[i] * 2, q[i + 1] * 2 + 2, q[i + 2] * 2, q[i + 3] * 2 + 2, w * 2 + 1, w * 2 + 1, function (u, v, X, Y) { return Z.get(t, X, Y) ? W2 : 0; }); for (i = 0; i + 3 < q.length; i += 2) rod(t, q[i], q[i + 1], q[i + 2], q[i + 3], w, c); oval(t, q[i], q[i + 1], 1.6, 1.6, W5); }

  // ------------------------------------------------------------------------------------------------ people
  function rows(s) { return s.split('/'); }
  var SIDE = rows('...hhhh.../..hhhhhhm./.hhhhmmmmm/.hhhmttttm/hhhmttssst/hhhmssssss/hhmmsesses/dhmmssssss/dhhmmsqqs./.ddhmsss../..dddmm...');
  var OLD = SIDE.slice(0, 7).concat(rows('dhmmswwwww/dhhmwwwww./.ddhwwww../..dddww...'));
  var NAP = SIDE.slice(0, 6).concat(rows('hhmmsddsdd/dhmmssssss/dhhmmssss./.ddhmsss../..dddmm...'));
  var KID = rows('..tttt../.tttttt./tttttttt/sssttttt/sessettt/ssssstt./.sqsst../..sss...');
  var FRONT = rows('....hhhhhh..../..hhhhhhhhhm../.hhhhhmmmhhhm./.hhhmttttmmhd./hhhmttttttmmhd/hhmttssssttmhd/hhmssssssskmhd/hhmssessekkmhd/hhmssessekkmhd/dhmsssssskkmhd/dhmmssqqskkmhd/.dhhmssskkmhd./..dhhmmmmmdd../....dddddd....');
  var BEARD = FRONT.slice(0, 9).concat(rows('dhmsswwwwkkmhd/dhmwwwqqwwvmhd/.dhwwwwwwvmhd./..dhwwwwvvdd../....dwwvdd....'));
  function flip(L) { return L.map(function (s) { return s.split('').reverse().join(''); }); }
  // his coat: straight from the shoulder to the hem, lit on the left
  function coat(t, x, y, h, w) {
    P(t, [-4, -h, 3, -h, 4.5, -h * 0.6, w * 0.5 + 0.5, 0, -w * 0.5 - 0.5, 0, -5, -h * 0.6], W3, x, y); P(t, [-4, -h, -1, -h, -2.5, 0, -w * 0.5 - 0.5, 0, -5, -h * 0.6], W4, x, y); P(t, [2, -h, 3, -h, 4.5, -h * 0.6, w * 0.5 + 0.5, 0, 2.5, 0], W2, x, y);
  }
  function feet(t, x, y) { box(t, x - 4, y, 4, 2, W1); box(t, x + 1, y, 4, 2, W1); }

  // ------------------------------------------------------------------------------------------------ the rooms: a wall, a floor, a window, its light on the boards
  function room(w, a) {
    var l = sheet(0, 0, w, RH), i; box(l, 0, 0, w, 55, Z4); if (a !== null) P(l, [w * a, 0, w, 0, w, 55, w * a + 14, 55], Z3); box(l, 0, 53, w, 2, Z2); box(l, 0, 55, w, 21, W3); box(l, 0, 63, w, 1, W2); return l;
  }
  function win(l, x, y, w, h, green) {
    function hill(X, Y) { return Y < (y + h) * 2 && X >= x * 2 && X < (x + w) * 2 ? P2 : 0; }
    box(l, x - 2, y - 2, w + 4, h + 4, W3); box(l, x, y, w, h, G5); if (green) { oval(l, x + w * 0.3, y + h + 1, w * 0.45, 5, hill); oval(l, x + w * 0.9, y + h + 1, w * 0.4, 7, hill); }
    box(l, x + w / 2 - 0.5, y, 1, h, W3); box(l, x, y + floor(h * 0.45), w, 1, W3); box(l, x - 3, y + h, w + 6, 2, W4); box(l, x - 3, y + h + 2, w + 6, 1, Z3);
  }
  function day(l, x, y, w) { P(l, [x, y, x + w, y, x + w + 7, y + 11, x + 7, y + 11], Z4); P(l, [x + w / 2 - 0.5, y, x + w / 2 + 0.5, y, x + w / 2 + 7.5, y + 11, x + w / 2 + 6.5, y + 11], W3); }
  function plant(l, x, y) { rod(l, x, y - 2, x - 3, y - 7, 2, P1); rod(l, x, y - 2, x + 3, y - 8, 2, P1); rod(l, x, y - 2, x, y - 10, 2, P2); P(l, [x - 3, y - 3, x + 3, y - 3, x + 2, y + 1, x - 2, y + 1], W3); }
  function chair(t, x, y, d) { box(t, x - 5, y - 10, 10, 2, W3); box(t, x - 5, y - 10, 10, 1, W4); box(t, x - 5, y - 8, 1.5, 8, W2); box(t, x + 3.5, y - 8, 1.5, 8, W2); box(t, x + (d > 0 ? 3.5 : -5), y - 24, 1.5, 15, W3); }
  function cup(l, x, y) { box(l, x, y - 3, 3, 3, B4); box(l, x + 2, y - 3, 1, 3, B3); }
  function plate(l, x, y) { oval(l, x, y, 4, 1.5, B4); box(l, x - 3, y + 1, 6, 1, B3); }
  function can(l, x, y) { box(l, x, y, 6, 5, P2); box(l, x + 4, y, 2, 5, P1); rod(l, x + 6, y + 3, x + 9.5, y, 1, P2); rod(l, x + 1, y - 2, x + 5, y - 2, 1, P1); }
var CAT = rows('.........c...c/.........cc.cc/..cccccc.ccccc/.ccccccccceece/.cccccccccccvc/occccccccccccc/oocccccccoooo./.oooooooooo...');
  function cat(l, x, y) { dots(l, CAT, x - 7, y - 4); }

  // 0: a chair by the window, and nobody in it; a coat over its back
  function empty() {
    var l = room(44, 0.6); win(l, 7, 9, 15, 24, 1); day(l, 9, 60, 15); cup(l, 17, 33);
    into(l, function (t) { chair(t, 31, 71, 1); P(t, [32, 44, 38, 44, 40, 50, 40, 64, 36, 62, 32, 65, 31, 52], W3); P(t, [32, 44, 35, 44, 34, 64, 32, 65, 31, 52], W4); P(t, [31, 44, 33, 41, 38, 42, 39, 47, 35, 49], W4); P(t, [35, 45, 39, 44, 39, 48, 35, 49], W2); });
    return l;
  }
  // 1: old, and his plant is doing well
  function old() {
    var l = room(44, 0.62); win(l, 24, 10, 14, 22, 0); day(l, 18, 60, 14); plant(l, 31, 31); 
    into(l, function (t) { feet(t, 14, 69); coat(t, 14, 69, 21, 13); dots(t, OLD, 10, 37); can(t, 23, 43); arm(t, [13, 50, 18, 52, 23, 47], 3.4, W4); }); return l;
  }
  // 2: a table for two. It runs out of the glass
  function door(l, x) { box(l, x - 1.5, 15, 17, 40, W2); box(l, x, 17, 14, 38, W3); box(l, x + 2, 20, 10, 13, W2); box(l, x + 2, 37, 10, 14, W2); box(l, x + 11, 34, 2, 2, G3); }
  function supper(k) {
    var l = room(54, null); if (k !== 2) P(l, [38, 0, 54, 0, 54, 53, 44, 53], Z3); win(l, 6, 8, 15, 23, 1);
    if (k === 2) { box(l, 34.5, 13, 19, 42, W2); box(l, 36, 15, 16, 40, G5); oval(l, 44, 55, 11, 7, P2); box(l, 34.5, 15, 1.5, 40, W2); box(l, 52, 13, 2, 42, Z4); box(l, 20, 55, 34, 8, W3); box(l, 0, 63, 54, 1, W2); P(l, [30, 14, 36, 15, 36, 55, 30, 59], W3); P(l, [31, 20, 34.5, 20.5, 34.5, 34, 31, 34.5], W2); P(l, [36, 55, 52, 55, 40, 76, 14, 76], G5); return l; }
    door(l, 36); if (k) { day(l, 9, 60, 15); return l; }
    into(l, function (t) { coat(t, 24, 66, 18, 12); dots(t, SIDE, 20, 37); });
    P(l, [15, 58, 39, 58, 43, 76, 11, 76], B4); P(l, [36.5, 58, 39, 58, 43, 76, 39.5, 76], B3); box(l, 15, 57, 24, 1, W2);
    into(l, function (t) { plate(t, 33, 61); }); into(l, function (t) { arm(t, [24, 51, 28, 56, 31, 59], 3.4, W4); }); into(l, function (t) { oval(t, 22, 65, 4, 2.4, G3); box(t, 19, 66, 6, 1.5, Z3); });
    return l;
  }
  // 3: asleep, the cat as well
  function asleep() {
    var l = room(44, 0.55); win(l, 7, 9, 13, 20, 0); day(l, 5, 60, 13);
    into(l, function (t) {                                                 // a deep green chair
      P(t, [21, 40, 24, 36, 36, 36, 39, 40, 40, 70, 20, 70], P1); P(t, [21, 40, 24, 36, 28, 36, 26, 60, 20, 60], P2); box(t, 21, 70, 3, 3, W2); box(t, 36, 70, 3, 3, W2);
      P(t, [24, 50, 33, 50, 34, 62, 22, 62], W3); P(t, [24, 50, 27, 50, 25, 62, 22, 62], W4); P(t, [14, 58, 30, 58, 30, 64, 15, 64], W3); box(t, 14, 58, 15, 1.5, W4); P(t, [13, 60, 18, 60, 17, 71, 13, 71], W3); box(t, 10, 71, 7, 2, W1); 
      P(t, [31, 54, 39, 54, 40, 70, 31, 70], P1); box(t, 31, 54, 8, 2, P2);
    }); into(l, function (t) { dots(t, flip(NAP), 22, 40); }); into(l, function (t) { cat(t, 20, 56); }); return l;
  }
  // 4: how to tie a scarf
  function scarf() {
    var l = room(44, 0.7); win(l, 15, 8, 14, 20, 1); day(l, 17, 58, 14);
    into(l, function (t) { box(t, 30, 67, 3, 5, W2); box(t, 34, 67, 3, 5, W2); P(t, [30, 55, 36, 55, 39, 68, 28, 68], P1); P(t, [30, 55, 33, 55, 32, 68, 28, 68], P2); dots(t, KID, 29, 46); box(t, 29, 54, 8, 2, B4); box(t, 30, 56, 2, 6, B4); box(t, 35, 54, 2, 2, B3); });
    into(l, function (t) { P(t, [8, 49, 16, 49, 18, 58, 22, 61, 22, 72, 17, 72, 16, 66, 11, 72, 3, 72, 5, 60], W3); P(t, [8, 49, 12, 49, 10, 60, 8, 72, 3, 72, 5, 60], W4); box(t, 17, 70, 7, 2, W1); dots(t, SIDE, 8, 39); arm(t, [14, 53, 20, 58, 28, 56], 3.4, W4); }); return l;
  }
  // 5: washing, late in the day
  function washing() {
    var l = sheet(0, 0, 44, RH), i; box(l, 0, 0, 44, RH, G5); box(l, 0, 0, 44, 14, Z4); oval(l, 4, 46, 16, 14, P2); oval(l, 38, 48, 18, 18, P2); box(l, 0, 50, 44, 26, P2); P(l, [0, 58, 44, 54, 44, 76, 0, 76], P1); 
    into(l, function (t) { box(t, 0, 22, 44, 1, W2); P(t, [0, 23, 13, 23, 13.5, 56, 0, 58], B4); P(t, [8, 23, 13, 23, 13.5, 56, 9, 57], B3); }); into(l, function (t) { P(t, [30, 23, 44, 23, 44, 57, 29.5, 55], B4); P(t, [38, 23, 44, 23, 44, 57, 39, 56], B3); });
    for (i = 0; i < 4; i++) box(l, [2, 10, 31, 41][i], 20, 1, 4, W2);
    into(l, function (t) { feet(t, 21, 70); coat(t, 21, 70, 22, 13); dots(t, SIDE, 16, 38); arm(t, [23, 51, 30, 44, 31, 34], 3.4, W4); }); return l;
  }
  // and then they have noticed: nearer, in front of the same room, what they held still in their hands
  function visit(i, cx, L, y) {
    var l = [empty, old, supper, asleep, scarf, washing][i], n = i === 2 ? supper(1) : BARE[i](), s = L[0].length / 2;
    into(n, function (t) {
      P(t, [cx - 6, y + 12, cx + 6, y + 12, cx + 12, y + 17, cx + 15, 76, cx - 15, 76, cx - 12, y + 17], W3); P(t, [cx - 6, y + 12, cx - 2, y + 12, cx - 7, y + 24, cx - 8, 76, cx - 15, 76, cx - 12, y + 17], W4); P(t, [cx + 6, y + 12, cx + 12, y + 17, cx + 15, 76, cx + 9, 76, cx + 8, y + 24], W2);
      dots(t, L, cx - s, y);
    }); return n;
  }
  function hands(n, cx, y, f) { into(n, function (t) { rod(t, cx - 11, y - 8, cx - 5, y, 4.4, W4); rod(t, cx + 11, y - 8, cx + 5, y, 4.4, W3); oval(t, cx - 4, y + 0.5, 2, 2, W5); oval(t, cx + 4, y + 0.5, 2, 2, W5); }); into(n, f); }
  var BARE = [function () { return empty(); }, function () { var l = room(44, 0.62); win(l, 24, 10, 14, 22, 0); plant(l, 31, 31); return l; }, null, function () { var l = room(44, 0.55); win(l, 7, 9, 13, 20, 0); return l; }, function () { var l = room(44, 0.7); win(l, 15, 8, 14, 20, 1); return l; },
    function () { var l = sheet(0, 0, 44, RH); box(l, 0, 0, 44, RH, G5); box(l, 0, 0, 44, 14, Z4); oval(l, 4, 46, 16, 14, P2); oval(l, 38, 48, 18, 18, P2); box(l, 0, 50, 44, 26, P2); into(l, function (t) { box(t, 0, 22, 44, 1, W2); P(t, [0, 23, 11, 23, 11.5, 60, 0, 62], B4); P(t, [7, 23, 11, 23, 11.5, 60, 8, 61], B3); }); return l; }];
  var VISIT = [
    function () { return visit(0, 20, FRONT, 27); },
    function () { var n = visit(1, 20, BEARD, 28); hands(n, 20, 62, function (t) { can(t, 17, 58); }); return n; },
    function () { var n = visit(2, 27, FRONT, 26); hands(n, 27, 60, function (t) { oval(t, 27, 59, 6.5, 2.2, B4); box(t, 23, 60.5, 8, 1, B3); }); return n; },
    function () { var n = visit(3, 22, FRONT, 28); hands(n, 22, 62, function (t) { cat(t, 21, 60); }); return n; },
    function () { var n = visit(4, 18, FRONT, 26); into(n, function (t) { P(t, [31, 58, 40, 58, 43, 76, 28, 76], P1); P(t, [31, 58, 34, 58, 32, 76, 28, 76], P2); dots(t, rows('...tttt.../..tttttt../.tttttttt./.ttttttttt/.tssssssst/.ssessess./.ssessess./.ssssssss./..ssqqss../...ssss...'), 30, 46); box(t, 31, 56, 9, 2.5, B4); box(t, 33, 58, 2, 8, B4); }); return n; },
    function () { var n = visit(5, 24, FRONT, 27); hands(n, 24, 61, function (t) { P(t, [17, 58, 31, 58, 32, 70, 16, 70], B4); P(t, [27, 58, 31, 58, 32, 70, 28, 70], B3); }); return n; }];
  function* curtain() {                                                     // drawn, with the day in the slit where the halves meet
    var l = sheet(0, 0, 44, RH), i; box(l, 0, 0, 44, RH, W2); for (i = 0; i < 6; i++) { box(l, [1, 8, 15, 24, 31, 38][i], 4, 2, RH, Z2); box(l, [5, 12, 19, 28, 35, 42][i], 4, 2, RH, W1); }
    box(l, 21.5, 4, 1, RH, G5); box(l, 0, 0, 44, 3, W3); box(l, 0, 3, 44, 1, W1); return yield* lit(l, 1);
  }
  var LIFE = [empty, old, function () { return supper(0); }, asleep, scarf, washing];
  // what lies on the glass: two strokes in a corner
  function* glint(w) { var l = sheet(0, 0, w, RH); P(l, [w - 11, 0, w - 8, 0, w, 8, w, 11], G5); P(l, [w - 5, 0, w - 4, 0, w, 4, w, 5], G5); return yield* lit(l); }

  // ------------------------------------------------------------------------------------------------ the hall
  var ROOM = [{ x: 279, w: 22, y: -120 }, { x: -11, w: 22, y: -121 }, { x: 78, w: 27, y: -126 }, { x: 141, w: 22, y: -119 }, { x: 227, w: 22, y: -122 }, { x: -64, w: 22, y: -119 }], DARK = [31, 184], DW = 11, DT = -113, DH = 64, RS = 0.62;      // y: top of the glass
  // which mirror moves on, blow by blow: first they come to the glass one after another, then the curtains, and the great one last
  var ORDER = [3, 1, 4, 0, 5, 2, 3, 1, 4, 0, 5, 2], LAST = 0.88;
  function* wall() {                                                        // flat, with a dark foot; plain frames: one light line and one dark
    var l = sheet(-94, -144, 306, WY), i; box(l, -94, -144, 400, 122, P0); box(l, -94, -36, 400, 14, T0); box(l, -94, -37, 400, 1, P1);
    function frame(x, y, w, h) { box(l, x - w + 1, y + 2, w * 2 + 4, h + 3, T0); box(l, x - w - 2, y - 2, w * 2 + 4, h + 4, INK); box(l, x - w - 1, y - 1, w * 2 + 2, h + 2, P3); box(l, x + w, y, 1, h + 1, P1); box(l, x - w, y + h, w * 2 + 1, 1, P1); box(l, x - w, y, w * 2, h, T0); }
    yield; for (i = 0; i < 6; i++) frame(ROOM[i].x, ROOM[i].y, ROOM[i].w, RH); yield; for (i = 0; i < 2; i++) frame(DARK[i], DT, DW, DH); return done(l);
  }
  function dark() { var l = sheet(-DW, 0, DW, DH); box(l, -DW, 0, DW * 2, DH, T0); P(l, [DW, 6, DW, 20, -DW, 50, -DW, 36], P0); P(l, [DW, 25, DW, 29, -DW, 59, -DW, 55], P0); return done(l); }
  function* floorL() {                                                      // a dark floor, a few wide slabs
    var m = 14 + M.ceil(152 * (1 + 46 / EYE)), l = sheet(-m, WY, 180 + m, 46), ROW = [WY, -14, -2, 16, 46]; yield* Z.run(l, function (X, Y) {
      var y = Y / 2 + 0.25, s = 1 + y / EYE, u = (X / 2 + 0.25 - 90) / s, j = 0, a; while (y > ROW[j + 1]) j++; if (y - ROW[j] < 1) return P0; a = u + (j & 1 ? 32 : 0) + 6400; a -= floor(a / 64) * 64; if (a * s < 1) return P0; return y > 24 ? INK : T0;
    }); return done(l);
  }
  // The daylight on the floor: it falls out of a mirror towards us, in three plain tones. kind 0 the glass, 1 with somebody in it, 2 a slit, 3 the open door
  var LH = 42;
  function* strip(hw, kind) {
    var W = M.ceil(hw * 5) + 6, l = sheet(-W / 2, 0, W / 2, LH); yield* Z.run(l, function (X, Y) {
      var y = Y / 2 + 0.25, s = (1 + (y + WY) / EYE) / WP, x = (X / 2 + 0.25) / s, a, c = y < 12 ? Z3 : Z2;
      if (kind === 2) return abs(x) < 0.7 + y * 0.012 ? c : undefined;
      if (kind === 3) return x > 9 && x < 25 ? (y < 26 ? Z4 : Z3) : abs(x) < hw ? (y < 12 ? Z2 : W2) : undefined;
      if (abs(x) > hw) return;
      if (kind === 1) { a = (y - 34) / 7; if (y < 29 ? abs(x) < 9.5 : a * a < 1 && abs(x) < 5.4 * M.sqrt(1 - a * a)) return y < 12 ? W2 : W1; }      // his shadow comes out to us
      if (kind === 0) { a = x / hw; if (y > 16 && y < 34 && a > -0.62 && a < 0.62 && abs(a) > 0.05) return Z3; }      // and in it the window, with its bar
      return c;
    }); return yield* lit(l);
  }
  function near() { var l = sheet(0, -310, 30, 110); box(l, 0, -310, 27, 420, INK); box(l, 25, -310, 1, 420, P1); return done(l); }      // the edge of a mirror that is close to us
  // your place: the near end of the table with a plate on it, and a chair
  function* outside(all_) {
    var l = sheet(-32, -52, 32, 0);
    if (all_) {
      box(l, -20, -30, 2, 14, W1); box(l, 18, -30, 2, 14, W1); P(l, [-16, -50, 16, -50, 21, -41, -21, -41], B4); P(l, [12, -50, 16, -50, 21, -41, 16, -41], B3); P(l, [-21, -41, 21, -41, 20, -27, 13, -29, 6, -27, -2, -29, -9, -27, -15, -29, -20, -27], B3); box(l, -21, -41, 42, 1, B4);
      box(l, -14, -40, 2, 12, W5); box(l, -1, -40, 2, 12, W5); box(l, 10, -40, 2, 12, W5); into(l, function (t) { oval(t, 0, -45, 6, 2, B4); }); into(l, function (t) { cup(t, 10, -43); });
    }
    into(l, function (t) { box(t, -8, -39, 2, 35, W3); box(t, 6, -39, 2, 35, W2); box(t, -8, -39, 1, 35, W4); box(t, -8, -39, 16, 3, W3); box(t, -8, -39, 16, 1, W4); box(t, -6, -32, 12, 3, W3); box(t, -9, -21, 18, 3, W3); box(t, -9, -21, 18, 1, W4); });
    return yield* lit(l);
  }

  // ------------------------------------------------------------------------------------------------ no ceiling
  // [y of the foot, width, height, from one to the next, how far it follows the eye, wall, frame]
  var UP = [[-150,28,42,41,0.45, P0, P3],[-205,18,27,27,0.35, P0, P2],[-243,11,17,18,0.27, T0, P1],[-269,7,10,12,0.2, T0, P1],[-285,4,5,9,0.15, INK, T0]], OWN = 90;
  var ONE = rows('..hhhh../.hhhddd./.hhdsss./.hhdsse./..hdss../.khhhd../kkhhhdd./kkhhhdds/kkhhhdds/kkhhhdd./kkhhhdd./kkhhhdd./kkhhhddd/kkhhhddd/.ee..ee.'), SIT = ONE.slice(0, 10).concat(rows('kkhhhhhh/kkhhhhhh/.....hh./.....hh./.....eee')), BACK = rows('..hhhh../.hhhhhd./.hhhhhd./.hhhhhd./..hhhd../.khhhhd./kkhhhhdd/kkhhhhdd/kkhhhhdd/kkhhhhdd/kkhhhhdd/kkhhhhdd/.ee..ee.'), BOY = rows('.tt./tttt/tsss/.ss./gggn/gggn/.g.n'), FEW = rows('.hhh./hhdss/hhdss/khhd./khhdd/khhdd/khhdd/khhdd/.e.e.');
  // what one does there. The floor of the room at 42; 28 wide
  var DOES = [
    [SIT,5,23, 14,30,11,1,W2, 22,31,1,8,W2, 13,28,4,2,B4, 20,23,5,4,G5, 22,27,1,3,G3],                 // reads
    [ONE,5,23, flip(ONE),14,23, 11,30,6,2,W5],                                                          // dances
    [ONE,6,23, BOY,14,14, 12,21,3,9,W4],                                                                // lifts a child
    [3,29,2,10,W2, 23,32,2,7,W2, 5,32,18,4,B4, 5,35,18,2,B3, ['.hhh.', 'hhsss', 'hhsss'],6,29],         // sleeps
    [ONE,4,23, 15,21,9,10,W2, 16,22,7,8,B4, 17,26,5,3,P2, 15,31,1,7,W2, 23,31,1,7,W2, 11,28,5,1,W2],    // paints
    [BACK,5,25, BACK,14,25],                                                                            // looks out with somebody
    [SIT,3,23, 12,30,13,1,W2, 23,31,1,8,W2, 14,26,9,4,B4, 14,28,9,1,B3, 16,23,1,3,G5, 20,23,1,3,G5]];   // another year
  function doing(t, q) { for (var i = 0; i < q.length;) if (q[i].length) { dots(t, q[i], q[i + 1], q[i + 2]); i += 3; } else { box(t, q[i], q[i + 1], q[i + 2], q[i + 3], q[i + 4]); i += 5; } }
  function* storey(n, shut) {
    var u = UP[n], w = u[1], h = u[2], m = 8 + M.ceil(125 * u[4]), l = sheet(-m, n > 3 ? -312 : UP[n + 1][0] + (n ? 5 : 6), 180 + m, u[0] + (n ? 5 : 6)), x, y = u[0] - h, i = 0, t; box(l, -m, l.oy / 2, 180 + 2 * m, l.h / 2, u[5]); if (n < 4) { box(l, -m, l.oy / 2, 180 + 2 * m, 2, T0); box(l, -m, l.oy / 2 + 2, 180 + 2 * m, 1, P1); }
    for (x = OWN - M.floor((OWN + m) / u[3]) * u[3] + (n & 1 ? u[3] / 2 | 0 : 0); x < 180 + m; x += u[3], i++) {
      if (!n && x === OWN) continue; if (n < 4) box(l, x - w / 2 + 1, y + 1, w + 2, h + 2, n > 2 ? INK : T0); if (n < 4) box(l, x - w / 2 - 1, y - 1, w + 2, h + 2, u[6]); t = sheet(0, 0, w, h);
      if (shut) { box(t, 0, 0, w, h, W2); for (var c = 1; c < w; c += 4) box(t, c, 0, 2, h, W1); if (n < 3) box(t, w / 2 | 0, 1, 1, h, Z3); }
      else {
        box(t, 0, 0, w, h, Z4); if (n < 4) box(t, 0, M.round(h * 0.8), w, h, W3); if (n < 3) P(t, [w * 0.7, 0, w, 0, w, h * 0.8 - 1, w * 0.9, h * 0.8 - 1], Z3);
        if (!n) { box(t, 7, 3, 12, 15, W3); box(t, 8, 4, 10, 13, G5); box(t, 13, 4, 1, 13, W3); box(t, 8, 9, 10, 1, W3); } else box(t, M.round(w * (i % 3 ? 0.15 : 0.5)), M.round(h * 0.15), M.ceil(w * 0.34), M.round(h * 0.38), G5);
        if (!n) doing(t, DOES[(i * 3 + 1) % 7]); else if (n < 2 && i % 4 === 2) { box(t, 3, 21, 1, 5, W2); box(t, 3, 15, 1, 7, W2); box(t, 3, 21, 5, 1, W2); box(t, 7, 21, 1, 5, W2); } else if (n < 3) dots(t, n > 1 ? rows('.hh./hhss/khh./khhd/khhd/khhd') : i % 2 ? FEW : flip(FEW), M.round(w * (i % 3 ? 0.5 : 0.12)), M.round(h * 0.9) - (n > 1 ? 6 : 9)); if (n === 1 && i % 4 === 1) dots(t, FEW, 2, 15);
      }
      for (var Y = 0; Y < t.h; Y++) for (var X = 0; X < t.w; X++) Z.set(l, (x - (w / 2 | 0)) * 2 + X, y * 2 + Y, t.img.d[Y * t.w + X]); yield;
    }
    return yield* lit(l);
  }
  // the golden one: a nail and the dark. At the end the hall as it is, seen from there
  function own(full) {
    var l = sheet(-20,-204,20,-144); box(l,-17,-200,36,53, T0); box(l,-18,-201,36,52, W2); box(l,-18,-201,35,51, G3); box(l,-16,-199,32,48, W2); box(l,-15,-198,30,46, full ? P0 : INK); box(l,-1,-204,2,3, G3);
    if (!full) { P(l, [15, -194, 15, -186, -15, -156, -15, -164], T0); return done(l); }
    box(l,-15,-168,30,16, T0); box(l,-13,-193,7,19, P2); box(l,-4,-194,9,20, G5); box(l,7,-193,7,19, P2); box(l,-12,-192,5,17, W1); box(l,8,-192,5,17, W1); P(l,[-4,-168,5,-168,9,-153,-7,-153], Z4);
    into(l, function (t) { dots(t, FEW,-11,-166); box(t,-6,-161,6,1, B4); }); box(l,5,-170,5,12, Q.steel[3]); box(l,5,-170,2,12, Q.steel[5]); box(l,6,-173,3,4, Q.steel[4]); box(l,5,-158,2,2, Q.steel[2]); box(l,8,-158,2,2, Q.steel[2]); box(l,1,-164,5,1, Q.steel[5]);
    return done(l);
  }

  var PIC = [], steps = [
    function* () { A = { busy: false, calm: 0, dn: 0, dt: -9, t0: 0, n: 0, t: -9, k: 0, lk: 0, lb: 0, cx: 0, S: [0, 0, 0, 0, 0, 0] }; PIC = [[], [], [], [], [], []]; A.wall = yield* wall(); },
    function* () { A.fl = (yield* floorL()); }
  ];
  function add(i) { steps.push(function* () { var l = LIFE[i](); yield; PIC[i][0] = yield* lit(l, 1); }, function* () { var l = VISIT[i](); yield; PIC[i][1] = yield* lit(l, 1); }); }
  for (var i0 = 0; i0 < 6; i0++) add(i0);
  steps.push(
    function* () { var c = yield* curtain(), i; for (i = 0; i < 6; i++) PIC[i][2] = i === 2 ? yield* lit(supper(2), 1) : c; A.g0 = yield* glint(44); A.g1 = yield* glint(54); A.dk = dark(); A.edge = near(); },
    function* () { A.st = [(yield* strip(22, 0)), (yield* strip(22, 1)), (yield* strip(22, 2))]; }, function* () { A.sg = [(yield* strip(27, 0)), (yield* strip(27, 1)), (yield* strip(27, 3))]; }, function* () { A.own = [own(0), own(1)]; A.up = []; for (var i = 0; i < 5; i++) { A.up[i] = [yield* storey(i, 0)]; A.up[i][1] = yield* storey(i, 1); } }, function* () { A.t1 = yield* outside(1); A.t3 = yield* outside(0); }
  );
  function build() { Z.all(steps); }

  // ------------------------------------------------------------------------------------------------ a frame
  // The pictures change only where a frame was not shown (an impact drawing, a cut) or on a mirror that is out of sight.
  function turn(t, cx, k) {
    var w = min(ORDER.length, floor(min(k, LAST) / LAST * ORDER.length + 0.001)), dt = t - A.t, i, x;
    if (dt < 0 || dt > 0.5 || w < A.n || w - A.n > 4 || A.lk - A.lb > 1 || abs(cx - A.cx) > 7) A.n = w;
    else while (A.n < w) { i = ORDER[A.n]; x = ROOM[i].x - cx * WP; if (x > -ROOM[i].w && x < 180 + ROOM[i].w) break; A.n++; }
    for (i = 0; i < 6; i++) A.S[i] = 0; for (i = 0; i < A.n; i++) A.S[ORDER[i]]++;
    A.t = t; A.lb = A.lk; A.cx = cx;
  }
  // The hall as a dark glass has it: you, whole, sword and body, a beat late; or, when you do not stand before it, nothing at all
  var RO = { flip: false, mask: undefined }, HN = 40, HIST = []; for (var h0 = 0; h0 < HN; h0++) HIST.push({ at: -9, who: '', clip: '', f: 0, flip: false, x: 0, y: 0 }); var hi = 0;
  function remember(t, a) { var q, r = a.rig7; if (!r || a.hidden || a.white || HIST[hi].at === t) return; hi = (hi + 1) % HN; q = HIST[hi]; q.at = t; q.who = a.who; q.clip = a.clip; q.f = r.fi || 0; q.flip = !!a.flip; q.x = a.x; q.y = a.y; }
  function late(g, x, w, y, h, cx, fy, o, al, t) {
    var k, q, b = null, d; if (!o.reflect) return;
    for (k = 0; k < HN; k++) { q = HIST[k]; if (q.who && t - q.at >= 0.3 && t - q.at < 0.42 && (!b || q.at > b.at)) b = q; }
    if (!b) return; d = b.x - (90 + cx + (x - 90) * 0.5); if (abs(d) > w / RS - 3) return;
    g.save(); g.beginPath(); g.rect(x - w, y, w * 2, h); g.clip(); g.translate(x, y + h - 5); g.scale(RS, RS); g.globalAlpha = al; RO.flip = b.flip; R.Art.fighter(g, b.who, b.clip, b.f, d, b.y, RO); g.restore(); g.globalAlpha = 1;
  }
  function dusk(t) {                                                         // down in two quick steps when the blades go, up again when all is still for a moment
    var d = t - A.dt; if (A.busy) A.calm = 0; else if (t > A.t0) A.calm += t - A.t0; A.t0 = t; if (d >= 0 && d < 0.05) return; A.dt = t;
    if (d < 0 || d > 0.5) A.dn = A.busy ? 2 : 0; else if (A.busy) A.dn = min(2, A.dn + 1); else if (A.calm > 0.25) A.dn = max(0, A.dn - 1);
  }
  function back(g, t, cx, fy, o) {
    var k = cl(o.k || 0), i, x, y, s, w; turn(t, cx, k); dusk(t); g.imageSmoothingEnabled = false;
    if (fy > 312) { g.fillStyle = hex[INK]; g.fillRect(0, 0, 180, fy - 312); } for (i = 4; i >= 0; i--) if (fy + UP[i][0] > -6) sp(g, A.up[i][A.n > 11 - i * 2 ? 1 : 0][A.dn], -cx * UP[i][4], fy);
    if (fy > 144) sp(g, A.own[A.n > 11 ? 1 : 0], half(OWN - cx * UP[0][4]), fy); sp(g, A.wall, -cx * WP, fy);
    for (i = 0; i < 6; i++) {
      w = ROOM[i].w; x = half(ROOM[i].x - cx * WP); if (x < -w || x > 180 + w) continue; s = min(2, A.S[i]);
      y = fy + ROOM[i].y; sp(g, PIC[i][s][A.dn], x - w, y); if (s === 2 && i !== 2) late(g, x, w, y, RH, cx, fy, o, 0.7, t); if (!A.dn) sp(g, (i === 2 ? A.g1 : A.g0)[0], x - w, y);
    }
    for (i = 0; i < DARK.length; i++) { x = half(DARK[i] - cx * WP); if (x < -DW || x > 180 + DW) continue; y = fy + DT; sp(g, A.dk, x, y); late(g, x, DW, y, DH, cx, fy, o, 0.92, t); }
    under(g, t, cx, fy);
    if (A.S[2] < 2) { x = half(ROOM[2].x - cx * WP); if (x > -50 && x < 230) sp(g, (A.S[2] ? A.t3 : A.t1)[A.dn], x, fy); }      // when he has seen you only the chair is left; then not even that
  }
  function under(g, t, cx, fy) {                                           // the floor, and the day that lies on it in one slanted shape for each glass
    var i, q = A.fl, n, h, s, x, y, w; g.save(); g.transform(1, 0, -cx / EYE, 1, 0, 0); n = -cx * (1 - fy / EYE); g.drawImage(q.cv, q.ox / 2 + n, fy + q.oy / 2, q.w / 2, q.h / 2); g.restore();
    // in the polish the rooms hang on, upside down
    if (g.canvas.height > fy + 26) for (g.fillStyle = hex[P0], i = 0; i < 6; i++) {
      w = ROOM[i].w; x = half(ROOM[i].x - cx * WP); if (x < -w || x > 180 + w) continue; y = 2 * WY - ROOM[i].y; q = PIC[i][min(2, A.S[i])][3]; g.fillRect(x - w - 1, fy + 24, w * 2 + 2, y - 23); g.save(); g.translate(x - w, fy + y); g.scale(1, -1); g.drawImage(q.cv, 0, 0, w * 4, (y - 24) * 2, 0, 0, w * 2, y - 24); g.restore();
    }
    for (i = 0; i < 6; i++) {
      x = ROOM[i].x - cx * WP; if (x < -60 || x > 240) continue; s = min(2, A.S[i]); q = (i === 2 ? A.sg : A.st)[s][A.dn]; h = (x - 90) / WP / EYE;
      g.save(); g.transform(1, 0, h, 1, half(90 + (x - 90) / WP) - h * fy, 0); g.drawImage(q.cv, q.ox / 2, fy + WY, q.w / 2, LH); g.restore();
    }
  }
  function front(g, t, cx, fy) {
    var x; g.imageSmoothingEnabled = false;
    x = half(min(0, -21 - cx * 0.07)); if (x > -30) sp(g, A.edge, x, fy);
    x = half(min(0, -22 + cx * 0.07)); if (x > -30) { g.save(); g.translate(180 - x, 0); g.scale(-1, 1); sp(g, A.edge, 0, fy); g.restore(); }
  }

  R.Art.PLACE7[7] = { pals: [PAL], build: build, back: back, front: front, steps: steps };
  // ------------------------------------------------------------------------------------------------ the light: the place is painted as it is seen; the lamps are for the bodies
  var DAWN = [1, 0.86, 0.68];
  function set3(a, x, y, z) { a[0] = x; a[1] = y; a[2] = z; }
  R.Art.LOOK7[7] = function (q, t, cx, fy, o, st) {
    var f = o && o.flash || 0; if (A) { A.lk++; if (st) { A.busy = !!st.busy; remember(t, st.p); } } q.pal = PAL;
    set3(q.amb, 1.1 + f * 0.4, 1.1 + f * 0.4, 1.1 + f * 0.4); set3(q.body, 0.84, 0.88, 0.9); set3(q.sky, 0.36, 0.48, 0.46);      // cold, from high up
    R.Lens7.light(90, fy + 90, 110, 0.2, DAWN, true);                       // the day on the floor; it stops at the knee
    q.ray = null; q.fog = 0; q.con = 1; q.sat = 1;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
