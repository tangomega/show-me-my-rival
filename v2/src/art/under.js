// SHOW ME MY RIVAL 2.0 - R.Under: what is under every mask. Bone white, twice your height, bent, no face: a rim
// round a hole in the shape of the mask you see through. It has nothing of its own; it is built from the run's record.
//   record = { endings:[six of 'S' kill | 'G' spare | 'F' betray], most:'S'|'G'|'F' (the blow you threw most), open:'S'|'G'|'F' }
//   Six joints from the ground up, one for each fight in order: ankles, knees, hips, waist, shoulders, neck.
//     a kill    : cut through. A gap, and all above it sits to one side (the sides take turns) and follows a beat late.
//     a mercy   : whole, and bowed toward you. Every mercy bows it further.
//     a betrayal: put on backwards at that joint.
//   The arms are the blow you threw most: Strike, one arm far too long, its hand flat on the ground toward you;
//   Guard, both forearms grown into one bar across the chest, no hands; Feint, one arm with two elbows.
//   R.Under.record(endings)                 -> record, filled from R.Record where it can be
//   R.Under.draw(g, record, o)              -> o, with o.head, o.hand, o.chest, o.top set (screen points)
//     o: { x, y (feet), s, flip (true: it faces left), t (seconds), pose (a name of R.Fig.P or {lean, crouch, reach}),
//          up (0..7: how many joints have stood up, arms at 7; default all), lag (pixels the cut parts trail),
//          hung:true (upside down, its feet on a ceiling at y),
//          legs:false (it has none),
//          to:{x,y} (screen point the striking arm goes for), cols:{bone, inner}, flat:colour, still:true (no tremble) }
// Authored facing right, feet at (0,0), about 92 pixels tall when nothing bows it. Flat shapes, two tones, whole pixels.
(function (R) {
  'use strict';
  var M = Math, LET = { S: 'k', G: 's', F: 'b', k: 'k', s: 's', b: 'b' };
  var POSE = {
    idle: { lean: 0, crouch: 0, reach: 0 }, ready: { lean: 0.06, crouch: 0.05, reach: 0 },
    windS: { lean: -0.22, crouch: 0.05, reach: -0.5 }, windG: { lean: -0.1, crouch: 0.1, reach: -0.3 }, windF: { lean: 0.1, crouch: 0.2, reach: -0.5 },
    hitS: { lean: 0.34, crouch: 0.12, reach: 1 }, hitG: { lean: 0.2, crouch: 0.15, reach: 0.8 }, hitF: { lean: 0.28, crouch: 0.2, reach: 1 },
    recoil: { lean: -0.42, crouch: 0.05, reach: -0.2 }, stagger: { lean: -0.22, crouch: 0.22, reach: 0 },
    kneel: { lean: 0.3, crouch: 0.62, reach: 0 }, down: { lean: 1.1, crouch: 0.9, reach: 0 }, fly: { lean: -0.8, crouch: 0.2, reach: 0 }
  };
  function dir(a) { return [M.sin(a), -M.cos(a)]; }                    // 0 is up, more is toward where it faces
  function add(p, d, l) { return [p[0] + d[0] * l, p[1] + d[1] * l]; }
  function mixn(a, b, t) { return a + (b - a) * t; }
  function sat(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function knee(h, f, l, sign) {                                       // two bones of length l from h to f, bent to `sign`
    var dx = f[0] - h[0], dy = f[1] - h[1], d = M.min(2 * l - 0.01, M.sqrt(dx * dx + dy * dy) || 0.01), a = M.sqrt(l * l - d * d / 4), mx = (h[0] + f[0]) / 2, my = (h[1] + f[1]) / 2;
    return [mx + (dy / d) * a * sign * -1, my - (dx / d) * a * sign * -1];
  }
  function record(endings) {
    var e = (endings || []).slice(0, 6), most = 'S', open = 'S', b, k;
    while (e.length < 6) e.push('S');
    try { b = R.Record.data.sum.blows; most = b.G > b.S && b.G >= b.F ? 'G' : b.F > b.S && b.F > b.G ? 'F' : 'S'; k = R.Record.data.first; k = k && k.nave && k.nave.m; if (k && 'SGF'.indexOf(k.charAt(0)) >= 0) open = k.charAt(0); } catch (err) { /* no record yet */ }
    return { endings: e, most: most, open: open };
  }

  function draw(g, rec, o) {
    var D = R.D, e = [], i, s = o.s || 1, f = o.flip ? -1 : 1, t = o.t || 0, c = o.cols || {}, bone = o.flat || c.bone || 10, inner = o.flat || c.inner || 11;
    for (i = 0; i < 6; i++) e.push(LET[(rec.endings || [])[i]] || 'k');
    var P = typeof o.pose === 'string' ? (POSE[o.pose] || POSE.idle) : (o.pose || POSE.idle), up = o.up === undefined ? 7 : o.up;
    var is = function (j, ch) { return e[j] === ch; };
    var stood = function (j) { return sat(up - j); };                  // 0 folded, 1 standing, for joint j
    var breath = o.still ? 0 : M.sin(M.floor(t * 6) / 6 * 1.7) * 0.02;
    // ---- the bones
    var lean = 0.05 + (P.lean || 0) + breath, crouch = M.max(P.crouch || 0, 1 - 0.5 * (stood(0) + stood(1)) * 1), L = 25;
    if (is(0, 's')) lean += 0.14;
    var feet = [[7, 0], [-8, 0]], mid = [0, 0], legA = lean * 0.6;
    if (is(1, 's')) lean += 0.16;
    var hip = add(mid, dir(legA), 2 * L * (1 - crouch * 0.62) - 1), kn = is(1, 'b') ? -1 : 1;
    var cross = is(2, 'b'), hipsX = cross ? [-3, 3] : [3, -3];
    if (is(2, 's')) lean += 0.36;
    var fold = function (j, a, sign) { return mixn(sign * 1.5, a, stood(j)); };      // a folded joint lies flat, like a rule
    var a0 = fold(2, lean + (is(2, 'b') ? -0.22 : 0.04), 1), waist = add(hip, dir(a0), 11);
    if (is(3, 's')) lean += 0.4;
    var a1 = fold(3, is(3, 'b') ? -(lean * 0.5) - 0.42 : lean + 0.1, -1), chest = add(waist, dir(a1), 23);
    if (is(3, 'b')) lean = a1;
    if (is(4, 's')) lean += 0.5;
    var a2 = fold(4, lean + 0.22, 1), neck = add(chest, dir(a2), 12);
    var a3 = fold(5, is(5, 's') ? a2 + 1.15 : is(5, 'b') ? a2 - 2.55 : a2 + 0.12, -1), head = add(neck, dir(a3), 12);
    // ---- cuts: each moves all above it to one side, and the sides take turns up the body
    var off = [[0, 0]], sg = 1, lag = o.lag || 0, n = 0;
    for (i = 0; i < 6; i++) { var q = off[i].slice(); if (is(i, 'k') && stood(i) > 0.5) { n++; q[0] += 5 * sg - lag * 0.5; q[1] -= 2; sg = -sg; } off.push(q); }
    var step = M.floor(t * 8), who = o.still ? -1 : (step * 7 + 3) % 11;         // one piece trembles at a time
    function X(p, l) { return o.x + f * (p[0] + off[l][0] + (who === l ? ((step >> 1) % 2 ? 1 : -1) : 0)) * s; }
    function Y(p, l) { return o.y + (o.hung ? -1 : 1) * (p[1] + off[l][1]) * s; }      // hung: it stands on the ceiling, feet at o.y
    function bar(a, b, l, w, col, l2) { D.line(g, X(a, l), Y(a, l), X(b, l2 === undefined ? l : l2), Y(b, l2 === undefined ? l : l2), col, M.max(2, w * s)); }
    function quad(a, b, wa, wb, l, col) {                               // a tapering slab from a to b
      var dx = b[0] - a[0], dy = b[1] - a[1], d = M.sqrt(dx * dx + dy * dy) || 1, nx = -dy / d, ny = dx / d;
      D.poly(g, [X([a[0] + nx * wa, a[1] + ny * wa], l), Y([a[0] + nx * wa, a[1] + ny * wa], l), X([b[0] + nx * wb, b[1] + ny * wb], l), Y([b[0] + nx * wb, b[1] + ny * wb], l),
        X([b[0] - nx * wb, b[1] - ny * wb], l), Y([b[0] - nx * wb, b[1] - ny * wb], l), X([a[0] - nx * wa, a[1] - ny * wa], l), Y([a[0] - nx * wa, a[1] - ny * wa], l)], col);
    }
    function leg(k, col) {
      var h = [hip[0] + hipsX[k], hip[1]], ft = feet[k], kp = knee(h, ft, L, kn), fd = is(0, 'b') ? -1 : 1;
      quad([ft[0] + fd * 2, ft[1] - 0.5], [ft[0], ft[1] - 6], 0.7, 1.3, 0, col);                    // no foot: the leg comes to a point, bent the wrong way if the ankles were betrayed
      quad([ft[0], ft[1] - 6], [kp[0], kp[1] + 2], 1.3, 2.6, 1, col);
      quad([kp[0], kp[1] - 2], h, 2.4, 4.2, 2, col);
      if (!is(1, 'k')) D.disc(g, X(kp, 1), Y(kp, 1), M.max(2, 3.6 * s), col);                         // the knee, a knob
    }
    function fingers(h, a, col) {                                      // three long fingers from a hand, fanned round angle a
      for (var q = -1; q <= 1; q++) bar(h, [h[0] + M.cos(a + q * 0.42) * 8, h[1] + M.sin(a + q * 0.42) * 8], 5, 1.4, col);
    }
    // ---- the arms: the blow thrown most. Offsets are from the shoulder, forward and down.
    var sd = is(4, 'b') ? -1 : 1, hang = is(4, 's') ? 8 : 0, sh = [chest[0], chest[1] + 2], armsOn = up >= 6.5, reach = P.reach || 0, hand = null;
    function at(x, y) { return [sh[0] + sd * x + hang, M.min(-2 - off[5][1], sh[1] + y)]; }
    function farArm() { if (rec.most === 'G' || !armsOn) return; var el = at(-4, 27), h = at(-7 + (reach < 0 ? reach * 8 : 0), 55); bar(sh, el, 5, 3.4, inner); bar(el, h, 5, 2.6, inner); fingers(h, M.PI / 2, inner); }
    function nearArm() {
      if (!armsOn) return;
      var r = sat(reach), back = reach < 0 ? -reach : 0, tgt = o.to ? [(o.to.x - o.x) / (f * s) - off[5][0], (o.to.y - o.y) / s - off[5][1]] : [sh[0] + 46, sh[1] + 20], el, h, e2;
      if (rec.most === 'S') {                                          // far too long; at rest the hand lies flat on the ground, toward you
        el = [mixn(sh[0] + sd * 15 + hang - back * 22, (sh[0] + tgt[0]) / 2, r), mixn(M.min(-12, sh[1] + 30) - back * 26, (sh[1] + tgt[1]) / 2 - 12, r)];
        h = [mixn(sh[0] + sd * 44 + hang - back * 30, tgt[0], r), mixn(-2 - off[5][1] - back * 30, tgt[1], r)];
        bar(sh, el, 5, 4, bone); bar(el, h, 5, 3, bone); D.disc(g, X(el, 5), Y(el, 5), M.max(2, 3 * s), bone);
        fingers(h, r > 0.5 ? M.atan2(tgt[1] - el[1], tgt[0] - el[0]) : (sd > 0 ? 0 : M.PI), bone); hand = h;
      } else if (rec.most === 'F') {                                   // two elbows
        el = at(-15 - back * 6, 17); e2 = at(13, 33); h = [mixn(at(-11, 57)[0], tgt[0], r), mixn(at(-11, 57)[1], tgt[1], r)];
        if (r > 0) e2 = [mixn(e2[0], (el[0] + tgt[0]) / 2 + 6, r), mixn(e2[1], (el[1] + tgt[1]) / 2 + 12, r)];
        bar(sh, el, 5, 4, bone); bar(el, e2, 5, 3.4, bone); bar(e2, h, 5, 2.8, bone); fingers(h, r > 0.5 ? M.atan2(tgt[1] - e2[1], tgt[0] - e2[0]) : M.PI / 2, bone);
        D.disc(g, X(el, 5), Y(el, 5), M.max(2, 3.2 * s), bone); D.disc(g, X(e2, 5), Y(e2, 5), M.max(2, 3.2 * s), bone); hand = h;
      } else {                                                         // Guard: both forearms are one bar across the chest. No hands
        var push = r * 16 - back * 5, s2 = [chest[0] - 3, chest[1] + 4], e0 = [sh[0] + sd * 14 + hang + push, sh[1] + 11], e1 = [sh[0] + sd * 11 + hang + push, sh[1] + 31];
        bar(s2, e1, 5, 3.2, inner); bar(sh, e0, 5, 4, bone); bar([e0[0], e0[1] - 3], [e1[0], e1[1] + 3], 5, 7, bone); hand = [(e0[0] + e1[0]) / 2, (e0[1] + e1[1]) / 2];
      }
    }
    // ---- far things first
    if (o.legs !== false) leg(1, inner);
    farArm(); if (o.legs !== false) leg(0, bone);
    var tb = dir(a1 - M.PI / 2), mid1 = add(waist, dir(a1), 13);       // tb: toward its back
    quad(hip, waist, 7.5, 3.4, 3, bone);                               // the hips, a wedge
    D.disc(g, X(add(mid1, tb, 3), 4), Y(add(mid1, tb, 3), 4), M.max(3, 10.5 * s), bone);   // the barrel of the ribs, and the hump of the back
    quad(waist, chest, 3.6, 9.5, 4, bone);
    D.disc(g, X(add(chest, tb, 5), 5), Y(add(chest, tb, 5), 5), M.max(3, 7.5 * s), bone);
    if (!is(3, 'k')) quad([waist[0], waist[1] + 1], add(waist, dir(a1), 4), 3.2, 3.8, 4, bone);
    for (i = 0; i < 4; i++) { var rb = add(waist, dir(a1), 5 + i * 4.2), fw = [-tb[0], -tb[1]]; bar(add(rb, fw, 0.5), add(rb, fw, 5.5 + i * 1.3), 4, 1.3, inner); }   // the one inner tone: the gaps between the ribs
    for (i = 0; i < 5; i++) { var vb = add(add(hip, dir(a0), 4), dir(a1), i * 6.5); bar(add(vb, tb, 6 + (i > 1 ? 4 : 0)), add(vb, tb, 10.5 + (i > 1 ? 5 : 0)), i < 2 ? 3 : 4, 1.6, bone); }   // the spine stands out of its back
    quad(chest, neck, 2.6, 1.8, 5, bone);
    // the head: a rim round a hole in the shape of the mask. One polygon, the hole cut by the even-odd rule
    var ha = a3 + (is(5, 'b') ? M.PI : 0), cs = M.cos(ha), sn = M.sin(ha), ring = [], hole = [], pts = [], rim = [[-8, -10], [1, -13], [9, -8], [10, 3], [6, 12], [-4, 13], [-9, 5]], msk = [[-1, -7], [6, -6], [6, 4], [2, 9], [-1, 4]];
    function hp(v) { var x = v[0] * cs - v[1] * sn + head[0], y = v[0] * sn + v[1] * cs + head[1]; return [X([x, y], 6), Y([x, y], 6)]; }
    for (i = 0; i <= rim.length; i++) ring = ring.concat(hp(rim[i % rim.length]));
    for (i = 0; i <= msk.length; i++) hole = hole.concat(hp(msk[i % msk.length]));
    pts = ring.concat(hole);
    if (up > 5.5 || up >= 7) D.poly(g, pts, bone); else D.poly(g, ring, bone);
    nearArm();
    o.head = { x: X(head, 6), y: Y(head, 6) }; o.chest = { x: X(chest, 5), y: Y(chest, 5) }; o.hand = hand ? { x: X(hand, 5), y: Y(hand, 5) } : o.chest;
    o.top = M.min(Y(head, 6), Y(chest, 5)) - 10 * s; o.cuts = n;
    return o;
  }
  R.Under = { draw: draw, record: record, POSE: POSE };
})(globalThis.RIVAL = globalThis.RIVAL || {});
