// SHOW ME MY RIVAL 2.0 - the end of the Eclipse: his cloak stands in the floor like a fin, and he kneels in the last of its shade. What you do with the shade. Coroutines on the stage S (_fort.js, F.on).
//   kneel    noon. The edge of the shade creeps to his knees; he draws them in
//   break    red.    you put your shoulder to what is left of the stone. It comes down on him, slowly, then not slowly. Then nothing in the picture has a shadow
//   letup    gold.   you go and stand where your shadow falls on him. It gets longer than both of you. You sit down. The stars come out
//   betray   violet. you hold your cloak over him. From near: the shade goes over his mask and he leans into it. You take it away
// Q = S.sd: what is drawn besides the bodies while this fight is on the stage. Q.face: the mask from near, instead of everything else.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, PR = R.Pal.R7, INK = PR.night[0], BO = PR.bone, ST = R.Grit.stain, sfx = H.sfx, h = R.Grit.h, K = R.Grit.kit, B = R.DialKit = R.DialKit || {}, D = R.Dial = R.Dial || {}, V7 = R.Rig7.POSE.rival, P7 = R.Rig7.POSE.player, X0 = 180, XV = 224;
  function clip(n, dur, q, his, yours) { q.quiet = true; R.Rig7.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e); }
  function cam(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 5; }
  function cut(S, z, x) { var c = S.st.cam; c.zf = z; c.zt = H.cl(1 + (z - 1) * 1.5, 1, 2); c.hold = c.foc = x; c.look = 0; c.punch = 0; c.fast = 5; }
  function dye(deed, x, y, k, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', k, sec, 'out'); }
  function hue() { return ST.k >= 1 || ST.k > 0.55 ? ST.hue : 0; }

  // ================================================================ poses
  // he: on both knees, hands on them, the head down before the light; the knees drawn in; up on one hand towards the last of the shade; leaning over to where it is; and over
  clip('sz_kneel', [900, 900], { loop: true, fast: 0.2 }, [{ h: [-3, 6.4], n: [0, 17.4], b: 0.8, f: [-8, 0], g: [-10, 0], k: [1, 1], a: [8, 8], l: 0, o: [6, 7], of: 1, r: -26 }, { h: [-3, 6.2], n: [0.6, 16.6], b: 1.1, f: [-8, 0], g: [-10, 0], a: [8, 8], l: 0, o: [6, 7], of: 1, r: -32 }]);
  clip('sz_shrink', [700, 700], { loop: true, fast: 0.16 }, [{ h: [-5, 5.6], n: [-3, 15.4], b: 1.4, f: [-10, 0], g: [-12, 0], a: [4, 9], l: 0, o: [3, 11], of: 1, r: -34 }, { h: [-5, 5.4], n: [-2.6, 14.8], b: 1.6, f: [-10, 0], g: [-12, 0], a: [4, 9], l: 0, o: [3, 11], of: 1, r: -40 }]);
  clip('sz_look', [300, 900, 900], { loop: true, loopFrom: 1, fast: 0.12 }, [{ h: [-3, 6.4], n: [-1, 17.6], b: 0.6, f: [-8, 0], g: [-10, 0], a: [7, 8], l: 0, o: [6, 7], of: 1, r: 0 }, { h: [-3, 6.6], n: [-3, 18.2], b: 0.8, f: [-8, 0], g: [-10, 0], a: [6, 8], l: 0, o: [5, 7], of: 1, r: 26 }, { h: [-3, 6.6], n: [-3.2, 18], b: 0.9, f: [-8, 0], g: [-10, 0], a: [6, 8], l: 0, o: [5, 7], of: 1, r: 30 }]);
  clip('sz_lean', [500, 900, 900], { loop: true, loopFrom: 1, fast: 0.14 }, [{ h: [-2, 6.4], n: [5, 16], b: -0.4, f: [-8, 0], g: [-10, 0], a: [11, 6], l: 0, o: [6, 7], of: 1, r: -14 }, { h: [0, 6], n: [10, 13.6], b: -0.8, f: [-7, 0], g: [-10, 0], a: [15, 3], l: 0, o: [8, 5], of: 1, r: -20 }, { h: [0, 6], n: [10.4, 13], b: -0.9, f: [-7, 0], g: [-10, 0], a: [15, 3], l: 0, o: [8, 5], of: 1, r: -26 }]);
  clip('sz_topple', [140, 110, 500], { fast: 0.06 }, [{ h: [2, 6], n: [13, 10], b: -0.4, f: [-6, 0], g: [-9, 0], a: [18, 9], l: 0, o: [12, 5], of: 1, r: -10 }, { h: [2, 4.4], n: [15, 4], f: [-8, 0], g: [-11, 1], a: [24, 2], l: 0, o: [20, 7], r: 4 }, { h: [2, 3.6], n: [14, 2.8], b: 0.2, f: [-9, 0], g: [-13, 0], a: [25, 1], l: 0, o: [18, 1], r: -10 }]);
  clip('sz_sit', [1100, 1100], { loop: true, fast: 0.24 }, [{ h: [-4, 3.4], n: [-4, 14.6], b: -0.6, f: [9, 0], g: [6, 0], k: [1, 1], a: [7, 8], l: 0, o: [5, 9], of: 1, r: 8 }, { h: [-4, 3.4], n: [-4, 14.2], b: -0.8, f: [9, 0], g: [6, 0], k: [1, 1], a: [7, 8], l: 0, o: [5, 9], of: 1, r: 14 }], [{ h: [-3, 2.6], n: [-4, 11.4], b: -0.8, f: [8, 0], g: [4, 0], k: [1, 1], a: [-9, 1], l: 0, in: 2, s: 200, o: [4, 6], of: 1, r: 10 }, { h: [-3, 2.6], n: [-4, 11.1], b: -1, f: [8, 0], g: [4, 0], k: [1, 1], a: [-9, 1], l: 0, in: 2, s: 200, o: [4, 5.8], of: 1, r: 16 }]);
  // you: the shoulder against a stone; straight, hands empty; one arm out with the cloak on it; and back at your side
  clip('sz_push', [170, 170], { loop: true, fast: 0.09 }, null, [{ h: [-7, 7.6], n: [2, 13.6], b: -0.8, f: [-3, 0], g: [-15, 0], a: [10, 16], l: 0, in: 2, s: 205, o: [10, 11], of: 1, r: -26 }, { h: [-6, 7], n: [3.4, 12.8], b: -1.1, f: [-5, 0], g: [-15, 0], a: [10.4, 15], l: 0, in: 2, s: 205, o: [10.4, 10], of: 1, r: -34 }]);
  clip('sz_stand', [900, 900], { loop: true, fast: 0.24 }, null, [{ h: [0, 11.6], n: [0, 20.8], f: [3, 0], g: [-3, 0], a: [-3.6, 9.4], l: 0, in: 2, s: 205, o: [3.4, 9.6], r: -18 }, { h: [0, 11.5], n: [0, 20.5], f: [3, 0], g: [-3, 0], a: [-3.6, 9.2], l: 0, in: 2, s: 205, o: [3.4, 9.4], r: -21 }]);
  clip('sz_shade', [260, 900, 900], { loop: true, loopFrom: 1, fast: 0.12 }, null, [{ h: [0, 11], n: [1, 20], f: [4, 0], g: [-4, 0], a: [-3, 9.4], l: 0, in: 2, s: 205, o: [9, 16], of: 1, fg: 1, r: -12 }, { h: [1, 11.4], n: [2.4, 20.6], b: -0.2, f: [5, 0], g: [-4, 0], a: [-3, 9.4], l: 0, in: 2, s: 205, o: [12, 29], of: 1, fg: 1, r: -22 }, { h: [1, 11.3], n: [2.6, 20.3], b: -0.3, f: [5, 0], g: [-4, 0], a: [-3, 9.4], l: 0, in: 2, s: 205, o: [12, 28.4], of: 1, fg: 1, r: -26 }]);

  // ================================================================ what hangs on the stage
  // cloak: his plate, x where it stands in the floor, ang how far it leans. edge 0..1: how much shade it still gives. slab: the half of the stone that you push over, a its angle, on. pall: the shade you give, x0 x1 its ends. face: { sh how much of it is in the shade, lean, look }
  function hang(S) {
    var st = S.st, Q = S.sd; if (!Q || Q.o !== S.o) Q = S.sd = { o: S.o, t: 0, n: 0, cloak: 1, x: XV + 21, ang: 0.07, edge: 1, slab: null, pall: null, cape: 0, face: null, under: 0, dust: 0 };
    function mine() { return R.Scenes.nfight.stage === S && S.sd === Q; }
    st.behind = function (g, ox, fy) { if (mine()) back(S, Q, g, ox, fy); }; st.front = function (g, ox, fy) { if (mine()) front(S, Q, g, ox, fy); }; st.each = function (dt) { if (mine()) Q.t += dt; }; return Q;
  }
  // torn strokes of shade on the ground, so that a black body can still be seen on it
  function shade(g, x0, x1, y0, y1, m, sk) { var y, a, b, u, v = R.Grit.beat() % 3; if (x1 - x0 < 2) return; for (y = y0; y < y1; y++) { u = (y - y0) / (y1 - y0); a = x0 + sk * u + 4 * h(y >> 1, 1, 90 + v) + 9 * (1 - M.sin(PI * (0.14 + 0.8 * u))); b = x1 + sk * u - 5 * h(y >> 1, 2, 90 + v) - 12 * (1 - M.sin(PI * (0.14 + 0.8 * u))); if (b > a) { D.fill(g, m[1], a, y, b - a, 1); if (h(y, 3, 91 + v) > 0.6) D.fill(g, m[3], a + (b - a) * h(y, 4, 91), y, 5 + 16 * h(y, 5, 91), 1); } } }
  function back(S, Q, g, ox, fy) {
    var m = ST.HUES[hue()], q, a, c, s, i, p, x, v; D.lend(S);
    if (Q.pall) shade(g, Q.pall.x0 - ox, Q.pall.x1 - ox, fy - 3, fy + 11, m, Q.pall.sk || 0);
    if (Q.cloak && Q.edge > 0.02 && Q.shadeOn !== 0) shade(g, Q.x - 6 - 58 * Q.edge - ox, Q.x + 4 - ox, fy - 2, fy + 9, m, 0);
    if (Q.slab) {      // seen from the side: tall, black, and with nothing left to hold it. It turns about its right foot
      q = Q.slab; a = q.a; c = M.cos(a); s = M.sin(a); x = q.x - ox; p = []; [[-38, 0], [-37, 0.3], [-39, 0.62], [-36, 1], [-26, 0.7], [-12, 0.32], [0, 0]].forEach(function (z) { var v = z[1] * q.h; p.push(x + z[0] * c + v * s, fy - 8 + 7 * M.min(1, a) - (v * c - z[0] * s)); }); D.shape(g, m[0], p, 2.4, 17);
      function at(u, v) { return [x + u * c + v * s, fy - 8 + 7 * M.min(1, a) - (v * c - u * s)]; } for (i = 0; i < 16; i++) { v = q.h * (0.06 + i * 0.05); i & 1 ? D.stroke(g, m[2], at(-20 - i, v)[0], at(-20 - i, v)[1], at(-8 - i * 1.7, v + 2)[0], at(-8 - i * 1.7, v + 2)[1], 1, 0, i + 40) : D.stroke(g, m[1], at(-34, v)[0], at(-34, v)[1], at(-26 - i * 0.5, v + 3)[0], at(-26 - i * 0.5, v + 3)[1], 1, 0, i + 60); }
      for (i = 0; i < 5 && i < S.o.rays.r; i++) { v = q.h * (0.75 - 0.145 * i); D.shape(g, m[6], at(-36 * (1 - v / q.h) * -0 - 38 * v / q.h, v + 3).concat(at(-37, v - 9), at(-38 * v / q.h - 1, v - 5)), 0.6, i); }
    }
    if (Q.cloak && B.plate) B.plate(g, Q.x - ox, fy + 2, 62, 44, Q.ang);
    if (Q.ring !== 0) D.half(g, XV - 48 - ox, fy + 3, 17, 0.3, -PI / 2, S.o.dark ? m[6] : m[0]);
  }
  function front(S, Q, g, ox, fy) {
    var m = ST.HUES[hue()], i, y, a, p, t = Q.t; D.lend(S); if (Q.face) { near(S, Q, Q.face, g); return; }
    if (Q.under) {      // what did not go under: the mask, on its side, and the end of his scarf, that still moves
      p = XV - 16 - ox; for (i = 0; i < 20; i++) D.fill(g, m[0], p + 2 + i, fy + 1 + M.sin(t * 2.6 - i * 0.35) * i * 0.12, 1.5, 3); for (y = -5; y <= 5; y++) { a = 7 * M.sqrt(1 - y * y / 30); D.fill(g, m[0], p - a - 1.5, fy + y - 2, a * 2 + 3, 1); } for (y = -4; y <= 4; y += 0.5) { a = 6.4 * M.sqrt(1 - y * y / 20); D.fill(g, BO[y > 2.5 ? 3 : 5], p - a, fy + y - 2, a * 2, 0.5); } D.fill(g, INK, p - 2, fy - 4.5, 2.5, 1.5); D.fill(g, INK, p - 2, fy - 0.5, 2.5, 1.5); D.fill(g, INK, p + 1, fy - 2, 5, 0.5);
    }
    if (Q.cape > 0) { a = D.pt(S.P, 16); p = D.pt(S.P, 2); D.cloth(g, function (u, v) { var x0 = p.x - ox - 3, y0 = fy + p.y + 2, x1 = a.x - ox + 4 + 17 * Q.cape, y1 = fy + a.y - 2 + 2 * M.sin(t * 2); return [x0 + (x1 - x0) * u + 1.5 * M.sin(t * 2.2 - v * 4 + u * 3) * v, y0 + (y1 - y0) * M.sin(u * PI / 2) + v * (30 - 10 * u) * Q.cape]; }, 56, 40, 9); }
    if (Q.dust > 0) for (i = 0; i < 60; i++) { a = h(i, 1, 95); y = (1 - Q.dust) * (24 + 70 * h(i, 2, 95)); D.fill(g, m[i % 3 ? 4 : 6], XV + 60 - ox + (a - 0.5) * (190 + y * 1.4), fy - y * (0.3 + h(i, 3, 95)), 2 + 9 * Q.dust * h(i, 4, 95), 1 + 4 * Q.dust * h(i, 5, 95)); }
  }

  // ---------------------------------------------------------------- his mask, from near, painted anew for every picture: a hood like a roof, two slits, one crack, and an edge of shade that goes over it. Torn and dry, row by row
  var W = 180, cv = null, cg, img, buf, B32 = [];
  function near(S, Q, E, g) {
    var HH = R.Engine.H, x, y, X = 90 + 26 * E.lean, Y = HH * 0.5 + 12 * E.lean, a, b, u, v, w, e, bt = R.Grit.beat() % 3 * 41, m = ST.HUES[E.hue || 0].map(function (c) { return B32[c] || (function () { var q = R.Pal.rgb[c]; return (B32[c] = (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0); })(); }), red = [PR.cloth[4], PR.cloth[2]].map(function (c) { var q = R.Pal.rgb[c]; return (255 << 24 | q[2] << 16 | q[1] << 8 | q[0]) >>> 0; }), t = Q.t, ca = M.cos(0.3 * E.lean), sa = M.sin(0.3 * E.lean), c, dk, br = M.sin(t * 1.6) * 1.2, hx, sl, i;
    if (!cv || cv.height !== HH) { cv = document.createElement('canvas'); cv.width = W; cv.height = HH; cg = cv.getContext('2d'); img = cg.createImageData(W, HH); buf = new Uint32Array(img.data.buffer); }
    e = -30 + (HH + 150) * E.sh;                                   // the edge comes down from the upper left
    for (y = 0; y < HH; y++) for (x = 0; x < W; x++) {
      a = (x - X) * ca + (y - Y - br) * sa; b = -(x - X) * sa + (y - Y - br) * ca; u = K.st((x + y >> 1) + bt, (y - x >> 1) + 64 + bt); v = K.fl(x + bt, y); dk = y + x * 0.42 + (u - 0.5) * 15 + 3 * M.sin(x * 0.09 + t * 1.2) < e;
      c = dk ? (u > 0.86 ? 2 : u > 0.6 ? 1 : 0) : u > 0.9 ? 4 : u > 0.74 ? 5 : 6;                     // the page behind him
      if (dk && u < 0.6 && v > 0.93) c = 2;
      hx = (b + 176) * 0.46 + (v - 0.5) * 3; if (b < 60 ? M.abs(a) < hx : M.abs(a) < 108 + (b - 60) * 0.5 + (v - 0.5) * 3) { c = u > 0.9 && a > 6 ? (dk ? 1 : 2) : u > 0.8 && a > 20 && !dk ? 1 : 0; if (M.abs(a) > hx - 3 && b < 60) c = dk ? (a < 0 ? 4 : 2) : 0; }      // the hood, iron, one fold down its side
      w = a / (33 * (b > 0 ? 1 - 0.34 * (b / 46) * (b / 46) : 1 - 0.1 * b * b / 2100)); i = M.sqrt(w * w + b * b / 2116) + (v - 0.5) * 0.05;
      if (i < 1.13 && c > 0) c = 0;
      if (i < 1) {      // the mask
        sl = -w * 0.5 - b / 46 * 0.3 + (u - 0.5) * 0.8; c = dk ? (sl > 0.25 ? 3 : sl > -0.3 ? 2 : 1) : sl > -0.2 ? 6 : sl > -0.5 ? 5 : 3; if (i > 0.94) c = u > 0.4 ? 0 : c;
        hx = M.abs(a) - 14; sl = b + 6 - E.look * 2 + (a < 0 ? hx : -hx) * 0.06; if (M.abs(hx) < 9.5 && M.abs(sl) < (1.6 + 3 * E.open) * (1 - hx * hx / 100) + (v - 0.5)) c = 0;      // open: how wide the slits are. In the light he can hardly
        if (b > 2 && b < 36 && M.abs(a - 15 - M.sin(b * 0.3) * 2.4 - b * 0.08) < 0.9 && u > 0.2) c = dk ? 0 : 2;
      }
      buf[y * W + x] = b > 50 && M.abs(a + 2 + 3 * M.sin(b * 0.06 + t)) < 10 + (v - 0.5) * 2 && i > 1.1 ? (u > 0.6 || dk && u > 0.3 ? red[1] : red[0]) : m[c];
    }
    cg.putImageData(img, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0);
  }

  // ================================================================ words
  function start(S) { var k = S.kit, Q, a, i; S.busy = true; S.pace = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; k.dark(0); k.black(0); for (i = 0; i < 2; i++) { a = i ? S.V : S.P; k.halt(a); a.free = true; a.sink = a.veil = a.airborne = false; a.deep = 0; a.y = 0; a.trail = 0; a.haste = 1; a.hidden = false; } S.o.flash = 0; S.o.shade.p = S.o.shade.r = 1; S.o.ring = 0; S.o.plate = 0; Q = hang(S); return Q; }
  function walk(S, a, x, sp) { var t = M.max(0.05, M.abs(x - a.x) / sp); S.kit.play(a, 'walk'); a.haste = sp / (a === S.P ? 40 : 50); a.flip = x < a.x; S.kit.go(a, x, t, S.kit.eLin); return t; }
  function* steps(t, p, v) { var n = M.max(1, M.round(t / 0.32)), i; for (i = 0; i < n; i++) { sfx('step', p + (i & 1) * 0.06, v || 0.6); yield t / n; } }

  F.on('sundial', {
    kneel: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, Q, t; if (V.clip === 'slam' || V.down) { k.halt(V); k.play(V, 'rise', 0.4); yield 0.3; } Q = start(S); Q.cloak = 0; Q.ring = 0; o.plate = 1; o.ring = 1; if (o.dark && B.flip) { B.flip(S, 0.26, 1, 0); yield 0.3; } B.hand(S, -1.35, 0.8); cam(S, 1.1, 196, 4);
      // he drives the cloak into the floor behind him; the half ring goes out of his hand; then the knees
      P.flip = false; V.flip = true; if (M.abs(V.x - XV) > 5) { t = walk(S, V, XV, M.max(60, M.abs(V.x - XV) / 0.6)); yield t; } V.haste = 1; V.flip = true; k.play(V, 'overback', 0.24, 0, 1); yield 0.24; o.plate = 0; o.ring = 0; Q.cloak = 1; Q.ring = 1; Q.edge = 1; k.play(V, 'stagger', 0.3); k.shake(4); k.kick(0, 5); sfx('stone', 0.45); sfx('clang', 0.4); sfx('ring_out', 0.5, 0.6); H.stone(S, Q.x, -2, 16, -1); yield 0.3;
      k.play(V, 'sz_kneel', 0.24, 0, 0); sfx('land', 0.6, 0.7); k.puff(V.x - 8, -30, false); yield 0.2; k.play(V, 'sz_kneel'); t = walk(S, P, 160, 46); yield* steps(M.min(t, 0.7), 0.62); cam(S, 1.35, 204, 3); while (P.mt < P.md) yield 0.02; P.flip = false; P.haste = 1; k.play(P, 'sz_stand'); Q.n = Q.w = 0; yield 0.1;
    },
    // it is noon: the shade gets shorter while you think about it, and he after it
    wait: function (S, dt) {
      var Q = S.sd, V = S.V, k = S.kit, a = [0.5, 1.5, 2.3, 3.4, 4.5, 5.6]; if (!Q) return; Q.w = (Q.w || 0) + dt; Q.edge = M.max(0.34, Q.edge - dt * 0.11); S.o.turn += dt * 0.05; if (Q.w < a[Q.n]) return; Q.n++;
      if (Q.n === 1) { sfx('tick', 0.6, 0.5); k.puff(V.x - 26, -10, false); } else if (Q.n === 2) { k.play(V, 'sz_look'); sfx('string', 0.4, 0.2); } else if (Q.n === 3) { k.play(V, 'sz_shrink'); k.go(V, M.min(XV + 5, V.x + 3), 0.5, k.eIO); sfx('stone', 1.3, 0.25); } else if (Q.n === 4) { Q.ang += 0.012; H.stone(S, Q.x, -2, 5, -1); sfx('stone', 0.8, 0.3); } else if (Q.n === 5) { k.play(V, 'sz_kneel'); sfx('tick', 0.55, 0.5); } else { Q.w = 0.6; Q.n = 1; }
    },

    // what is left of the stone, on him
    break: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), q, i, t; cam(S, 1, 206, 6); P.flip = false; yield 0.2; t = walk(S, P, 158, 60); yield t * 0.5; k.play(V, 'sz_look'); yield t * 0.5; P.haste = 1; if (!(o.fin.down > 0.5)) { o.fin.side = 'p'; tw(o.fin, 'crack', 1, 0.2); sfx('crack', 0.5); yield 0.25; tw(o.fin, 'down', 1, 0.6, 'in'); sfx('guard_break', 0.4); yield 0.6; k.shake(5); sfx('stone', 0.4); }
      i = B.slit(S, 'r', 0)[1]; t = B.slit(S, 'r', 4)[1]; q = Q.slab = { x: 217, a: 0, h: M.max(120, 0.4 * (t - i) - i - 8) }; o.fin.show = 0; o.fin.shade = 0; sfx('stone', 0.5, 0.6); P.x = P.px = 162; k.play(P, 'sz_push'); S.st.top = 'p'; yield 0.35;
      for (i = 0; i < 4; i++) { tw(q, 'a', [0.05, 0.03, 0.12, 0.2][i], 0.3, 'out'); k.go(P, 163 + i * 2, 0.3, k.eOut); sfx('stone', 0.45 + i * 0.07, 0.8); sfx('resist', 0.5 + i * 0.05, 0.5); k.shake(1.4 + i * 0.7); H.stone(S, 200, -4, 5, -1); P.skid = 0.1; if (i === 1) { Q.pall = { x0: 206, x1: 210, sk: 0 }; dye('break', 206, 0, 0.07, 1); } if (Q.pall) tw(Q.pall, 'x1', 214 + i * 34, 0.4, 'out'); yield i === 1 ? 0.5 : 0.36; }      // it does not want to. Its shadow is on him already
      Q.face = { sh: 0.2, lean: 0, look: -1.6, open: 0.5, hue: 0 }; cut(S, 1, 206); sfx('silence', 1, 1); tw(Q.face, 'sh', 1, 1.05, 'in'); tw(Q.face, 'open', 1.4, 0.7, 'out'); sfx('eclipse', 0.5, 0.6); yield 0.5; Q.face.hue = 1; yield 0.5; Q.face = null;      // for a moment it is the shade he wanted
      cut(S, 1, 230); tw(q, 'a', 1.55, 0.62, 'in'); tw(ST, 'k', 0.3, 0.6); k.play(P, 'offhand', 0.4, 0, 1); sfx('whoosh_s', 0.35); sfx('door_burst', 0.4, 0.6); yield 0.6;
      V.hidden = true; Q.cloak = 0; Q.pall = null; Q.under = 1; Q.dust = 1; tw(Q, 'dust', 0, 1.5, 'out'); ST.x = 250; ST.y = -4; tw(ST, 'k', 1, 1.2, 'out'); sfx('final_blow'); sfx('stone', 0.3); sfx('guard_break', 0.35); k.shake(11); k.kick(0, 12); k.hold(0.1); H.stone(S, 250, -8, 30, 1); for (i = 0; i < 8; i++) k.puff(214 + i * 20, i & 1 ? 60 : -60, true); o.shade.p = o.shade.r = 0; yield 0.3;
      k.play(P, 'sz_stand', 0.5, 0, 0); for (i = 0; i < 3; i++) { yield 0.3; H.stone(S, 214 + i * 40, -14, 4, 1); sfx('stone', 1.2 - i * 0.2, 0.25); } k.play(P, 'sz_stand'); cam(S, 1.45, 206, 1.5); yield 0.3; t = walk(S, P, 184, 26); yield* steps(t, 0.55, 0.5); k.play(P, 'sz_stand'); P.haste = 1; sfx('string', 0.35, 0.5); yield 0.4; k.play(P, 'crouchland', 0.6, 2, 3); yield 0.8; ST.set('break', 1);      // you go down to it, and see that you have no shadow either
    },

    // your shadow, over him. Then everybody's
    letup: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), t, i, w; cam(S, 1.2, 200, 4); B.hand(S, 1.5, 1.3); sfx('string', 0.8, 0.3); t = walk(S, P, XV - 38, 34); yield* steps(t, 0.7, 0.5); P.haste = 1; P.flip = false; k.play(P, 'sz_stand'); yield 0.2;
      tw(Q, 'edge', 0, 0.7); w = Q.pall = { x0: P.x - 4, x1: P.x + 6, sk: 0 }; tw(w, 'x1', XV + 34, 1, 'io'); sfx('late', 0.6, 0.5); yield 0.75; dye('letup', XV, 0, 0.09, 1.2); sfx('bell', 1.1, 0.35); k.play(V, 'sz_look'); yield 0.5;
      Q.face = { sh: 0.05, lean: 0, look: -0.6, open: 0, hue: 0 }; cut(S, 1, 200); tw(Q.face, 'sh', 1, 1.5, 'io'); yield 0.75; tw(Q.face, 'open', 1, 0.8, 'io'); sfx('heal', 0.7, 0.4); yield 0.35; Q.face.hue = 2; tw(Q.face, 'look', 0.6, 0.7, 'io'); yield 0.65; Q.face = null; cut(S, 1.1, 204);      // his eyes open
      // the hours go by. The stone's shadow goes over both of you
      B.hand(S, 2.5, 3.4); B.round(S, 0.8, 3.4); tw(o, 'low', 1, 2); tw(w, 'x1', XV + 150, 2.4, 'in'); tw(ST, 'k', 1, 2.2, 'io'); k.play(V, 'sz_kneel'); cam(S, 1, 200, 1.4); for (i = 0; i < 4; i++) { sfx('tick', 0.8 - i * 0.07, 0.6); yield 0.42; }
      k.play(P, 'sz_sit', 0.5, 0, 0); k.go(P, P.x + 6, 0.4); sfx('land', 0.9, 0.3); yield 0.4; k.play(P, 'sz_sit'); if (B.flip) B.flip(S, 1.5, -1, 1); o.stars = 1; Q.pall = null; o.shade.p = o.shade.r = 0.5; yield 0.6; k.play(V, 'sz_sit', 0.5, 0, 0); k.go(V, V.x - 4, 0.4); yield 0.5; k.play(V, 'sz_sit'); V.t = 500; cam(S, 1.15, 204, 1.2); sfx('bell', 0.8, 0.35); yield 0.9; sfx('bell_far', 1, 0.4); ST.set('letup', 1); yield 0.8;
    },

    betray: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), t, w; cam(S, 1.3, 206, 4); B.hand(S, 1.5, 1.2); t = walk(S, P, XV - 30, 34); yield* steps(t, 0.7, 0.45); P.haste = 1; P.flip = false; S.st.top = 'p'; k.play(P, 'sz_shade'); sfx('curtain', 1, 0.6); tw(Q, 'cape', 1, 0.4, 'out'); tw(Q, 'edge', 0, 0.5); w = Q.pall = { x0: P.x + 2, x1: P.x + 6, sk: 0 }; tw(w, 'x1', XV + 20, 0.6, 'out'); sfx('bell', 1.1, 0.3); yield 0.7; k.play(V, 'sz_look'); yield 0.6;
      k.play(V, 'sz_lean'); tw(w, 'x1', XV + 6, 0.8, 'io'); sfx('stone', 1.4, 0.2); yield 0.5; Q.face = { sh: 0.55, lean: 0, look: 0, open: 0.25, hue: 0 }; cut(S, 1, 200); tw(Q.face, 'sh', 0.86, 0.9, 'io'); tw(Q.face, 'lean', -1, 1.5, 'io'); tw(Q.face, 'open', 0.9, 0.9, 'io'); sfx('heal', 0.6, 0.35); yield 1.3;      // he comes after it with his whole head
      tw(Q.face, 'open', 0, 0.7, 'io'); yield 0.6; sfx('silence', 1, 1); yield 0.25; sfx('lie', 0.6, 0.7); Q.face.hue = 3; dye('betray', XV - 20, 0, 0.1, 0.5); tw(Q.face, 'sh', 0, 0.34, 'in'); yield 0.2; tw(Q.face, 'open', 1.5, 0.12); sfx('lamp_on', 0.4, 0.8); sfx('string', 0.4, 0.7); k.shake(3); yield 0.5; Q.face = null;
      cut(S, 1.15, 204); k.play(P, 'sz_stand'); tw(Q, 'cape', 0, 0.3); Q.pall = null; sfx('curtain', 0.7, 0.8); t = walk(S, P, XV - 66, 60); P.flip = false; yield 0.24; k.play(V, 'sz_topple'); sfx('whoosh_f', 0.5, 0.5); yield 0.26; sfx('land', 0.45); sfx('stone', 0.6, 0.4); k.shake(3.4); k.puff(V.x - 20, -40, true); k.puff(V.x - 6, 30, false); tw(ST, 'k', 1, 1.8, 'out'); o.shade.r = 0; yield 0.5; P.haste = 1; k.play(P, 'sz_stand');
      B.hand(S, 1.2, 2); cam(S, 1, 196, 1.4); yield 0.6; tw(Q, 'ang', 0.2, 0.3, 'in'); sfx('stone', 0.7, 0.5); yield 0.3; tw(Q, 'ang', 1.5, 0.5, 'in'); Q.shadeOn = 0; yield 0.46; sfx('clang', 0.35, 0.9); sfx('door_burst', 0.7, 0.4); k.shake(4); k.puff(Q.x + 20, 40, true); yield 0.5; P.flip = true; k.play(P, 'walk'); k.go(P, P.x - 12, 0.4, k.eLin); yield 0.4; k.play(P, 'sz_stand'); sfx('tick', 0.5, 0.5); yield 0.4; ST.set('betray', 1);      // his cloak goes over, too
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
