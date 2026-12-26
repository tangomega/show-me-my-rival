// SHOW ME MY RIVAL 2.0 - the Feast's end moment: "All three."
//   side 'p': you are on the table with him and take the third dish off his hand. He falls back on his own end with his whole weight, and the
//             table stands up like a tower: he goes down its length with the cloth, you stand on the edge at the top. It slams back and breaks;
//             everything on it hangs in the air once. He is left kneeling in the wreck of his feast, the three dishes stand before you.
//   side 'r': he has all three. He sets the last one straight, draws the cloth from under everything with perfect manners, and lays you.
//             From straight above: a table without guests, three places for a dish, and you are the middle one. The lid comes down.
// A dish has its owner's colour: red his, white yours.  R.Beats.moments.feast({ side: 'p' | 'r', ending, W, H }) -> shots for stage.reel()
(function (R) {
  'use strict';
  var B = R.Beats, M = Math, DEG = M.PI / 180;
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  // ---------------------------------------------------------------- brushes. A thing is drawn in its own space, set at (x, y), turned a degrees, s large
  function turn(pts, x, y, a, s) { var c = M.cos(a * DEG) * s, n = M.sin(a * DEG) * s, o = [], i; for (i = 0; i < pts.length; i += 2) o.push(x + pts[i] * c - pts[i + 1] * n, y + pts[i] * n + pts[i + 1] * c); return o; }
  function put(D, pts, x, y, a, s, col) { D.poly(turn(pts, x, y, a, s), col); }
  function edge(D, pts, x, y, a, s, col, th) { var o = turn(pts, x, y, a, s), i, n = o.length; D.poly(o, col); for (i = 0; i < n; i += 2) D.line(o[i], o[i + 1], o[(i + 2) % n], o[(i + 3) % n], th || 1.4, 'ink'); }
  function ring(D, x, y, r, col, th) { D.disc(x, y, r + (th || 1.4), 'ink'); D.disc(x, y, r, col); }

  // ---------------------------------------------------------------- the things of the feast, each standing on its (x, y)
  var DOME = [-15, 5, 15, 5, 14, 12, 10, 18, 4, 21, -4, 21, -10, 18, -14, 12], PLATE = [-20, 2, -14, 0, 14, 0, 20, 2, 20, 5, -20, 5], KNOB = [-3, 21, 3, 21, 4, 26, -4, 26];
  function dish(D, x, y, a, s, who) { var c = who === 'r' ? 'red' : 'mask'; edge(D, KNOB, x, y, a, s, c); edge(D, DOME, x, y, a, s, c); edge(D, PLATE, x, y, a, s, c); }
  function plate(D, x, y, a, s) { edge(D, [-9, 3, -5, 0, 5, 0, 9, 3], x, y, a, s, 'mask'); }
  function cup(D, x, y, a, s) { put(D, [-5, 0, 5, 0, 1.4, 3, 1.4, 10, 6, 14, 6, 22, -6, 22, -6, 14, -1.4, 10, -1.4, 3], x, y, a, s, 'ink'); }
  function stick(D, x, y, a, s, lit) { put(D, [-6, 0, 6, 0, 1.6, 4, 1.6, 20, 5, 22, -5, 22, -1.6, 20, -1.6, 4], x, y, a, s, 'ink'); edge(D, [-2, 22, 2, 22, 2, 38, -2, 38], x, y, a, s, 'mask', 1); if (lit) put(D, [-2, 40, 2, 40, 2.6, 44, 0, 50, -2.6, 44], x, y, a, s, 'mid'); }
  // a guest's chair, seen from the front: a tall open back with a gable and nobody in it
  function chair(D, x, y, a, s, c) {
    c = c || 'mid'; var q = [[-17, 0, -11, 0, -11, 98, -17, 103], [17, 0, 11, 0, 11, 98, 17, 103], [-17, 82, 17, 82, 17, 94, 0, 110, -17, 94], [-3, 44, 3, 44, 3, 84, -3, 84], [-18, 38, 18, 38, 18, 46, -18, 46]], i;
    for (i = 0; i < q.length; i++) put(D, q[i], x, y, a, s, c);
  }
  // the hall: tall hangings, their ends cut to points
  function hall(D, o) {
    o = o || {}; var i, x, h; D.fill('paper');
    for (i = -5; i < 6; i++) { x = i * 118 + (o.x || 0); h = 190 + (i & 1) * 26; if (o.torn && i === 1) { D.poly([x - 21, 1200, x + 21, 1200, x + 21, 262, x + 8, 246, x + 2, 270, x - 9, 238, x - 21, 256], 'mid'); continue; } D.poly([x - 21, 1200, x + 21, 1200, x + 21, h, x, h - 26, x - 21, h], 'mid'); }
  }
  // the table from its long side, L long, its right end's foot at (ox, oy), its left end lifted th degrees. o.legs: 0 the right pair is gone
  var TOP = 46, LEN = 470;
  function on(u, v, ox, oy, th) { return turn([-u, TOP + (v || 0)], ox, oy, -th, 1); }         // u: how far from his end
  function table(D, ox, oy, th, o) {
    o = o || {}; var L = o.L || LEN, i, n, w, p;
    put(D, [-L + 22, 0, -L + 32, 0, -L + 36, TOP - 6, -L + 18, TOP - 6], ox, oy, -th, 1, 'ink'); put(D, [-L / 2 - 6, 0, -L / 2 + 6, 0, -L / 2 + 9, TOP - 6, -L / 2 - 9, TOP - 6], ox, oy, -th, 1, 'ink');
    if (o.legs !== 0) put(D, [-32, 0, -22, 0, -18, TOP - 6, -36, TOP - 6], ox, oy, -th, 1, 'ink'); else put(D, [-36, TOP - 6, -18, TOP - 6, -20, TOP - 24, -27, TOP - 15, -33, TOP - 26], ox, oy, -th, 1, 'ink');
    if (o.bare) edge(D, [-L, TOP - 9, 0, TOP - 9, 0, TOP, -L, TOP], ox, oy, -th, 1, 'mid', 2);
    else { p = [0, TOP, -L, TOP]; n = M.round(L / 26); w = L / n; for (i = 0; i < n; i++) p.push(-L + i * w, TOP - 17, -L + (i + 0.5) * w, TOP - 24); p.push(0, TOP - 17); edge(D, p, ox, oy, -th, 1, 'accent', 2); }
  }
  // what stands along it, in the table's own space: [what, u, v above, turn, size]
  function laid(D, list, ox, oy, th) { for (var i = 0, w, k; i < list.length; i++) { w = list[i]; k = on(w[1], w[2], ox, oy, th); thing(D, w[0], k[0], k[1], (w[3] || 0) - th, w[4] || 1); } }
  function thing(D, k, x, y, a, s) { if (k === 'plate') plate(D, x, y, a, s); else if (k === 'cup') cup(D, x, y, a, s); else if (k === 'stick') stick(D, x, y, a, s); else if (k === 'lit') stick(D, x, y, a, s, 1); else if (k === 'chair') chair(D, x, y, a, s); else dish(D, x, y, a, s, k === 'red' ? 'r' : 'p'); }
  // we are on the table: its cloth is the floor (y 0), the chairs' backs stand up behind it
  function onTable(D, o) {
    o = o || {}; var i, p = [-900, 0, 900, 0]; hall(D, o);
    for (i = -9; i < 10; i++) chair(D, i * 58 + 20, -50, 0, 1, 'mid');
    D.poly([-900, -14, 900, -14, 900, -900, -900, -900], 'ink'); for (i = 0; i < 60; i++) p.push(900 - i * 30, -18, 885 - i * 30, -27); p.push(-900, -18); D.poly(p, 'accent'); D.box(-900, -2, 1800, 2, 'ink');
  }

  // ---------------------------------------------------------------- the bodies. Poses are written for level ground and set on any slope
  function set(p, who, x, y, a, s) {
    var F = who === 'he' ? B.forms[p.form || 'feast'] : B.forms.rival, sc = (F.sc || 1) * (s || 1), h = p.y * F.leg, q = P(p, { s: s || 1 }), f = p.f || 1;
    if (!p.lf[2]) q.lf = [p.lf[0], p.lf[1] + 1.5 - h, 1]; if (!p.lb[2]) q.lb = [p.lb[0], p.lb[1] + 1.5 - h, 1];
    q.x = x - M.sin(a * DEG) * h * sc; q.y = (y + M.cos(a * DEG) * h * sc) / (sc * F.leg); q.r = f * a + (p.r || 0); if (who === 'he') q.form = p.form || 'feast'; return q;
  }
  // the hand of a body as it will be drawn
  function hand(p, who, k) { return B.body(p, who === 'he' ? 'rival' : 'you')[k || 'hand']; }

  var YOU = B.stances.A, HE = { x: 60, y: 45, f: -1, form: 'feast', t: 88, tw: 0.3, af: [-62, -20], ab: [-104, -76], b: 70, lf: [11, 0], lb: [-10, 0], c: -100, cl: 0.9 };
  var heServe = P(HE, { t: 94, h: 0, af: [24, 62], ab: [-120, -60], b: null });                                                 // the dish on a flat hand, high, like a waiter
  var heBack  = P(HE, { y: 38, t: 116, tw: 0.6, h: 12, af: [40, 70], ab: [-10, 30], b: null, lf: [22, 0], lb: [-14, 0], c: 160, cl: 1.2 });
  var heEmpty = P(HE, { y: 43, t: 100, h: -34, af: [14, 58], ab: [-120, -90], b: null, lf: [6, 0], lb: [-16, 0] });               // he looks at the empty hand
  var heSit   = P(HE, { y: 15, t: 122, tw: 0.5, h: 14, af: [44, 60], ab: [200, 215], b: null, lf: [30, 16], lb: [26, 5], c: 120, cl: 1.2 });  // and sits down with his whole weight
  var heClaw  = { f: -1, form: 'feast', t: 92, tw: 0.9, h: 26, af: [66, 88], ab: [112, 96], b: null, lf: [10, -30, 1], lb: [-8, -34, 1], c: 78, cl: 1.4, r: 0, y: 40 };
  var heFly   = { f: -1, form: 'feast', t: 150, tw: 0.5, h: 10, af: [100, 130], ab: [150, 170], b: null, lf: [24, 18, 1], lb: [30, 4, 1], c: 100, cl: 1.3, y: 40 };
  var heSunk  = P(HE, { y: 14, t: 106, tw: 0.4, h: -34, af: [-70, -40], ab: [-120, -100], b: null, lf: [34, 0], lb: [28, 0], c: -40, cl: 0.7 });       // sat down in it, legs out, against the half that fell
  var heKneel = P(HE, { x: 60, y: 24, t: 58, tw: 0.3, h: -24, af: [-70, -88], ab: [-100, -80], b: null, lf: [14, 0], lb: [-18, 0], c: -100, cl: 0.8 });       // as the game holds him afterwards

  var youLow  = P(YOU, { y: 27, t: 44, tw: 0.4, h: 26, af: [-150, -170], ab: [-20, 10], b: 168, bl: 40, lf: [18, 0], lb: [-24, 0], c: 170, cl: 1.1 });
  var youRun  = P(YOU, { y: 34, t: 34, tw: 0.3, h: 30, af: [-168, 178], ab: [-40, 20], b: 174, bl: 40, lf: [28, 6], lb: [-32, 5], c: 180, cl: 1.5 });
  var youJump = { f: 1, y: 40, t: 50, tw: 0.5, h: 20, af: [44, 36], ab: [-150, -170], b: null, lf: [6, -14, 1], lb: [-32, -20, 1], c: 200, cl: 1.5 };
  var youHave = P(YOU, { y: 32, f: 1, t: 96, tw: 0.6, h: -4, af: [96, 78], ab: [-120, -80], b: null, lf: [18, 0], lb: [-15, 0], c: 176, cl: 1.2 });
  var youTop  = P(YOU, { y: 45, t: 92, tw: 0.4, h: -16, af: [112, 84], ab: [-100, -72], b: null, lf: [7, 0], lb: [-7, 0], c: 150, cl: 1.4 });
  var youRide = P(YOU, { y: 27, t: 72, tw: 0.4, h: 4, af: [118, 84], ab: [170, 190], b: null, lf: [20, 0], lb: [-20, 0], c: 120, cl: 1.5 });

  // ---------------------------------------------------------------- the place it leaves: the table in two, the wreck on his side, three dishes before you
  function half(D, x, y, a, dir, L) {                                                         // one half, broken at (x, y), running off to dir. The cloth ends torn, the wood in splinters
    var p = [0, 0, dir * L, 0], n = M.round(L / 26), i, w = L / n; for (i = n; i > 0; i--) p.push(dir * i * w, -17, dir * (i - 0.5) * w, -24); p.push(dir * 4, -12);
    put(D, [dir * (L - 30), -6, dir * (L - 14), -6, dir * (L - 18), -44, dir * (L - 26), -44], x, y, a, 1, 'ink');
    put(D, [0, 0, -dir * 13, -3, -dir * 2, -5, -dir * 18, -9, dir * 2, -11, dir * 12, -11, dir * 12, 0], x, y, a, 1, 'ink'); edge(D, p, x, y, a, 1, 'accent', 2);
  }
  function wreck(D, e) {
    chair(D, -122, 0, 0, 1); chair(D, -26, 0, 0, 1); chair(D, 128, 0, 14, 1);
    half(D, 4, 45, 0, -1, 260); D.poly([-22, 40, -8, 40, -11, 0, -18, 0], 'ink'); half(D, 30, 8, 14, 1, 240);
    D.floor('ink');
    dish(D, -91, 45, 0, 0.78, 'p'); dish(D, -34, 45, 0, 0.78, 'p'); dish(D, -8, 45, 0, 0.78, 'p');
    stick(D, 104, 27, 70, 0.9);
    if (e === 'S') plate(D, 134, 36, 40, 1.1); else if (e === 'F') cup(D, 134, 34, 14, 1);
  }
  function litter(D) { plate(D, 14, 0, 16, 1); plate(D, 96, 0, -14, 1.1); D.poly([102, 0, 116, 0, 110, 8], 'mask'); cup(D, 36, 3, 84, 0.8); }
  (B.after = B.after || {}).feast = { back: function (D, cam, e) { hall(D, { torn: 1 }); wreck(D, e); litter(D); } };

  // ================================================================ you hold all three
  function mine(o) {
    var E = o.ending, H = o.H || 330, shots = [];
    function S(d, s) { s.d = d; shots.push(s); }
    function pt(cam, x, y) { return [cam.x + (x - 90) / cam.z, cam.y + (185 - y) / cam.z]; }  // a place in a 180 x 330 picture -> the world
    function pp(cam, a) { for (var i = 0, o2 = [], k; i < a.length; i += 2) { k = pt(cam, a[i], a[i + 1]); o2.push(k[0], k[1]); } return o2; }

    // 1  the table runs to the horizon, a row of empty chairs on each side. He at its far end with the last dish, you at the near one with two
    var c1 = { x: 0, y: 60, z: 0.6 }, VX = 116, VY = 92;
    function deep(X, Y, d) { return [VX + X * d, VY + Y * d]; }
    function quad(D, a, col) { D.poly(pp(c1, a), col); }
    function rowChair(D, X, d, side) {                                                       // a chair at the table's side: its back runs along the table
      var e = d * 0.84, H0 = 214, H1 = 78, a = deep(X, H0, d), b = deep(X, H1, d), c = deep(X, H1, e), f = deep(X, H0, e), g = deep(X, H1 - 26, (d + e) / 2), t = 0.18, i, u, q0, q1, z;
      quad(D, [b[0], b[1], g[0], g[1], c[0], c[1], c[0], c[1] + 26 * e, b[0], b[1] + 26 * d], 'ink');
      for (i = 0; i < 3; i++) { u = d + (e - d) * (i * 0.41); z = d + (e - d) * (i * 0.41 + t); q0 = deep(X, H1, u); q1 = deep(X, H0, u); a = deep(X, H1, z); f = deep(X, H0, z); quad(D, [q0[0], q0[1], a[0], a[1], f[0], f[1], q1[0], q1[1]], 'ink'); }
    }
    var a1 = deep(-88, 150, 0.98), a2 = deep(-88, 150, 0.4), yo1 = pt(c1, a1[0], a1[1]), he1 = pt(c1, a2[0], a2[1]);
    var p1y = set(P(YOU, { h: 0 }), 'you', yo1[0], yo1[1], 0, 1.5), p1h = set(heServe, 'he', he1[0], he1[1], 0, 0.78);
    S(0.5, { you: p1y, he: p1h, cam: c1,
      back: function (D) {
        var i, d, a, b, q; D.fill('paper'); for (i = 0; i < 5; i++) { a = 6 + i * 37; quad(D, [a, -200, a + 13, -200, a + 13, 52 - (i & 1) * 9, a + 6.5, 61 - (i & 1) * 9, a, 52 - (i & 1) * 9], 'mid'); }
        quad(D, [-400, VY + 9, 600, VY + 9, 600, 900, -400, 900], 'mid');
        for (i = 0, d = 0.12; d < 2; d *= 1.32) { rowChair(D, -212, d); rowChair(D, 92, d); }
        a = deep(-176, 150, 3); b = deep(48, 150, 3); q = 0.07;
        quad(D, [a[0], a[1], VX - 176 * q, VY + 150 * q, VX + 48 * q, VY + 150 * q, b[0], b[1]], 'accent');
        a = deep(48, 150, 3); b = deep(48, 178, 3); quad(D, [a[0], a[1], VX + 48 * q, VY + 150 * q, VX + 48 * q, VY + 178 * q, b[0], b[1]], 'mask');
        for (d = 0.16; d < 1.9; d *= 1.32) { b = deep(-150, 150, d); q = pt(c1, b[0], b[1]); plate(D, q[0], q[1], 0, d * 1.7); if (d > 0.95) continue; b = deep(22, 150, d); q = pt(c1, b[0], b[1]); plate(D, q[0], q[1], 0, d * 1.7); }
      },
      over: function (D) { var h = hand(p1h, 'he'), a = pt(c1, 96, 256), b = pt(c1, 136, 282); dish(D, h[0], h[1], 0, 0.9, 'r'); dish(D, a[0], a[1], 0, 1.5, 'p'); dish(D, b[0], b[1], 0, 1.7, 'p'); } });

    // 2  close: the host, and the one dish that is still his
    var p2 = set(P(heServe, { t: 90 }), 'he', 34, 0, 0, 1);
    S(0.36, { you: YOU, he: p2, hide: { you: true }, cam: { x: 16, y: 98, z: 1.62 }, back: function (D) { onTable(D); }, over: function (D) { var h = hand(p2, 'he'); dish(D, h[0], h[1], 0, 1.3, 'r'); } });
    // 3  middle: you are down between the plates. A breath
    var p3 = set(youLow, 'you', -30, 0, 0, 1);
    S(0.3, { you: p3, he: HE, hide: { he: true }, cam: { x: 0, y: 42, z: 1.12 }, back: function (D) { onTable(D, { x: 40 }); }, over: function (D) { dish(D, -68, 0, 0, 1, 'p'); cup(D, 14, 0, 0, 1); plate(D, 34, 0, 0, 1.2); stick(D, 58, 0, 0, 1, 1); } });
    // 4  along the table, through everything
    var p4 = set(youRun, 'you', -26, 0, 0, 1), p4h = set(heServe, 'he', 92, 0, 0, 1);
    S(0.09, { you: p4, he: p4h, cam: { x: 26, y: 60, z: 0.88 }, fx: { lines: -1 }, back: function (D) { onTable(D, { x: -30 }); }, over: function (D) { var h = hand(p4h, 'he'); dish(D, h[0], h[1], 0, 1.1, 'r'); cup(D, -50, 18, 50, 1); plate(D, -70, 26, -30, 1.1); stick(D, -84, 6, 64, 1); plate(D, -6, 22, 24, 1); } });
    // 5  up
    var p5h = set(P(heServe, { t: 98, h: 20 }), 'he', 52, 0, 0, 1), h5 = hand(p5h, 'he'), p5 = P(youJump, { x: -28, y: 100 });
    S(0.11, { you: p5, he: p5h, front: 'you', cam: { x: 14, y: 96, z: 1.2 }, back: function (D) { onTable(D, { x: 10 }); }, over: function (D) { dish(D, h5[0], h5[1], 0, 1.2, 'r'); } });
    // 6  the grip: the dish changes its colour in the hand that has it
    var p6 = P(youJump, { x: 8, y: 116, f: 1, t: 62, r: 14, af: [66, 40], c: 210 }), h6 = hand(p6, 'you'), p6h = set(heBack, 'he', 68, 0, 0, 1);
    S(0.14, { you: p6, he: p6h, front: 'you', cam: { x: 42, y: 98, z: 1.22 }, fx: { shake: [3, 0] }, back: function (D) { onTable(D, { x: 60 }); }, over: function (D) { dish(D, h6[0] + 4, h6[1] - 2, -16, 1.3, 'p'); } });
    // 7  wide and still: three with you, his hand is empty. The table has begun to notice
    var T7 = 3, X7 = 196, k7y = on(330, 0, X7, 0, T7), k7h = on(64, 0, X7, 0, T7), p7y = set(youHave, 'you', k7y[0], k7y[1], -T7, 1), p7h = set(heEmpty, 'he', k7h[0], k7h[1], -T7, 1);
    var SET = [['white', 386, 0], ['white', 358, 0], ['cup', 290, 0], ['plate', 268, 0], ['plate', 250, 0], ['cup', 226, 0], ['lit', 196, 0], ['plate', 166, 0], ['cup', 140, 0], ['plate', 116, 0]];
    S(0.45, { you: p7y, he: p7h, cam: { x: 0, y: 104, z: 0.42 }, back: function (D) { hall(D); for (var i = -4; i < 5; i++) chair(D, i * 54, 0, 0, 1.15); D.floor('ink'); table(D, X7, 0, T7, { L: 408 }); }, over: function (D) { var h = hand(p7y, 'you'); laid(D, SET, X7, 0, T7); dish(D, h[0], h[1], 0, 1.1, 'p'); } });
    // 8  he goes back on his own end with everything he weighs, and its legs go
    var T8 = 11, k8 = on(46, 0, 90, -22, T8), p8 = set(heSit, 'he', k8[0], k8[1], -T8, 1);
    S(0.13, { you: YOU, he: p8, hide: { you: true }, cue: 'break', cam: { x: 46, y: 62, z: 1.05 }, fx: { shake: [0, 5] }, back: function (D) { hall(D, { x: 30 }); chair(D, -52, 0, 0, 1.15); chair(D, 8, 0, 6, 1.15); D.floor('ink'); table(D, 90, -22, T8, { legs: 0 }); },
      over: function (D) { laid(D, [['plate', 96, 16, 20], ['cup', 122, 10, -24], ['stick', 152, 6, -18]], 90, -22, T8); put(D, [-5, -20, 5, -22, 7, 14, 0, 20, -6, 12], 96, 26, -50, 1, 'ink'); put(D, [-4, -12, 5, -14, 3, 12, -5, 8], 22, 12, 40, 1, 'ink'); } });
    // 9  up it goes, and all of it starts to slide
    var T9 = 40, X9 = 150, k9y = on(420, 0, X9, -20, T9), k9h = on(110, 0, X9, -20, T9), p9y = set(P(youLow, { b: null, t: 60, af: [60, 80] }), 'you', k9y[0], k9y[1], -T9, 1), p9h = set(P(heSit, { af: [30, 20], ab: [160, 170] }), 'he', k9h[0], k9h[1], -T9, 1);
    S(0.14, { you: p9y, he: p9h, cam: { x: 0, y: 176, z: 0.4 }, back: function (D) { hall(D); chair(D, -190, 0, 0, 1.15); chair(D, -120, 0, 0, 1.15); chair(D, 176, 6, -30, 1.15); D.floor('ink'); table(D, X9, -20, T9, { legs: 0 }); },
      over: function (D) { var h = hand(p9y, 'you'); laid(D, [['white', 462, 0], ['cup', 336, 6, 30], ['plate', 312, 16, 14], ['stick', 280, 8, 40], ['cup', 240, 18, -20], ['plate', 208, 8, 30], ['stick', 176, 20, 60]], X9, -20, T9); dish(D, h[0], h[1], -20, 1, 'p'); chair(D, 120, 210, -130, 1.1); chair(D, 40, 330, 70, 1.1); } });
    // 10  close: over the edge at the top, one hand on it
    var T10 = 66, k10 = on(LEN - 6, 0, 150, -300, T10), p10 = P(YOU, { x: k10[0] + 26, y: k10[1] + 6, t: 62, tw: 0.6, h: 30, af: [70, 90], ab: [-150, -178], b: null, lf: [22, -14, 1], lb: [12, -34, 1], c: 230, cl: 1.4 });
    S(0.16, { you: p10, he: HE, hide: { he: true }, cam: { x: k10[0] + 18, y: k10[1] + 10, z: 1.36 }, back: function (D) { hall(D, { x: 20 }); table(D, 150, -300, T10); }, over: function (D) { var h = hand(p10, 'you'); dish(D, h[0], h[1], -10, 1.1, 'p'); } });

    // the tower: we look at its face. He has the cloth and all that was on it; above him it is bare wood
    var HW = 66, TH = 540;
    function tower(D, y, sc) {
      var i, p; D.poly([-HW - 4, 484, -HW - 74, 500, -HW - 74, 514, -HW - 4, 506], 'ink'); D.poly([-HW - 4, 60, -HW - 74, 76, -HW - 74, 90, -HW - 4, 82], 'ink'); D.poly([HW, 494, HW + 40, 506, HW + 40, 517, HW, 510], 'ink'); D.poly([HW, 70, HW + 40, 82, HW + 40, 93, HW, 86], 'ink');
      D.poly([-HW - 14, 0, HW + 4, 0, HW + 4, TH + 4, -HW - 14, TH + 4], 'ink'); D.poly([-HW, 0, HW - 2, 0, HW - 2, TH - 4, -HW, TH - 4], 'mid');
      D.box(-HW + 42, y, 3, TH - y - 4, 'ink'); D.box(HW - 46, y, 3, TH - y - 4, 'ink');
      p = [-HW - 7, 0, -HW - 9, y + 26, -46, y + 44, -30, y + 14, -12, y + 32, 6, y + 8, 28, y + 36, 44, y + 18, HW + 7, y + 40, HW + 14, y - 70, HW + 5, y - 150, HW + 12, 0]; edge(D, p, 0, 0, 0, 1, 'accent', 3);
      for (i = 0; i < 3; i++) D.poly([-50 + i * 38, y - 4 + (i & 1) * 14, -44 + i * 38, y - 4 + (i & 1) * 14, -30 + i * 24, y - 78 - i * 12], 'mid');
    }
    function pile(D) { chair(D, 96, 0, 24, 1.05); chair(D, -128, 0, -20, 1.05); chair(D, 150, 6, 74, 1); plate(D, 70, 2, 10, 1.6); cup(D, -84, 0, -8, 1.3); stick(D, 128, 0, 24, 1.3); }
    function columns(D, a, b) { D.fill('paper'); D.poly([a - 26, 2000, a + 26, 2000, a + 26, 210, a, 176, a - 26, 210], 'mid'); D.poly([b - 26, 2000, b + 26, 2000, b + 26, 240, b, 206, b - 26, 240], 'mid'); }
    // 11  THE PICTURE. On end, against the whole hall. You stand on it
    var z11 = 0.41 * M.min(1, H / 330), c11 = { x: -2, y: (H * 0.44 - 38) / z11, z: z11 }, p11y = set(youTop, 'you', -4, TH + 2, 0, 1.1), p11h = P(heClaw, { x: 2, y: 218, s: 1.22 });
    S(0.95, { you: p11y, he: p11h, cam: c11, back: function (D) { columns(D, -188, 190); D.floor('ink'); }, under: function (D) { tower(D, 262); },
      over: function (D) { var h = hand(p11y, 'you'); dish(D, h[0], h[1], 0, 1.1, 'p'); dish(D, -46, TH + 3, 0, 1, 'p'); dish(D, 42, TH + 3, 0, 1, 'p'); pile(D); plate(D, -40, 196, 70, 1.8); cup(D, 36, 176, 150, 1.4); stick(D, -34, 124, 200, 1.4); plate(D, 30, 96, 110, 1.8); chair(D, 116, 330, 150, 1); chair(D, -122, 236, 200, 1); } });
    // 12  close: he goes down with both hands in the cloth
    var p12 = P(heClaw, { x: 0, y: 208, h: 34, c: 84 });
    S(0.2, { you: YOU, he: p12, hide: { you: true }, cam: { x: 0, y: 286, z: 1.5 }, back: function (D) { D.fill('paper'); }, under: function (D) { tower(D, 262); }, over: function (D) { plate(D, -46, 330, 60, 2); cup(D, 44, 342, 140, 1.5); plate(D, 48, 216, 130, 1.8); stick(D, -50, 250, 160, 1.5); } });
    // 13  from the floor, looking up: he comes down on us, you are a mark at the top
    var c13 = { x: 0, y: 200, z: 0.8 }, k13 = pt(c13, 92, 66), p13y = set(youTop, 'you', k13[0], k13[1], 0, 0.42), k13h = pt(c13, 86, 206), p13h = P(heClaw, { s: 1.35, x: k13h[0], y: k13h[1] / 1.512, h: 10, r: -8, af: [54, 74], ab: [128, 104] });
    S(0.14, { you: p13y, he: p13h, cam: { x: 0, y: 200 + M.max(0, 185 - H * 0.56) / 0.8, z: 0.8 }, fx: { shake: [0, -3] }, back: function (D) { var q = function (a, c) { D.poly(pp(c13, a), c); }; D.fill('paper'); q([10, -40, 34, -40, 26, 120, 13, 134, 0, 120], 'mid'); q([150, -40, 172, -40, 182, 134, 168, 146, 154, 134], 'mid');
      q([66, 66, 118, 66, 214, 420, -46, 420], 'ink'); q([71, 69, 114, 69, 200, 420, -24, 420], 'mid'); q([84, 69, 86, 69, 58, 420, 53, 420], 'ink'); q([100, 69, 102, 69, 130, 420, 124, 420], 'ink');
      q([27, 226, 44, 196, 60, 216, 74, 190, 96, 212, 116, 188, 128, 210, 148, 196, 156, 228, 214, 420, -44, 420], 'accent'); },
      over: function (D) { var h = hand(p13y, 'you'), a = pt(c13, 34, 262), b = pt(c13, 146, 268), c = pt(c13, 132, 150); dish(D, h[0], h[1], 0, 0.5, 'p'); plate(D, a[0], a[1], 40, 4); cup(D, b[0], b[1], 150, 2.6); plate(D, c[0], c[1], 100, 2); } });
    // 14  close, at the top: you have it, and the edge begins to lean
    var p14 = set(P(youTop, { h: -26, c: 168 }), 'you', -4, 0, 7, 1), h14 = hand(p14, 'you');
    S(0.36, { you: p14, he: HE, hide: { he: true }, cam: { x: 0, y: 48, z: 1.7 }, back: function (D) { D.fill('paper'); var x = 84; D.poly([x - 24, 900, x + 24, 900, x + 24, 60, x, 30, x - 24, 60], 'mid'); put(D, [-60, 0, 60, 0, 60, -12, -60, -12], 0, 0, 7, 1, 'ink'); put(D, [-60, -12, 60, -12, 60, -400, -60, -400], 0, 0, 7, 1, 'mid'); put(D, [-23, -12, -20, -12, -20, -400, -23, -400], 0, 0, 7, 1, 'ink'); put(D, [20, -12, 23, -12, 23, -400, 20, -400], 0, 0, 7, 1, 'ink'); }, over: function (D) { dish(D, h14[0], h14[1], 4, 1.2, 'p'); } });
    // 15  back down
    var T15 = 52, k15y = on(440, 0, 150, -10, T15), k15h = on(28, 0, 150, -10, T15), p15y = set(youRide, 'you', k15y[0], k15y[1], -T15 * 0.7, 1), p15h = P(heFly, { x: k15h[0] + 6, y: 70, r: -10 });
    S(0.1, { you: p15y, he: p15h, cam: { x: 58, y: 186, z: 0.44 }, back: function (D) { hall(D); D.floor('ink'); table(D, 150, -10, T15, { legs: 0, bare: 1 }); }, over: function (D) { var h = hand(p15y, 'you'); dish(D, h[0], h[1], -20, 1.1, 'p'); chair(D, 196, 0, 24, 1); plate(D, 40, 260, 40, 1.8); cup(D, 90, 300, 160, 1.5); } });
    // 16  the last of the way, near
    var T16 = 15, k16 = on(400, 0, 330, -8, T16), p16 = set(youRide, 'you', k16[0], k16[1], -T16, 1);
    S(0.08, { you: p16, he: HE, hide: { he: true }, cam: { x: k16[0] + 28, y: k16[1] - 26, z: 1.05 }, fx: { lines: 1 }, back: function (D) { hall(D, { x: -30 }); D.floor('ink'); table(D, 330, -8, T16, { bare: 1 }); }, over: function (D) { var h = hand(p16, 'you'); dish(D, h[0], h[1], -8, 1.1, 'p'); } });

    // 17  down: the one drawing with paper and ink changed over
    function broken(D, up) { half(D, 2, 14 + (up || 0), -9, -1, 232); half(D, 20, 12 + (up || 0), 9, 1, 232); }
    S(0.1, { cue: 'land', hide: { you: true, he: true }, cam: { x: 10, y: 52, z: 1.25 }, fx: { inv: 1, shake: [0, 7] }, back: function (D) { D.fill('paper'); D.floor('ink'); }, under: function (D) { broken(D); },
      over: function (D) { var i, w, L = [[-26, 62, 24, 22], [42, 74, -30, 25], [6, 118, 8, 24], [60, 30, 66, 13], [-52, 104, -40, 14], [36, 138, -20, 12]]; for (i = 0; i < L.length; i++) { w = L[i]; put(D, [-0.5, -1.2, 0.4, -1, 0.7, 0.9, -0.2, 1.3], w[0], w[1], w[2], w[3], 'ink'); } } });
    // 18  and everything that stood on it is in the air. Nothing moves
    var p18y = P(youRide, { x: -98, y: 98, lf: [18, -16, 1], lb: [-12, -24, 1], c: 96, cl: 1.4, h: -8 }), p18h = P(heFly, { x: 66, y: 112 });
    S(0.75, { you: p18y, he: p18h, cam: { x: 0, y: 112, z: 0.62 }, back: function (D) { hall(D, { torn: 1 }); D.floor('ink'); broken(D); },
      over: function (D) { var h = hand(p18y, 'you'); dish(D, h[0], h[1] + 8, 0, 1, 'p'); dish(D, -58, 132, 14, 1, 'p'); dish(D, -36, 78, -10, 1, 'p');
        chair(D, -10, 214, 164, 1); chair(D, 116, 236, 38, 1); chair(D, -112, 250, -28, 1); plate(D, 8, 156, 24, 1.5); cup(D, -4, 100, -30, 1.3); stick(D, 34, 168, 200, 1.3); cup(D, 44, 96, 140, 1.3); plate(D, 26, 64, -14, 1.5); plate(D, 128, 78, 60, 1.5); cup(D, 60, 214, 70, 1.3); plate(D, -52, 192, -40, 1.5); stick(D, -8, 292, 70, 1.3); } });
    // 19  close: he lies at the foot of his own table
    S(0.38, { you: YOU, he: set(heSunk, 'he', 74, 0, 0, 1), hide: { you: true }, cam: { x: 86, y: 48, z: 1.34 }, fx: { shake: [0, 3], dust: [36, -1] }, back: function (D) { hall(D, { torn: 1 }); wreck(D, E); litter(D); }, over: function (D) { chair(D, 118, 14, 84, 0.86); } });
    // 20  the picture it leaves
    S(0.85, { you: P(YOU, { t: 86, h: -14 }), he: heKneel, cam: { x: 0, y: 68, z: 0.84 }, back: function (D, cam) { B.after.feast.back(D, cam, E); } });
    return shots;
  }

  // ================================================================ he holds all three
  function his(o) {
    var shots = [], none = { you: true, he: true };
    function S(d, s) { s.d = d; shots.push(s); }
    function room(D, x) { hall(D, { x: x || 0 }); for (var i = -4; i < 4; i++) chair(D, i * 58 + 30, 0, 0, 1.12); D.floor('ink'); }
    var youKnee = P(YOU, { y: 22, t: 52, tw: 0.3, h: -20, af: [-60, -80], ab: [-96, -80], b: -4, bl: 38, lf: [15, 0], lb: [-18, 0], c: -100, cl: 0.8 });
    var youSlip = { f: 1, y: 40, t: 118, tw: 0.5, h: -10, r: 38, af: [60, 90], ab: [150, 130], b: null, lf: [24, -8, 1], lb: [28, -22, 1], c: 160, cl: 1.3 };
    var youBack = P(YOU, { y: 8, t: 174, tw: 0.3, h: 4, af: [182, 180], ab: [-172, -178], b: null, lf: [38, 2], lb: [34, 0], c: 184, cl: 0.6 });
    var heSet = P(HE, { t: 62, h: -10, af: [-34, -30], ab: [-150, -110], b: null, lf: [12, 0], lb: [-10, 0] });
    var heHold = P(HE, { t: 74, h: -8, af: [-40, -4], ab: [-54, -14], b: null });
    var hePull = P(HE, { t: 104, tw: 0.8, h: -8, af: [150, 172], ab: [140, 165], b: null, lf: [16, 0], lb: [-14, 0], c: 10, cl: 1.2 });
    var heLid = P(HE, { t: 64, h: -26, af: [66, 30], ab: [-130, -70], b: null });

    // the row of three on his table, the middle one is always the third
    function row(D, y) { dish(D, -44, y, 0, 1, 'r'); dish(D, -2, y, 0, 1, 'r'); }
    // 1  middle: the third dish is put down in its line. You are on one knee on his table
    var r1 = set(heSet, 'he', 96, 0, 0, 1.12), y1 = set(P(youKnee, { b: null }), 'you', -74, TOP, 0, 1);
    S(0.5, { you: y1, he: r1, cam: { x: 8, y: 84, z: 0.82 }, back: function (D) { room(D); table(D, 72, 0, 0, { L: 600 }); }, over: function (D) { var i; for (i = 0; i < 3; i++) dish(D, 42 - i * 36, TOP, 0, 0.86, 'r'); } });
    // 2  close: it stands a little crooked. Now it does not
    var r2 = set(P(heSet, { t: 58, h: -18, af: [-40, -56] }), 'he', 92, 0, 0, 1.12);
    S(0.34, { you: YOU, he: r2, hide: { you: true }, cam: { x: 46, y: 84, z: 1.8 }, back: function (D) { hall(D, { x: 70 }); D.floor('ink'); table(D, 72, 0, 0, { L: 600 }); }, over: function (D) { row(D, TOP); dish(D, 40, TOP, 0, 1, 'r'); } });
    // 3  wide: he takes the cloth by its end, and bows
    var y3 = set(youKnee, 'you', -150, TOP, 0, 1), r3 = set(heHold, 'he', 128, 0, 0, 1.12), h3 = hand(r3, 'he');
    function things(D, dx) { var i; for (i = 0; i < 3; i++) dish(D, -52 + i * 44, TOP, 0, 1, 'r'); cup(D, -92, TOP, 0, 1); cup(D, -196, TOP, 0, 1); stick(D, 66, TOP, 0, 1); stick(D, -112, TOP, 0, 1); plate(D, -212, TOP, 0, 1); }
    S(0.5, { you: y3, he: r3, cam: { x: -22, y: 104, z: 0.5 }, back: function (D) { room(D); table(D, 92, 0, 0, { L: 340 }); edge(D, [90, TOP, 90, TOP - 18, h3[0], h3[1] - 7, h3[0], h3[1] + 2], 0, 0, 0, 1, 'accent', 2); }, over: function (D) { things(D); } });
    // 4  one pull. Nothing on the table moves but you
    var r4 = set(hePull, 'he', 116, 0, 0, 1.12), h4 = hand(r4, 'he'), y4 = P(youSlip, { x: -14, y: 98 });
    S(0.12, { you: y4, he: r4, cue: 'break', cam: { x: 46, y: 86, z: 0.66 }, fx: { lines: 1 }, back: function (D) { hall(D); D.floor('ink'); table(D, 88, 0, 0, { L: 600, bare: 1 }); }, over: function (D) { row(D, TOP); dish(D, 40, TOP, 0, 1, 'r'); edge(D, [-20, 66, 26, 84, 60, 74, 96, 98, h4[0] - 6, h4[1] + 5, h4[0] + 2, h4[1] - 8, 104, 78, 66, 56, 30, 66, 6, 50], 0, 0, 0, 1, 'accent', 2); } });
    // 5  you come down on the bare wood, on your back
    var y5 = set(youBack, 'you', -34, TOP, 0, 1);
    S(0.32, { you: y5, he: HE, hide: { he: true }, cue: 'land', cam: { x: -28, y: 70, z: 1.2 }, fx: { shake: [0, 4] }, back: function (D) { hall(D, { x: -60 }); D.floor('ink'); table(D, 300, 0, 0, { L: 700, bare: 1 }); }, over: function (D) { dish(D, 36, TOP, 0, 1, 'r'); plate(D, -92, TOP, 0, 1); } });
    // 6  what you see from there
    S(0.5, { hide: none, cam: { x: 0, y: 0, z: 1.001 }, back: function (D) {
      var K = (R.Mask && R.Mask.shape) || [[-0.55, 1], [0.55, 1], [0.72, 0.35], [0.5, -0.55], [0, -1], [-0.5, -0.55], [-0.72, 0.35]], p = [], i, a; D.fill('paper'); D.poly([-70, 400, -34, 400, -34, 118, -52, 92, -70, 118], 'mid'); D.poly([48, 400, 84, 400, 84, 134, 66, 108, 48, 134], 'mid');
      D.poly([-96, -200, -84, -50, -52, -8, -20, 6, 20, 6, 52, -8, 84, -50, 96, -200], 'ink'); D.poly([54, -20, 78, 20, 72, 74, 58, 74, 60, 28, 34, -14], 'ink');
      D.poly([-12, -40, 14, -40, 22, -96, 2, -78, -16, -110], 'red');
      for (i = 0; i < 9; i++) { a = (180 + i * 22.5) * DEG; D.disc(M.cos(a) * 42, -4 + M.sin(a) * 32, 12.5, 'ink'); } for (i = 0; i < 9; i++) { a = (180 + i * 22.5) * DEG; D.disc(M.cos(a) * 42, -4 + M.sin(a) * 32, 11, 'mask'); }
      D.poly([-38, 6, 38, 6, 44, 34, 30, 66, 0, 76, -30, 66, -44, 34], 'ink'); for (i = 0; i < K.length; i++) p.push(K[i][0] * 38, 28 + K[i][1] * 38); D.poly(p, 'mask');
      dish(D, 53, 72, 8, 1.35, 'r');
    } });

    // from straight above: x across the table, y along it. No cloth, no guests, three places for a dish
    function setting(D, y, who) { ring(D, 0, y, 38, 'mask', 1.6); ring(D, 0, y, 31, 'accent', 1); if (who) lid(D, 0, y, 33); }
    function lid(D, x, y, r) { ring(D, x, y, r, 'red', 1.8); ring(D, x, y, r * 0.8, 'red', 1); edge(D, [-0.34, -0.09, -0.24, -0.17, 0.24, -0.17, 0.34, -0.09, 0.34, 0.09, 0.24, 0.17, -0.24, 0.17, -0.34, 0.09], x, y, 0, r, 'red', 1.8); }
    function seat(D, x, y, a) { put(D, [-13, -12, 13, -12, 15, 12, -15, 12], x, y, a, 1, 'paper'); put(D, [-17, -20, 17, -20, 17, -15, -17, -15], x, y, a, 1, 'paper'); put(D, [-13, -16, -10, -16, -10, -11, -13, -11], x, y, a, 1, 'paper'); put(D, [13, -16, 10, -16, 10, -11, 13, -11], x, y, a, 1, 'paper'); }
    var LT = 206;
    function above(D, o2) {
      var i, y; D.fill('ink'); D.box(-66, -LT, 132, LT * 2, 'mid'); D.box(-24, -LT, 1.5, LT * 2, 'ink'); D.box(23, -LT, 1.5, LT * 2, 'ink');
      for (i = -3; i < 4; i++) { y = i * 56; seat(D, -88, y, -90); seat(D, 88, y, 90); if (i !== 0 && i !== -1) { ring(D, -54, y + 28, 8, 'mask', 1.3); ring(D, 54, y + 28, 8, 'mask', 1.3); } }
      seat(D, 0, LT + 22, 180); seat(D, 0, -LT - 22, 0);
      setting(D, 98, 1); setting(D, -98, 1); setting(D, 0, 0);
      edge(D, [6, 14, 30, 24, 46, 14, 62, 18, 50, 24, 56, 32, 32, 35, 4, 21], 0, 0, 0, 1, 'mask', 1.2);
      knife(D);
      if (!o2.shut) lying(D); else lid(D, 0, 0, 33);
    }
    // you, laid straight: the hood to the head of the table, the hands at your sides, your sword where the knife goes
    function lying(D) {
      D.poly([-9, 10, 9, 10, 13, -16, 8, -13, 5, -17, 5, -29, 1, -29, 0, -15, -1, -29, -5, -29, -5, -17, -8, -13, -13, -16], 'ink');
      D.poly([-9, 14, -15, 9, -18, -9, -14, -10, -10, 6], 'ink'); D.poly([9, 14, 15, 9, 18, -9, 14, -10, 10, 6], 'ink');
      D.poly([-14, 9, -5, 3, 0, 5, 5, 3, 14, 9, 9, 17, -9, 17], 'you'); D.poly([-8, 13, 8, 13, 9, 20, 5, 25, 1, 33, -5, 25, -9, 20], 'ink');
    }
    function knife(D) {
      edge(D, [47, -34, 51, -34, 51, 24, 47, 30], 0, 0, 0, 1, 'mask', 1); D.poly([44, -30, 54, -30, 54, -34, 51, -34, 51, -46, 47, -46, 47, -34, 44, -34], 'ink');
      edge(D, [-51, -46, -47, -46, -47, 8, -43, 12, -43, 30, -45, 30, -46, 16, -48, 16, -48, 30, -50, 30, -50, 16, -52, 16, -53, 30, -55, 30, -55, 12, -51, 8], 0, 0, 0, 1, 'mask', 1);
    }
    // 7  straight above, near
    S(0.6, { hide: none, cam: { x: 0, y: -10, z: 1.45 }, back: function (D) { above(D, {}); } });
    // 8  far: all of it, and nobody
    var c8 = { x: 0, y: -46, z: 0.5 };
    S(0.6, { hide: none, cam: c8, back: function (D) { above(D, {}); } });
    // 9, 10  the lid
    function arm(D, x, y, s) { put(D, [-9, 6, 9, 6, 16, 240, -16, 240], x, y, -24, s, 'ink'); put(D, [-12, 14, 12, 14, 13, 24, -13, 24], x, y, -24, s, 'mask'); put(D, [-7, -7, 7, -7, 9, 14, -9, 14], x, y, -24, s, 'ink'); }
    S(0.16, { hide: none, cam: { x: 0, y: -10, z: 1.1 }, back: function (D) { above(D, {}); lid(D, 4, 104, 72); arm(D, 4, 104, 1.3); } });
    S(0.2, { hide: none, cam: { x: 0, y: -10, z: 1.45 }, back: function (D) { above(D, {}); lid(D, 3, 26, 42); arm(D, 3, 26, 1); } });
    // 11  shut. An end of your scarf is left outside
    S(1.1, { hide: none, cue: 'land', cam: { x: 0, y: -24, z: 0.81 }, back: function (D) { above(D, { shut: 1 }); } });
    return shots;
  }

  R.Beats.moments.feast = function (o) { o = o || {}; return o.side === 'r' ? his(o) : mine(o); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
