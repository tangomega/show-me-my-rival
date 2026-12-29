// SHOW ME MY RIVAL 2.0 - the Blood Moon's big moment, as held drawings: "The moon comes down to look."
// The twin and you stand mirrored in the flowers. The moon sinks behind your heads until it is the whole sky. Both leap, and are two specks
// on its face; they meet, and the cut goes on through the moon. Then nothing. From straight above: one shadow grows in the flowers. ONE
// shape lands, ink and nothing else, and nobody knows whose it is; the second lands behind its back; the first lifts its head.
// The place afterwards: the moon in two halves, slipped along the cut, huge and low.
//   R.Beats.moments.moon({ ending, W, H }) -> shots for stage.reel()
(function (R) {
  'use strict';
  var B = R.Beats, S = B.stances, M = Math;
  function P(base, o) { var q = {}, k; for (k in base) q[k] = base[k]; for (k in o) q[k] = o[k]; return q; }
  function mir(p) { return P(p, { x: -p.x, f: -(p.f || 1) }); }
  function hash(i) { i = M.imul(i + 1, 2654435761) >>> 0; i ^= i >>> 13; i = M.imul(i, 1274126177) >>> 0; return (i >>> 8) % 1000 / 1000; }

  // ---------------------------------------------------------------- the moon: a flat dark red disc with hard-edged dry seas, all to one side
  // (never two alike side by side: it must not look like a face). gap, slip: the upper half lifted and pushed along the cut, ink between
  var SEAS = [[0.1, 0.97, 0.36, 0.7, 0.3, 0.52, 0.56, 0.34, 0.8, 0.42, 0.86, 0.5, 0.6, 0.79, 0.4, 0.91], [0.62, 0.24, 0.98, 0.2, 0.96, 0.27, 0.7, 0.3],
    [-0.985, -0.14, -0.66, -0.18, -0.6, -0.36, -0.3, -0.42, -0.36, -0.58, -0.6, -0.66, -0.72, -0.69, -0.9, -0.44], [-0.5, -0.8, -0.16, -0.7, 0.24, -0.74, 0.1, -0.8, -0.2, -0.82, -0.36, -0.9]];
  function moon(D, cx, cy, r, gap, slip) {
    var g = (gap || 0) / 2, s = slip || 0, a, i, j, up, p;
    if (g) D.box(cx - r + s, cy - g, r * 2 - s, g * 2, 'ink');
    if (g || s) for (up = -1; up < 2; up += 2) { for (p = [], a = 0; a <= 180; a += 4) p.push(cx + (up > 0 ? s : 0) + r * M.cos(a * M.PI / 180), cy + up * (g + r * M.sin(a * M.PI / 180))); D.poly(p, 'accent'); }
    else D.disc(cx, cy, r, 'accent');
    for (i = 0; i < SEAS.length; i++) { for (p = [], j = 0; j < SEAS[i].length; j += 2) { up = SEAS[i][1] > 0 ? 1 : -1; p.push(cx + (up > 0 ? s : 0) + SEAS[i][j] * r, cy + SEAS[i][j + 1] * r + up * g); } D.poly(p, 'mid'); }
  }

  // ---------------------------------------------------------------- the hill of flowers: ink ground, white cups on its edge and down its face
  // o.flat: [[x, radius], ...]: pressed down there, away from x
  function cup(D, x, y, s, c) { D.poly([x - s, y + s, x - s * 0.5, y - s * 0.6, x + s * 0.5, y - s * 0.6, x + s, y + s, x, y + s * 0.3], c); }
  function field(D, cam, o) {
    o = o || {}; var i, j, k, x, h, y, f, s, pz = 1 / cam.z, n;
    D.floor('ink');
    for (i = 0; i < 130; i++) {
      x = -520 + i * 8 + hash(i) * 6; h = 5 + hash(i + 300) * 8; f = 0; if (cam.z < 0.6 && i % 2) continue;
      if (o.flat) for (k = 0; k < o.flat.length; k++) if (M.abs(x - o.flat[k][0]) < o.flat[k][1]) f = x < o.flat[k][0] ? -1 : 1;
      s = M.max(1.7, 1.3 * pz);
      if (f) { D.line(x, 0, x + f * h, 2, 1, 'ink'); if (i % 3 === 0) D.box(x + f * h - s / 2, 1, s, s, 'mask'); }
      else { D.line(x, 0, x + (hash(i + 77) - 0.5) * 3, h, 1, 'ink'); if (i % 2 === 0 || cam.z < 0.6) cup(D, x, h, s, 'mask'); }
    }
    for (j = 0; j < 7; j++) {                                                                   // down the slope: fewer, nearer, larger
      n = 20 + j * 10; s = 1.5 + j * 0.75;
      for (i = -14; i < 15; i++) { k = hash(i * 17 + 400 + j * 91); if (k < 0.12) continue; x = i * n + hash(i * 5 + 200 + j * 57) * n * 0.8; y = -9 - j * 9 - j * j * 2.2 - hash(i * 3 + 900 + j * 29) * (6 + j * 3); if (s * cam.z < 1) D.box(x, y, pz, pz, 'mask'); else { D.line(x, y - s * 2.6, x, y, 1, 'mid'); cup(D, x, y, s, 'mask'); } }
    }
  }
  function petals(D, cam, x, n, spread, up, seed) { for (var i = 0, h = M.max(2, 1.8 / cam.z); i < n; i++) { var u = x + (hash(seed + i) - 0.5) * spread, v = 6 + hash(seed + i + 50) * up; D.poly([u, v, u + h, v + h * 0.4, u + h * 1.3, v + h * 1.4, u + h * 0.3, v + h], 'mask'); } }

  // a body as one ink shape and nothing else: it could be either of them
  function shade(D, pose, key) {
    var sh = B.body(P(pose, { b: null }), 'you'), i, s;
    for (i = 0; i < sh.length; i++) { s = sh[i]; if (s.c === 'you' || s.c === 'paper') continue; D.poly(s.p, key || 'ink'); }
  }

  // ---------------------------------------------------------------- poses (written for the left one; the twin is the mirror)
  var G = S.A;
  var TAIL = P(G, { x: -48, y: 43, t: 82, tw: 0.4, h: -4, af: [-120, -140], ab: [-60, -20], b: -146, lf: [15, 0], lb: [-14, 0], c: -112, cl: 0.9 });      // the blade held away behind: two mirrored wings
  var LOOK = P(TAIL, { y: 45, t: 92, h: 34, af: [-104, -118], ab: [-86, -70], b: -128, bl: 34, c: -100 });                                                       // both lift their heads to it
  var READY = P(G, { y: 44, t: 86, tw: 0.5, h: -4, af: [36, 70], ab: 'grip', b: 62, lf: [13, 0], lb: [-14, 0], c: -118, cl: 1 });
  var COIL = P(G, { x: -42, y: 24, t: 48, tw: 0.4, h: 22, af: [-170, 150], ab: [-50, -20], b: 128, bl: 40, lf: [17, 0], lb: [-21, 0], c: -70, cl: 0.7 });
  var JUMP = P(G, { x: -40, y: 66, t: 62, tw: 0.4, h: 14, af: [-170, 150], ab: [20, 50], b: 128, bl: 38, lf: [10, -16, 1], lb: [-20, -42, 1], c: -122, cl: 1.4 });
  var FLY = { f: 1, t: 40, tw: 0.3, h: 26, af: [-150, -170], ab: [20, 40], b: null, lf: [-14, -30, 1], lb: [-30, -30, 1], c: 196, cl: 1.7 };
  var MEET = { x: -43, y: 104, f: 1, t: 52, tw: 0.5, h: 18, af: [20, 46], ab: 'grip', b: 62, bl: 40, lf: [8, -24, 1], lb: [-30, -32, 1], c: 188, cl: 1.4 };
  // the one that lands: down on a knee, a hand in the flowers, the head bowed so that nothing of it shows
  var LAND = { x: -34, y: 19, f: -1, t: 50, tw: 0.6, h: -34, af: [-62, -84], ab: [-110, -96], lf: [20, 0], lb: [-20, 0], c: 146, cl: 1.35 };
  var LOW = P(LAND, { y: 21, t: 60, h: -44, af: [-66, -88], ab: [-120, -96], c: -138, cl: 1 });
  var LIFT = { x: -34, y: 26, f: -1, t: 64, tw: 0.5, h: 14, af: [-40, -64], ab: [-110, -80], b: -152, bl: 36, lf: [17, 0], lb: [-20, 0], c: -132, cl: 1 };
  var BACK = P(LIFT, { x: -24, y: 38, t: 80, h: 4, af: [-40, 10], b: 74, bl: 38, lf: [14, 0], lb: [-15, 0], c: -100, cl: 0.9 });

  // how the cut left it, by the last ending: a kill parts it wide, a betrayal pushes it out of true
  function cutOf(e) { return { gap: e === 'S' ? 26 : e === 'G' ? 10 : 16, slip: e === 'F' ? 44 : 26 }; }
  // the place it leaves
  (B.after = B.after || {}).moon = {
    back: function (D, cam, e) { var c = cutOf(e); D.fill('paper'); moon(D, -12, 134, 104, c.gap, c.slip); field(D, cam, { flat: [[-60, 30], [60, 30]] }); }
  };

  B.moments.moon = function (o) {
    var H = (o && o.H) || 240, W = (o && o.W) || 180, ct = cutOf(o && o.ending), gap = ct.gap, slip = ct.slip, shots = [], none = { you: true, he: true };
    function at(cam, px, py) { return [cam.x + (px - W / 2) / cam.z, cam.y + (H * 0.56 - py) / cam.z]; }   // a place in the picture -> the world
    function sky(mx, my, r, g, s, fo) { return function (D, cam) { D.fill('paper'); moon(D, mx, my, r, g, s); field(D, cam, fo); }; }
    function cut(fo) { return sky(-12, 134, 104, gap, slip, fo); }                                             // the changed place
    function add(s) { shots.push(s); }

    // it is coming: three drawings, each held shorter, each nearer; at the third they look up
    add({ d: 0.42, cam: { x: 0, y: 92, z: 0.56 }, you: TAIL, he: mir(TAIL), back: sky(0, 226, 30) });
    add({ d: 0.26, cam: { x: 0, y: 74, z: 0.72 }, you: TAIL, he: mir(TAIL), back: sky(0, 180, 70) });
    add({ d: 0.3, cam: { x: 0, y: 60, z: 0.92 }, you: LOOK, he: mir(LOOK), back: sky(0, 176, 126) });
    // the same picture twice: the mask in the hood and the sword too long; then the pale mantle
    add({ d: 0.42, cam: { x: 44, y: 98, z: 1.5 }, he: mir(READY), hide: { you: true }, back: sky(70, 226, 215) });
    add({ d: 0.34, cam: { x: -46, y: 88, z: 1.68 }, you: READY, hide: { he: true }, back: sky(-70, 226, 215) });
    // held breath
    add({ d: 0.5, cam: { x: 0, y: 50, z: 0.98 }, you: COIL, he: P(mir(COIL), { bl: 32 }), back: sky(0, 222, 205) });
    // the leap: one drawing of both leaving, then the ground alone
    add({ d: 0.09, cue: 'break', cam: { x: 0, y: 66, z: 1.16 }, you: JUMP, he: P(mir(JUMP), { bl: 26 }), back: sky(0, 222, 205, 0, 0, { flat: [[-66, 26], [66, 26]] }), fx: { dust: [-62, -1, 62, 1], shake: [0, 3] }, over: function (D, cam) { petals(D, cam, -64, 7, 30, 26, 1); petals(D, cam, 64, 7, 30, 26, 20); } });
    add({ d: 0.12, cam: { x: 0, y: 40, z: 0.8 }, hide: none, back: sky(0, 222, 205, 0, 0, { flat: [[-62, 30], [62, 30]] }), fx: { dust: [-74, -1, -50, 1, 74, 1, 50, -1] }, over: function (D, cam) { petals(D, cam, -56, 10, 50, 80, 3); petals(D, cam, 56, 10, 50, 80, 40); } });

    // as far as the camera goes: the moon is the picture, the two are specks on its face, each at the end of the arc it has flown
    function far(d, z, mr, u, tilt, size) {
      var cam = { x: 0, y: 400, z: z }, c = at(cam, W / 2, 118), s = size / z;
      function arc(v, m) { return at(cam, W / 2 - m * (86 - 76 * v), 226 - 108 * M.sin(v * M.PI / 2)); }
      function one(m) { var a = arc(u, m), p = P(FLY, { r: tilt, s: s, x: a[0], y: a[1] / s }); if (m < 0) { p.f = -1; p.s = s / 1.12; } return p; }
      return { d: d, cam: cam, you: one(1), he: one(-1), back: function (D) {
        D.fill('paper'); moon(D, c[0], c[1], mr / z);
        for (var m = -1; m < 2; m += 2) for (var i = 0, n = 14, a, b; i < n; i++) { if (i / n * u < u - 0.55) continue; a = arc(i / n * (u - 0.09), m); b = arc((i + 1) / n * (u - 0.09), m); D.line(a[0], a[1], b[0], b[1], 1, 'ink'); }
      } };
    }
    add(far(0.12, 0.25, 98, 0.24, 30, 0.24));
    add(far(0.1, 0.28, 101, 0.5, 18, 0.24));
    add(far(0.1, 0.31, 104, 0.76, 4, 0.24));
    // the cut to the inside of it: blade on blade, bodies filling the picture
    add({ d: 0.12, cam: { x: 0, y: 120, z: 1.2 }, you: MEET, he: mir(MEET), back: sky(0, 150, 150), fx: { shake: [2, 0] } });
    // the one impact drawing: the cut goes on through the moon
    var fc = { x: 0, y: 400, z: 0.35 }, mc = at(fc, W / 2, 118);
    add({ d: 0.08, cam: fc, hide: none, back: function (D) { D.fill('paper'); moon(D, mc[0], mc[1], 98 / fc.z); D.box(mc[0] - 98 / fc.z, mc[1] - 2, 196 / fc.z, 3, 'ink'); }, fx: { hit: [mc[0], mc[1], 150, 0, 'cut'], inv: 1 } });
    // nothing in the sky. The upper half slides on the cut
    add({ d: 0.36, cam: { x: 0, y: 400, z: 0.3 }, hide: none, back: function (D) { var c = at({ x: 0, y: 400, z: 0.3 }, W / 2, 118); D.fill('paper'); moon(D, c[0] - 14, c[1], 84 / 0.3, gap * 1.6, slip * 1.8); } });
    // the empty ground
    var gone = { flat: [[-62, 26], [62, 26]] };
    add({ d: 0.22, cam: { x: 0, y: 84, z: 0.6 }, hide: none, back: cut(gone) });

    // a hood, a cloak spread by the fall, its torn tails: from above it is the same for both
    var CLOAK = [0, 50, 5, 46, 8, 38, 9, 31, 19, 28, 33, 33, 50, 42, 47, 32, 36, 20, 27, 10, 30, -8, 36, -30, 27, -26, 25, -42, 15, -34, 9, -52, 1, -37, -8, -46, -13, -33, -25, -38, -25, -24, -38, -24, -30, -6, -27, 11, -38, 19, -50, 30, -52, 40, -33, 33, -19, 28, -9, 31, -8, 39, -5, 46];
    // straight down on the flowers: one shadow, growing
    function above(D, cam, s, x, y) {
      var i, p, c, px; D.fill('mid');
      for (p = [], i = 0; i < CLOAK.length; i += 2) p.push(x + CLOAK[i] * s, y + CLOAK[i + 1] * s); D.poly(p, 'ink'); D.line(x + 40 * s, y + 24 * s, x + 74 * s, y + 104 * s, 4 * s, 'ink'); D.line(x + 34 * s, y + 36 * s, x + 54 * s, y + 28 * s, 4 * s, 'ink');   // and the sword it holds over its head: a man falling, not an animal
     
      for (i = 0; i < H * 0.46; i++) {
        p = at(cam, (i * 0.7549 % 1) * 196 - 6, (i * 0.5698 % 1) * (H + 16) - 6); px = D.px()[M.max(0, M.min(H - 1, M.round(D.Y(p[1])))) * W + M.max(0, M.min(W - 1, M.round(D.X(p[0]))))];
        c = px === D.pal.ink ? 'mid' : 'mask'; px = hash(i + 900) > 0.45 ? 3 : 2; D.box(p[0] - px, p[1], px, px - 1, c); D.box(p[0] + 1, p[1] + 1, px, px - 1, c); D.box(p[0] - 1, p[1] - px - 1, px, px - 1, c);
      }
    }
    add({ d: 0.12, cam: { x: 0, y: 0, z: 1 }, hide: none, back: function (D, cam) { above(D, cam, 0.42, 0, 6); } });
    add({ d: 0.14, cam: { x: 0, y: 0, z: 1.1 }, hide: none, back: function (D, cam) { above(D, cam, 1.28, 0, 6); } });

    // ONE lands
    var one = { flat: [[-34, 46], [62, 20]] }, two = { flat: [[-34, 46], [46, 44]] };
    add({ d: 0.1, cue: 'land', cam: { x: -10, y: 44, z: 1 }, hide: none, back: cut(one), fx: { shake: [0, 5], dust: [-58, -1, -10, 1] }, over: function (D, cam) { shade(D, LAND); petals(D, cam, -34, 14, 110, 60, 9); } });
    add({ d: 0.62, cam: { x: -6, y: 50, z: 0.82 }, hide: none, back: cut(one), over: function (D) { shade(D, LOW); } });
    // the second, behind its back
    add({ d: 0.34, cam: { x: 4, y: 40, z: 1.02 }, hide: none, back: cut(two), fx: { shake: [0, 3], dust: [70, 1, 22, -1] }, over: function (D, cam) { shade(D, LOW); shade(D, P(LAND, { x: 46, f: 1 })); petals(D, cam, 46, 10, 80, 50, 60); } });
    // which is which
    add({ d: 0.4, cam: { x: -36, y: 46, z: 1.8 }, you: LIFT, hide: { he: true }, back: cut(two) });
    add({ d: 0.26, cam: { x: 4, y: 52, z: 1.14 }, you: BACK, he: P(BACK, { x: 32, f: 1, b: 84 }), back: cut(two) });
    // the changed place, both turned, in fighting distance
    add({ d: 0.5, cam: { x: 0, y: 58, z: 0.86 }, you: G, he: mir(G), back: cut({ flat: [[-60, 30], [60, 30]] }) });
    return shots;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
