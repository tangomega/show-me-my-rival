// SHOW ME MY RIVAL 2.0 - the Cloister, afterwards. Coroutines on the stage S (_fort.js, F.on). Tools: R.CloisterYours (cloister_yours.js), the kit R.CloisterKit (cloister_place.js), his clips cl_* (cloister_body.js).
//   kneel    his flames go out one after another, counted. He glides to the middle, sits down in his robe, and has one candle end left on the floor before him. He wipes the wax from it
//   wait     he goes on wiping, looks up, bends round it when the rain gusts in; the flame ducks and comes back
//   break    red.    his own cone over his mask, and two fingers that close on the last flame. You go down the row and put out yours as well
//   letup    gold.   wick to wick. He gets up, and you light the seven together. The rain stops, and the walk is a carved thing full of light
//   betray   violet. four hands round one small flame. His let go of it, because yours are there. And you blow
// Q = S.cy: what is drawn besides the bodies. Q.eye: a page in ink instead of the stage.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, ST = R.Grit.stain, PR = R.Pal.R7, INK = PR.night[0], BO = PR.bone, h = R.Grit.h, sfx = H.sfx, SKIN = [INK, BO[2], BO[3], BO[4], BO[5]], ROBE = [INK, INK, INK, BO[0], BO[2]], KX = 208, Y = null, G = R.Rig7, P7 = G.POSE.player, V7 = G.POSE.rival;      // Y: the tools, there as soon as all files are read (start)
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function clip(n, dur, o, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = V7.stand.slice(0, 1); P7[n] = yours; }
  function B() { return R.CloisterKit; }
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e || 'io'); }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  function hush(sec) { try { R.Audio.sfx('silence', { sec: sec }); } catch (e) { /* no sound is not a fault */ } }
  function cam(S, z, x, f) { var c = S.st.cam; S.P.free = S.V.free = true; c.zf = z; c.hold = x; c.fast = f || 4; }
  function cut(S, z, x) { var c = S.st.cam; c.zf = z; c.zt = H.cl(1 + (z - 1) * 1.5, 1, 2); c.hold = c.foc = x; c.look = 0; c.punch = 0; c.fast = 4; }
  function dye(deed, x, y, k, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', k, sec, 'out'); }
  function walk(S, a, x, sp, n) { var t = M.abs(x - a.x) / sp; S.kit.play(a, n || 'walk'); a.haste = a === S.P ? sp / 40 : 1; a.flip = x < a.x; S.kit.go(a, x, t, S.kit.eLin); return t; }
  function* feet(t, p) { var n = M.max(2, M.round(t / 0.32)), i; for (i = 0; i < n; i++) { sfx('step', p + (i & 1) * 0.06, 0.5); sfx('plash', 1.4, 0.2); yield t / n; } }

  // ================================================================ poses of yours: a candle carried before you; over it; out of breath
  clip('cy_carry', [117, 116, 117, 117, 116, 117], { loop: true, even: 1, feet: 1, fast: 0.14, go: [40, 0] }, P7.walk.map(function (p) { return mix(p, { a: [-5, 9], l: 0, in: 2, s: 205, o: [10.6, 17.4], of: 1, r: -6 }); }));
  clip('cy_carry0', [800, 800], { loop: true, fast: 0.2 }, [0, 1].map(function (i) { return mix(P7.stand[i], { a: [-4, 9], l: 0, in: 2, s: 205, o: [10.6, 17 + i * 0.3], of: 1, r: -8 }); }));
  clip('cy_light', [160, 260], { fast: 0.1 }, [mix(P7.stand[0], { h: [0, 11], n: [2, 19], a: [-4, 9], l: 0, in: 2, s: 205, o: [13, 22], oe: 1, of: 1, r: 4 }), mix(P7.stand[0], { h: [0, 10.6], n: [3, 18.4], a: [-4, 9], l: 0, in: 2, s: 205, o: [15, 18.6], of: 1, r: -8 })]);
  clip('cy_sit', [900, 900], { loop: true, fast: 0.2 }, [{ h: [-5, 4.4], n: [1, 12], b: -1.4, f: [4, 0], g: [-11, 0], k: [1, 1], a: [9.4, 8], l: 0, in: 2, s: 205, o: [11.6, 7], of: 1, fg: 1, r: -26 }, { h: [-5, 4.4], n: [1.4, 11.6], b: -1.5, f: [4, 0], g: [-11, 0], a: [9.8, 7.8], l: 0, in: 2, s: 205, o: [12, 6.8], of: 1, fg: 1, r: -30 }]);
  clip('cy_puff', [240, 120, 400], { contact: 1, snap: [0.5, 0, 0], fast: 0.08 }, [{ h: [-7, 4.6], n: [-3, 13.4], b: 1.2, f: [4, 0], g: [-11, 0], a: [9.4, 8], l: 0, in: 2, s: 205, o: [11.6, 7], of: 1, fg: 1, r: 16 }, { h: [-4, 4.4], n: [4.4, 10], b: -2, f: [4, 0], g: [-11, 0], a: [9.8, 7.8], l: 0, in: 2, s: 205, o: [12, 6.8], of: 1, fg: 1, r: -8 }, { h: [-4, 4.4], n: [4, 10.4], b: -2, f: [4, 0], g: [-11, 0], a: [9.8, 7.8], l: 0, in: 2, s: 205, o: [12, 6.8], of: 1, fg: 1, r: -14 }]);

  // ================================================================ what hangs on the stage
  // stub: the candle end { x, k how big it burns, side, smoke }.  pole: { x, y, a } lying, or held in your hand (hold).  hat 0..1 the cone on his head.  fire: a flame in your hand
  function hang(S) {
    var st = S.st, Q = S.cy; if (!Q || Q.o !== S.o || Q.own !== S.P.who) Q = S.cy = { o: S.o, own: S.P.who, stub: null, pole: null, hat: 0, fire: 0, eye: null, w: 0, n: 0 };
    function mine() { return R.Scenes.nfight.stage === S && S.cy === Q; }
    st.front = Q.f = Q.f || function (g, ox, fy) { if (mine()) front(S, Q, g, ox, fy); }; return Q;
  }
  function front(S, Q, g, ox, fy) {
    var t = S.st.clock, q = Q.stub, a, x, y, i, m = ST.ramp(); if (Q.eye) { ink(S, Q.eye, g, t); return; }
    if (Q.pole) { a = Q.pole; if (a.hold) { x = Y.pt(S.P, 11); a.x = x.x; a.y = x.y; } B().pole(g, a.x - ox, fy + a.y, a.a, 0, 0); }
    if (Q.hat) { a = Y.pt(S.V, 2); x = a.x - ox + (S.V.flip ? -3 : 3); y = fy + a.y - 26 * (1 - Q.hat) - 12; for (i = 0; i < 22; i++) { a = 3 + 9 * M.pow(i / 22, 1.4) + 0.8 * h(i, R.Grit.beat() % 3, 5); Y.fill(g, INK, x - a, y - 6 + i, a * 2, 1); Y.fill(g, m[i > 19 ? 6 : 4], x - a, y - 6 + i, 1, 1); if (h(i, 1, 6) > 0.6) Y.fill(g, m[3], x - a * 0.4, y - 6 + i, 1.5, 1); } }
    if (q) { x = q.x - ox; for (i = 0; i < 6; i++) Y.fill(g, i < 5 ? BO[4] : BO[5], x - 2.5 - (i < 2 ? 2 : 0), fy - i - 1, 5 + (i < 2 ? 4 - i : 0), 1); Y.fill(g, INK, x - 3 - 2, fy, 10, 1); Y.fill(g, BO[2], x + 1.5, fy - 6, 1, 5); Y.fill(g, INK, x - 0.5, fy - 8, 1, 2); if (q.k > 0) B().flame(g, x, fy - 7, q.k, q.side || 'r', (q.lean || 0) + 0.12 * M.sin(t * 5), 5); else if (q.smoke > 0) for (i = 0; i < 30 * q.smoke; i += 2) Y.fill(g, m[5], x + M.sin(t * 2 - i * 0.3) * (1 + i * 0.1), fy - 9 - i, 1, 1.5); }
    if (Q.fire > 0) { a = Y.pt(S.P, 16); Y.fill(g, BO[4], a.x - ox - 1, fy + a.y - 5, 2.5, 6); B().flame(g, a.x - ox, fy + a.y - 5, Q.fire, 'p', -S.P.vx * 0.012, 3); }
  }

  // ================================================================ pages in ink
  // E: { kind 'cone' | 'pinch' | 'wicks' | 'hands', and numbers 0..1 of its own }
  function mask(X0, Y0, s, look, shade) {      // two slits and a crack. No mouth
    var q = R.Draught.brush, x, y, w, u, n; for (y = -22 * s; y < 24 * s; y++) { u = y / s; w = (u < 4 ? 15.4 * M.sqrt(M.max(0, 1 - (u - 4) * (u - 4) / 700)) : 15.4 * M.pow(M.max(0, 1 - M.pow((u - 4) / 20, 2.2)), 0.6)) * s; for (x = -w; x < w; x++) { n = q.along(M.round(y * 1.4) + 30, M.round(x * 1.7 + y * 0.3)); q.dot(X0 + x, Y0 + y, M.abs(x) > w - 1.6 ? INK : u < -20 + 13 * (shade || 1) ? (n > 0.6 ? BO[2] : BO[1]) : x > w * 0.45 ? (n > 0.5 ? BO[3] : BO[2]) : n > 0.88 ? BO[3] : n > 0.3 ? BO[5] : BO[4]); } }
    [-1, 1].forEach(function (d) { q.dash(X0 + (d * 6.4 - 3.6 + look[0]) * s, Y0 + (-1 + look[1]) * s, X0 + (d * 6.4 + 3.6 + look[0]) * s, Y0 + (-1 + look[1] - d * 0.3) * s, 3.4 * s, INK, 0, 3); }); q.dash(X0 + 3 * s, Y0 - 18 * s, X0 + 7 * s, Y0 - 9 * s, 1.2 * s, INK, 0.1, 5); q.dash(X0 + 7 * s, Y0 - 9 * s, X0 + 5 * s, Y0 - 5 * s, 1.2 * s, INK, 0.1, 6);
  }
  function roof(X0, Y0, s, t) { var q = R.Draught.brush, x, y, u, a, b, W = 62 * s; for (x = -W; x <= W; x++) { u = M.abs(x / W); a = Y0 - (17 + 30 * M.pow(1 - u, 0.8)) * s + 3 * h(x >> 2, R.Grit.beat() % 3, 7); b = Y0 - (13 - 9 * u) * s + 4 * h(x >> 3, 2, 7); for (y = a; y < b; y++) q.dot(X0 + x, y, y < a + 1.5 * s && h(x >> 2, 3, 8) > 0.25 ? (x < 0 ? BO[4] : BO[2]) : q.along(M.round(x * 1.6) + 200, M.round(y * 1.4)) > 0.86 ? BO[1] : INK); } for (x = 0; x < 6; x++) { u = (t * (1 + 0.2 * x) + h(x, 1, 9)) % 1; q.dash(X0 + (x - 2.5) * 23 * s, Y0 - 6 * s + u * u * 120, X0 + (x - 2.5) * 23 * s, Y0 - 1 * s + u * u * 130, 1.4, BO[5], 0, x); } }
  function wick(q, x, y, s, a) { var c = M.cos(a), n = M.sin(a); q.limb([x, y, 5 * s, x + n * 34 * s, y + c * 34 * s, 6 * s], SKIN, { seed: 41, dry: 0.7 }); q.dash(x, y - 4 * s, x - n * 6 * s, y - 11 * s, 2 * s, INK, 0, 2); }
  // the wet floor of the walk, and the wax the candle end stands in
  function ground(g, y, s) { var HH = R.Engine.H, m = ST.ramp(), i, w; Y.fill(g, m[0], 0, y - 6 * s, 180, HH); for (i = 0; i < 26; i++) { w = 6 + 34 * h(i, 1, 31); Y.fill(g, m[i % 5 ? 2 : 4], 90 - w / 2 + 130 * (h(i, 2, 31) - 0.5) + M.sin(R.Grit.beat() + i), y + (HH - y) * M.pow(h(i, 3, 31), 1.4), w, 1.5); } for (i = 0; i < 5 * s; i++) Y.fill(g, i ? BO[i < 3 ? 4 : 3] : BO[5], 90 - (8 + i * 1.6) * s, y - 2 * s + i, (16 + i * 3.2) * s, 1); }
  function glow(g, x, y, r, c) { var i, a, b = R.Grit.beat(); for (i = 0; i < 30; i++) { a = i / 30 * 2 * PI; Y.seg(g, c, x + M.cos(a) * r * (0.8 + 0.2 * h(i, b, 1)), y + M.sin(a) * r * (0.8 + 0.2 * h(i, b, 1)), x + M.cos(a) * r * (1 + 0.5 * h(i, b, 2)), y + M.sin(a) * r * (1 + 0.5 * h(i, b, 2)), 1.5, 0.5); } }      // short strokes round a light
  function big(g, x, y, s, lean, t, side) { if (s > 0.03) for (var i = -1; i < 2; i++) Y.fire(g, x + i * (side === 'p' ? 6 : 1.5) * s, y + M.abs(i), (i ? 30 : 54) * s, lean + (side === 'p' ? i * 0.1 : 0) + 0.05 * M.sin(t * 9 + i), i + 4, t, side !== 'p'); }
  function ink(S, E, g, t) {
    var HH = R.Engine.H, q = R.Draught && R.Draught.brush, m = ST.ramp(), i, u, sway = M.sin(t * 1.7) * 1.5, y, z; Y.page(g, t, E.pale); if (!q) return; q.wet(HH);
    if (E.kind === 'cone') {      // he looks up out of his hood. The iron comes, and there is no face any more
      y = HH * 0.5 + sway; q.limb([90, y + 40, 17, 54, y + 82, 24, 54, y + 82, 24, 34, HH + 30, 34, 90, y + 40, 17, 126, y + 82, 24, 126, y + 82, 24, 146, HH + 30, 34, 90, y + 50, 26, 90, HH + 30, 60], ROBE, { seed: 6, k: 9, lit: 0.02 }); u = [PR.cloth[1], PR.cloth[2], PR.cloth[3], PR.cloth[4], PR.cloth[4]]; q.limb([68, y + 41, 5, 88, y + 50, 6.5, 88, y + 50, 6.5, 113, y + 42, 5], u, { seed: 5 }); q.limb([100, y + 48, 5, 108 + sway, y + 78, 6, 108 + sway, y + 78, 6, 104 + 3 * sway, y + 112, 4], u, { seed: 9 }); if (E.cone < 0.95) { roof(90, y, 1.35 - E.cone * 0.02, t); mask(90, y + 4, 1.45, [0, -3 * E.look], 1 - 0.6 * E.look); }
      Y.cone(90, y - 150 + 144 * E.cone, 1.5, 100); q.lay(g); return;
    }
    if (E.kind === 'pinch') {      // one white flame. Finger and thumb
      y = HH * 0.6; ground(g, y + 62, 1.7); wick(q, 90, y, 1.7, 0); q.lay(g); big(g, 90, y - 16, E.k, 0.12 * sway * (1 - E.shut), t, 'r'); if (E.k > 0.1) glow(g, 90, y - 44, 44 * E.k + 8, m[5]); else for (i = 0; i < 60; i += 2) Y.fill(g, m[6], 90 + M.sin(t * 2.6 - i * 0.12) * (2 + i * 0.12), y - 22 - i * 2, 2, 5);
      q.wet(HH); u = E.come; fingers(q, 90, y - 17, E.shut, u); q.lay(g); return;
    }
    if (E.kind === 'wicks') {      // yours from the left, his from the right
      y = HH * 0.5; z = 1 - E.meet; i = 90 - 5 - 46 * z; u = 90 + 5 + 46 * z; wick(q, i, y + 16 + sway, 1.4, -0.5); wick(q, u, y + 16 - sway, 1.4, 0.5); Y.hand(i - 46, y + 84 + sway, -0.75, 1.5, 1, 0.85, Y.TAN, 5); Y.hand(u + 46, y + 84 - sway, PI + 0.75, 1.5, -1, 0.85, SKIN, 25); q.lay(g);
      big(g, i + 4, y + 2 + sway, 0.8 + 0.7 * E.gold, 0.25 * E.meet, t, 'p'); if (E.gold < 0.5) { if (E.own > 0) big(g, u - 4, y + 2 - sway, E.own, -0.25 * E.meet, t, 'r'); } else big(g, u - 4, y + 2 - sway, 0.5 + E.gold, -0.2, t, 'p'); if (E.gold > 0) { glow(g, 90, y - 34, 40 + 46 * E.gold, m[6]); glow(g, 90, y - 34, 70 + 60 * E.gold, m[5]); } return;
    }
    // four hands
    y = HH * 0.56; ground(g, y + 55, 1.5); wick(q, 90, y, 1.5, 0); q.lay(g); big(g, 90, y - 14, E.k, E.lean + 0.1 * sway * (1 - E.mine), t, 'r'); if (E.k > 0.08) glow(g, 90, y - 40, 30 + 26 * E.k, m[5]); else for (i = 0; i < 70; i += 2) Y.fill(g, m[6], 90 + M.sin(t * 2.2 - i * 0.12) * (2 + i * 0.13) + i * E.smoke * 0.4, y - 20 - i * 2, 2, 5); q.wet(HH);
    if (E.his > 0.02) { u = 1 - E.his; Y.hand(56 - u * 10, y + 70 + u * 120, -1.2, 1.4, 1, 0.3, SKIN, 25); Y.hand(124 + u * 10, y + 72 + u * 122, PI + 1.2, 1.4, -1, 0.3, SKIN, 35); }
    if (E.mine > 0.02) { u = 1 - E.mine; Y.hand(26 - u * 70, y + 40 + u * 20, -0.62, 1.8, 1, 0.42, Y.TAN, 5); Y.hand(154 + u * 70, y + 42 + u * 20, PI + 0.62, 1.8, -1, 0.42, Y.TAN, 15); } q.lay(g);
    if (E.blow > 0) for (i = 0; i < 22; i++) { u = (h(i, 1, 98) + t * 3.4) % 1; z = (h(i, 2, 98) - 0.5); Y.seg(g, m[i % 3 ? 6 : 4], u * 190 - 30, y - 96 + 60 * u + z * 60 * (1 - u * 0.6), u * 190 - 6, y - 90 + 60 * u + z * 60 * (1 - u * 0.6), 2.4 * E.blow, 0.6); }      // your breath, from the left above
  }
  function fingers(q, x, y, shut, come) {      // finger and thumb from the upper left, either side of the wick
    var d = 26 * (1 - shut) + 5, X1 = x - 100 * (1 - come), Y1 = y - 60 * (1 - come), m = Y.TAN; q.limb([X1 - 96, Y1 - 84, 26, X1 - 62, Y1 - 52, 21, X1 - 62, Y1 - 52, 21, X1 - 44, Y1 - 38, 18], m, { seed: 50, dry: 0.3 }); q.limb([X1 - 52, Y1 - 26, 12, X1 - 34, Y1 + 2 + d * 0.6, 10.5, X1 - 34, Y1 + 2 + d * 0.6, 10.5, X1 - d * 0.7, Y1 + 4 + d * 0.3, 8.6], m, { seed: 62, dry: 0.25 });
    q.limb([X1 - 32, Y1 - 48, 12, X1 + 6 + d * 0.5, Y1 - 44, 10.4, X1 + 6 + d * 0.5, Y1 - 44, 10.4, X1 + d * 0.8, Y1 - 4, 8.4], m, { seed: 71, dry: 0.25 }); q.limb([X1 - 26, Y1 - 62, 11, X1 + 24 + d * 0.5, Y1 - 60, 10, X1 + 24 + d * 0.5, Y1 - 60, 10, X1 + 26 + d * 0.8, Y1 - 24, 8], m, { seed: 79, dry: 0.25 }); q.limb([X1 - 130, Y1 - 112, 34, X1 - 76, Y1 - 64, 26], [INK, PR.wood[1], PR.wood[2], PR.wood[3], PR.wood[4]], { seed: 58, dry: 0.5, lit: -0.15 }); q.dash(X1 + d * 0.8 - 4, Y1 - 10, X1 + d * 0.8 + 5, Y1 - 11, 1.4, PR.wood[2], 0.1, 4); q.dash(X1 + 1 + d * 0.5, Y1 - 36, X1 + 12 + d * 0.5, Y1 - 37, 1.4, PR.wood[2], 0.2, 7);
  }

  function start(S) { var k = S.kit, Q; Y = R.CloisterYours; S.busy = true; S.pace = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; k.halt(S.P); k.halt(S.V); S.P.y = S.V.y = 0; S.P.airborne = S.V.airborne = false; S.P.hidden = S.V.hidden = false; S.P.free = S.V.free = true; S.o.lean = 0; S.o.dim = 0; S.o.over = 0; /* the row stands behind him now: no flame before his face */ Q = hang(S); Q.eye = null; return Q; }
  function show(S, Q, E) { Q.eye = E; cut(S, 1, 180); return E; }
  function off(S, Q, z, x) { Q.eye = null; cut(S, z, x); }

  // ================================================================ he sits
  function* kneel(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q, i, t, a = []; try { B().commit(S); } catch (e) { /* the row was right already */ } Q = start(S); o.hold = 1; B().show(S); if (V.clip === 'slam' || V.clip === 'tumble' || V.clip === 'kneel') { k.play(V, 'rise', 0.5); } else k.play(V, 'stand', 0.3); k.play(P, 'stand', 0.3); V.flip = V.x > P.x; P.flip = !V.flip;
    yield 0.35; for (i = 0; i < 7; i++) if (o.who[i] === 'r' && o.lit[i] > 0) a.push(i); if (V.x > P.x) a.reverse();
    for (i = 0; i < a.length; i++) { B().snuff(S, a[i]); k.burst('ash', B().X[a[i]], -30, 4, -PI / 2, 1, 0.8); V.hurt = 0.04; V.flip = B().X[a[i]] < V.x; yield 0.24 - i * 0.02; }      // his, one after another
    B().blaze(S, 0.0, 1, 180); tw(o, 'rain', 0.6, 1); V.pole = 0; Q.pole = { x: V.x + 6, y: -18, a: 60 }; tw(Q.pole, 'a', 4, 0.32, 'in'); tw(Q.pole, 'y', -2, 0.32, 'in'); tw(Q.pole, 'x', 236, 0.6, 'out'); k.play(V, 'walk'); V.flip = KX < V.x; t = M.max(0.3, M.abs(KX - V.x) / 90); k.go(V, KX, t, k.eIO); yield 0.3; sfx('clang', 1.4, 0.6); sfx('clank', 0.8, 0.5); i = walk(S, P, 160, M.max(46, M.abs(160 - P.x) / 1)); yield* feet(M.max(i, t - 0.3), 0.8); P.haste = 1; P.flip = false; V.flip = true;
    k.play(P, 'stand'); k.play(V, 'cl_sit'); sfx('curtain', 1.3, 0.4); sfx('land', 0.6, 0.4); cam(S, 1.3, 186, 3); Q.stub = { x: KX - 14, k: 0, smoke: 0, lean: 0 }; yield 0.3; tw(Q.stub, 'k', 0.7, 0.4, 'out'); sfx('string', 2.2, 0.3); k.play(V, 'cl_tidy'); yield 0.35;
  }
  var BEAT = [1.3, 2.3, 3.0, 4.2, 5.0, 6.2];
  function wait(S, dt) {
    var Q = S.cy, V = S.V, k = S.kit, q = Q && Q.stub; if (!q || Q.eye) return; Q.w += dt; if (Q.w < BEAT[Q.n]) return; Q.n++;
    if (Q.n === 1) { k.play(V, 'cl_sit'); sfx('tick', 0.6, 0.4); }                                                       // he looks at you
    else if (Q.n === 2) { B().gust(S, -0.7, 0.4); tw(q, 'lean', -0.9, 0.12, 'out'); tw(q, 'k', 0.3, 0.2); k.play(V, 'cl_reach'); k.play(S.P, 'land', 0.4); sfx('curtain', 1.6, 0.3); }      // rain comes in: both hands round it
    else if (Q.n === 3) { tw(q, 'lean', 0, 0.4); tw(q, 'k', 0.75, 0.5); k.play(S.P, 'stand', 0.4); sfx('string', 2.3, 0.2); }
    else if (Q.n === 4) { k.play(V, 'cl_tidy'); sfx('curtain', 2, 0.15); }
    else if (Q.n === 5) { Y.wet(S, q.x + 5, 3, -PI / 2, 70); sfx('plash', 2.2, 0.3); tw(q, 'k', 0.45, 0.08); k.play(S.P, 'regard'); }
    else { tw(q, 'k', 0.7, 0.3); Q.n = 0; Q.w = 0; }
  }

  // ================================================================ BREAK: red
  function* breaks(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), q = Q.stub, E, i, t; k.play(V, 'cl_tidy'); cam(S, 1.15, 200, 4); t = walk(S, P, 226, 88); S.st.top = 'p'; yield* feet(t, 0.75); P.haste = 1; k.play(P, 'low', 0.2, 0, 0); yield 0.14; Q.pole.hold = 1; sfx('clank', 1.2, 0.6); k.play(P, 'press', 0.4, 0, 2); P.flip = true; tw(Q.pole, 'a', 158, 0.4); k.play(V, 'cl_sit'); yield 0.45;      // you lift his own pole over him from behind. He turns his face up
    E = show(S, Q, { kind: 'cone', cone: 0, look: 0 }); tw(E, 'look', 1, 0.5); yield 0.6; tw(E, 'cone', 0.45, 0.6); sfx('string', 0.5, 0.4); yield 0.75; hush(0.5); tw(E, 'cone', 1, 0.16, 'in'); yield 0.15; sfx('clang', 0.42); sfx('door_burst', 0.5, 0.5); k.shake(5); buzz([50]); yield 0.55;
    E = show(S, Q, { kind: 'pinch', k: 0.95, come: 0, shut: 0 }); tw(E, 'come', 1, 0.45, 'out'); yield 0.75; tw(E, 'shut', 0.55, 0.4); tw(E, 'k', 0.7, 0.4); yield 0.45; tw(E, 'shut', 1, 0.09, 'in'); yield 0.07; E.k = 0; q.k = 0; q.smoke = 1; dye('break', q.x, -8, 1, 0.8); sfx('quench', 0.7); sfx('candle_out', 0.5); sfx('hit', 0.5, 0.7); k.shake(3); buzz([30]); yield 0.75;
    // and the row as well, yours too: with two fingers, on the way out
    Q.hat = 1; Q.pole = null; ST.k = 0.1; tw(ST, 'k', 1, 1.6, 'out'); off(S, Q, 1, 180); k.play(V, 'cl_sag'); P.x = P.px = 172; t = walk(S, P, 84, 52); sfx('bell_far', 0.5, 0.7); for (i = 0; i < 7; i++) (function (i) { if (o.lit[i] > 0 && B().X[i] > 172) B().snuff(S, i, i & 1); })(i);
    for (i = 6; i >= 0; i--) if (B().X[i] <= 172) { while (P.x > B().X[i] + 6) yield 0.02; if (o.lit[i] > 0) B().snuff(S, i); sfx('step', 0.7, 0.5); } tw(q, 'smoke', 0, 1.4); while (P.mt < P.md) yield 0.02; P.haste = 1; k.play(P, 'turnaway'); yield 0.6; ST.set('break', 1);
  }

  // ================================================================ LETUP: gold
  function* letup(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), q = Q.stub, E, i, x; Q.fire = 0.01; tw(Q, 'fire', 0.8, 0.3); sfx('ember', 1.2, 0.6); k.play(P, 'cy_carry'); k.go(P, 172, 0.34, k.eLin); k.play(V, 'cl_reach'); cam(S, 1.45, 188, 4); yield 0.34; k.play(P, 'cy_sit', 0.3); k.play(P, 'cy_sit'); yield 0.45;
    E = show(S, Q, { kind: 'wicks', meet: 0, gold: 0, own: 0.55 }); tw(E, 'meet', 0.7, 0.8); yield 0.7; tw(E, 'own', 0.2, 0.3); yield 0.3; tw(E, 'meet', 1, 0.3); yield 0.28; hush(0.4); E.own = 0; tw(E, 'gold', 1, 0.5, 'out'); dye('letup', q.x, -8, 0.3, 0.7); sfx('ember', 0.7); sfx('bell', 1.1, 0.4); buzz([20]); yield 0.9;      // it takes
    // he takes up his pole, and the two of you go down the walk, one candle each
    q.k = 0; Q.stub = null; Q.pole = null; V.pole = undefined; V.wick = 1; off(S, Q, 1, 180); tw(ST, 'k', 0.45, 1, 'out'); P.x = P.px = 120; V.x = V.px = 88; V.flip = P.flip = false; k.play(V, 'walk'); k.play(P, 'cy_carry'); P.haste = 1.6; S.st.top = 'p'; sfx('gust', 1.4, 0.3); k.go(P, B().X[0] + 32, 0.3, k.eLin); yield 0.14; B().light(S, 0, 'p');
    for (i = 1; i < 7; i++) { x = B().X[i]; k.play(P, 'cy_carry'); k.go(P, x - 13, 0.32, k.eLin); k.go(V, M.max(88, x - 58), 0.36, k.eIO); yield 0.24; sfx('step', 0.9 + 0.03 * i, 0.4); if (i & 1) { k.play(P, 'cy_light', 0.24); } else { k.play(V, 'cl_offer', 0.3); } yield 0.08; B().light(S, i, 'p'); sfx('glass_clink', 0.8 + 0.09 * i, 0.4); tw(o, 'rain', 0.6 - 0.1 * i, 0.2); tw(ST, 'k', 0.45 + i * 0.08, 0.3); if (i === 3) B().blaze(S, 1, 1.6, x); }
    P.haste = 1; o.rain = 0; tw(o, 'gust', 0, 0.2); hush(0.6); k.play(P, 'cy_carry0'); k.play(V, 'stand'); sfx('bell', 0.9, 0.4); yield 0.5; tw(ST, 'k', 1, 0.9, 'out'); P.flip = true; k.go(V, P.x - 44, 0.4, k.eIO); yield 0.5; k.play(V, 'cl_bow', 0.8); sfx('bow', 0.7, 0.5); cam(S, 1.12, 200, 1.5); yield 1.1; k.play(V, 'stand'); ST.set('letup', 1); yield 0.3;      // it has stopped. He bows, as deep as the roof lets him
  }

  // ================================================================ BETRAY: violet
  function* betray(S) {
    var k = S.kit, P = S.P, V = S.V, o = S.o, Q = start(S), q = Q.stub, E, t; cam(S, 1.45, 188, 4); k.play(V, 'cl_reach'); B().gust(S, -0.8, 0.35); tw(q, 'lean', -0.8, 0.2); tw(q, 'k', 0.35, 0.3); t = walk(S, P, 173, 40); yield t; k.play(P, 'cy_sit', 0.3); P.haste = 1; yield 0.4; k.play(P, 'cy_sit');
    E = show(S, Q, { kind: 'hands', k: 0.35, lean: 0.5, his: 1, mine: 0, blow: 0, smoke: 0 }); tw(E, 'lean', 0.15, 0.7); yield 0.4; tw(E, 'mine', 1, 0.7, 'out'); sfx('curtain', 1.5, 0.3); yield 0.6; tw(E, 'lean', 0, 0.3); tw(E, 'k', 0.95, 0.9); sfx('string', 1.6, 0.4); sfx('bell', 1.3, 0.25); yield 1.0;      // it stands up straight between four hands
    tw(E, 'his', 0, 1.1, 'in'); sfx('curtain', 1.1, 0.3); yield 1.35; hush(0.9); yield 0.5;                               // his go. There are yours
    sfx('hunt_breath', 1.2, 0.8); yield 0.3; E.blow = 1; tw(E, 'lean', 1.3, 0.12, 'out'); tw(E, 'k', 0.4, 0.16); sfx('gust', 1.3); yield 0.17; E.k = 0; E.smoke = 1; q.k = 0; q.smoke = 1; q.lean = 0; dye('betray', q.x, -8, 1, 0.9); sfx('candle_out', 0.6); sfx('lie', 0.6, 0.6); buzz([60]); k.shake(2); tw(E, 'blow', 0, 0.25); tw(E, 'mine', 0, 0.9, 'in'); yield 1.0;
    ST.k = 0.1; tw(ST, 'k', 1, 1.5, 'out'); k.play(V, 'cl_reach'); k.play(P, 'cy_puff', 0.3, 1, 2); off(S, Q, 1.3, 188); tw(o, 'rain', 1, 1); yield 0.6; k.play(P, 'rise', 0.4); yield 0.4; P.flip = true; t = walk(S, P, 118, 40); cam(S, 1, 176, 1.6); yield 0.6; k.play(V, 'cl_sit'); sfx('tick', 0.5, 0.5); yield 0.5; k.play(V, 'cl_tidy'); yield M.max(0.1, t - 1.1); P.haste = 1; k.play(P, 'turnaway'); ST.set('betray', 1); yield 0.4;      // he wipes the wax off it
  }

  F.on('cloister', { kneel: kneel, wait: wait, break: breaks, letup: letup, betray: betray });
})(globalThis.RIVAL = globalThis.RIVAL || {});
