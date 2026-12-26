// SHOW ME MY RIVAL 2.0 - the end of the Hoist: he hangs by one hook from the end of your plank, and your last rope has to carry two. Coroutines on the stage S (_fort.js, F.on).
//   kneel    he does not. You walk to the end and look down at him
//   break    red.    your sword's edge goes along the iron of his hook and lifts it out of the wood
//   letup    gold.   you turn your back on him, go to the other end and sit down. Now the plank carries him up. You ride into the light, back to back
//   betray   violet. you give him the end of a rope. He lets go of the wood for it. Coil after coil of it runs over the edge, and then the other end
// Q = S.ho: grip (the hook is in the wood), slip (how far it is lower), coil 0..5 (what lies there of the rope), line (it hangs in his hands), blade, eye (the picture from near). Bodies and decks: R.HoistY (hoist_yours.js).
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, PR = R.Pal.R7, INK = PR.night[0], BO = PR.bone, ST = R.Grit.stain, sfx = H.sfx, Y = R.HoistY = R.HoistY || {}, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, EDGE = 173, h = R.Grit.h;
  function clip(n, dur, q, his, yours) { q.quiet = q.quiet !== false; G.clip(n, dur, q); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  function tw(q, n, v, s, e) { return R.Engine.tween(q, n, v, s, e); }
  function cam(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 5; }
  function cut(S, z, x) { var c = S.st.cam; c.zf = z; c.zt = H.cl(1 + (z - 1) * 1.5, 1, 2); c.hold = c.foc = x; c.look = 0; c.punch = 0; c.fast = 5; }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  function dye(deed, x, y, v, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', v, sec, 'out'); }

  // ================================================================ poses
  clip('hy_look', [200, 900, 900], { loop: true, loopFrom: 1, fast: 0.12 }, null, [{ h: [-3, 9], n: [2, 17], b: -1, f: [5, 0], g: [-7, 0], a: [-5, 8], l: 0, in: 2, s: 205, o: [4, 8], of: 1, r: -24 }, { h: [-5, 6], n: [4, 13], b: -1.4, f: [5, 0], g: [-10, 0], a: [-5, 6], l: 0, in: 2, s: 205, o: [7, 5], of: 1, r: -44 }, { h: [-5, 6], n: [4, 12.6], b: -1.5, f: [5, 0], g: [-10, 0], a: [-5, 6], l: 0, in: 2, s: 205, o: [7, 4.6], of: 1, r: -48 }]);
  clip('hy_pry', [260, 500, 300, 900], { snap: [0, 0, 0.3, 0], fast: 0.14 }, null, [{ h: [-4, 8], n: [1, 16], b: -0.8, f: [5, 0], g: [-9, 0], a: [5, 14], s: -10, o: [-5, 10], r: -26 }, { h: [-4, 6], n: [4, 13], b: -1.4, f: [6, 0], g: [-10, 0], a: [6, 4], s: -4, o: [1, 5], of: 1, r: -38 }, { h: [-4, 7], n: [2, 15], b: -1, f: [6, 0], g: [-10, 0], a: [9, 9], s: 24, o: [6, 7], of: 1, r: -30 }, { h: [-3, 9.4], n: [0, 18], f: [5, 0], g: [-7, 0], a: [5, 9], s: -34, o: [-6, 10], r: -34 }]);
  // you, on the end of a plank with your legs over nothing. breathing; and a look back over the shoulder
  function sit(n, r, q) { return { h: [-3, 1.6], n: [n, 10.8], b: -0.6, f: [5, -8 + q], g: [3, -7 - q], k: [1, 1], a: [-8, 2], l: 0, in: 2, s: 200, o: [2, 4], of: 1, r: r }; }
  clip('hy_sit', [700, 700, 700, 700], { loop: true, fast: 0.24 }, [{ h: [-3, 2], n: [-3, 14], b: -1, f: [6, -11], g: [3, -12], k: [1, 1], a: [5, 5], s: 200, o: [3, 3], of: 1, r: -8 }, { h: [-3, 2], n: [-3.4, 14.4], b: -0.6, f: [7, -10], g: [2, -13], k: [1, 1], a: [5, 5], s: 200, o: [3, 3], of: 1, r: 4 }, { h: [-3, 2], n: [-3.2, 14.2], b: -0.8, f: [5, -12], g: [4, -11], k: [1, 1], a: [5, 5], s: 200, o: [3, 3], of: 1, r: 12 }, { h: [-3, 2], n: [-3, 14], b: -1, f: [6, -11], g: [2, -12], k: [1, 1], a: [5, 5], s: 200, o: [3, 3], of: 1, r: 2 }], [sit(-3, 2, 0), sit(-3.4, 8, 1.4), sit(-3.4, 14, 0), sit(-3, 6, -1.4)]);
  // the rope: you hold it out over the edge; and open your hands
  clip('hy_offer', [200, 900], { fast: 0.12 }, null, [{ h: [-6, 6], n: [1, 13], b: -1, f: [4, 0], g: [-11, 0], a: [4, 7], l: 0, in: 2, s: 205, o: [8, 8], of: 1, r: -26 }, { h: [-6, 5], n: [4, 11], b: -1.4, f: [2, 0], g: [-12, 0], a: [9, 3], l: 0, in: 2, s: 205, o: [13, 1], of: 1, r: -42 }]);
  clip('hy_open', [260, 900], { fast: 0.16 }, null, [{ h: [-3, 9], n: [0, 17], b: -0.6, f: [5, 0], g: [-7, 0], a: [8, 11], e: -1, l: 0, in: 2, s: 205, o: [10, 12], of: 1, fg: 1, r: -36 }, { h: [-2, 10.4], n: [0, 19], b: -0.2, f: [4, 0], g: [-6, 0], a: [6, 8], l: 0, in: 2, s: 205, o: [8, 9], of: 1, fg: 1, r: -40 }]);
  // he reaches for it; he has it in both hands; he falls with it
  function hold(p) { p.s = 90; return p; }
  clip('hy_reach', [260, 700], { fast: 0.16 }, [hold({ h: [-1, 15], n: [-0.6, 27], b: 0.4, f: [3, 2], g: [-3, 0], a: [3, 52], e: 1, o: [10, 34], r: 14 }), hold({ h: [0, 15], n: [0.4, 27], b: 0.2, f: [4, 3], g: [-3, 0], a: [3, 52], e: 1, o: [10, 48], oe: 1, r: 26 })]);
  clip('hy_rope', [380, 380], { loop: true, fast: 0.14 }, [hold({ h: [-1, 15], n: [0, 26.6], b: 0.6, f: [5, 3], g: [1, 0], a: [4, 51], e: 1, o: [5, 42], oe: 1, r: 18 }), hold({ h: [0, 15], n: [0.4, 26.6], b: 0.4, f: [3, 1], g: [4, 4], a: [4, 51], e: 1, o: [5, 42], oe: 1, r: 24 })]);

  // ================================================================ what hangs on the stage
  Y.hook = function (S, Q) {                             // the iron stays where it is; he hangs under it
    var V = S.V, q = Y.of(V), a, u = Y.wood('p', EDGE); q.s = null; q.f = null; S.kit.halt(V); V.airborne = false; V.flip = true; if (!V.def || !V.def.hd) return; a = Y.pt(V, 11); V.x = V.px = V.x + M.max(-4, M.min(4, EDGE + 1 - a.x)); q.u = u + 8 + (Q.slip || 0) + (V.y - a.y); V.y = q.u - Y.eye();
  };
  Y.hold = function (S, soft) {
    var st = S.st, Q = S.ho; if (!Q || Q.o !== S.o) Q = S.ho = { o: S.o, x: 178, u: 88, grip: 0, slip: 0, coil: 0, line: 0, blade: 0, eye: null, want: null, at: null, t: 0, w: 0, n: 0 };
    if (soft) return Q; Q.grip = 1; S.o.off = 'both'; S.o.link = 0;
    function mine() { return R.Scenes.nfight.stage === S && S.ho === Q; }
    if (!Q.f) Q.f = function (g, ox, fy, t) { if (mine()) front(S, Q, g, ox, fy); }; st.front = Q.f;
    st.each = function (dt) { if (!mine()) return; Q.t += dt; Y.drive(dt); if (Q.want) { var n = R.Scenes.nfight, w = Q.want === 'choose' ? n.choosing ? 52 : R.Engine.H * 0.43 : Q.want === 'mid' ? R.Engine.H * 0.5 : R.Engine.H * Q.want; if (Q.at === null) Q.at = S.floor + (st.rise || 0); Q.at += (w - Q.at) * M.min(1, dt * 5); st.rise = Q.at - S.floor; } };
    return Q;
  };
  function start(S) {
    var k = S.kit, Q, x = S.P.x; S.busy = true; S.pace = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; k.halt(S.P); S.P.free = S.V.free = true; Y.lend(S); Q = Y.hold(S); Y.on(S.P, 'p'); S.P.x = S.P.px = M.max(116, M.min(168, x)); if (!S.o.goneR) { S.o.goneR = 1; F.hoist.fall(S, 'r'); } S.o.pull = 1; S.o.eyeT = 0; S.o.dropPT = 9; S.o.tiltPT = 4; return Q;
  }
  function walk(S, a, x, sp, n) { var t = M.abs(x - a.x) / sp; S.kit.play(a, n || 'walk'); a.haste = sp / (a === S.P ? 40 : 50); a.flip = x < a.x; S.kit.go(a, x, t, S.kit.eLin); return t; }
  function* steps(S, t, n, p) { for (var i = 0; i < n; i++) { sfx('step', p + (i & 1) * 0.06, 0.6); sfx('stg_board', 0.9 + (i & 1) * 0.1, 0.3); F.hoist.jolt(S, 'p', 0.5); yield t / n; } }

  // the rope you give him: coils on the wood at the edge, a bight over it, and down to his hands
  function front(S, Q, g, ox, fy) {
    var m = ST.HUES[ST.k > 0.3 ? ST.hue : 0], i, j, n, a, p, x, y, e; if (Q.eye) { nearby(S, Q.eye, g); return; }
    if (Q.coil > 0) for (n = M.ceil(Q.coil), i = 0; i < n; i++) { a = i === n - 1 ? Q.coil - i : 1; x = 160 - ox + (i & 1) * 1.6; y = fy + Y.wood('p', 160) - Y.eye() - 2 - i * 1.7; p = []; for (j = 0; j <= 16 * a; j++) { e = j / 16 * PI * 2 + i; p.push(x + M.cos(e) * (8.4 - (i & 1) * 1.2), y + M.sin(e) * 2.4); } if (p.length > 3) Y.cord(g, p, m, 2); }
    if (Q.line) { a = Q.line === 1 ? Y.pt(S.V, 16) : { x: Q.lx, y: Q.ly - Y.eye() }; y = fy + Y.wood('p', 172) - Y.eye(); p = Q.coil > 0 ? [160 - ox + 8, y - 3, 170 - ox, y - 3] : []; if (Q.tail === undefined || Q.tail < 0) p.push(EDGE + 2 - ox, y - 1); else p.push(a.x - ox + 5 + M.sin(Q.t * 17) * 5, M.max(y + 2, fy + a.y - Q.tail)); for (i = 1; i <= 6; i++) p.push(p[p.length - 2] + (a.x - ox - p[p.length - 2]) * (i / 6) + (Q.tail >= 0 ? M.sin(Q.t * 21 + i) * 4 * (1 - i / 6) : 0), y + (fy + a.y - y) * (i / 6)); Y.cord(g, p, m, 2); if (Q.line === 1) Y.cord(g, [a.x - ox, fy + a.y, a.x - ox + 2 + M.sin(Q.t * 5) * 1.5, fy + a.y + 16], m, 2); }
  }

  // ---------------------------------------------------------------- from near: his hook in the end of your plank, his hand, his face. E: blade 0..1 it slides in, lift 0..1, off 0..1 he is gone, hue, look
  var IRON = [INK, PR.steel[1], PR.steel[3], BO[3], BO[5]], WHITE = [INK, BO[2], BO[4], BO[5], BO[5]], BLACK = [INK, INK, INK, BO[0], BO[2]], SKIN = [INK, BO[1], BO[2], BO[4], BO[5]], WOOD = [INK, INK, INK, BO[1], BO[2]], RED = [PR.cloth[1], PR.cloth[2], PR.cloth[3], PR.cloth[4], PR.cloth[5]], BLADE = [INK, BO[3], BO[4], BO[5], BO[5]];
  // the long mask, seen a little from above: two narrow cuts, one crack
  function mask(X, x, y, look) {
    X.limb([x, y - 15, 18, x, y + 3, 15.5, x, y + 3, 15.5, x + 0.5, y + 22, 8], WHITE, { seed: 21, k: 5, lit: 0.4, dry: 0.45 }); var i, v = look * -3; for (i = -1; i < 2; i += 2) X.dash(x + i * 8 - 5, y - 6 + v - i * 0.7, x + i * 8 + 5, y - 6 + v + i * 0.7, 2.6, INK, 0, i + 5);
    X.dash(x + 1, y + 1 + v, x + 2, y + 9 + v, 1.4, BO[3], 0.1, 3); X.dash(x + 8, y - 20, x + 4, y - 9, 1, BO[1], 0.1, 6); X.dash(x - 10, y + 6, x - 6, y + 15, 2, BO[4], 0.3, 8);
  }
  function nearby(S, E, g) {
    var HH = R.Engine.H, X = R.Draught && R.Draught.brush, t = S.st.clock, i, j, a, b, up = (E.up || 0) * HH, y0 = HH * 0.47 - up, u = E.lift * -13 - (E.free || 0) * 46, dy = E.off * E.off * HH * 1.1, dx = E.off * 14, sb = M.sin(t * 2.3) * 0.8 + (E.slide || 0) * 4, sx = sb + (E.slide || 0) * 5 + (E.free || 0) * 30, u0 = E.lift * -13 + (E.free || 0) * 8, q, c0, s, x, y; if (!X) return;
    X.wet(HH);      // behind it: the wheel and its light, as they are
    // him: shoulders, scarf, face, the arm that goes up to the iron
    x = 86 + sb + dx; y = HH * 0.84 - up + u0 * 0.7 + dy;
    X.limb([x - 26, y + 34, 13, x + 30, y + 30, 13, x + 2, y + 40, 20, x + 4, y + 90, 22], BLACK, { seed: 6, k: 6 }); q = 134 + sx + dx; X.limb([x + 30, y + 30, 11, q + 12, y0 + 82 + u + dy, 9, q + 12, y0 + 82 + u + dy, 9, q + 1, y0 + 48 + u + dy, 7], BLACK, { seed: 14, k: 3, lit: 0.08, dry: 0.7 });
    X.limb([x - 14, y + 21, 6, x + 16, y + 23, 6], RED, { seed: 5 }); X.limb([x - 14, y + 24, 5, x - 34, y + 40 + M.sin(t * 5) * 3, 4, x - 34, y + 40 + M.sin(t * 5) * 3, 4, x - 62, y + 36 + M.sin(t * 5 - 1) * 6, 3], RED, { seed: 8, k: 2 });
    mask(X, x, y - 4, E.look || 0);
    X.lay(g); X.wet(HH);
    // your plank: its end, torn, with an iron corner
    X.limb([-20, y0 + 15, 15, 98, y0 + 15, 15, 98, y0 + 6, 5, 112, y0 + 6, 5, 98, y0 + 24, 5, 108, y0 + 24, 5], WOOD, { seed: 31, k: 1, dry: 0.8, lit: -0.1 }); for (i = 0; i < 7; i++) X.dash(-6 + i * 15, y0 + 1 + (i % 3), 14 + i * 15, y0 + 1.4 + (i % 2), 2, BO[i % 3 ? 5 : 4], 0.14, i); for (i = 0; i < 6; i++) X.dash(4 + i * 17, y0 + 9 + i % 3 * 6, 24 + i * 15, y0 + 9 + i % 3 * 6, 1, BO[2], 0.4, i + 9);
    if (E.slide > 0) for (i = 0; i < 3; i++) X.dash(90 + i, y0 + 1 + i * 3, 92 + i + E.slide * 9, y0 + 1.6 + i * 3, 2.4 - i * 0.5, INK, 0, i + 20);      // the groove its point has drawn
    if (E.rope) { a = y0 - 5; X.limb([-10, a - 1, 4, 88, a, 4, 88, a, 4, 112, a + 3, 4, 112, a + 3, 4, 117, a + 26, 4, 117, a + 26, 4, 116, HH * 0.93, 4], WHITE, { seed: 71, k: 2, dry: 0.4 }); for (i = 0; i < 9; i++) X.dash(-4 + i * 12, a - 3, 0 + i * 12, a + 3, 1.6, INK, 0.05, i + 30); for (i = 0; i < 14; i++) X.dash(113, a + 20 + i * 11, 120, a + 25 + i * 11, 1.6, INK, 0.05, i + 40); X.limb([112, HH * 0.8, 6, 122, HH * 0.8 + 1, 6.4, 112, HH * 0.8 + 11, 6, 122, HH * 0.8 + 12, 6], SKIN, { seed: 73, k: 5, dry: 0.7 }); for (i = 0; i < 3; i++) X.dash(108, HH * 0.8 - 2 + i * 6, 124, HH * 0.8 - 3 + i * 6, 1.3, INK, 0.1, i + 60); }      // and yours, that he has in his other hand
    // your sword, flat on it, its edge under the iron
    if (E.blade > 0) { a = -0.02 - E.lift * 0.16; c0 = M.cos(a); s = M.sin(a); x = -150 + E.blade * 160; y = y0 - 3; X.limb([x, y - x * 0, 5.4, x + 118 * c0, y + 118 * s, 4.6, x + 118 * c0, y + 118 * s, 4.6, x + 142 * c0, y + 142 * s, 0.6], BLADE, { seed: 41, dry: 0.3, lit: 0.18 }); X.dash(x + 4, y + 1, x + 124 * c0, y + 124 * s + 1, 1, BO[2], 0.2, 4); }
    // the hook: over the edge, its point in the wood; and his fist on the shank
    a = [[136, 62], [137, 26], [135, 6], [127, -8], [114, -13], [102, -9], [95, 0], [93, 9 - E.lift * 3]]; b = []; for (i = 0; i < 7; i++) { for (j = 0; j < 2; j++) b.push(a[i + j][0] + sx + dx + (i + j > 4 ? E.off * -4 : 0), a[i + j][1] + y0 + u + dy, 5.4 - (i + j) * 0.45); } X.limb(b, IRON, { seed: 51, k: 2, dry: 0.6 }); q += 1; y = y0 + 48 + u + dy; X.limb([q - 6, y - 9, 6.4, q + 9, y - 8, 7, q - 6, y + 7, 6.4, q + 8, y + 9, 7, q - 6, y - 9, 6.4, q - 6, y + 7, 6.4], SKIN, { seed: 60, k: 7, dry: 0.75, lit: 0.12 }); for (i = 0; i < 3; i++) X.dash(q - 11, y - 5 + i * 6, q + 4, y - 6.4 + i * 6, 1.3, INK, 0.12, i + 4); X.dash(q + 5, y - 12, q + 4, y + 12, 1, BO[1], 0.3, 8);
    X.lay(g); if (E.fire > 0) for (i = 0; i < 34; i++) { a = -PI / 2 + (h(i, 5, S.st.clock * 30 | 0) - 0.5) * 2.8; b = 4 + 52 * h(i, 6, S.st.clock * 30 | 0) * E.fire; c0 = 2 + 6 * h(i, 7, 3); Y.seg(g, i % 3 ? BO[5] : BO[4], E.fx + M.cos(a) * b, y0 - 6 + u + M.sin(a) * b, E.fx + M.cos(a) * (b + c0), y0 - 6 + u + M.sin(a) * (b + c0), i % 4 ? 1 : 2, 1); }
  }

  F.on('hoist', {
    kneel: function* (S) {
      var k = S.kit, P = S.P, V = S.V, Q = start(S), n = R.Scenes.nfight, E, t; k.play(V, 'hy_hang'); Q.want = 'choose'; Q.w = 0; Q.n = 0; n.hudOff = true; n.line = 'HE HANGS FROM YOUR PLANK BY ONE HOOK.'; n.lineC = 0;
      // from near: an inch. It draws a line in your wood
      E = Q.eye = { blade: 0, lift: 0, off: 0, look: 0, fire: 0, fx: 100, slide: 0, up: 0.13 }; cut(S, 1, 260); S.o.eyeT = S.o.eye = -46; P.hidden = V.hidden = true; yield 0.2; tw(E, 'slide', 1, 0.3, 'io'); sfx('resist', 0.6, 0.6); sfx('stg_board', 1.2, 0.5); k.shake(1.4); buzz([15]); yield 0.22; E.look = 0.6; yield 0.32; Q.eye = null; S.o.eyeT = S.o.eye = 0; P.hidden = V.hidden = false; cut(S, 1, 160); Q.at = R.Engine.H * 0.43; S.st.rise = Q.at - S.floor;
      // and one of your strands: the plank comes down a hand's breadth
      F.hoist.cut(S, 'p', S.o.ropeP > 1 ? 1 : 0); Y.fray(Y.ropeX + 6, Y.wood('p', Y.ropeX) - 82, 12); S.o.pull = 2; S.o.dropPT = 14; S.o.tiltPT = 4; k.shake(3); k.kick(0, 4); sfx('string', 0.6, 0.6); k.play(V, 'hy_kick'); k.play(P, 'stagger', 0.24, 0, 1); yield 0.3;
      S.o.pull = 1; P.flip = false; t = walk(S, P, 160, 70); yield* steps(S, M.min(t, 0.5), 2, 0.62); P.flip = false; k.play(P, 'hy_look'); k.play(V, 'hy_hang'); sfx('stg_rope', 0.5, 0.8); yield 0.1;
    },
    // one strand under two: a thread of it goes, he swings, he looks down, the free arm moves, the light goes round
    wait: function (S, dt) {
      var Q = S.ho, V = S.V, k = S.kit, a = [0.3, 0.9, 1.5, 2.1, 2.7, 3.2]; if (!Q || !Q.grip) return; if (R.Scenes.nfight.choosing && !Q.up) { Q.up = 1; Q.w = 0; Q.n = 0; k.play(V, 'hy_fold', 0.4); sfx('stg_board', 0.9, 0.4); sfx('clank', 1.1, 0.3); F.hoist.jolt(S, 'p', 1); } Q.w += dt; if (!Q.up && R.Scenes.nfight.kneel && R.Scenes.nfight.line === R.Scenes.nfight.kneel.says && !Q.said) { Q.sw = (Q.sw || 0) + dt; if (Q.sw > 1.9) { Q.said = 1; R.Scenes.nfight.taps = 1; } } if (Q.w < a[Q.n]) return;      // what he says stays to be read under the three cards; nobody has to wait for it Q.n++;
      if (Q.n === 1) { Y.fray(Y.ropeX + 2, Y.wood('p', Y.ropeX) - 78, 7, 0); sfx('string', 1.2, 0.4); F.hoist.jolt(S, 'p', 1.4); }
      else if (Q.n === 2) { if (!Q.up) k.play(V, 'hy_hangd'); sfx('stg_rope', 0.5, 0.5); }
      else if (Q.n === 3) { S.o.spin = 0.9; sfx('tick', 0.6, 0.5); sfx('wheel_arm', 0.5, 0.25); }
      else if (Q.n === 4) { if (!Q.up) k.play(V, 'hy_kick'); Q.slip = 5; tw(Q, 'slip', 0, 0.4, 'io'); sfx('clank', 1, 0.4); sfx('stg_board', 0.8, 0.4); H.stone(S, EDGE, V.y - 74, 5, 1); }
      else if (Q.n === 5) { if (!Q.up) k.play(V, 'hy_hang'); F.hoist.jolt(S, 'p', 0.8); sfx('stg_rope', 0.7, 0.4); }
      else { S.o.spin = -0.6; Q.w = -0.4; Q.n = 0; }
    },

    break: function* (S) {
      var k = S.kit, P = S.P, V = S.V, Q = start(S), E, i; Q.want = 'mid'; k.play(V, 'hy_hang'); k.play(P, 'draw', 0.3); k.play(P, 'hy_pry', 0.7, 0, 1); sfx('draw', 0.7); k.go(P, 146, 0.3, k.eIO); cam(S, 1.35, 164, 5); yield 0.8;
      E = Q.eye = { blade: 0, lift: 0, off: 0, look: 0, fire: 0, fx: 100, hue: 0 }; cut(S, 1, 260); S.o.eyeT = -46; S.o.eye = -46; P.hidden = V.hidden = true; tw(E, 'blade', 0.62, 0.4, 'out'); sfx('step', 0.6, 0.4); yield 0.42; E.look = 0.4; sfx('clash_s', 0.7, 0.5); yield 0.3;      // steel on iron, very lightly
      dye('break', 272, -14, 0.13, 1); E.hue = 1; for (i = 0; i < 3; i++) { E.fire = 1; E.fx = 92 + i * 14; tw(E, 'fire', 0, 0.34, 'in'); tw(E, 'fx', E.fx + 16, 0.3); tw(E, 'blade', 0.7 + i * 0.1, 0.3, 'io'); tw(E, 'lift', [0.12, 0.3, 0.55][i], 0.3, 'io'); sfx('resist', 1 + i * 0.16, 0.5); sfx('clash_s', 1.3 + i * 0.2, 0.6); k.shake(1.4 + i * 0.5); buzz([18]); yield 0.4; if (i === 1) { E.look = 1; yield 0.2; } }      // he does not look at the hook. He looks at you
      sfx('silence', 1, 1); yield 0.4; tw(E, 'lift', 1, 0.16, 'in'); yield 0.15; sfx('clang', 1.4, 0.8); E.fire = 1.3; tw(E, 'fire', 0, 0.3); tw(E, 'off', 1, 0.5, 'lin'); k.shake(3); buzz([50]); yield 0.36;
      // from the side: him first. He goes down through the red, and the plank springs up, lighter by one
      Q.eye = null; Q.grip = 0; S.o.eyeT = S.o.eye = 14; P.hidden = V.hidden = false; ST.x = EDGE; ST.y = 0; cut(S, 1.12, 176); Q.want = 0.3; Q.at = R.Engine.H * 0.3; S.st.rise = Q.at - S.floor; k.play(P, 'hy_pry', 0.6, 2, 3); k.play(V, 'hy_gone'); Y.stay(V, 84); V.x = V.px = 181; V.trail = 0; tw(ST, 'k', 1, 1, 'out'); sfx('stg_board', 0.6); sfx('whoosh_s', 0.45);
      Y.fly(V, 192, 330, 0, 1.3, null, function (u) { return u * u * (0.35 + 0.65 * u); }); S.o.pull = 2.4; S.o.dropPT = -18; S.o.tiltPT = -4; F.hoist.jolt(S, 'p', 3); S.o.spin = 4; yield 0.4; S.o.dropPT = -4; yield 0.45; k.play(P, 'hy_look', 0.4, 0, 1); yield 0.45; V.hidden = true;
      S.o.pull = 1; S.o.spin = 1; ratchet3(); cam(S, 1.2, 156, 1.6); sfx('stg_rope', 0.8, 0.4); yield 0.45; k.play(P, 'sheathe', 0.5); sfx('lock', 0.7, 0.5); yield 0.5; ST.set('break', 1);
    },

    letup: function* (S) {
      var k = S.kit, P = S.P, V = S.V, Q = start(S), o = S.o, t, n; Q.want = 'mid'; k.play(V, 'hy_hang'); cam(S, 1.1, 150, 3); k.play(P, 'stand'); yield 0.4;
      // you turn your back on him
      P.flip = true; t = walk(S, P, 118, 44); o.tiltPT = -1; k.play(V, 'hy_hang'); yield* steps(S, t, 4, 0.6); o.pull = 0.8; k.play(P, 'hy_sit', 0.3, 0, 0); k.play(P, 'hy_sit'); o.tiltPT = -7; o.dropPT = 4; sfx('stg_board', 0.6, 0.7); sfx('stg_rope', 0.6, 0.6); dye('letup', 116, -6, 0.12, 1.2); yield 0.55;      // as heavy as he is
      k.play(V, 'hy_two', 0.24, 0, 0); F.hoist.jolt(S, 'p', 1); sfx('clank', 1, 0.6); yield 0.3; Q.grip = 0; k.play(V, 'hy_two', 0.4); Y.fly(V, 178, 52, 0, 0.3, null, k.eIO); sfx('stg_board', 0.8, 0.6); yield 0.3; k.play(V, 'hy_over', 0.8); Y.fly(V, 162, null, 4, 0.42, k.eOut, k.eOut); o.tiltPT = 0; yield 0.44; Y.thud(V, 0.3); Y.on(V, 'p'); tw(ST, 'k', 0.34, 1, 'out'); yield 0.5;      // two hooks, his chest, a knee
      k.play(V, 'rise', 0.4); yield 0.34; V.flip = false; k.play(V, 'stand', 0.3); k.go(V, 167, 0.3, k.eIO); yield 0.26; k.play(V, 'hy_sit'); F.hoist.jolt(S, 'p', 0.8); sfx('stg_board', 0.7, 0.5); yield 0.4;
      // and the wheel turns by itself
      o.follow = 'p'; o.pull = 0.32; o.dropPT = -64; o.spin = -1.4; sfx('wheel_arm', 0.4, 0.8); sfx('bell', 0.9, 0.4); tw(ST, 'k', 1, 2, 'out'); cam(S, 1, 143, 1.4); for (n = 0; n < 9; n++) { sfx('tick', 0.6 + (n & 1) * 0.06, 0.6); o.spin = -1.4; if (n === 5) sfx('bell', 1.2, 0.3); yield 0.27; } ST.set('letup', 1);
    },

    betray: function* (S) {
      var k = S.kit, P = S.P, V = S.V, Q = start(S), o = S.o, i, E; Q.want = 'mid'; k.play(V, 'hy_hang'); k.play(P, 'hy_look', 0.2, 0, 0); cam(S, 1.4, 164, 5); Q.coil = 0.01; tw(Q, 'coil', 5, 0.4, 'out'); sfx('stg_rope', 0.8, 0.6); sfx('stg_board', 1, 0.4); yield 0.45;      // a coil of rope, laid down at the edge
      k.play(P, 'hy_offer', 0.6); k.go(P, 156, 0.2); Q.line = 2; Q.lx = EDGE + 2; Q.ly = Y.wood('p', EDGE); tw(Q, 'ly', Q.ly + 26, 0.4, 'out'); tw(Q, 'lx', EDGE - 4, 0.4); sfx('stg_rope', 1.1, 0.5); yield 0.45; dye('letup', EDGE, 0, 0.1, 0.8); sfx('bell', 1.1, 0.3); k.play(V, 'hy_reach', 0.9); yield 0.75; Q.line = 1; sfx('lock', 1.1, 0.5); k.play(P, 'hy_look', 0.2, 1, 1); yield 0.45;      // it is even the colour of mercy
      // from near: he looks at you, and takes the iron out of the wood. In that moment the gold goes cold
      E = Q.eye = { blade: 0, lift: 0, off: 0, look: 0, fire: 0, fx: 100, rope: 1, free: 0 }; cut(S, 1, 260); o.eyeT = o.eye = -46; P.hidden = V.hidden = true; ST.x = 268; ST.y = -20; yield 0.4; E.look = 1; yield 0.5; tw(E, 'lift', 0.7, 0.4, 'io'); sfx('clank', 0.7, 0.5); sfx('stg_board', 1.1, 0.4); yield 0.42; sfx('silence', 1, 1); tw(E, 'free', 1, 0.5, 'in'); sfx('lie', 0.6, 0.6); dye('betray', 268, -20, 0.5, 0.6); buzz([50]); yield 0.55; Q.eye = null; o.eyeT = o.eye = 0; P.hidden = V.hidden = false; cut(S, 1, 164); Q.want = 0.27; Q.at = R.Engine.H * 0.27; S.st.rise = Q.at - S.floor; ST.x = 176; ST.y = 0;
      k.play(V, 'hy_rope'); Q.grip = 0; Y.stay(V); sfx('clank', 0.8, 0.7); Y.fly(V, 176, Y.of(V).u + 8, 0, 0.16); S.o.dropPT = 6; F.hoist.jolt(S, 'p', 1.6); yield 0.2; sfx('stg_rope', 0.5, 0.8); k.play(P, 'hy_open', 0.5); yield 0.4; yield 0.2;
      for (i = 0; i < 5; i++) { tw(Q, 'coil', 4 - i, 0.24 - i * 0.03, 'lin'); Y.fly(V, 176, Y.of(V).u + 6 + i * 4, 0, 0.24 - i * 0.03, null, k.eLin); sfx('stg_rope', 0.9 + i * 0.14, 0.7); sfx('step', 1.3 + i * 0.12, 0.4); yield 0.24 - i * 0.03 + (i === 0 ? 0.24 : 0); }      // one coil. He looks at the others
      Q.coil = 0; Q.tail = 0; S.o.dropPT = -8; S.o.tiltPT = 0; o.pull = 2; tw(Q, 'tail', 80, 0.2, 'out'); sfx('screen_cut', 0.8, 0.6); sfx('whoosh_s', 0.45); k.play(V, 'hy_gone'); Q.want = 0.22; Y.fly(V, 184, 370, 0, 1.2, null, function (u) { return u * u * (0.35 + 0.65 * u); }); tw(ST, 'k', 1, 0.8, 'out'); yield 0.55; k.play(P, 'hy_open', 0.3, 1, 1); yield 0.6; V.hidden = true; Q.line = 0;
      o.pull = 1; o.dropPT = 0; o.spin = 0.8; cam(S, 1.25, 156, 3); k.play(P, 'lookhands7', 0.8, 0, 2); sfx('stg_rope', 0.7, 0.4); yield 0.7; ST.set('betray', 1); yield 0.1;
    }
  });
  function ratchet3() { for (var i = 0; i < 4; i++) (function (i) { R.Engine.co(function* () { yield 0.1 + i * 0.16; sfx('tick', 0.6, 0.6); }); })(i); }
})(globalThis.RIVAL = globalThis.RIVAL || {});
