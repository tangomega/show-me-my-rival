// SHOW ME MY RIVAL 2.0 - the Wake's big moment: "The strap comes down. They all look up."
// The coffin leaves the grave on its red strap, goes round once and comes down on the Rival, who carries it from then on.
// A reel of held drawings for R.Beats.stage().reel(): R.Beats.moments.wake({ ending, W, H }) -> shots.
(function (R) {
  'use strict';
  var M = Math, DEG = M.PI / 180, B = R.Beats;
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  function dir(a) { return [M.cos(a * DEG), M.sin(a * DEG)]; }
  // a flat shape, turned (a: where its local +y points, 90 = upright), sized and put down
  function put(D, pts, x, y, a, s, col, k) { var c = M.cos((a - 90) * DEG), sn = M.sin((a - 90) * DEG), o = [], i; for (i = 0; i < pts.length; i += 2) o.push(x + (pts[i] * c - pts[i + 1] * sn) * s, y + (pts[i] * sn + pts[i + 1] * c) * s); D.poly(o, col, k); }
  function at(x, y, a, s, lx, ly) { var c = M.cos((a - 90) * DEG), sn = M.sin((a - 90) * DEG); return [x + (lx * c - ly * sn) * s, y + (lx * sn + ly * c) * s]; }

  // ------------------------------------------------------------------ the things
  // the coffin: six sides, a lid in the middle tone, and his red strap twice round it. a: where its head end points. The strap leaves at the head end.
  var BOX = [-11, -44, 11, -44, 19, 16, 10, 44, -10, 44, -19, 16], LID = [-7, -39, 7, -39, 14, 15, 7, 39, -7, 39, -14, 15];
  function coffin(D, x, y, a, s, tails) {
    s = s || 1;
    put(D, BOX, x, y, a, s, 'ink'); put(D, LID, x, y, a, s, 'mid');
    put(D, [-19.5, 11, 19.5, 11, 19.5, 20, -19.5, 20], x, y, a, s, 'red'); put(D, [-13.5, -30, 13.5, -30, 13, -24, -13, -24], x, y, a, s, 'red');
    put(D, [-2.5, 11, 2.5, 11, 2.5, 46, -2.5, 46], x, y, a, s, 'red');
    if (tails) {                                                                              // what the last ending left of his scarf hangs from the foot end: cut short, whole, knotted
      var n = tails === 'S' ? 9 : 24, e = at(x, y, a, s, 6, -42);
      D.box(e[0] - 2, e[1] - n, 4, n, 'red'); if (tails === 'F') D.box(e[0] - 4, e[1] - 15, 8, 6, 'red');
    }
  }
  function coffinHead(x, y, a, s) { return at(x, y, a, s || 1, 0, 45); }
  // the red strap: straight when it pulls, a hanging line when it does not
  function strap(D, x0, y0, x1, y1, th, sag) {
    if (!sag) { D.line(x0, y0, x1, y1, th, 'red'); return; }
    var i, n = 6, px = x0, py = y0, u, qx, qy;
    for (i = 1; i <= n; i++) { u = i / n; qx = x0 + (x1 - x0) * u; qy = y0 + (y1 - y0) * u - sag * 4 * u * (1 - u); D.line(px, py, qx, qy, th, 'red'); px = qx; py = qy; }
  }
  // a mourner: one tall cloth and an empty hood with two horns. Bowed, it is a closed shape; when it looks up the hood shows that nobody is in it.
  // front on, so that no horn can be taken for a beak: heads down, the horns hang; heads up, the neck is out, the horns stand and the hollow is open.
  var CLOTH = [-20, 0, 20, 0, 16, 62, 13, 84, 6, 93, -6, 93, -13, 84, -16, 62];
  var LOW = [[-9, -9, 9, -9, 12, -2, 9, 6, 3, 10, -3, 10, -9, 6, -12, -2], [-10, -3, -4, 8, -26, -13], [10, -3, 4, 8, 26, -13]];
  var HIGH = [[-6, -24, 6, -24, 12, -9, 13, 3, 8, 13, -8, 13, -13, 3, -12, -9], [-13, 2, -5, 13, -19, 33], [13, 2, 5, 13, 19, 33]], HOLLOW = [-4, -11, 4, -11, 9, -3, 9, 4, 4, 10, -4, 10, -9, 4, -9, -3];
  function mourner(D, x, tx, ty, s) {
    s = s || 1; var up = ty > 0, hy = (up ? 108 : 92) * s, a = up ? M.max(62, M.min(118, M.atan2(ty - hy, tx - x) / DEG)) : 90, L = up ? HIGH : LOW, i;
    put(D, CLOTH, x, 0, 90, s, 'mid'); for (i = 0; i < 3; i++) put(D, L[i], x, hy, a, s, 'mid'); if (up) put(D, HOLLOW, x, hy, a, s, 'ink');
  }
  function mourners(D, tx, ty, s, gap, off) { gap = gap || 62; for (var i = -7; i < 7; i++) mourner(D, (i + 0.5) * gap + (off || 0), tx, ty, s); }
  function candles(D, out) { for (var i = 0; i < 9; i++) { var x = -248 + i * 62; D.box(x - 1.5, 0, 3, 13, 'ink'); if (!out) D.box(x - 1.5, 14, 3, 5, 'accent'); } }
  // the ground with the grave in it. open: 0 whole, 1 its edges torn out, 2 and the floor cracked where the coffin came down
  var GX = 38, GD = 66;
  function ground(D, open) {
    D.poly([-1400, 0, 1400, 0, 1400, -900, -1400, -900], 'ink');
    D.box(-GX, -GD, GX * 2, GD + 1, 'paper'); D.poly([GX, 0, GX - 9, -9, GX - 9, -GD, GX, -GD], 'mid');
    if (open) {
      D.poly([-GX + 1, 1, -GX - 13, 1, -GX - 6, -9, -GX + 1, -24], 'paper'); D.poly([GX - 1, 1, GX + 13, 1, GX + 5, -14, GX - 1, -32], 'paper');
      D.poly([-8, -GD, 20, -GD, 10, -GD + 12], 'ink'); D.poly([-30, -GD, -12, -GD, -24, -GD + 8], 'ink');
    }
    D.box(-GX - (open ? 14 : 0), -4, (GX + (open ? 14 : 0)) * 2, 4, 'ink');                    // the far edge, where the row stands
    if (open > 1) { D.poly([52, 1, 60, 1, 57, -20, 66, -44, 50, -22], 'paper'); D.poly([76, 1, 83, 1, 92, -14, 88, -34, 80, -14], 'paper'); D.poly([100, 1, 106, 1, 122, -10], 'paper'); }
  }
  function sky(D) { D.fill('paper'); }
  // earth: big flat clods thrown up out of (x, y). r: how far they have got, s: their size
  var CLOD = [[-0.95, 0.55, 13], [-0.62, 0.95, 17], [-0.3, 0.7, 9], [0.34, 1.05, 14], [0.62, 0.65, 19], [1, 0.8, 11], [-1.25, 0.2, 9], [1.3, 0.3, 12]];
  function earth(D, x, y, r, s, n) { for (var i = 0, w; i < (n || CLOD.length); i++) { w = CLOD[i]; put(D, [-0.7, -0.4, 0.5, -0.6, 0.8, 0.3, -0.1, 0.8], x + w[0] * r, y + w[1] * r, 40 + i * 67, w[2] * (s || 1), i % 3 === 2 ? 'mid' : 'ink'); } }

  // ------------------------------------------------------------------ the bodies
  function form(p) { return P(p, { form: p.form || 'wake' }); }
  function hand(p, who) { return B.body(who === 'he' ? form(p) : p, who === 'he' ? 'rival' : 'you').hand; }
  // you, the hooded one, at the grave's left edge
  var YOU = { x: -62, f: 1, b: null, c: -110, cl: 0.9 };
  var youHold = P(YOU, { y: 43, t: 74, tw: 0.3, h: -14, af: [-44, -20], ab: [-52, -34], lf: [15, 0], lb: [-12, 0] });                          // the strap in both hands, slack
  var youGrip = P(YOU, { x: -72, y: 36, t: 98, tw: 0.4, h: -26, af: [-6, 0], ab: [-30, 6], lf: [26, 0], lb: [2, 0], c: -140, cl: 1 });            // the first pull
  var youBack = P(YOU, { x: -84, y: 29, t: 134, tw: 0.4, h: -52, af: [-6, -16], ab: [-16, -20], lf: [36, 0], lb: [24, 0], c: -150, cl: 1.2 });    // one straight plank from the heels to the hood
  var youRip  = P(YOU, { x: -80, y: 32, t: 118, tw: 0.6, h: 14, af: [60, 76], ab: [46, 66], lf: [30, 0], lb: [-10, 0], c: -40, cl: 1.3 });      // the hands go up past the head
  var youTurn = P(YOU, { x: -62, f: -1, y: 33, t: 112, tw: 0.8, h: -8, af: [22, 12], ab: [8, 6], lf: [26, 0], lb: [-12, 0], c: 200, cl: 1.4 });  // turned right round, thrown back against the weight
  var youSpin = P(YOU, { x: -62, y: 38, t: 104, tw: -0.4, h: 26, af: [78, 62], ab: [66, 58], lf: [18, 0], lb: [-16, 0], c: 180, cl: 1.3 });      // both arms up after it
  var youSlam = P(YOU, { x: -62, y: 28, t: 40, tw: 0.6, h: 24, af: [-30, -14], ab: [-44, -24], lf: [22, 0], lb: [-22, 0], c: 150, cl: 1.4 });     // and down with the whole back
  var youEnd  = { x: -60, y: 43, f: 1, t: 80, tw: 0.3, af: [-70, -20], ab: 'grip', b: 35, lf: [14, 0], lb: [-13, 0], c: -110, cl: 0.9 };          // on guard again
  // he: tall, horned, the spade planted like a staff
  var HE = { x: 66, f: -1, form: 'wake', c: -100, cl: 1 };
  var heStand = P(HE, { y: 46, t: 88, tw: 0.2, h: -24, af: [-62, -20], ab: [-96, -84], b: 96, lf: [9, 0], lb: [-9, 0] });                       // bowed over the grave like the others
  var heStart = P(HE, { x: 74, y: 43, t: 108, tw: 0.3, h: 10, af: [-20, 30], ab: [-130, -110], b: 62, lf: [18, 0], lb: [-12, 0], c: -50, cl: 1.3 });   // the ground has gone off beside him
  var heUp    = P(HE, { x: 68, y: 46, t: 94, tw: 0.2, h: 44, af: [-64, -40], ab: [-98, -86], b: 98, lf: [8, 0], lb: [-10, 0] });                 // he looks up and does not move
  var heUnder = P(HE, { x: 78, y: 21, t: 8, tw: 0.3, h: -10, af: [-50, -80], ab: [-70, -86], b: null, lf: [14, 0], lb: [-24, 0], c: 40, cl: 1.2 });   // driven into the ground
  var heKnee  = P(HE, { x: 76, y: 23, t: 26, tw: 0.3, h: -6, af: [-70, -84], ab: [-96, -80], b: null, lf: [18, 0], lb: [-24, 0], c: -10, cl: 0.5 });
  var heRise  = P(HE, { x: 72, y: 29, t: 44, tw: 0.3, h: 2, af: [-40, -30], ab: [-110, -96], b: 96, lf: [18, 0], lb: [-18, 0], c: -60, cl: 0.9 });
  var heCarry = P(HE, { x: 66, y: 38, t: 56, tw: 0.3, h: 8, af: [-46, -30], ab: [-116, -100], b: 96, lf: [15, 0], lb: [-15, 0], c: -96, cl: 1 });     // he stands again, bent, and it stays on him

  var BOW = [0, -30];                                                                          // where the row looks: down into the hole
  // the place it leaves: the open grave, and the coffin on the back of whoever carries it (f: which way he looks)
  (B.after = B.after || {}).wake = {
    back: function (D) { sky(D); mourners(D, BOW[0], BOW[1]); ground(D, 2); },
    carried: function (D, k, f, E) {
      var a = M.atan2(k.chest[1] - k.back[1] + 14, (k.chest[0] - k.back[0]) || f) / DEG, x, y, e; a = f > 0 ? M.max(50, M.min(100, a)) : M.max(80, M.min(130, a < 0 ? a + 360 : a));
      x = k.back[0] - f * 15; y = k.back[1] + 6; coffin(D, x, y, a, 1, E);
      e = at(x, y, a, 1, f * 17, 15); D.line(e[0], e[1], k.chest[0], k.chest[1], 5, 'red');
    }
  };

  R.Beats.moments.wake = function (o) {
    var E = o && o.ending, shots = [];
    function S(d, s) { s.d = d; shots.push(s); }
    function scene(D, look, open, out) { sky(D); mourners(D, look[0], look[1]); if (!open || out) candles(D, out); ground(D, open); }
    // the coffin lying along his bent back, and the strap that comes from it over the shoulder into his fist
    function carried(D, p, s, up, grip) {
      var k = B.body(form(p), 'rival'), a = 180 - p.t, n = dir(a - 90), h = hand(p, 'he'), w = up * s, x = k.back[0] + n[0] * w, y = k.back[1] + n[1] * w, e;
      coffin(D, x, y, a, s, E);
      if (grip) { e = at(x, y, a, s, -19, 15); D.line(e[0], e[1], k.chest[0], k.chest[1], 5, 'red'); D.line(k.chest[0], k.chest[1], h[0], h[1], 4, 'red'); }
    }
    // the taut strap: out of the fists, over the grave's edge, down to the coffin
    function taut(D, p, x, y, a) { var h = hand(p, 'you'), e = coffinHead(x, y, a, 0.76); D.line(h[0], h[1], -GX - 1, 2, 3, 'red'); D.line(-GX - 1, 2, e[0], e[1], 3, 'red'); }
    function pull(D, p, x, y, a, s, th) { var h = hand(p, 'you'), e = coffinHead(x, y, a, s); D.line(h[0], h[1], e[0], e[1], th, 'red'); }

    // 1  wide: the grave between them, the coffin in it, the row behind with every head down
    S(0.6, { you: youHold, he: heStand, cam: { x: 0, y: 62, z: 0.74 },
      back: function (D) { scene(D, BOW, 0); coffin(D, 4, -46, 180, 0.76); },
      over: function (D) { var h = hand(youHold, 'you'), e = coffinHead(4, -46, 180, 0.76); strap(D, h[0], h[1], -GX + 3, 0, 3, 5); D.line(-GX + 3, 0, e[0] + 1, e[1], 3, 'red'); } });
    // 2  very close: the fists close on the red strap
    S(0.3, { you: youGrip, he: heStand, cam: { x: -52, y: 58, z: 2.5 }, hide: { he: true },
      back: function (D) { sky(D); ground(D, 0); },
      over: function (D) { var h = hand(youGrip, 'you'); D.line(h[0], h[1], -GX + 6, 0, 3.4, 'red'); D.line(h[0] - 3, h[1] - 4, h[0] - 1, h[1] + 4, 2.4, 'red'); D.line(h[0] - 8, h[1] - 4, h[0] - 6, h[1] + 4, 2.4, 'red'); } });
    // 3  middle, low: the whole body goes back, heels in; the coffin stirs
    S(0.22, { you: youBack, he: heStand, cam: { x: -46, y: 24, z: 1.02 }, hide: { he: true }, fx: { dust: [-58, -1] },
      back: function (D) { sky(D); mourners(D, BOW[0], BOW[1]); ground(D, 0); coffin(D, 4, -40, 172, 0.76); },
      over: function (D) { taut(D, youBack, 4, -40, 172); } });
    // 4  the held breath: wide and still
    S(0.55, { you: youBack, he: heStand, cam: { x: -4, y: 54, z: 0.7 },
      back: function (D) { scene(D, BOW, 0); coffin(D, 4, -34, 162, 0.76); },
      over: function (D) { taut(D, youBack, 4, -34, 162); } });
    // 5  it breaks out, straight up, taller than any of them
    S(0.09, { you: youRip, he: heStart, cam: { x: -2, y: 74, z: 0.8 }, cue: 'break', fx: { shake: [0, -4] },
      back: function (D) { scene(D, BOW, 1); },
      under: function (D) { earth(D, 0, 0, 62, 1.1); coffin(D, 0, 62, 96, 1.45); },
      over: function (D) { pull(D, youRip, 0, 62, 96, 1.45, 4); } });
    // 6  far: over the row
    S(0.09, { you: youRip, he: heStart, cam: { x: -6, y: 128, z: 0.5 }, fx: { shake: [0, 3] },
      back: function (D) { scene(D, BOW, 1); },
      under: function (D) { earth(D, 0, 10, 96, 1.2); coffin(D, -28, 236, 122, 1.7); },
      over: function (D) { pull(D, youRip, -28, 236, 122, 1.7, 5); } });
    // 7  close on you, turned right round against its weight
    S(0.1, { you: youTurn, he: heStart, cam: { x: -112, y: 66, z: 1.06 }, hide: { he: true }, fx: { lines: 1 },
      back: function (D) { sky(D); ground(D, 1); },
      over: function (D) { coffin(D, -146, 104, -24, 1); pull(D, youTurn, -146, 104, -24, 1, 4); } });
    // 8  it comes round between them and us, as big as the picture
    S(0.11, { you: youSpin, he: heStart, cam: { x: 0, y: 84, z: 0.62 }, fx: { lines: -1 },
      back: function (D) { scene(D, BOW, 1); },
      over: function (D) { coffin(D, 12, 172, 190, 2.7); pull(D, youSpin, 12, 172, 190, 2.7, 9); } });
    // 9  very far, from low: it climbs, and the row has not moved yet
    var FAR = { x: 96, y: 210, z: 0.35 };
    function far(D, look) { sky(D); mourners(D, look[0], look[1], 1.65, 130, 40); ground(D, 1); }
    S(0.12, { you: youSpin, he: heStart, cam: FAR,
      back: function (D) { far(D, BOW); }, over: function (D) { coffin(D, 262, 330, 205, 1.3); pull(D, youSpin, 262, 330, 205, 1.3, 6); } });
    // 10  the top of the circle. They all look up.
    S(0.95, { you: youSpin, he: heUp, cam: FAR,
      back: function (D) { far(D, [230, 520]); }, over: function (D) { coffin(D, 236, 512, 236, 1.3); pull(D, youSpin, 236, 512, 236, 1.3, 6); } });
    // 11  close: the mask turned up. He does not move.
    S(0.34, { you: youSlam, he: heUp, cam: { x: 58, y: 118, z: 1.6 }, hide: { you: true },
      back: function (D) { sky(D); mourner(D, 14, 30, 600); mourner(D, 118, 100, 600); ground(D, 1); } });
    // 12  it turns over, high above him
    S(0.1, { you: youSlam, he: heUp, cam: { x: 24, y: 162, z: 0.48 },
      back: function (D) { scene(D, [70, 400], 1); },
      over: function (D) { coffin(D, 66, 318, 130, 2.5); pull(D, youSlam, 66, 318, 130, 2.5, 6); } });
    // 13  flat over him, wider than the grave
    S(0.13, { you: youSlam, he: heUp, cam: { x: 26, y: 112, z: 0.66 },
      back: function (D) { scene(D, [70, 260], 1); },
      over: function (D) { coffin(D, 34, 214, 176, 2.65); pull(D, youSlam, 34, 214, 176, 2.65, 6); } });
    // 14  it lands on him: the one drawing with paper and ink changed over
    S(0.1, { you: youSlam, he: heUnder, cam: { x: 68, y: 50, z: 1.12 }, hide: { you: true }, cue: 'land', fx: { inv: 1, shake: [0, 5] },
      back: function (D) { sky(D); ground(D, 2); },
      over: function (D) { carried(D, heUnder, 1.35, 20); } });
    S(0.1, { you: youSlam, he: heUnder, cam: { x: 34, y: 54, z: 0.88 }, fx: { shake: [0, -4], dust: [30, -1] },
      back: function (D) { scene(D, BOW, 2); },
      under: function (D) { earth(D, 90, 14, 112, 0.9, 6); }, over: function (D) { carried(D, heUnder, 1.35, 20); } });
    // 16  wide: the dust falls, he is down under it, and the heads go down again
    S(0.5, { you: youSlam, he: heKnee, cam: { x: 12, y: 74, z: 0.64 }, fx: { dust: [30, -1] },
      back: function (D) { scene(D, BOW, 2); },
      over: function (D) { carried(D, heKnee, 1.25, 22); } });
    // 17  close: he gets up under it
    S(0.42, { you: youEnd, he: heRise, cam: { x: 74, y: 66, z: 1.3 }, hide: { you: true },
      back: function (D) { sky(D); mourners(D, BOW[0], BOW[1]); ground(D, 2); },
      over: function (D) { carried(D, heRise, 1.2, 24, 1); } });
    // 18  the picture it leaves: he carries it, they bow again, the grave is open between you
    S(0.95, { you: youEnd, he: heCarry, cam: { x: 14, y: 60, z: 0.78 },
      back: function (D) { scene(D, BOW, 2); },
      over: function (D) { carried(D, heCarry, 1.15, 24, 1); } });
    return shots;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
