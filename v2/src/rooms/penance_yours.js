// SHOW ME MY RIVAL 2.0 - the Penance: what you win there, the blows that meet, and the three that put him under his own yoke. Flags and tools as in _fort.js.
// Everything in here is weight: a beam on a neck, stones on chains, a stair that takes whatever is let go.
//   X.frees  the blow gives him what he needs: his stone of this kind breaks off and rolls away, and he comes up lighter. If not, it only hurts: he is pressed onto the step.
//   rest(X, how)  how he takes it. Each move has its own way for both.
// Shared with the deeds (penance_deeds.js): R.Penance = D.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, PR = R.Pal.R7, INK = PR.night[0], BO = PR.bone, ST = PR.stone, SL = PR.steel, WO = PR.wood, ID = 'penance', sfx = H.sfx, rad = H.rad, cl = H.cl, h = R.Grit.h, KS = ['S', 'G', 'F'];
  function near(S, z, x) { H.near(S, z > 1 ? 1 + (z - 1) * 1.8 : 1, x); }
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e); }

  // ================================================================ poses. Same units and letters as poses7.js
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function small(p) { var r = mix(p, {}), k, q = 'hnfgao'; for (k = 0; k < 6; k++) if (p[q[k]]) r[q[k]] = [p[q[k]][0] * 0.74, p[q[k]][1] * 0.67]; return r; }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || (yours ? V7.stand.slice(0, 1) : V7.stand.slice(0, 1)); P7[n] = yours || (his ? his.map(small) : P7.stand.slice(0, 1)); }
  // your knees let go, the bar goes down with you; then up again, all legs, under his
  clip('pn_knees', [90, 200], { fast: 0.05 }, null, [{ h: [-2, 7], n: [2, 14], b: -1.4, f: [6, 0], g: [-7, 0], a: [8, 6], s: 188, o: [-7, 13], fg: 1, r: -20 }, { h: [-4, 3.6], n: [3, 8.6], b: -2, f: [3, 0], g: [-11, 0], a: [8, 1.4], s: 180, o: [-8, 8], fg: 1, r: -34 }]);
  clip('pn_heaveup', [90, 70, 420], { contact: 1, snap: [0.5, 0, 0], fast: 0.03 }, null, [{ h: [-3, 5], n: [2, 12], b: -2, f: [6, 0], g: [-8, 0], a: [9, 13], e: 1, l: 0, in: 2, s: 205, o: [-9, 13], oe: 1, r: -16 }, { h: [0, 11.6], n: [1, 21], b: 0.8, f: [6, 0], g: [-6, 0], a: [11, 25], e: 1, l: 0, in: 2, s: 205, o: [-10, 24], oe: 1, fg: 1, r: 14 }, { h: [0, 11], n: [0.6, 20], b: 0.6, f: [6, 0], g: [-6, 0], a: [11, 23], e: 1, l: 0, in: 2, s: 205, o: [-10, 22], oe: 1, fg: 1, r: 18 }]);
  // it turns on your neck: you only keep your feet
  clip('pn_pivot', [80, 160, 160], { fast: 0.05 }, null, [{ h: [-1, 9], n: [1, 17], b: -1, f: [8, 0], g: [-8, 0], a: [7, 12], s: 170, o: [-5, 14], fg: 1, r: -12 }, { h: [-3, 5.6], n: [1, 12.4], b: -1.8, f: [9, 0], g: [-10, 0], a: [6, 5], s: 176, o: [-7, 9], fg: 1, r: -30 }, { h: [-2, 6.6], n: [1, 14], b: -1.2, f: [9, 0], g: [-9, 0], a: [6, 7], s: 172, o: [-6, 11], fg: 1, r: -10 }]);
  // both hands on one thing before you, and all your weight behind you
  clip('pn_pull', [90, 260], { fast: 0.05 }, null, [{ h: [-3, 8], n: [-3, 16.6], b: 0.6, f: [8, 0], g: [-5, 0], a: [9, 15], l: 0, in: 2, s: 205, o: [11, 15], of: 1, r: -4 }, { h: [-7, 5.4], n: [-10, 13.4], b: 1.4, f: [7, 0], g: [-5, 0], a: [2, 13], l: 0, in: 2, s: 205, o: [4, 13], of: 1, r: 12 }]);
  // horns down, both of you
  function ram(q) { return [{ h: [-5 - q, 9.4], n: [6, 18.4], b: -1.8, f: [7, 0], g: [-13, 0], a: [11, 21], s: 200, o: [-1, 21], oe: 1, fg: 1, r: -30 }, { h: [-4 - q, 9], n: [7, 17.8], b: -2, f: [-1, 0], g: [-6, 3], a: [12, 20], s: 200, o: [0, 20], oe: 1, fg: 1, r: -34 }]; }
  clip('pn_ram', [150, 150], { loop: true, fast: 0.07 }, ram(0).map(function (p) { return mix(p, { h: [p.h[0] - 1, 10.6], n: [9, 16.6], a: [15, 20], o: [0, 20] }); }), ram(0));
  // what is light and what is pressed. He comes up one joint at a time; he goes down flat under the bar; he sits
  clip('pn_lighter', [200, 260, 300, 500], { fast: 0.1 }, [{ h: [-3, 9], n: [6, 17], b: -2.4, f: [7, 0], g: [-8, 0], a: [12, 12], o: [-4, 14], fg: 1, r: -30 }, { h: [-2, 12], n: [5, 21.4], b: -1.6, f: [6, 0], g: [-7, 0], a: [11, 15], o: [-7, 17], fg: 1, r: -20 }, { h: [0, 14.6], n: [1.4, 25.6], b: 0.8, f: [6, 0], g: [-6, 0], a: [9, 13], o: [-9, 14], fg: 1, r: 18 }, { h: [0, 14.4], n: [2, 25], b: 0, f: [6, 0], g: [-6, 0], a: [8, 13], o: [-8, 14], fg: 1, r: 4 }]);
  clip('pn_pressed', [80, 260, 300], { fast: 0.03 }, [{ h: [-3, 7], n: [6, 14], b: -2.6, f: [6, 0], g: [-11, 0], a: [13, 6], o: [-2, 9], fg: 1, r: -36 }, { h: [-7, 5], n: [6, 8], b: -3, f: [-6, 0], g: [-15, 0], a: [15, 1], o: [9, 1], of: 1, fg: 1, r: -54 }, { h: [-6, 5.4], n: [5, 10], b: -2.4, f: [-4, 0], g: [-14, 0], a: [14, 1], o: [8, 1], of: 1, fg: 1, r: -36 }]);
  clip('pn_sat', [90, 300, 300], { fast: 0.04 }, [{ h: [-4, 8], n: [-1, 18], b: -1, f: [9, 0], g: [2, 0], a: [6, 18], e: 1, o: [-9, 10], fg: 1, r: -10 }, { h: [-6, 3], n: [-2, 13], b: -2, f: [11, 0], g: [5, 0], k: [1, 1], a: [6, 9], o: [-11, 2], fg: 1, r: -34 }, { h: [-6, 3], n: [-3, 14], b: -1.4, f: [11, 0], g: [5, 0], k: [1, 1], a: [6, 10], o: [-11, 2], fg: 1, r: -14 }]);
  // after the stone: he looks where it went
  clip('pn_after', [160, 500], { fast: 0.09 }, [{ h: [-1, 13], n: [5, 22.6], b: -1.2, f: [7, 0], g: [-6, 0], a: [13, 14], o: [-6, 15], fg: 1, r: -34 }, { h: [0, 13.6], n: [4, 24], b: -0.6, f: [7, 0], g: [-6, 0], a: [14, 18], o: [-7, 14], fg: 1, r: -26 }]);
  // you ride down on it: both feet on his bar, arms out
  clip('pn_ride', [120, 120], { loop: true, fast: 0.05 }, null, [{ h: [-1, 7.6], n: [1, 15.6], b: -0.8, f: [5, 0], g: [-5, 0], a: [12, 18], s: 40, e: 1, o: [-11, 20], oe: 1, fg: 1, r: -26 }, { h: [0, 8], n: [-1, 16.4], b: 0.6, f: [5, 0], g: [-5, 0], a: [11, 21], s: 56, e: 1, o: [-12, 17], oe: 1, fg: 1, r: -20 }]);
  // he under it: on his knees, both hands still over the beam. Used by the last blows and the deeds
  clip('pn_under', [900, 700, 900, 700], { loop: true, fast: 0.12 }, [
    { h: [-6, 5.8], n: [2.4, 14.2], b: -2.2, f: [-11, 0], g: [-14, 0], a: [12, 12], o: [-6, 13], fg: 1, r: -28 }, { h: [-6, 5.6], n: [3, 12.8], b: -2.8, f: [-11, 0], g: [-14, 0], a: [12, 10.6], o: [-6, 11.6], fg: 1, r: -38 },
    { h: [-6, 5.8], n: [2.2, 14.4], b: -2.1, f: [-11, 0], g: [-14, 0], a: [12, 12.2], o: [-6, 13.2], fg: 1, r: -24 }, { h: [-6, 5.6], n: [3, 13], b: -2.8, f: [-11, 0], g: [-14, 0], a: [12, 10.8], o: [-6, 11.8], fg: 1, r: -40 }]);

  // while he is in one of these his hands are over the beam (penance_body.js)
  (function () { var K = F.penance && F.penance.HOOK; if (K) ['pn_under', 'pn_lookup', 'pn_regard', 'pn_give', 'pn_ram', 'pn_after', 'pn_lighter'].forEach(function (n) { K[n] = 1; }); })();

  // ================================================================ brush tools
  function fill(g, c, x, y, w, hh) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, M.max(0.5, M.round(w * 2) / 2), M.max(0.5, M.round(hh * 2) / 2)); }
  function seg(g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i, u; for (i = 0; i <= n; i++) { u = i / n; fill(g, c, x0 + (x1 - x0) * u - w / 2, y0 + (y1 - y0) * u - w / 2, w, w); } }
  // iron: link lying, link standing, hanging through by sag
  function chain(g, x0, y0, x1, y1, sag) { var l = M.sqrt((x1 - x0) * (x1 - x0) + (y1 - y0) * (y1 - y0)) + (sag || 0) * 1.4, n = M.max(2, M.round(l / 3)), i, u, x, y; for (i = 0; i <= n; i++) { u = i / n; x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u + (sag || 0) * 4 * u * (1 - u); fill(g, INK, x - 1.5, y - 1.5, 3.5, 3.5); } for (i = 0; i <= n; i++) { u = i / n; x = x0 + (x1 - x0) * u; y = y0 + (y1 - y0) * u + (sag || 0) * 4 * u * (1 - u); if (i & 1) fill(g, BO[4], x - 1, y - 0.5, 2, 1); else fill(g, SL[4], x - 0.5, y - 1, 1, 2); } }
  // the old millstone: a black wheel with a hole, chisel strokes that turn with it, light on its upper edge. Column by column, so that it stays round on the slope
  function lump(g, x, y, r, a) {
    var b = R.Grit.beat() % 3, i, j, q, n, u = 0.5, T = R.Grit.stain.HUES[0], lv = api().level, t, d, w, c;
    for (i = -r; i <= r; i += u) { q = M.sqrt(M.max(0, r * r - i * i)); if (q < 1) continue; q += (h(M.round(i) + 40, b, 62) - 0.5) * 1.4; j = lv(i); fill(g, T[0], x + i, y - q + j, u, 2 * q);
      for (n = -q + 1; n < q - 1; n += 1) { d = M.sqrt(i * i + n * n) / r; if (d < 0.27) { if (d < 0.2) fill(g, T[5], x + i, y + n + j, u, 1); continue; } t = M.atan2(n, i) - a; w = M.sin(t * 7 + d * 3); c = h(M.round(t * 6) & 63, M.round(d * 5), 65); if (d > 0.86) { if (n < -r * 0.2 && c > 0.12) fill(g, T[6], x + i, y + n + j, u, 1); } else if (w > 0.72 && c > 0.3) fill(g, i * 0.4 - n > 0 ? T[4] : T[2], x + i, y + n + j, u, 1); else if (c > 0.93) fill(g, T[3], x + i, y + n + j, u, 1); } }
  }
  // where the end of a beam has just been: one dry stroke of bone round x y, over the angles in l (the newest last)
  function sweep(g, x, y, r, l, d) {
    var i, j, a, n = l.length - 1, u, q, X, Y, v = R.Grit.beat() % 3; if (n < 1 || M.abs(l[n] - l[0]) < 0.7) return;
    for (j = 0; j < 2; j++) for (i = 0; i <= 60; i++) { u = i / 60; q = u * n; a = l[M.min(n, M.floor(q))]; a += (l[M.min(n, M.floor(q) + 1)] - a) * (q % 1); if (h(i >> 1, v, 88) > 0.45 + u * 0.7) continue; X = x - d * M.cos(a) * r; Y = y - d * M.sin(a) * r + api().level(X - x); q = 1 + 5 * u; if (j) fill(g, BO[5], X - q / 2, Y - q / 2, q, q); else fill(g, INK, X - q / 2 - 1, Y - q / 2 - 1, q + 2, q + 2); }
  }
  function pt(a, i) { var s = G.stateOf(a); return { x: a.x + (a.flip ? -1 : 1) * s.P[i], y: a.y - s.P[i + 1] }; }      // 11 the sword hand, 16 the other, 2 the neck, 0 the hip
  function tip(a) { var s = G.stateOf(a), c = s.hist, u = c[2] * PI / 180; return { x: a.x + (a.flip ? -1 : 1) * (c[0] + M.cos(u) * c[3]), y: a.y - (c[1] + M.sin(u) * c[3]) }; }

  // ================================================================ words of this room
  function api() { return F.penance || {}; }
  function yoke(g, x, y, a, stones, hue, who, sw) { api().yoke(g, x, y, a * 180 / PI, stones, hue, { who: who, a: sw && { S: sw, G: sw * 0.85, F: sw * 1.1 } }); }      // sw: how far its stones hang out
  function off(S, who, kind, vx, vy) { return api().off(S, who, kind, vx, vy); }
  function marked(g, x, y, kind, a, size) { api().stone(g, x, y, kind, a * 180 / PI, { size: size || 10 }); }      // a stone with its sign, anywhere
  function hang(S, a) { return S.o[a === S.P ? 'yokeP' : 'yokeR'] || {}; }
  function first(S, a) { var q = hang(S, a), i; for (i = 0; i < 3; i++) if (q[KS[i]]) return KS[i]; return null; }
  function iron(v, p) { sfx('clank', (p || 1) * 1.2, v); sfx('tick', (p || 1) * 0.7, v * 0.6); }
  function thud(S, x, v) { var k = S.kit; k.ring(x, 0, 28 + 26 * v, 0.22, 0.3, 11, 4); k.puff(x - 10, -80, true); k.puff(x + 10, 80, true); k.shake(2 + 3 * v); k.kick(0, 4 + 4 * v); sfx('land', 0.55, 1); sfx('stone', 0.62, 0.6 * v); }
  // It goes down the stair, further and further away. n knocks
  function away(n, p, v) { R.Engine.co(function* () { var i, t = 0.17; for (i = 0; i < (n || 7); i++) { yield t; sfx('stone', (p || 0.9) - i * 0.03 + (i & 1) * 0.07, (v || 0.6) * M.pow(0.76, i)); if (i % 3 === 1) sfx('tick', 0.6, (v || 0.6) * 0.5 * M.pow(0.76, i)); t = 0.17 + 0.05 * i + 0.09 * h(i, 3, 71); } }); }
  function home(S, a) { return S.mid + (a === S.P ? -33 : 33); }
  function step(S, A, how, t) { var k = S.kit, x = home(S, A); if (M.abs(A.x - x) < 7) return; k.play(A, how || 'dash', how ? t : 0.2); A.flip = A === S.V; k.go(A, x, t || M.max(0.24, M.abs(A.x - x) / 270), k.eOut); }
  // The blow falls. If it frees him the stone goes in this very picture, with vx, vy
  function hit(X, vx, vy, d) { var c = X.c, S = X.S, k = S.kit, L = X.L, z = pt(L, 2); if (X.frees) { off(S, X.who, X.kind, vx, vy); k.spark(z.x, z.y + 8, 14, -PI / 2, 3, 190, 23, 22); iron(1, 0.8); sfx('crack', 0.7, 0.9); } else { sfx('land', 0.7, 0.8); sfx('hit', 0.55, 0.7); } H.land(c, S, d === undefined ? X.d : d); }
  // And how he takes it. free: up, joint by joint | after: he looks where it went | arch: chest out, one breath | turn: he walks a step up without the weight.   not: pressed | sat | knee | drag
  function* rest(X, free, not) {
    if (X.S.finish || X.o.end === 'penance') { yield* last(X); return; }
    var S = X.S, k = S.kit, L = X.L, x = home(S, L), e = L === S.V ? 1 : -1, w = X.frees ? free : not; L.trail = 0; L.flip = e > 0;
    if (w === 'up') { H.ground(L, k); k.play(L, 'pn_lighter'); k.go(L, x, 0.7, k.eIO); near(S, 1.08); k.ts(0.55); sfx('silence', 1, 0.5); yield 0.3; k.ts(1); sfx('gust', 1.5, 0.28); yield 0.42; }
    else if (w === 'after') { H.ground(L, k); k.play(L, 'pn_after'); k.go(L, x, 0.4, k.eOut); near(S, 1, (S.P.x + S.V.x) / 2 - 22); sfx('gust', 1.7, 0.2); yield 0.66; k.play(L, 'stand', 0.3); yield 0.12; }
    else if (w === 'arch') { H.ground(L, k); k.play(L, 'w2_open', 0.5, 0, 2); k.go(L, x, 0.36, k.eOut); near(S, 1.08); k.ts(0.5); yield 0.22; k.ts(1); sfx('gust', 1.3, 0.35); k.ring(L.x, -40, 22, 1, 0.3, 23, 2); yield 0.36; }
    else if (w === 'turn') { H.ground(L, k); k.play(L, 'skid', 0.24); k.go(L, x - e * 8, 0.24, k.eOut); yield 0.24; k.play(L, 'walk'); L.flip = e < 0; k.go(L, x + e * 9, 0.34, k.eLin); sfx('step', 1.1, 0.5); yield 0.18; sfx('step', 1.25, 0.5); yield 0.16; k.play(L, 'pn_lighter', 0.3, 2, 3); L.flip = e > 0; yield 0.24; }
    else if (w === 'pressed') { H.ground(L, k); k.play(L, 'pn_pressed'); thud(S, L.x, 0.7); k.go(L, L.x + e * 4, 0.2); near(S, 1.2); yield 0.42; k.play(L, 'pn_lighter', 0.36, 0, 1); k.go(L, x, 0.36, k.eIO); yield 0.3; }
    else if (w === 'sat') { H.ground(L, k); k.play(L, 'pn_sat'); k.go(L, x + e * 3, 0.2, k.eOut); yield 0.09; thud(S, L.x, 0.6); iron(0.6, 0.8); yield 0.5; k.play(L, 'pn_lighter', 0.3, 0, 1); yield 0.22; }
    else if (w === 'knee') { H.ground(L, k); k.play(L, 'pn_under', 0.24, 0, 1); thud(S, L.x, 0.5); iron(0.7, 0.7); yield 0.4; k.go(L, x, 0.4, k.eJerk); k.play(L, 'stalk'); for (var i = 0; i < 2; i++) { iron(0.4, 0.9 + i * 0.1); sfx('step', 0.5, 0.6); yield 0.18; } }
    else { H.ground(L, k); k.play(L, 'stagger', 0.5); for (w = 0; w < 3; w++) { k.go(L, L.x + (x + e * 5 - L.x) / (3 - w), 0.13, k.eOut); sfx('step', 0.55 - w * 0.05, 0.7); iron(0.5, 0.8); k.shake(1.4); yield 0.17; } }
  }
  // The end. Nobody walks back to his place: he stays under it (health), or the third stone is gone and the one who is free of it is still bent (penance). What comes next begins from there (penance_deeds.js kneel, penance_his.js lost)
  function* last(X) {
    var S = X.S, k = S.kit, L = X.L; H.ground(L, k); L.trail = 0; L.flip = X.d > 0; near(S, 1.1, (S.P.x + S.V.x) / 2); sfx('silence', 1, 0.6);
    if (L === S.P) { k.play(L, 'pn_bent', 0.3); yield 0.5; } else { k.play(L, 'pn_pressed', 0.4, 0, 1); yield 0.3; k.play(L, 'pn_under'); yield 0.25; }
  }
  // S.settle would put both on their feet and back to their places. This once it does not
  function lies(S, c) { var s0 = S.settle; c.quick = true; S.settle = function* () { S.settle = s0; }; }
  function add(cell, id, who, flags, fn) {
    F.add(ID, cell, id, who, flags, function* (c, A, L, d, S) {
      d = L.x === A.x ? (A === S.P ? 1 : -1) : H.sgn(L.x - A.x); c.d = d; var o = S.o, s0 = o.slope, py = o.yokeP, ry = o.yokeR, X = { c: c, A: A, L: L, d: d, S: S, k: S.kit, o: o, frees: !!o.frees && who !== 'n', kind: cell[0], who: L === S.P ? 'p' : 'r', back: S.fx.back, front: S.fx.front, lent: null };
      try { yield* fn(X, S.kit, A, L, d, S); if (S.finish || o.end === 'penance') lies(S, c); } finally { o.yokeHide = null; if (s0 !== undefined) o.slope = s0; if (X.lent) { X.lent[0][X.lent[1]] = true; } }
    });
  }
  // One of your own stones, taken off the bar for the time of this move, because it does something. X.lent gives it back
  function lend(X, a) { var k = first(X.S, a), q = hang(X.S, a); if (k) { q[k] = false; X.lent = [q, k]; } return k || 'S'; }
  var D = R.Penance = R.Penance || {}, TOOLS = { mix: mix, small: small, clip: clip, fill: fill, seg: seg, chain: chain, lump: lump, marked: marked, api: api, pt: pt, tip: tip, tw: tw, yoke: yoke, off: off, hang: hang, first: first, iron: iron, thud: thud, away: away, KS: KS, near: near, lies: lies }; for (var tn in TOOLS) D[tn] = TOOLS[tn];

  // ================================================================ STRIKE against his FEINT

  // He lets a broken millstone roll at you and is pleased. You run on it, and it takes you up to him
  add('S', 'millstone', 'p', 'h', function* (X, k, A, L, d, S) {
    var w = { x: L.x + d * 74, y: -15, a: 0, on: true }, x = A.x, n, m = (A.x + L.x) / 2 - d * 4;
    X.back.push(function (g, ox, fy) { if (w.on) lump(g, w.x - ox, fy + w.y, 15, w.a); });
    near(S, 1.02); k.play(L, 'tell_F', 0.24, 0, 3); sfx('stone', 0.5, 0.8); tw(w, 'x', L.x + d * 4, 0.3, 'in'); tw(w, 'a', -d * 4, 0.3); yield 0.22; k.play(L, 'leap', 0.1); k.hop(L, L.x + d * 9, 34, 0.42); sfx('leap', 0.7); yield 0.08;
    k.play(A, 'tell_G', 0.14, 0, 2); tw(w, 'x', m, 0.24, 'lin'); tw(w, 'a', -d * 8, 0.24, 'lin'); k.shake(2); sfx('stone', 0.6); sfx('stone', 0.45, 0.6); yield 0.1; k.play(A, 'leap', 0.08); A.trail = 0.3; sfx('leap', 1.1); k.hop(A, m - d * 2, 16, 0.2, -30); yield 0.2;
    A.airborne = false; k.halt(A); A.y = -30; k.play(A, 'sprint'); A.haste = 1.7; sfx('land', 1, 0.6); near(S, 1.2, m + d * 14); k.shake(2);                    // on top of it, and it stops, and turns the other way
    for (n = 0; n < 6; n++) { w.a += -d * 0.3 * (2 - n); tw(w, 'a', w.a + d * 0.5 * n, 0.06, 'lin'); tw(w, 'x', w.x + d * (n < 2 ? -3 : 3.4), 0.06, 'lin'); k.go(A, A.x + d * (n < 2 ? -3 : 3.4), 0.06, k.eLin); k.spark(w.x - d * 6, -1, 3, rad(d, PI + 0.4), 0.9, 120, 23, 21); sfx('step', 1.1 + n * 0.1, 0.7); if (n & 1) sfx('stone', 0.7 + n * 0.06, 0.5); if (n === 3) k.play(L, 'sway', 0.2, 0, 1); yield 0.066; }
    A.haste = 1; k.play(A, 'overback', 0.1, 0, 1); k.lift(A, -56, 0.13, k.eOut); k.go(A, L.x - d * 32, 0.15); near(S, 1.05); sfx('whoosh_s', 0.8); tw(w, 'x', w.x - d * 12, 0.2, 'out'); yield 0.13; k.ts(0.35); yield 0.03; k.ts(1); k.cut(A, 'axe', 0.07); k.lift(A, -18, 0.07, k.eIn); yield 0.07;
    k.line(A.x + d * 10, -86, L.x - d * 6, -14, 6, 0.2); hit(X, -d * 60, -150); k.play(A, 'crouchland', 0.36, 1, 4); k.lift(A, 0, 0.06); tw(w, 'x', w.x - d * 170, 1, 'in'); tw(w, 'a', w.a - d * 14, 1, 'in'); away(5, 0.5, 0.7); yield 0.08; step(S, A, 'skid', 0.36); yield* rest(X, 'up', 'pressed'); w.on = M.abs(w.x - S.mid) < 130;
  });

  // Your sword goes through his chain, and you jump down the stair. He has to come, too
  add('S', 'downhill', 'p', '', function* (X, k, A, L, d, S) {
    var w = { on: 0, sag: 0 }, x = A.x, q;
    X.front.push(function (g, ox, fy) { if (!w.on) return; var a = pt(A, 11), b = pt(L, 2); chain(g, a.x - ox + d * 3, fy + a.y, b.x - ox - d * 3, fy + b.y + 3, w.sag); });
    near(S, 1.2); k.play(L, 'tell_F', 0.18, 0, 3); k.play(A, 'low', 0.14, 0, 0); k.go(L, L.x - d * 6, 0.16); yield 0.14; k.cut(L, 'feint', 0.16); k.cut(A, 'thrust', 0.12); k.go(A, L.x - d * 42, 0.12); yield 0.12; w.on = 1; w.sag = 5; iron(1, 0.9); H.clang(S, L.x - d * 14, -32, 0.45); near(S, 1.45, (A.x + L.x) / 2); k.play(L, 'stagger', 0.2, 0, 1); k.ts(0.4); yield 0.05; k.ts(1);        // he looks at the hook
    k.play(A, 'leap', 0.07); A.flip = d > 0; A.trail = 0.3; near(S, 1, x - d * 8); k.hop(A, x - d * 40, 26, 0.32); sfx('leap', 0.8); sfx('whoosh_f', 0.6); yield 0.12; tw(w, 'sag', 0, 0.06, 'in'); yield 0.07; sfx('string', 0.4, 0.8); iron(1, 0.6); k.shake(2.4); k.hold(0.04); k.play(L, 'flung', 0.34, 0, 3); L.trail = 0.3; k.hop(L, x + d * 6, 30, 0.34); yield 0.12;
    H.ground(A, k); k.play(A, 'pn_pull', 0.26); A.flip = d < 0; k.go(A, A.x - d * 6, 0.2); A.skid = 0.2; yield 0.2; w.on = 0; k.halt(L); L.y = 0; L.airborne = false; k.play(L, 'pn_pressed', 0, 1); near(S, 1.15, x - d * 6); thud(S, L.x, 1); hit(X, -d * 110, -90); k.play(L, 'pn_pressed', 0.3, 1, 2); k.go(L, L.x + d * 6, 0.2);
    yield 0.16; k.play(A, 'iaidraw', 0.1, 3, 3); k.play(A, 'land', 0.2); if (X.frees) k.play(L, 'pn_pressed', 0.2, 2, 2); yield 0.14; near(S, 1.05); step(S, A, 'walk', 0.3); yield* rest(X, 'after', 'sat');
  });

  // ================================================================ GUARD against his STRIKE

  // Three stones come at your head. Your knees let go, they pass over, and you stand up under his beam with yours
  add('G', 'letgo', 'p', 'h', function* (X, k, A, L, d, S) {
    var w = { a: 0, x: 0, y: 0, s: 0, on: false }, z, st = hang(S, L);
    X.front.push(function (g, ox, fy) { if (!w.on) return; z = pt(L, 2); yoke(g, z.x + w.x - ox, fy + z.y + w.y, w.a, st, null, X.who, w.s); });
    near(S, 1.12); k.play(L, 'tell_S', 0.26, 0, 3); k.play(A, 'tell_G', 0.2, 0, 2); X.o.yokeHide = X.who; w.on = true; w.a = d * 0.15; tw(w, 'a', d * 0.9, 0.26, 'io'); tw(w, 's', d * 0.7, 0.26); tw(w, 'y', -10, 0.26); iron(0.6, 0.7); yield 0.27; k.cut(L, 'slash2', 0.16); k.go(L, A.x + d * 47, 0.16, k.eIn); tw(w, 'a', d * 0.1, 0.17, 'in'); tw(w, 'x', -d * 20, 0.16, 'in'); tw(w, 'y', -17, 0.16); tw(w, 's', d * 1.5, 0.12); sfx('swing', 0.5); sfx('whoosh_s', 0.5); yield 0.08;
    k.play(A, 'pn_knees', 0.12); k.halt(A); sfx('land', 0.8, 0.5); yield 0.1; near(S, 1.5, A.x + d * 16); tw(w, 's', -d * 1.45, 0.14, 'io'); k.line(A.x + d * 34, -44, A.x - d * 40, -36, 5, 0.2); k.shake(1.4); sfx('whoosh_f', 0.45); k.ts(0.3); yield 0.09; k.ts(1);         // over your hood, all three, one after the other
    k.go(L, A.x + d * 43, 0.1); k.play(A, 'pn_heaveup', 0, 0, 1); yield 0.09; k.play(A, 'pn_heaveup', 0.5, 1, 2); k.shake(3); sfx('resist', 0.6); iron(1, 0.6); near(S, 1, A.x + d * 26); w.x = 0; w.y = 0; tw(w, 's', 0, 0.2); tw(w, 'a', d * 1.5, 0.26, 'out'); k.play(L, 'undone', 0.4); L.trail = 0.3; S.P.free = S.V.free = true; hit(X, d * 30, -260); k.hop(L, A.x + d * 74, 62, 0.62); k.ring(A.x + d * 10, -34, 26, 1, 0.2, 23, 4); yield 0.3; tw(w, 'a', d * 3.0, 0.3, 'lin'); yield 0.31;
    H.ground(L, k); w.on = false; X.o.yokeHide = null; k.play(L, 'slam', 0.4, 1, 4); thud(S, L.x, 0.9); iron(1, 0.6); k.play(A, 'land', 0.3); yield 0.3; k.play(L, 'rise', 0.24); yield 0.14; step(S, A, 'walk', 0.3); yield* rest(X, 'arch', 'drag');
  });

  // He hits the one end of your beam as hard as he can. It turns on your neck. Here comes the other end
  add('G', 'seesaw', 'p', '', function* (X, k, A, L, d, S) {
    var w = { a: 0, on: false, out: 0, tr: [] }, z, me = A === S.P ? 'p' : 'r', st = hang(S, A), HF = api().HALF[me];
    X.front.push(function (g, ox, fy) { if (!w.on) return; z = pt(A, 2); w.tr.push(w.a); if (w.tr.length > 7) w.tr.shift(); sweep(g, z.x + d * w.out - ox, fy + z.y - 2, HF + 3, w.tr, d); yoke(g, z.x + d * w.out - ox, fy + z.y - 2, w.a, M.abs(w.a) > 0.8 && M.abs(w.a) < 3 ? null : st, null, me); });      // while it flies its stones are not to be seen: one black beam and its stroke
    near(S, 1.1); k.play(L, 'tell_S', 0.2, 0, 3); k.play(A, 'pn_pivot', 0.2, 0, 0); X.o.yokeHide = me; w.on = true; tw(w, 'a', -d * 0.24, 0.2); yield 0.18; k.play(L, 'leap', 0.1); k.lift(L, -40, 0.2, k.eOut); k.go(L, A.x + d * 50, 0.22); L.trail = 0.3; sfx('leap', 0.5); yield 0.2; k.play(L, 'w2_elbow', 0.12, 0, 2); near(S, 1.15, A.x + d * 22); yield 0.09; k.lift(L, 0, 0.08, k.eIn); yield 0.075;
    H.ground(L, k); k.play(L, 'pommel', 0.3, 2, 3); H.clang(S, A.x + d * 24, -24, 0.7, -PI / 2); sfx('clang', 0.45); iron(1, 0.7); k.play(A, 'pn_pivot', 0.26, 1, 1); k.puff(A.x, 40, true); tw(w, 'a', d * 0.5, 0.05, 'out'); near(S, 1.2, A.x + d * 22); yield 0.12; k.play(L, 'pn_after', 0.2, 0, 0); k.go(L, A.x + d * 56, 0.2, k.eOut); tw(w, 'a', d * 1.7, 0.2, 'in'); sfx('resist', 0.8, 0.6); yield 0.2; tw(w, 'a', d * (PI + 0.02), 0.17, 'lin'); tw(w, 'out', 33 - HF, 0.17); k.play(A, 'pn_ram', 0.1, 1, 1); sfx('whoosh_s', 0.55); near(S, 1.1); yield 0.16;        // he is an arm away and looks at his end of it. The other one comes up behind you and over your hood
    hit(X, -d * 20, 60); k.ring(L.x - d * 8, -40, 24, 1, 0.18, 23, 4); k.play(L, 'pn_pressed', 0.3, 0, 1); tw(w, 'a', d * (PI + 0.34), 0.06, 'out'); yield 0.12; tw(w, 'a', d * (PI - 0.12), 0.18, 'io'); tw(w, 'out', 0, 0.2); k.play(A, 'pn_pivot', 0.3, 2, 2); yield 0.18; tw(w, 'a', d * PI, 0.16); yield* rest(X, 'turn', 'knee'); w.on = false;
  });

  // ================================================================ FEINT against his GUARD

  // Sword up, very high, very slow: he watches it. Down there you have kicked one of your own stones round behind him
  add('F', 'ownstone', 'p', '', function* (X, k, A, L, d, S) {
    var w = { x: A.x + d * 10, y: -8, on: false, r: 5.6 }, kind, z;
    X.front.push(function (g, ox, fy) { if (!w.on) return; z = pt(A, 2); chain(g, z.x - ox + d * 4, fy + z.y + 2, w.x - ox, fy + w.y - 4, w.sag || 0); marked(g, w.x - ox, fy + w.y, kind, w.x * 0.1, 10); });
    near(S, 1.2); k.play(A, 'tell_S', 0.3, 0, 3); sfx('draw', 0.8, 0.6); k.play(L, 'tell_G', 0.24, 0, 2); yield 0.24; near(S, 1.4, A.x + d * 20); A.glint = 1; k.spark(tip(A).x, tip(A).y, 6, -PI / 2, 6, 80, 23, 22); sfx('bell', 2, 0.25); yield 0.14; kind = lend(X, A); w.on = true; k.cut(A, 'punt', 0.12); yield 0.12; sfx('stone', 1.2); iron(0.9, 1.1); H.stone(S, w.x, -4, 6, d);
    near(S, 1.02); tw(w, 'x', L.x + d * 34, 0.24, 'out'); tw(w, 'y', -4, 0.2); w.sag = 6; tw(w, 'sag', 0, 0.22); k.spark(w.x, -2, 5, rad(d, 0), 0.6, 160, 23, 21); sfx('whoosh_f', 0.7, 0.7); k.play(L, 'guard', 0.12, 0, 2); yield 0.23; sfx('string', 0.6, 0.6); tw(w, 'y', -52, 0.12, 'out'); yield 0.1; k.play(L, 'stand', 0.1); yield 0.04; k.play(A, 'pn_pull', 0.2); k.go(A, A.x - d * 8, 0.16); tw(w, 'x', L.x + d * 7, 0.1, 'in'); tw(w, 'y', -42, 0.1, 'in'); yield 0.095;      // and pull
    hit(X, d * 40, -120, -d); L.flip = d > 0; k.go(L, L.x - d * 5, 0.12); k.play(L, 'pn_pressed', 0.3, 0, 0); tw(w, 'y', -6, 0.26, 'in'); tw(w, 'x', L.x - d * 24, 0.26, 'lin'); w.sag = 0; yield 0.2; iron(0.6, 1); sfx('stone', 1.1, 0.6); tw(w, 'x', A.x + d * 9, 0.22, 'out'); tw(w, 'y', -8, 0.2); yield 0.2; w.on = false; if (X.lent) { X.lent[0][X.lent[1]] = true; X.lent = null; } k.play(A, 'land', 0.2); near(S, 1.05); yield* rest(X, 'after', 'knee');
  });

  // His guard is one step more in the stair. You go up it, over his back, and pull the chain from above
  add('F', 'onestep', 'p', 'h', function* (X, k, A, L, d, S) {
    var w = { on: 0 }, u = L.x;
    X.front.push(function (g, ox, fy) { if (!w.on) return; var a = pt(A, 16), b = pt(L, 2); chain(g, a.x - ox, fy + a.y, b.x - ox, fy + b.y + 2, 2); });
    near(S, 1.1); k.play(A, 'tell_F', 0.16, 0, 3); k.play(L, 'tell_G', 0.2, 0, 2); yield 0.16; k.play(A, 'sprint'); k.go(A, u - d * 30, 0.2, k.eIn); sfx('dash', 0.8); k.cut(L, 'guard', 0.2); yield 0.18; S.st.top = A === S.P ? 'p' : 'r';
    k.play(A, 'leap', 0.06); k.lift(A, -38, 0.1); k.go(A, u - d * 24, 0.1); yield 0.1; sfx('step', 1.1); iron(0.8, 1); k.play(L, 'pn_after', 0.12, 0, 0); k.shake(1.4); tw(L, 'y', 0, 0.01); near(S, 1.25, u); yield 0.05; k.play(A, 'sprint'); k.lift(A, -60, 0.12, k.eLin); k.go(A, u + d * 2, 0.12, k.eLin); yield 0.11; sfx('step', 1.3); k.play(L, 'pn_pressed', 0.2, 0, 0); k.shake(2); yield 0.05;      // beam, neck, and off him
    k.play(A, 'flip', 0.3, 1, 5); k.hop(A, u + d * 46, 12, 0.3, -18); sfx('whoosh_f', 1); near(S, 1.05, u + d * 14); yield 0.29; k.lift(A, 0, 0.06, k.eIn); yield 0.04; k.play(L, 'stand', 0.12); L.flip = d < 0; w.on = 1; yield 0.07; H.ground(A, k); A.flip = d > 0; k.play(A, 'pn_pull', 0.2); k.go(A, A.x + d * 10, 0.16); A.skid = 0.2; sfx('yank', 0.6); iron(1, 0.7); L.flip = d > 0; yield 0.09;
    hit(X, -d * 90, -170); L.flip = d > 0; k.play(L, 'undone', 0.26); k.go(L, u + d * 7, 0.24, k.eOut); k.lift(L, -9, 0.1); yield 0.12; k.lift(L, 0, 0.1, k.eIn); yield 0.1; w.on = 0; H.ground(L, k); k.play(L, 'sink', 0.3, 1, 2); thud(S, L.x, 0.9); yield 0.1; k.play(A, 'leap', 0.1); A.flip = d > 0; A.trail = 0.3; k.hop(A, home(S, A), 46, 0.46); sfx('leap', 1); near(S, 1); yield 0.3; k.play(A, 'flip', 0.16, 4, 5); A.land = 'crouchland'; k.play(L, 'rise', 0.26); yield 0.2; A.flip = d < 0; yield* rest(X, 'up', 'sat');
  });

  // ================================================================ THE SAME FROM BOTH. A wins, whoever it is

  // Two beams, end in end like horns. Both push. The one who turns his neck first has the stair on his side
  add('SS', 'horns', 'x', '', function* (X, k, A, L, d, S) {
    var m = (A.x + L.x) / 2, i, b = A === S.V ? 37 : 23, e = L === S.V ? 37 : 23;
    near(S, 1.1); k.play(A, 'pn_ram'); k.play(L, 'pn_ram'); k.go(A, m - d * (b + 18), 0.16); k.go(L, m + d * (e + 18), 0.16); sfx('step', 0.5); iron(0.6, 0.8); yield 0.2; A.trail = L.trail = 0.2; k.go(A, m - d * b, 0.12, k.eIn); k.go(L, m + d * e, 0.12, k.eIn); sfx('dash', 0.5); yield 0.115;
    H.clang(S, m, -30, 0.8); sfx('clang', 0.4); sfx('resist', 0.6); iron(1, 0.5); k.shake(4); near(S, 1.5, m); yield 0.12; for (i = 0; i < 4; i++) { var u = [-3, 5, -4, 7][i] * d; k.go(A, A.x + u, 0.12, k.eIO); k.go(L, L.x + u, 0.12, k.eIO); k.spark(m, -30, 4, -PI / 2, 2, 110, 23, 22); k.puff(A.x - d * 12, -d * 40, false); k.puff(L.x + d * 12, d * 40, false); sfx('resist', 0.7 + i * 0.12, 0.6); k.shake(1.6); yield 0.13; }
    k.play(A, 'pn_ram', 0.1, 0, 0); k.lift(A, 0, 0.01); near(S, 1.02); k.play(A, 'uppercut', 0.12, 1, 2); k.go(A, A.x + d * 6, 0.1); sfx('yank', 0.5); tw(X.o, 'slope', (X.o.slope || 34) + 10, 0.2, 'out'); k.play(L, 'launch', 0.3); yield 0.08;
    hit(X, d * 70, -200); k.hop(L, L.x + d * 26, 34, 0.4); k.play(L, 'flung', 0.36, 0, 5); k.ring(m, -34, 30, 1, 0.2, 23, 4); yield 0.4; H.ground(L, k); k.play(L, 'slam', 0.3, 1, 3); thud(S, L.x, 0.8); tw(X.o, 'slope', 34, 0.3); yield 0.22; k.play(A, 'land', 0.2); k.play(L, 'rise', 0.22); yield 0.18; step(S, A, 'walk', 0.3); yield* rest(X, 'turn', 'knee');
  });

  // The ends of the two beams lie across each other and lock. Nobody moves. From where they cross hang two stones, one of his, one of yours: click, and back, like a toy on a table. Each time a little wider
  add('GG', 'pendulum', 'x', '', function* (X, k, A, L, d, S) {
    var m = (A.x + L.x) / 2, w = { a: 0, b: 0, on: false, up: -40, sh: 0 }, ln = 24, i, t, amp = [0.55, 0.8, 1.1], kd = lend(X, A), q2 = hang(S, L), k2 = first(S, L), lv = api().level, e = S.V.x > S.P.x ? 1 : -1; if (k2) q2[k2] = false;
    function rear(q) { return { S: false, G: q.G, F: q.F }; }
    function hook(g, ox, fy, who, y) { var hf = api().HALF[who], s = who === 'p' ? e : -e, th = who === 'p' ? -0.42 : 0.3, x = m + s * 6 - s * hf * M.cos(th), yy = y + hf * M.sin(M.abs(th)) * (who === 'p' ? 1 : -1); yoke(g, x - ox, fy + yy + lv(x - m), s * th, rear(S.o[who === 'p' ? 'yokeP' : 'yokeR']), null, who); }
    X.front.push(function (g, ox, fy) {
      if (!w.on) return; var y = w.up + w.sh, xa = m - d * 5.6 - ox, xb = m + d * 5.6 - ox, ya = fy + y + lv(-d * 5.6), yb = fy + y + lv(d * 5.6), ax = xa - d * M.sin(w.a) * ln, ay = ya + M.cos(w.a) * ln, bx = xb + d * M.sin(w.b) * ln, by = yb + M.cos(w.b) * ln; hook(g, ox, fy, 'r', y); hook(g, ox, fy, 'p', y);
      seg(g, INK, m - ox - 3, fy + y - 4, m - ox + 3, fy + y + 4, 3.5); seg(g, BO[4], m - ox - 3, fy + y + 3, m - ox + 3, fy + y - 3, 1); chain(g, xa, ya + 2, ax, ay - 4, 0); if (k2 && !w.b0) chain(g, xb, yb + 2, bx, by - 4, 0); marked(g, ax, ay, kd, -w.a * d, 12); if (k2 && !w.b0) marked(g, bx, by, k2, w.b * d, 12);
    });
    function back(t) { k.go(S.P, m - e * 31, t, k.eIO); k.go(S.V, m + e * 38, t, k.eIO); }
    function jolt(v) { k.go(S.P, m - e * (31 + v), 0.05, k.eOut); k.go(S.V, m + e * (38 + v), 0.05, k.eOut); w.sh = v * 0.8; tw(w, 'sh', 0, 0.16, 'out'); k.shake(0.6 + v * 0.5); }
    try {
      near(S, 1.1, m); k.play(S.P, 'pn_ram', 0.2, 0, 0); k.play(S.V, 'pn_ram', 0.2, 0, 0); k.go(S.P, m - e * 40, 0.2, k.eIO); k.go(S.V, m + e * 46, 0.2, k.eIO); sfx('step', 0.6); yield 0.21; X.o.yokeHide = 'pr'; w.on = true; w.up = -46; k.play(S.P, 'pn_heaveup', 0.4, 1, 2); k.play(S.V, 'pn_after', 0.2, 1, 1); k.go(S.P, m - e * 31, 0.1, k.eIn); k.go(S.V, m + e * 38, 0.1, k.eIn); tw(w, 'up', -40, 0.12, 'in'); yield 0.12; H.clang(S, m, -40, 0.7); sfx('lock', 0.5); jolt(2); near(S, 1.25, m); sfx('silence', 1, 0.6); yield 0.22;
      for (i = 0; i < 3; i++) { t = 0.17 - i * 0.015; back(t); tw(w, i & 1 ? 'b' : 'a', amp[i], t, 'out'); yield t; tw(w, i & 1 ? 'b' : 'a', 0, t * 0.8, 'in'); yield t * 0.8; sfx('tick', 0.8 + i * 0.12); sfx('stone', 1.6 - i * 0.25, 0.5 + i * 0.2); iron(0.3 + i * 0.25, 1.2); k.spark(m, w.up + ln, 4 + i * 4, -PI / 2, 3, 90 + i * 30, 23, 22); jolt(1.5 + i); if (i === 1) k.play(L, 'pn_after', 0.2, 0, 0); }
      tw(w, 'a', 2.6, 0.2, 'out'); k.go(A, (A === S.P ? m - e * 31 : m + e * 38) - d * 2, 0.2, k.eOut); near(S, 1.08, m + d * 6); sfx('whoosh_s', 0.5); yield 0.21; k.ts(0.4); yield 0.03; k.ts(1); tw(w, 'a', 4.9, 0.13, 'in'); yield 0.12;       // all the way over the top
      hit(X, d * 50, 40); k.ring(m + d * 20, -36, 26, 1, 0.18, 23, 4); k.play(L, 'pn_pressed', 0.24, 0, 1); k.go(L, L.x + d * 12, 0.14); if (k2 && !X.frees) q2[k2] = true; w.b0 = true; w.on = false; if (X.lent) { X.lent[0][X.lent[1]] = true; X.lent = null; } X.o.yokeHide = null; sfx('crack', 0.6, 0.5); yield 0.2; k.play(A, 'land', 0.24); near(S, 1.05); step(S, A, 'walk', 0.3); yield* rest(X, 'arch', 'pressed');
    } finally { if (k2 && !(X.frees && k2 === X.kind)) q2[k2] = true; }
  });

  // Both slip out from under it at the same moment: two yokes stand there and wait, and nobody is in them. One of you is back first, and puts the other's on him
  add('FF', 'nobody', 'x', '', function* (X, k, A, L, d, S) {
    var i, a0 = A.x, l0 = L.x, w = { ax: A.x, ay: -30, aa: 0.1, lx: L.x, ly: -34, la: -0.1, on: false }, sa = hang(S, A), sl = hang(S, L), wa = A === S.P ? 'p' : 'r', wl = L === S.P ? 'p' : 'r', hA = A === S.V ? 38 : 27, hL = L === S.V ? 38 : 27; w.ay = -hA * 0.8; w.ly = -hL * 0.8; w.aa = w.la = 0;
    // left alone, a yoke leans: one end on the step, the other on what somebody has broken here
    function prop(g, x, y, r) { marked(g, x + d * 0, y, null, 0.5, r); marked(g, x + 8, y + 3 + api().level(8), null, 1.4, r * 0.5); }
    X.back.push(function (g, ox, fy) { if (!w.on) return; if (!w.done) prop(g, w.lx + (wl === 'r' ? 15 : -9) - ox, fy - 8 + api().level(0), 15); if (!w.back) prop(g, w.ax + (wa === 'r' ? 15 : -9) - ox, fy - 8, 15); if (!w.back) yoke(g, w.ax - ox, fy + w.ay, w.aa, sa, null, wa); if (!w.done) yoke(g, w.lx - ox, fy + w.ly, w.la, sl, null, wl); });
    X.front.push(function (g, ox, fy) { if (w.on && w.done && !w.done2) yoke(g, w.lx - ox, fy + w.ly, w.la, sl, null, wl); });
    near(S, 1.15); k.play(A, 'tell_F', 0.2, 0, 3); k.play(L, 'tell_F', 0.2, 0, 3); yield 0.2; X.o.yokeHide = 'pr'; w.on = true; tw(w, 'ay', -14, 0.24, 'in'); tw(w, 'ly', -14, 0.24, 'in'); tw(w, 'aa', wa === 'r' ? -0.5 : 0.6, 0.24, 'in'); tw(w, 'la', wl === 'r' ? -0.5 : 0.6, 0.24, 'in'); k.play(A, 'slide', 0.3, 0, 3); k.play(L, 'slide', 0.3, 0, 3); k.go(A, a0 - d * 30, 0.26, k.eOut); k.go(L, l0 + d * 30, 0.26, k.eOut); sfx('whoosh_f', 1.2, 0.6); iron(0.5, 1.1); yield 0.3; near(S, 1.02, (a0 + l0) / 2);
    k.play(A, 'stalk'); k.play(L, 'stalk'); A.flip = d < 0; L.flip = d > 0; sfx('silence', 1, 0.6); yield 0.3; k.play(L, 'pn_after', 0.24, 0, 0); sfx('tick', 0.6, 0.4); yield 0.24;           // each sees that the other is not at home
    k.play(A, 'sprint'); A.trail = 0.4; i = l0 - d * 26 - A.x; k.go(A, A.x + i / 2, 0.14, k.eIn); sfx('dash', 1); yield 0.1; k.play(L, 'dash', 0.2); k.go(L, l0 + d * 17, 0.18, k.eIO); yield 0.05; k.go(A, l0 - d * 26, 0.14, k.eOut); yield 0.12; w.done = true; k.play(A, 'pn_heaveup', 0.2, 0, 1); tw(w, 'ly', -66, 0.16, 'out'); tw(w, 'lx', l0 - d * 6, 0.16); tw(w, 'la', -d * 0.5, 0.16); sfx('yank', 0.7); iron(1, 0.8); near(S, 1.1, l0); yield 0.18;
    k.play(L, 'pn_after', 0.1, 0, 0); tw(w, 'ly', -hL * 0.86, 0.09, 'in'); tw(w, 'lx', l0 + d * 17, 0.09, 'in'); tw(w, 'la', 0, 0.09); yield 0.085; hit(X, -d * 60, -100); thud(S, L.x, 0.9); k.play(L, 'pn_pressed', 0.24, 0, 1); w.done2 = true; X.o.yokeHide = wa;
    yield 0.1; k.play(A, 'flip', 0.34, 1, 5); k.hop(A, a0 + d * 2, 26, 0.36); near(S, 1.02); yield 0.36; H.ground(A, k); w.back = true; X.o.yokeHide = null; k.play(A, 'pn_pivot', 0.3, 1, 2); iron(0.8, 0.9); yield* rest(X, 'after', 'sat'); step(S, A);
  });

  // ================================================================ THE LAST BLOW. Each leaves him on his knees under his own yoke

  function* down(X, how) { var S = X.S, k = S.kit, L = X.L; H.ground(L, k); k.play(L, 'pn_under'); L.flip = X.d > 0; sfx('silence', 1, 0.6); near(S, 1.3, L.x - X.d * 16); yield how || 0.5; }

  // You stand on his yoke. He carries you down the stair, one step, one more, one more. Then he cannot.   The camera stays: they are the ones who sink, from the upper right to the lower left
  clip('pn_bear', [200, 200, 200, 300], { fast: 0.08, snap: [0, 0.3, 0.3, 0.4] }, [{ h: [-1, 12.4], n: [4, 21], b: -1.6, f: [8, 0], g: [-8, 0], a: [12, 20], o: [-6, 20], fg: 1, r: -18 }, { h: [-2, 9.6], n: [4.6, 17.4], b: -2, f: [9, 0], g: [-10, 0], a: [12, 16], o: [-6, 16], fg: 1, r: -28 }, { h: [-4, 7], n: [4.6, 13.8], b: -2.4, f: [9, 0], g: [-12, 0], a: [12, 12.6], o: [-6, 12.6], fg: 1, r: -40 }, { h: [-6, 5.2], n: [4.4, 10.6], b: -2.8, f: [-9, 0], g: [-14, 0], a: [12, 9], o: [-6, 9.6], fg: 1, r: -54 }]);
  (function () { var K = F.penance && F.penance.HOOK; if (K) K.pn_bear = 1; })();
  add('S', 'carried', 'p', 'z', function* (X, k, A, L, d, S) {
    var i, on = false, x0, cx;
    X.S.fx.hook = function () { if (!on) return; var z = api().at(S, X.who); A.x = A.px = L.x - d * 1; A.y = M.min(-8, z.y - 1.5); A.airborne = true; };      // your feet are on the beam, whatever it does
    near(S, 1.05); k.play(L, 'tell_F', 0.24, 0, 3); k.play(A, 'tell_S', 0.24, 0, 3); yield 0.26; k.play(A, 'sprint'); k.go(A, L.x - d * 34, 0.16, k.eIn); sfx('dash', 0.8); yield 0.14; k.play(A, 'leap', 0.08); k.lift(A, -80, 0.26, k.eOut); k.go(A, L.x - d * 2, 0.28); A.trail = 0.4; sfx('leap', 0.8); x0 = L.x; cx = x0 - d * 38; k.cam.hold = cx; k.cam.zf = 1; k.cam.fast = 9; k.play(L, 'pn_after', 0.2, 1, 1); yield 0.27; k.play(A, 'aerial', 0.12, 1, 2); k.ts(0.35); yield 0.05; k.ts(1);
    k.play(A, 'pn_ride'); k.lift(A, -44, 0.07, k.eIn); yield 0.07; k.halt(A); on = true; S.st.top = 'p'; k.play(L, 'pn_bear', 0.12, 0, 1); thud(S, L.x, 1); iron(1, 0.5); sfx('clang', 0.4); k.hold(0.09); k.shake(5); L.flip = d > 0; yield 0.2;
    for (i = 0; i < 3; i++) {      // off the edge of a step, and all of it lands on the next
      k.play(L, 'pn_bear', 0.16, i, i); k.hop(L, L.x - d * 25, 7 - i, 0.24, 0); sfx('step', 0.5 - i * 0.05, 0.7); yield 0.24; k.halt(L); L.y = 0; L.airborne = false; k.play(L, 'pn_bear', 0.12, i + 1, i + 1); thud(S, L.x, 0.7 + i * 0.3); iron(0.9, 0.7 - i * 0.1); sfx('land', 0.6 - i * 0.1); H.stone(S, L.x, -2, 8 + i * 6, -d); k.hold(0.05 + i * 0.03); if (i < 2) { yield 0.17 + i * 0.09; k.shake(1); sfx('resist', 0.6 - i * 0.12, 0.6); yield 0.1; }
    }
    hit(X, 0, 0, d); k.halt(L); k.play(L, 'pn_bear', 0, 3, 3); yield 0.26; on = false; k.play(A, 'flip', 0.36, 1, 5); k.hop(A, L.x - d * 50, 16, 0.4, 0); yield 0.4; H.ground(A, k); A.flip = d < 0; k.play(A, 'crouchland', 0.4, 1, 4); sfx('land', 1, 0.5); yield* down(X, 0.4);
  });

  // Your sword stands in the step. His chain takes hold of it, and he goes round it with all he carries: three rounds, each one closer. Then his beam knocks on it, and he is on his knees
  add('G', 'wound', 'p', 'z', function* (X, k, A, L, d, S) {
    var c0, w = { n: 0, go: 0, th: 0, r: 58, on: 0 }, i, n, last;
    X.S.fx.hook = function () { if (!w.on) return; var u = M.cos(w.th), v = M.sin(w.th); L.x = L.px = c0 + d * u * w.r; L.y = M.min(0, -4 - v * 8); L.flip = u * d > 0; S.st.top = v > 0 ? 'p' : 'r'; };      // behind the sword he is a step higher in the picture
    near(S, 1.1); k.play(L, 'tell_S', 0.26, 0, 3); iron(0.7, 0.7); k.play(A, 'overback', 0.2, 0, 1); yield 0.22; c0 = (A.x + L.x) / 2 - d * 2; k.play(A, 'dy_wedge', 0.3, 0, 2); k.go(A, c0 - d * 14, 0.14); yield 0.14; sfx('clang', 0.7); sfx('stone', 0.8); k.spark(c0, -2, 12, -PI / 2, 1.4, 170, 23, 22);
    X.back.push(function (g, ox, fy) { var x = c0 - ox; seg(g, INK, x, fy - 38, x, fy, 5); seg(g, BO[5], x - 0.5, fy - 37, x - 0.5, fy, 1.5); seg(g, SL[4], x + 1, fy - 37, x + 1, fy, 1); seg(g, INK, x - 6, fy - 38 + 0, x + 6, fy - 38, 3.5); seg(g, WO[3], x, fy - 47, x, fy - 40, 2.5); });
    X.front.push(function (g, ox, fy) { var i, b, x = c0 - ox; for (i = 0; i < M.min(3, w.n); i++) { seg(g, INK, x - 4, fy - 12 - i * 8, x + 4, fy - 16 - i * 8, 3); seg(g, BO[4], x - 3, fy - 12.5 - i * 8, x + 3, fy - 15.5 - i * 8, 1); } if (w.go) { b = api().at(S, X.who); chain(g, x + H.sgn(L.x - c0) * 2, fy - 24, b.x - ox - H.sgn(L.x - c0) * 24, fy + b.y + api().level(-H.sgn(L.x - c0) * 24), w.slack || 0); } });
    k.play(A, 'pn_empty', 0.1); k.play(A, 'flip', 0.34, 1, 5); k.hop(A, c0 - d * 92, 14, 0.42); k.cut(L, 'slash2', 0.12); k.go(L, c0 + d * 58, 0.12); yield 0.12; w.go = 1; w.slack = 5; iron(1, 0.8); H.clang(S, c0, -24, 0.5); k.cam.hold = c0 - d * 14; k.cam.zf = 1; k.cam.fast = 9; tw(w, 'slack', 0, 0.12, 'in'); yield 0.13; k.halt(L); sfx('string', 0.5, 0.8);
    L.trail = 0; w.on = 1; k.play(L, 'pn_orbit'); last = 0;
    for (i = 0; i < 3; i++) { n = 0.58 - i * 0.1; tw(w, 'th', PI * 2 * (i + 1), n, 'lin'); tw(w, 'r', [50, 42, 32][i], n, 'lin'); sfx('whoosh_s', 0.5 + i * 0.12, 0.8); yield n * 0.5; if (i === 0) { A.flip = d < 0; H.ground(A, k); k.play(A, 'pn_wait'); } iron(0.7, 1 + i * 0.12); k.puff(L.x, d * 40, false); yield n * 0.5; w.n++; k.spark(c0, -14 - i * 8, 5, -PI / 2, 5, 130, 23, 22); k.shake(1.5 + i); sfx('clank', 0.8 + i * 0.12, 0.8); }
    w.on = 0; H.ground(L, k); L.x = L.px = c0 + d * 31; L.flip = d > 0; S.st.top = 'r'; sfx('lock', 0.5); H.clang(S, c0, -32, 0.9); hit(X, 0, 0, d); k.halt(L); thud(S, L.x, 1); w.slack = 3; k.play(L, 'pn_bear', 0.24, 2, 3); k.go(L, c0 + d * 35, 0.2, k.eOut); yield 0.5; yield* down(X, 0.1); k.play(A, 'walk'); A.haste = 1.9; A.flip = d < 0; k.go(A, c0 - d * 13, 0.72, k.eLin); yield 0.72; A.haste = 1; k.play(A, 'low', 0.1, 0, 0); sfx('yank', 0.9); sfx('draw', 0.7); iron(0.9, 0.7); w.n = w.go = 0; X.back.length = 0; k.go(A, c0 - d * 20, 0.24, k.eOut); yield 0.24; k.play(A, 'stand', 0.3); yield 0.1;
  });
  // he leans out against the chain, his heels in the steps
  clip('pn_orbit', [90, 90], { loop: true, fast: 0.05 }, [{ h: [2, 9.6], n: [9, 19], b: 1.4, f: [-4, 0], g: [-10, 0], a: [3, 22], o: [-2, 21], fg: 1, r: -8 }, { h: [2, 9], n: [9.4, 18], b: 1.6, f: [-9, 0], g: [-4, 1], a: [3, 21], o: [-2, 20], fg: 1, r: -2 }]);

  // He puts everything into one swing. You go under it, one step up. The swing goes on without asking him, down the stair
  add('F', 'aside', 'p', 'z', function* (X, k, A, L, d, S) {
    var i, n = [15, 14, 10], hh = [20, 13, 7], u, x0, cx;
    near(S, 1.05); k.play(L, 'tell_G', 0.3, 0, 2); k.play(A, 'tell_S', 0.24, 0, 3); k.go(A, L.x - d * 52, 0.26, k.eIO); yield 0.26; k.cut(A, 'slash2', 0.1); sfx('swing', 1.2); yield 0.1; k.halt(A); k.play(A, 'stand', 0.1); k.go(L, L.x + d * 6, 0.2); yield 0.12; k.play(L, 'tell_S', 0.2, 1, 3); iron(0.8, 0.6); sfx('gust', 0.8, 0.4); near(S, 1.2, L.x - d * 24); yield 0.26;        // you stop. He does not
    x0 = A.x; cx = x0 - d * 10; k.cam.hold = cx; k.cam.zf = 1; k.cam.fast = 9; k.cut(L, 'axe', 0.2); L.trail = 0.6; k.hop(L, x0 - d * 20, 58, 0.36, 0); sfx('whoosh_s', 0.45); k.play(A, 'low', 0.1, 0, 0); yield 0.06; S.st.top = 'r'; k.play(A, 'slide', 0.26, 1, 3); A.flip = d < 0; k.go(A, x0 + d * 30, 0.26, k.eOut); sfx('step', 1, 0.7); yield 0.13; k.ts(0.3); yield 0.06; k.ts(1); yield 0.17; H.ground(A, k); A.flip = d > 0; k.play(A, 'crouchland', 0.4, 2, 4); L.flip = d > 0;      // he is over you, with all of it
    thud(S, L.x, 0.8); iron(1, 0.6); H.stone(S, L.x, -3, 10, -d); tw(X.o, 'slope', (X.o.slope || 34) + 8, 0.3, 'out');
    for (i = 0; i < 3; i++) { u = 0.2 + hh[i] * 0.006; k.play(L, 'flung'); L.trail = 0.3; k.hop(L, L.x - d * n[i], hh[i], u, 0); if (i === 1) k.play(A, 'stand', 0.3); yield u; thud(S, L.x, 0.5 + 0.14 * i); iron(1 - i * 0.12, 0.8 - i * 0.06); H.stone(S, L.x, -3, 8, -d); if (i === 2) { hit(X, 0, 0, -d); } }
    H.ground(L, k); L.flip = d > 0; k.play(L, 'pn_pressed', 0.36, 1, 2); k.go(L, L.x - d * 5, 0.3, k.eOut); away(4, 0.6, 0.4); tw(X.o, 'slope', 34, 0.6); yield 0.4; k.play(L, 'pn_under'); k.play(A, 'walk'); k.go(A, A.x - d * 6, 0.3, k.eLin); yield 0.3; k.play(A, 'stand', 0.3); yield 0.1;
  });
  // empty-handed, waiting
  clip('pn_wait', [700, 700], { loop: true, fast: 0.16 }, null, [mix(P7.stand[0], { a: [-3, 9.4], l: 0, in: 1, s: 205, r: -6 }), mix(P7.stand[1], { a: [-3, 9], l: 0, in: 1, s: 205, r: -12 })]);
  clip('pn_empty', [100], { fast: 0.04 }, null, [{ h: [0, 9], n: [2, 17], b: -0.6, f: [6, 0], g: [-6, 0], a: [9, 22], l: 0, in: 1, s: 205, o: [7, 20], of: 1, r: 0 }]);
})(globalThis.RIVAL = globalThis.RIVAL || {});
