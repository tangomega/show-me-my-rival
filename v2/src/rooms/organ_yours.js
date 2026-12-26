// SHOW ME MY RIVAL 2.0 - the Organ: what you win there, the notes you both strike at once, and the three that end the tune. Flags and tools as in _fort.js.
// Everything stands on keys: they go down under a step, and they come back up. A wave of them, a pillar, a stair. All accents wait for the beat (on()).
//   c.big   this kind is the note that is next: the pipe answers with its blade of light, and the throw is a long one. Else the same idea, dry.
//   K       the keys that leave the row in this move: { x, h (how far up, less than 0 down) }.   R.OrganYou = Y: what organ_deeds.js uses too
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, PR = R.Pal.R7, INK = PR.night[0], BO = PR.bone, WO = PR.wood, sfx = H.sfx, rad = H.rad, near = H.near, cut = H.jump, h = R.Grit.h, BT = 0.4;
  var Y = R.OrganYou = {};
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e || 'io'); }
  function O(n, a, b, c) { var q = R.Organ; return q && typeof q[n] === 'function' ? q[n](a, b, c) : undefined; }
  function chord(S, k, v, p) { R.Organ.chord(S, k, v, p); }
  function note(S, k, v) { sfx('bell', k, v === undefined ? 0.5 : v); sfx('string', k * 0.5, 0.3); }      // one small pipe: k its height
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  function rect(g, c, x, y, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(q))); }
  function pt(a, i) { var s = G.stateOf(a); return { x: a.x + (a.flip ? -1 : 1) * s.P[i], y: a.y - s.P[i + 1] }; }      // 11 the sword hand, 16 the other, 2 the neck, 0 the hip
  function grip(a) { var c = G.stateOf(a).hist, f = a.flip ? -1 : 1; return { x: a.x + f * c[0], y: a.y - c[1], a: c[2] * PI / 180, f: f, l: c[3] }; }

  // ================================================================ poses. Same units and letters as poses7.js
  var OFF = { l: 0, in: 2, s: 205 };
  clip('oy_drag', [55, 45, 55, 55, 45, 55], { loop: true, fast: 0.05, wind: -600 }, null, P7.sprint.map(function (p) { return mix(p, { a: [-8, 8], s: 212, o: [9, 13], of: 1, fg: 1 }); }));      // the point runs over the keys behind you
  clip('oy_tip', [90, 80, 90, 90, 80, 90], { loop: true, even: 1, fast: 0.08 }, null, P7.walk.map(function (p, i) { return mix(p, { h: [p.h[0], 11.8], n: [1.6 + (i % 3) * 0.8, 20.6], a: [9 + i % 3, 19], s: 40, e: 1, o: [-10, 18 + i % 3], oe: 1, fg: 1, f: [p.f[0], p.f[1] * 2.4 + 0.8], g: [p.g[0], p.g[1] * 2.4 + 0.8], r: 4 }); }));      // on the tips of your toes
  clip('oy_still', [200, 900], { loop: true, loopFrom: 1, fast: 0.1 }, null, [mix(P7.stand[0], { a: [-4, 8], s: 214, o: [3, 9] }), mix(P7.stand[0], { h: [-0.4, 11.2], n: [-0.6, 20.8], a: [-5, 8.6], s: 214, o: [3, 9], r: 10 })]);      // you do nothing
  clip('oy_pitch', [90, 70, 220], { contact: 1, snap: [0.4, 0, 0], fast: 0.05 }, null, [{ h: [-3, 10], n: [-4, 19], b: 1, f: [6, 0], g: [-6, 0], a: [-4, 10], s: 214, o: [-11, 20], fg: 1, r: 8 }, { h: [2, 10], n: [5, 18.6], b: -0.6, f: [8, 0], g: [-7, 1], a: [-6, 9], s: 214, o: [11, 26], of: 1, oe: 1, fg: 1, r: 6 }, { h: [2, 10], n: [6, 17.6], b: -1, f: [8, 0], g: [-7, 1], a: [-6, 9], s: 214, o: [13, 16], of: 1, fg: 1, r: -4 }]);
  clip('oy_bow', [200, 260, 900], { loop: true, loopFrom: 2, fast: 0.16 }, null, [mix(P7.stand[0], mix(OFF, { a: [-4, 9], o: [4, 14], of: 1, r: -8 })), mix(OFF, { h: [-3, 10.4], n: [5, 17], b: -1, f: [4, 0], g: [-4, 0], a: [-8, 13], o: [4, 12], of: 1, r: -40 }), mix(OFF, { h: [-3, 10.2], n: [6, 15.4], b: -1.2, f: [4, 0], g: [-4, 0], a: [-9, 14], o: [4, 11], of: 1, r: -46 })]);
  clip('oy_toe', [120, 90, 900], { contact: 1, fast: 0.08 }, null, [mix(OFF, { h: [-3, 10.2], n: [5, 16], b: -1.2, f: [7, 4], g: [-4, 0], a: [-9, 14], o: [4, 11], of: 1, r: -40 }), mix(OFF, { h: [-2, 10], n: [2, 18.6], b: -0.6, f: [12, -2], g: [-4, 0], a: [-7, 11], o: [-6, 13], r: 6 }), mix(OFF, { h: [-2, 10], n: [1, 19], b: -0.2, f: [12, -2], g: [-4, 0], a: [-6, 10], o: [-6, 12], r: 14 })]);
  clip('oy_drive', [160, 80, 600], { contact: 1, snap: [0.4, 0, 0], fast: 0.05 }, null, [mix(OFF, { h: [0, 11.4], n: [3, 20.4], f: [6, 0], g: [-5, 0], a: [12, 27], e: 1, o: [11, 25], of: 1, oe: 1, r: 12 }), mix(OFF, { h: [2, 7], n: [9, 13], b: -1.6, f: [7, 0], g: [-8, 0], a: [17, 5], o: [16, 7], of: 1, r: -26 }), mix(OFF, { h: [1, 6.6], n: [8, 12], b: -1.6, f: [7, 0], g: [-8, 0], a: [17, 3.6], o: [16, 5.4], of: 1, r: -30 })]);      // both your hands on his, down on to the key
  // he: his own hand is brought down; he bows as only conductors do; he hangs in the blast; he looks for a floor
  clip('oh_played', [120, 80, 700], { contact: 1, fast: 0.05 }, [{ h: [-2, 15], n: [0, 26], b: 0.8, f: [6, 0], g: [-6, 0], a: [12, 32], e: 1, l: 0, o: [-9, 22], oe: 1, fg: 1, r: 14 }, { h: [-4, 10], n: [9, 14], b: -1.8, f: [8, 0], g: [-9, 0], a: [17, 3], l: 0, o: [-9, 20], oe: 1, fg: 1, r: -34 }, { h: [-4, 9.6], n: [9, 13], b: -1.9, f: [8, 0], g: [-9, 0], a: [17, 2.4], l: 0, o: [-8, 21], oe: 1, fg: 1, r: 8 }]);
  clip('oh_bow', [240, 260, 260, 900], { loop: true, loopFrom: 3, fast: 0.14 }, [{ h: [0, 15.8], n: [-0.6, 27], b: 0.6, f: [6, 0], g: [-4, 0], a: [13, 30], s: 60, e: 1, o: [-13, 27], oe: 1, fg: 1, r: 12 }, { h: [-3, 15], n: [4, 24], b: -0.6, f: [10, 0], g: [-6, 0], a: [-10, 20], s: 200, e: 1, o: [10, 17], of: 1, fg: 1, r: -18 }, { h: [-7, 13], n: [7.4, 16], b: -1.2, f: [12, 0], g: [-6, 0], a: [-16, 22], s: 190, e: 1, o: [9, 8], of: 1, fg: 1, r: -50 }, { h: [-7, 12.8], n: [7.8, 15.2], b: -1.3, f: [12, 0], g: [-6, 0], a: [-16.6, 23], s: 188, e: 1, o: [9, 7.4], of: 1, fg: 1, r: -54 }]);
  clip('oh_blast', [110, 90, 110, 90], { loop: true, fast: 0.04 }, [{ h: [0, 16], n: [-3, 27], b: 2, f: [9, 1], g: [-8, 3], a: [13, 36], s: 80, e: 1, o: [-14, 35], oe: 1, fg: 1, r: 30 }, { h: [0, 16.4], n: [-3.6, 27], b: 2.4, f: [7, 4], g: [-10, 1], a: [15, 33], s: 60, e: 1, o: [-13, 37], oe: 1, fg: 1, r: 36 }, { h: [0, 16], n: [-3, 27.4], b: 2.2, f: [10, 2], g: [-7, 4], a: [12, 37], s: 94, e: 1, o: [-15, 34], oe: 1, fg: 1, r: 32 }, { h: [0, 16.4], n: [-3.4, 27], b: 2, f: [8, 0], g: [-9, 3], a: [14, 35], s: 70, e: 1, o: [-14, 36], oe: 1, fg: 1, r: 38 }]);
  clip('oh_cut', [90, 260, 700], { contact: 0, fast: 0.06 }, [{ h: [-1, 13], n: [-7, 23], b: 2.4, f: [9, 0], g: [-7, 0], a: [-13, 24], s: 150, e: 1, o: [6, 31], oe: 1, fg: 1, r: 34 }, { h: [-2, 11.4], n: [-9, 20.4], b: 2.8, f: [9, 0], g: [-7, 0], a: [-19, 13], s: 215, o: [-2, 33], oe: 1, fg: 1, r: 44 }, { h: [-3, 10], n: [-11, 18], b: 3, f: [9, 0], g: [-7, 0], a: [-19, 4], s: 250, o: [-9, 32], oe: 1, fg: 1, r: 54 }]);      // cut through: his back breaks over, the arm with the baton sinks
  clip('oh_drape', [160, 160], { loop: true, fast: 0.08 }, [{ h: [-1, 3.6], n: [9, 4.6], b: 2.4, f: [-10, -6], g: [-13, -4], a: [15, -7], s: -80, o: [12, -9], of: 1, fg: 1, r: -78 }, { h: [-1, 3.6], n: [9, 4.2], b: 2.4, f: [-11, -5], g: [-12, -6], a: [14, -8], s: -86, o: [13, -8], of: 1, fg: 1, r: -84 }]);      // over a key like a coat over a rail
  clip('oh_sit', [120, 300, 300], { loop: true, loopFrom: 1, fast: 0.08 }, [{ h: [-1, 11], n: [3, 21], b: -0.8, f: [9, 0], g: [5, 0], a: [12, 20], s: 40, o: [-10, 22], oe: 1, fg: 1, r: -10 }, { h: [-2, 8.4], n: [-3, 19.6], b: 0.6, f: [11, 0], g: [7, 0], a: [9, 10], s: -20, o: [7, 11], of: 1, r: 16 }, { h: [-2, 8.2], n: [-2, 19], b: -0.2, f: [11, 0], g: [7, 0], a: [9, 9.6], s: -24, o: [7, 10], of: 1, r: -14 }]);
  var KN = { h: [-5, 6.6], n: [1.4, 16.4], b: -1.4, f: [-12, 0], g: [-14, 0], l: 0, a: [5, 3], o: [-9, 4], fg: 1, r: -22 };
  clip('oh_kneel', [260, 200, 900, 900], { loop: true, loopFrom: 2, fast: 0.12 }, [{ h: [-2, 12], n: [1, 23], b: 0.6, f: [6, 0], g: [-8, 0], a: [4, 13], l: 0, o: [-7, 13], fg: 1, r: 14 }, { h: [-4, 7], n: [4, 15], b: -1.6, f: [-9, 0], g: [-13, 0], a: [9, 2], l: 0, o: [-6, 6], fg: 1, r: -40 }, KN, mix(KN, { n: [1.8, 15.8], b: -1.6, r: -28 })]);
  clip('oh_edge', [130, 130], { loop: true, fast: 0.06 }, [{ h: [2, 14], n: [8, 23], b: -0.6, f: [5, 0], g: [-9, 4], a: [15, 27], s: 20, e: 1, o: [-12, 29], oe: 1, fg: 1, r: -14 }, { h: [3, 13.6], n: [9.4, 22], b: -1, f: [4, 0], g: [-9, 6], a: [17, 23], s: 4, e: 1, o: [-10, 32], oe: 1, fg: 1, r: -22 }]);      // the blow met nothing

  // ================================================================ keys that leave the row, and light that can be cut
  // They are the place's own keys (S.o.up): a list of { x, h }, written into it for every picture. pop() puts one under x; two of them never fight for one key
  function mid(x) { return R.Organ.mid(R.Organ.at(x)); }
  function pop(L, x, up, t) { var q = { x: mid(x), h: 0 }, i; for (i = L.length - 1; i >= 0; i--) if (L[i].x === q.x) { q.h = L[i].h; L.splice(i, 1); } L.push(q); tw(q, 'h', up, t || 0.09, 'out'); return q; }
  function home(q, t) { tw(q, 'h', 0, t || 0.3, 'in'); }
  // a blade of light across the picture through x, y: t its rise from left to right, w its breadth. off: cut in two from the upper left down to the right (as d looks), and the upper piece has slid so far
  function beam(g, x, y, t, w, off, d, fy) {
    var yy, a, b, c, i, q, z = R.Grit.beat() % 3, X, W2 = w / 2 / M.abs(t), n = M.max(0, y - 140 | 0), e = M.min(R.Engine.H, fy | 0);
    for (yy = n; yy < e; yy += 2) for (i = 0; i < (off ? 2 : 1); i++) { q = i ? yy - off * 0.87 : yy; X = x + (y - q) / t + (i ? d * off * 0.5 : 0); a = X - W2 - h(yy >> 2, z, 91) * 5; b = X + W2 + h(yy >> 2, z, 92) * 5; if (off) { c = x + d * 16 + (yy - y) * 0.57 * d + (i ? d * 2 : -d * 2); if (d > 0 === !!i) a = M.max(a, c); else b = M.min(b, c); } a = M.max(0, a); b = M.min(180, b); if (b > a) rect(g, BO[5], a, yy, b - a, 2); }
  }
  // your colours, gone: the hood is bone, its folds are ink
  var GREY = null;
  function grey() { var i, c, l; if (!GREY) { GREY = new Uint8Array(256); for (i = 0; i < 256; i++) { c = R.Pal.rgb[i]; l = c ? c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1 : 0; GREY[i] = l < 26 ? INK : l < 52 ? BO[2] : l < 84 ? BO[3] : l < 130 ? BO[4] : BO[5]; } } return GREY; }
  // one stroke of a brush that is nearly dry, from here to there
  function torn(g, c, x0, y0, x1, y1, w) { var n = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)) / 2), i, u, z = R.Grit.beat() % 3, q; for (i = 0; i <= n; i++) { u = i / n; if (h(i >> 1, z, 71) < 0.05 + u * 0.2) continue; q = w * (0.45 + M.sin(M.min(1, u * 1.3) * PI) * 0.8) * (0.7 + 0.6 * h(i, z, 72)); rect(g, c, x0 + (x1 - x0) * u - q / 2, y0 + (y1 - y0) * u, q, 3); if (h(i, z, 73) > 0.75) rect(g, c, x0 + (x1 - x0) * u - q, y0 + (y1 - y0) * u, 2, 2); } }
  // a hard flat dust ring, the key under him, the sound of wood
  function thud(S, x, v) { var k = S.kit; O('key', S, x); k.ring(x, 0, 28 + 26 * v, 0.2, 0.3, 11, 4); k.puff(x - 10, -80, true); k.puff(x + 10, 80, true); k.shake(1.6 + 3 * v); k.kick(0, 3 + 4 * v); sfx('land', 0.6, 1); sfx('seal', 0.5, 0.7 * v); }
  Y.rect = rect; Y.pt = pt; Y.grip = grip;

  // wait until the blow that takes `lead` seconds falls on a beat; q: on a half beat will do. Never longer than one beat
  function* on(S, lead, q) { var b = S.o.beat, u, n = q ? 2 : 1; if (typeof b !== 'number') return; u = 1 - ((b + (lead || 0) / BT) * n % 1); if (u > 0.94 || u < 0.03) return; yield u / n * BT; }
  function stand(S, a) { return S.mid + (a === S.P ? -36 : 36); }
  // the blow that counts. If it is the note, the pipe takes it over
  function strike(c, S, d, k0) { var k = S.kit, A = c.W, q; c.pow = c.big ? 1.18 : 0.82; H.land(c, S, d); sfx('silence', 1, 0.01); chord(S, k0, c.big ? 1 : 0.5); if (!c.big) { sfx('clank', 0.6, 0.4); return; } if (R.Organ && R.Organ.play) { q = O('play', S, A === S.P ? 'p' : 'r'); if (q && q.next) R.Engine.co(function () { return q; }); } sfx('thunder', 0.6, 0.5); k.shake(5); k.punch(0.12); }
  function add(cell, id, who, flags, fn) { F.add('organ', cell, id, who, flags, function* (c, A, L, d, S) { d = A.x <= L.x ? 1 : -1; c.d = d; c.big = O('sounds', S, cell[0]) !== false; var o = S.o, s0 = o.sound, K = []; try { S.yh = null; S.fx.hook = function (dt) { K.forEach(function (q) { o.up[R.Organ.at(q.x)] = q.h; }); if (S.yh) S.yh(dt); }; yield* fn(c, A, L, d, S, S.kit, K); } finally { S.yh = null; o.hush = 0; o.on = []; if (flags.indexOf('z') < 0) o.calm = 1; K.forEach(function (q) { delete o.up[R.Organ.at(q.x)]; }); if (typeof s0 === 'number' && flags.indexOf('z') < 0) tw(o, 'sound', 0, 0.2); } }); }
  // how he comes back: over the keys, each with its note
  function* roll(S, L, x, t, n, clip0) { var k = S.kit, i, x0 = L.x; H.ground(L, k); if (clip0) k.play(L, clip0, t); tw(L, 'x', x, t, 'out'); L.skid = t; for (i = 0; i < n; i++) { O('key', S, x0 + (x - x0) * i / n); note(S, 1 - i * 0.14, 0.4); yield t / n; } }
  function run(S, A, x, cl0) { var k = S.kit; if (M.abs(x - A.x) < 6) return; k.play(A, cl0 || 'sprint'); k.go(A, x, M.max(0.2, M.abs(x - A.x) / 270), k.eLin); }
  function far(c, S, L, d, a, b) { return H.cl(S.mid + d * (c.big ? a : b), 14, 346); }

  // ================================================================ STRIKE against his FEINT

  // Glissando: your point runs over the keys, the keys come up behind it as a wave, and the wave is quicker than you
  add('S', 'gliss', 'p', 'h', function* (c, A, L, d, S, k, K) {
    var x0, i, x, n = 6, q, y;
    near(S, 1.15); k.play(L, 'tell_F', 0.18, 0, 3); k.play(A, 'tell_G', 0.16, 0, 1); yield 0.14; k.cut(L, 'thrust', 0.12); k.go(L, A.x + d * 48, 0.13, k.eIn); yield 0.07; k.play(A, 'flip', 0.32, 1, 5); A.trail = 0.2; k.hop(A, L.mx1 - d * 128, 26, 0.32); sfx('leap', 1.2); near(S, 1, L.mx1 - d * 58); yield 0.32;
    H.ground(A, k); k.play(A, 'low', 0.1, 0, 0); O('key', S, A.x); note(S, 0.5, 0.8); k.play(L, 'land', 0.2); yield* on(S, 0.62, 1); x0 = A.x; k.play(A, 'oy_drag'); sfx('draw', 0.7); k.go(A, L.x - d * 34, 0.5, k.eIn);
    for (i = 0; i < n; i++) { x = mid(x0 + d * (6 + i * 24)); while ((A.x - x) * d < -4 && A.mt < A.md) yield 0.016; q = pop(K, x, 9 + i * 5, 0.1); (function (q, i) { R.Engine.co(function* () { yield 0.16 + i * 0.02; tw(q, 'h', 0, 0.2, 'in'); }); })(q, i); note(S, 0.7 + i * 0.16, 0.7); k.spark(x, -2, 4, rad(d, -2.2), 0.8, 150, 23, 21); if (i === 3) k.play(L, 'guard', 0.12, 0, 1); }
    q = pop(K, L.x, 40, 0.1); k.play(L, 'launch', 0.3, 0, 1); k.lift(L, -40, 0.1, k.eOut); sfx('stone', 0.8); k.shake(2.4); L.white = 14; yield 0.1; near(S, c.big ? 1 : 1.35, L.x - d * 10); k.play(A, 'tell_S', 0.06, 2, 3); yield 0.05;      // up he goes, on the last key
    k.cut(A, 'slash2', 0.07); k.go(A, L.x - d * 37, 0.07); k.lift(A, -26, 0.09, k.eOut); y = L.y; yield 0.07; k.slash(A.x + d * 6, -44, 38, rad(d, -0.5), -d, 10, 1, 1); k.line(A.x - d * 6, 0, L.x + d * 14, -98, 6, 0.2); strike(c, S, d, 'S'); L.y = y;
    if (!c.big) {                                                   // no pipe, no flight: he folds over the last key and hangs there, and it takes him down with it
      k.play(L, 'oh_drape'); L.x = q.x; tw(q, 'h', 30, 0.1); k.lift(L, -31, 0.1, k.eIn); L.airborne = false; yield 0.06; k.lift(A, 0, 0.16, k.eIn); A.land = 'crouchland'; k.go(A, L.x - d * 58, 0.2); yield 0.1; sfx('land', 0.8, 0.7); k.shake(2); S.yh = function () { L.y = -q.h - 1; }; yield 0.2;
      k.play(A, 'land', 0.2); for (i = 0; i < 3; i++) { tw(q, 'h', 20 - i * 9, 0.12, 'in'); note(S, 0.8 - i * 0.16, 0.6); sfx('stone', 0.8 - i * 0.1, 0.4); yield 0.16; } S.yh = null; H.ground(L, k); q.h = 0; k.play(L, 'crouchland', 0.24, 2, 4); k.go(L, L.x + d * 9, 0.2); yield 0.22; return;
    }
    k.play(L, 'flung'); L.trail = 0.3; k.hop(L, far(c, S, L, d, 96, 62), c.big ? 60 : 24, c.big ? 0.56 : 0.4); tw(q, 'h', 0, 0.5, 'in');
    near(S, 1); k.play(A, 'air', 0.3, 0, 1); yield 0.1; k.lift(A, 0, 0.18, k.eIn); A.land = 'crouchland'; yield c.big ? 0.46 : 0.3; H.ground(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.9); chord(S, 'S', 0.4); yield 0.1; run(S, A, stand(S, A)); yield* roll(S, L, L.x - d * 16, 0.3, 3, 'tumble');
  });

  // The light between you is one blade across the picture. You cut the light. He was standing in it
  add('S', 'cutlight', 'p', '', function* (c, A, L, d, S, k) {
    var w = { w: 0, off: 0 }, i, m = (A.x + L.x) / 2;
    near(S, 1.1); S.fx.back.push(function (g, ox, fy) { if (w.w > 1) beam(g, m - ox, fy - 42, 0.7, w.w, w.off, d, fy); });
    k.play(A, 'iaidraw', 0.3, 0, 1); sfx('lock', 0.7, 0.8); for (i = 0; i < 2; i++) { k.play(L, 'tell_F', 0.14, 0, 3); yield* on(S, 0.12, 1); k.cut(L, i ? 'feint' : 'thrust', 0.1); k.go(L, A.x + d * (i ? 52 : 58), 0.1, k.eIn); sfx('whoosh_f', 1 + i * 0.3); tw(w, 'w', i ? 46 : 20, 0.08, 'out'); yield 0.1; note(S, 1.4 + i * 0.3, 0.7); k.spark(A.x + d * 10, -26 - i * 6, 3, rad(d, PI), 1, 90, 23, 22); k.go(L, A.x + d * 66, 0.16, k.eOut); yield 0.14; }      // his point stops a hand before you, twice. You do not blink
    k.play(L, 'tell_S', 0.16, 0, 3); sfx('silence', 1, 1); k.hit.hush(0.5, 0.3); yield* on(S, 0.05); k.cut(A, 'iaidraw', 0.05); k.go(A, L.x - d * 57, 0.05, k.eIn); yield 0.05; sfx('cut_big', 0.8); sfx('screen_cut', 0.8, 0.8); near(S, 1.35, L.x - d * 28); k.line(A.x + d * 8, -14, L.x + d * 60, -78, 5, 0.34); w.off = 0.5; L.haste = 0; k.hold(0.12); yield 0.1; tw(w, 'off', 30, 0.4, 'in'); yield 0.36;      // nothing. The upper half of the light begins to slide
    L.haste = 1; strike(c, S, d, 'S'); tw(w, 'off', 170, 0.36, 'in'); tw(w, 'w', 0, 0.4, 'in'); k.burst('shard', L.x, -50, 20, PI / 2, 2.4, 2); sfx('glass_storm', 0.8, 0.5); k.play(L, 'launch', 0.34); k.hop(L, far(c, S, L, d, 78, 52), 14, 0.34); near(S, 1.05); yield 0.34; H.ground(L, k); k.play(L, 'crouchland', 0.34, 1, 3); thud(S, L.x, 0.5); L.skid = 0.2; k.play(A, 'sheathe7', 0.5); sfx('sheathe', 1, 0.6); yield 0.36;
  });

  // ================================================================ GUARD against his STRIKE

  // Pedal: his whole weight comes down on your Guard, and the key you stand on goes down with you. Keys come back
  add('G', 'pedal', 'p', 'h', function* (c, A, L, d, S, k, K) {
    var q = pop(K, A.x, 0), x0 = q.x, i, y, li = { w: 0 }; k.go(A, x0, 0.2);
    near(S, 1); k.play(A, 'tell_G', 0.3, 0, 2); k.play(L, 'leap', 0.12); L.trail = 0.3; sfx('leap', 0.6); k.hop(L, x0 + d * 40, 58, 0.5); yield 0.2; k.cut(L, 'strike', 0.28); yield 0.26; H.ground(L, k); L.x = L.px = x0 + d * 40; k.play(A, 'deflect', 0.2, 0, 1); k.play(L, 'lock'); H.clang(S, x0 + d * 18, -32, 1); chord(S, 'S', 0.7); thud(S, x0, 0.8);
    S.fx.back.push(function (g, ox, fy) { if (li.w > 1) beam(g, x0 + d * 58 - ox, fy - 84, d * 1.9, li.w, 0, d, fy); });
    S.yh = function () { if (q.h < 0) A.y = -q.h; }; near(S, 1.5, x0 + d * 20); for (i = 0; i < 3; i++) { tw(q, 'h', -5 - i * 5, 0.1, 'out'); k.spark(x0 + d * 18, -26 + i * 5, 5, -PI / 2, 2, 150, 23, 22); sfx('clash_g', 0.6 - i * 0.06, 0.5); sfx('stone', 0.6 - i * 0.08, 0.5); k.shake(1.6); L.hurt = 0.04; yield 0.16; }      // deeper with every push, until you look up at him out of a hole
    k.play(L, 'tell_S', 0.2, 0, 3); k.play(A, 'low', 0.1, 0, 0); sfx('tick', 0.5); yield* on(S, 0.08); S.yh = null; near(S, 1, x0 + d * 24); k.play(A, 'uppercut', 0.12, 1, 2); tw(q, 'h', 56, 0.13, 'out'); tw(A, 'y', -56, 0.13, 'out'); A.trail = 0.2; chord(S, 'G', 0.8); sfx('whoosh_s', 1.2); k.go(L, x0 + d * 54, 0.05); tw(li, 'w', 84, 0.12, 'out'); yield 0.05;      // it comes back, and the light that was under it comes up too: he hangs black before it
    L.white = 26; sfx('hit', 0.8); k.ring(L.x - d * 4, -44, 28, 1, 0.18, 23, 4); k.hold(0.07); k.kick(0, -8); k.shake(3); k.play(L, 'undone', 0.4); L.trail = 0.3; k.lift(L, -92, 0.3, k.eOut); k.go(L, x0 + d * 64, 0.3); yield 0.16; k.play(A, 'land', 0.1); yield 0.08; k.play(A, 'tell_S', 0.12, 0, 3); yield 0.1;
    k.play(A, 'leap', 0.06); k.go(A, L.x - d * 60, 0.1); k.lift(A, -110, 0.1, k.eOut); yield 0.1; k.halt(A); k.halt(L); k.cut(A, 'axe', 0.08); y = L.y; yield 0.08; k.line(A.x + d * 6, -150, L.x + d * 8, -78, 7, 0.24); strike(c, S, d, 'G'); L.y = y; k.play(L, 'oh_cut', 0.3, 0, 1); yield 0.09; tw(li, 'w', 0, 0.3, 'in'); k.play(L, 'flung', 0.14, 2, 4); L.trail = 0.3; i = far(c, S, L, d, 58, 48); k.halt(L); tw(L, 'x', i, 0.14, 'in'); tw(L, 'y', 0, 0.14, 'in'); yield 0.14; H.ground(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 1.2); i = pop(K, L.x - d * 30, 20, 0.06); home(i, 0.3); i = pop(K, L.x + d * 30, 20, 0.06); home(i, 0.3); home(q, 0.5);
    k.play(A, 'fall'); tw(A, 'x', stand(S, A), 0.32); tw(A, 'y', 0, 0.3, 'in'); yield 0.3; H.ground(A, k); k.play(A, 'crouchland', 0.3, 1, 3); k.play(L, 'crouchland', 0.34, 2, 4); yield 0.24;
  });

  // Rest: he strikes on one, and on two. On three you do nothing at all, and he falls into the silence
  add('G', 'rest', 'p', '', function* (c, A, L, d, S, k, K) {
    var i, x, q;
    near(S, 1.2); k.play(A, 'tell_G', 0.16, 0, 2); k.play(L, 'tell_S', 0.16, 0, 3); yield 0.12;
    for (i = 0; i < 2; i++) { yield* on(S, 0.12); k.cut(L, i ? 'slash2' : 'strike', 0.12); k.go(L, A.x + d * 42, 0.12, k.eIn); L.trail = 0.1; sfx('swing', 0.8); yield 0.12; k.play(A, i ? 'parry' : 'deflect', 0.16, 0, 1); k.arc(L, i, 32, 0); H.clang(S, A.x + d * 20, -30 - i * 6, 0.7, rad(d, 2.6)); O('key', S, A.x); chord(S, i ? 'G' : 'S', 0.7); k.go(A, A.x - d * 9, 0.1); A.skid = 0.1; yield 0.1; if (!i) k.play(L, 'tell_S', 0.14, 1, 3); }
    k.play(L, 'tell_S', 0.18, 0, 3); k.go(L, A.x + d * 58, 0.18); k.play(A, 'oy_still'); S.o.hush = 1; S.o.sound = 0; sfx('silence', 1, 1); k.hit.hush(0.9, 0.2); near(S, 1.35, A.x + d * 26); yield* on(S, 0.14); k.cut(L, 'strike', 0.2); k.go(L, A.x + d * 30, 0.2, k.eIn); yield 0.12; tw(A, 'x', A.x - d * 20, 0.12, 'out'); yield 0.08;      // it goes past your nose
    k.ts(0.5); k.play(L, 'oh_edge'); k.go(L, A.x + d * 33, 0.3, k.eIO); A.flip = d < 0; yield 0.2; k.ts(1); k.play(A, 'oy_still', 0.2, 1, 1); yield 0.14; sfx('tick', 0.6); yield* on(S, 0.09, 1);      // the whole rest is his
    near(S, 1.05); x = L.x; k.cut(A, 'pommel', 0.09); tw(A, 'x', x - d * 41, 0.09, 'in'); yield 0.09; S.o.hush = 0; strike(c, S, d, 'G'); k.ring(x - d * 6, -26, 30, 1, 0.2, 23, 4); k.play(L, 'stagger', 0.5);
    if (!c.big) {                                                   // dry: he goes back two keys, and the third one comes up behind him like a chair
      near(S, 1.3, x + d * 6); k.go(L, x + d * 22, 0.24, k.eOut); L.skid = 0.2; note(S, 0.7, 0.6); yield 0.2; q = pop(K, x + d * 26, 14, 0.08); sfx('stone', 1.2, 0.6); L.x = q.x + d * 2; k.play(L, 'oh_sit', 0.3, 0, 1); k.shake(1.6); O('chord', S, 'F', 0.3); k.play(A, 'land', 0.2); yield 0.3; k.play(L, 'oh_sit', 0.3, 1, 2); note(S, 0.4, 0.8); yield 0.34; home(q, 0.16); k.play(L, 'rise', 0.2); yield 0.16; return;
    }
    yield* roll(S, L, far(c, S, L, d, 74, 54), 0.44, 5); k.play(L, 'kneel', 0.14, 0, 3); k.play(A, 'land', 0.2); note(S, 0.4, 0.8); yield 0.24;
  });

  // ================================================================ FEINT against his GUARD

  // Wrong note: your scabbard flies over him and wedges a key behind his back. It stays down. He gives the downbeat, and the organ does not answer. He turns to look
  add('F', 'wrongnote', 'p', '', function* (c, A, L, d, S, k, K) {
    var s = { x: 0, y: 0, a: 0, on: 0 }, xk = mid(L.x + d * 46), i, q;
    S.fx.front.push(function (g, ox, fy) { if (!s.on) return; var c0 = M.cos(s.a) * 12, s0 = M.sin(s.a) * 12, i, j; for (j = 0; j < 2; j++) for (i = -10; i <= 10; i++) rect(g, j ? (i > 7 || i < -8 ? WO[2] : i & 2 ? WO[4] : WO[3]) : INK, s.x - ox + c0 * i / 10 - (j ? 1 : 2), fy + s.y + s0 * i / 10 - (j ? 1 : 2), j ? 3 : 5, j ? 3 : 5); });
    near(S, 1.05, S.mid + d * 14); k.play(L, 'guard', 0.2, 0, 1); k.play(A, 'tell_F', 0.14, 0, 2); yield 0.12; k.cut(A, 'oy_pitch', 0.12); yield 0.12; s.on = 1; s.x = A.x + d * 12; s.y = -30; sfx('whoosh_f', 1.3); tw(s, 'x', xk + d * 5, 0.4, 'lin'); tw(s, 'a', d * 13.8, 0.4, 'lin'); tw(s, 'y', -92, 0.2, 'out'); yield 0.2; k.play(L, 'guard', 0.1, 2, 2); tw(s, 'y', -9, 0.2, 'in'); yield 0.1; H.jump(S, 1.9, xk); yield 0.1;
    // near: it stands in the gap, and the key cannot come up
    q = pop(K, xk, -9, 0.03); O('key', S, xk); chord(S, 'F', 0.8, 0.94); note(S, 0.53, 0.9); sfx('land', 1.4, 0.7); k.shake(3); k.puff(xk - 8, -40, true); k.puff(xk + 8, 40, true); yield 0.1; for (i = 0; i < 3; i++) { tw(q, 'h', -5, 0.05); tw(s, 'a', s.a + d * 0.12, 0.05); yield 0.06; tw(q, 'h', -9, 0.04); tw(s, 'a', s.a - d * 0.12, 0.04); sfx('stone', 1.4, 0.4); yield 0.06; }
    H.loose(S, 1.15); near(S, 1.15, L.x - d * 2); k.play(L, 'oh_up', 0.24, 0, 1); yield 0.2; yield* on(S, 0.09); k.cut(L, 'oh_down', 0.09); yield 0.09; S.o.hush = 1; S.o.sound = 0; for (i in S.o.burst) S.o.burst[i] = 0; sfx('tick', 0.5, 1); sfx('gust', 0.4, 0.4); k.shake(0.8); yield 0.2;      // and nothing. Not even light
    L.flip = d < 0; k.play(L, 'stand', 0.2); near(S, 1.15, L.x + d * 4); sfx('silence', 1, 0.7); k.play(A, 'oy_tip'); k.go(A, L.x - d * 50, 0.28, k.eIO); yield 0.29; k.play(A, 'oy_still'); yield* on(S, 0.09, 1);      // he looks at it. You are on your toes behind him
    k.cut(A, 'bigboot', 0.09); tw(A, 'x', L.x - d * 40, 0.09); near(S, 1); yield 0.09; S.o.hush = 0; strike(c, S, d, 'F'); k.ring(L.x - d * 6, -30, 30, 1, 0.2, 23, 4); L.flip = d < 0; k.play(L, 'flung'); L.trail = 0.3; k.hop(L, far(c, S, L, d, 98, 78), 18, 0.34); yield 0.14; tw(q, 'h', 14, 0.06, 'out'); sfx('hit', 1.6, 0.5); note(S, 1.06, 0.8); tw(s, 'x', A.x + d * 9, 0.44, 'lin'); tw(s, 'a', -d * 4, 0.44, 'lin'); tw(s, 'y', -76, 0.22, 'out'); yield 0.2; L.flip = d > 0; H.ground(L, k); k.play(L, 'slam', 0, 1); thud(S, L.x, 0.8); home(q, 0.2); tw(s, 'y', -20, 0.22, 'in'); k.play(A, 'catch', 0.2, 0, 1); tw(A, 'x', stand(S, A), 0.4); yield 0.22; s.on = 0; sfx('sheathe', 1.4, 0.6); k.play(L, 'tumble', 0.3, 2, 4); k.play(A, 'land', 0.2); yield 0.24;      // he frees it with his back, and it comes home into your hand
  });

  // Canon: your voices come in one after the other, each on a key of its own, that shines and stands up under it: there you are with the blade high, behind him with the blade up, in front again, low. He guards every one. You are the fourth voice, from above
  add('F', 'canon', 'p', 'h', function* (c, A, L, d, S, k, K) {
    var X = L.x, V = [], q, i, W = [[-52, 'tell_S', 3], [50, 'tell_G', 3], [-52, 'tell_F', 3]], im = W.map(function (w, i) { return R.Art.ghost7(A.who, w[1], w[2], i === 1 ? d > 0 : d < 0, BO[5], 0); });
    var e = k.actor(A.who, X, false); e.free = true; e.map7 = grey();
    S.fx.back.push(function (g, ox, fy) { V.forEach(function (v) { var y = fy - v.q.h, x = v.q.x - ox, j; for (j = 0; j < 4; j++) R.Art.put7(g, im[v.i], x + [-2, 2, 0, 0][j], y + [0, 0, -2, 1][j]); R.Art.live7(g, e, x, y, S.st.clock, 0, 0); }); });      // you, without your colour, with a bone edge
    near(S, 1.1); k.play(L, 'guard', 0.2, 0, 1); k.play(A, 'low', 0.16, 0, 0); sfx('ghost_rest', 1.4, 0.4); k.go(A, A.x - d * 14, 0.2); yield 0.1; yield* on(S, 0, 1);
    for (i = 0; i < 3; i++) {
      q = pop(K, X + d * W[i][0], 13, 0.07); V.push({ q: q, i: i }); e.x = q.x; e.flip = i === 1 ? d > 0 : d < 0; k.pose(e, W[i][1], W[i][2]); S.o.on = [R.Organ.at(q.x)]; O('key', S, q.x); chord(S, 'SGF'[i], 0.45, 1 + i * 0.1); note(S, [1, 1.25, 1.5][i], 0.9); k.puff(q.x - 9, -30, true); k.puff(q.x + 9, 30, true); k.shake(1.4); yield 0.09;
      L.flip = (i === 1) === (d < 0); k.play(L, i === 1 ? 'tell_G' : 'guard', 0.12, 0, 2); k.go(L, X - d * (i === 1 ? -3 : 3), 0.1); k.ring(X + d * W[i][0] * 0.5, -30, 14, 1, 0.14, 23, 2); if (i === 2) { k.play(A, 'leap', 0.1); A.trail = 0.2; k.go(A, X - d * 40, 0.3, k.eIO); k.lift(A, -124, 0.3, k.eOut); sfx('leap', 1); } yield 0.3;
      k.burst('ash', q.x, -34, 16, -PI / 2, 4, 1.8); V.length = 0; S.o.on = []; home(q, 0.1); sfx('ghost_rest', 1.8, 0.3); 
    }
    near(S, 1, X - d * 14); sfx('silence', 1, 0.8); S.o.hush = 1; k.halt(A); k.pose(A, 'overback', 1); k.play(L, 'stand', 0.2); yield 0.1; yield* on(S, 0.09, 1); k.cut(A, 'axe', 0.09); tw(A, 'y', -20, 0.09, 'in'); tw(A, 'x', L.x - d * 57, 0.09); yield 0.09;      // and the last voice sings alone
    S.o.hush = 0; k.line(A.x + d * 4, -128, L.x + d * 6, -10, 7, 0.24); strike(c, S, d, 'F'); k.play(L, 'oh_cut', 0.2, 0, 1); yield 0.07; H.ground(A, k); k.play(A, 'crouchland', 0.2, 1, 2); q = pop(K, L.x, 30, 0.07); k.play(L, 'launch', 0.3, 0, 4); k.hop(L, far(c, S, L, d, 78, 54), 44, 0.46); home(q, 0.4); yield 0.24; run(S, A, stand(S, A), 'skid'); yield 0.22; H.ground(L, k); k.play(L, 'crouchland', 0.4, 1, 3); L.skid = 0.2; k.go(L, L.x + d * 8, 0.2); thud(S, L.x, 0.7); yield 0.3;
  });

  // ================================================================ the same kind, and somebody wins it all the same

  // For four hands: when your key goes up, his goes down
  function* seesaw(c, A, L, d, S, k, K) {
    var i, m = R.Organ.mid(R.Organ.at(S.mid)), up, a = pop(K, m - d * 24, 0), b = pop(K, m + d * 24, 0);
    near(S, 1); k.play(A, 'sprint'); k.play(L, 'sprint'); k.go(A, a.x, 0.22, k.eIn); k.go(L, b.x, 0.22, k.eIn); yield 0.23; A.x = a.x; L.x = b.x; S.yh = function () { A.y = -a.h; L.y = -b.h; };
    for (i = 0; i < 4; i++) { up = i & 1; k.play(A, up ? 'tell_S' : 'low', 0.1, up ? 1 : 0, up ? 3 : 0); k.play(L, up ? 'low' : 'tell_S', 0.1, up ? 0 : 1, up ? 0 : 3); tw(a, 'h', up ? 26 + i * 6 : 2, 0.16, 'out'); tw(b, 'h', up ? 2 : 26 + i * 6, 0.16, 'out'); sfx('stone', up ? 1.2 : 0.9, 0.5); yield 0.05; if (i < 3) { yield* on(S, 0.12, i > 0); k.cut(A, up ? 'strike' : 'slash2', 0.1); k.cut(L, up ? 'slash2' : 'strike', 0.1); yield 0.1; H.clang(S, m, -36 - i * 5, 0.6 + i * 0.2); chord(S, up ? 'G' : 'S', 0.6); yield 0.1; } }
    yield* on(S, 0.09, 1); k.cut(A, 'axe', 0.09); k.play(L, 'guard', 0.1, 0, 0); yield 0.09; S.yh = null; k.line(m - d * 4, -118, m + d * 20, -10, 7, 0.2); strike(c, S, d, 'S'); tw(b, 'h', -7, 0.06, 'in'); k.play(L, 'slam', 0, 1); L.y = 4; thud(S, L.x, 1); yield 0.16; b.h = 0; L.y = 0; q(b);
    function q(z) { var p = pop(K, z.x, 16, 0.07); home(p, 0.3); }
    k.play(L, 'launch', 0.26, 1, 4); k.hop(L, far(c, S, L, d, 74, 52), 20, 0.3); k.play(A, 'flip', 0.36, 1, 5); k.hop(A, stand(S, A), 8, 0.36); A.land = 'land'; home(a, 0.4); yield 0.3; k.play(L, 'crouchland', 0.24, 1, 3); yield 0.2;
  }
  // Fermata: blade on blade, and the chord under you is held, and held. Who lets go of the key first is not the weaker one
  function* fermata(c, A, L, d, S, k, K) {
    var m = mid(S.mid), i, w = { k: 0 }, a = pop(K, m - d * 24, 0), b = pop(K, m + d * 24, 0);
    near(S, 1.15); k.play(A, 'guard', 0.2, 0, 1); k.play(L, 'guard', 0.2, 0, 1); yield 0.1; k.play(A, 'dash', 0.2); k.play(L, 'dash', 0.2); k.go(A, m - d * 22, 0.18, k.eIn); k.go(L, m + d * 22, 0.18, k.eIn); yield 0.18; k.play(A, 'lock'); k.play(L, 'lock'); H.clang(S, m, -32, 1); chord(S, 'G', 1);
    S.fx.back.unshift(function (g, ox, fy) { var i, r, x, t, b = R.Grit.beat() % 3; for (i = 0; i < 9 && w.k > 0; i++) { r = (i - 4) * 0.36; for (t = 24; t < 190 * w.k; t += 2) { x = m - ox + M.sin(r) * t; rect(g, BO[5], x, fy - 30 - M.cos(r) * t, 1 + t * 0.055 * w.k + h(i, t >> 2, b) * 2, 2); } } });      // the held chord, as light, out of the place where the blades touch
    tw(w, 'k', 1, 1, 'lin'); near(S, 1.6, m); if (S.o.sound !== undefined) tw(S.o, 'sound', 1, 0.9); S.yh = function () { A.y = -a.h; L.y = -b.h; };
    for (i = 0; i < 5; i++) { tw(a, 'h', -2 * i, 0.16); tw(b, 'h', -2 * i, 0.16); k.spark(m, -32, 4 + i * 2, -PI / 2, 2, 130 + i * 20, 23, 22); sfx('tide', 0.7 + i * 0.12, 0.4); sfx('string', 0.5 + i * 0.08, 0.4); k.shake(0.6 + i * 0.5); A.x += i & 1 ? -1 : 1; L.x += i & 1 ? -1 : 1; yield 0.17; }
    S.yh = null; S.o.sound = S.o.sound === undefined ? undefined : 0; tw(w, 'k', 0, 0.01); a.h = b.h = 0; S.o.hush = 1; A.y = 0; L.y = 0; sfx('silence', 1, 1); k.hit.hush(0.4, 0.2); near(S, 1.2); k.play(A, 'sway', 0.2, 2, 3); tw(A, 'x', A.x - d * 14, 0.1, 'out'); k.play(L, 'oh_edge'); if (L === S.P) k.play(L, 'stagger', 0.3, 0, 1); k.go(L, L.x - d * 9, 0.24, k.eIO); yield 0.24; yield* on(S, 0.09, 1);      // you step off. The chord stops, and everything he leaned on is gone
    k.cut(A, 'knee', 0.08); tw(A, 'x', L.x - d * (A === S.P ? 39 : 48), 0.08); yield 0.08; S.o.hush = 0; strike(c, S, d, 'G'); k.ring(L.x, -22, 30, 1, 0.2, 23, 4); k.play(L, 'gutted', 0.3); near(S, 1); k.lift(L, -14, 0.1); yield 0.12; k.play(L, 'flung', 0.3, 0, 5); k.hop(L, far(c, S, L, d, 78, 54), 10, 0.3); yield 0.3; H.ground(L, k); k.play(L, 'crouchland', 0.3, 1, 3); thud(S, L.x, 0.6); run(S, A, stand(S, A), 'skid'); yield 0.26;
  }
  // Trill: two keys side by side, up, down, up, down, each time quicker, and they throw one of you over the other every time. Then one key stays down, and only one of you flies
  function* trill(c, A, L, d, S, k, K) {
    var i, m = R.Organ.mid(R.Organ.at(S.mid)), T = [0.42, 0.32, 0.24, 0.18], a = pop(K, m - d * 24, 0), b = pop(K, m + d * 24, 0), s = 1, up, un, ku, kd, t;
    function side(who) { return m + (who === A ? -1 : 1) * d * s * 31; }
    near(S, 1.1, m); k.play(A, 'tell_F', 0.16, 0, 3); k.play(L, 'tell_F', 0.16, 0, 3); k.go(A, side(A), 0.18); k.go(L, side(L), 0.18); yield 0.14; yield* on(S, 0);
    for (i = 0; i < 4; i++) {
      t = T[i]; up = i & 1 ? L : A; un = up === A ? L : A; ku = (up === A) === (s > 0) ? a : b; kd = ku === a ? b : a; tw(ku, 'h', 34, 0.06, 'out'); tw(kd, 'h', -8, 0.06, 'out'); sfx('stone', 1.1 + i * 0.12, 0.6); note(S, i & 1 ? 1.68 : 1.5, 1); R.Organ.chord(S, 'F', 0.18 + i * 0.06, 1 + i * 0.05); k.shake(1 + i * 0.4); k.puff(ku.x, -d * 30, true);
      s = -s; k.play(up, 'flip', t, 1, 4); up.trail = t; tw(up, 'x', side(up), t, 'lin'); tw(up, 'y', up === A && A === S.P ? -78 : -70, t * 0.5, 'out'); k.play(un, 'low', t, 0, 0); tw(un, 'x', side(un), t, 'io'); yield t * 0.5; H.clang(S, m, -50, 0.36); k.cut(un, 'slash2', t * 0.3); tw(ku, 'h', 0, t * 0.4, 'in'); tw(kd, 'h', 0, t * 0.4); tw(up, 'y', 0, t * 0.5, 'in'); yield t * 0.5; A.flip = side(A) > m; L.flip = side(L) > m; O('key', S, up.x, true);
    }
    A.x = side(A); L.x = side(L); k.play(A, 'oy_still'); if (A !== S.P) k.play(A, 'stand', 0.2); tw(a, 'h', -8, 0.05); S.o.hush = 1; sfx('silence', 1, 0.9); tw(b, 'h', 40, 0.07, 'out'); sfx('stone', 1.6, 0.6); k.play(L, L === S.P ? 'launch' : 'oh_edge', 0.4); tw(L, 'y', -66, 0.24, 'out'); tw(L, 'x', L.x + d * 4, 0.3); near(S, 1.1, m); yield 0.26; tw(b, 'h', 0, 0.2); yield* on(S, 0.16, 1);      // he is up there by himself
    tw(L, 'y', -22, 0.16, 'in'); k.play(A, 'tell_S', 0.07, 1, 3); yield 0.07; k.cut(A, 'slash2', 0.09); tw(A, 'x', L.x - d * 48, 0.09); yield 0.09; S.o.hush = 0; near(S, 1); k.slash(A.x + d * 10, -34, 40, rad(d, -0.3), -d, 9, 1, 1); i = L.y; strike(c, S, d, 'F'); L.y = i; k.play(L, 'whirl'); L.trail = 0.3; k.hop(L, far(c, S, L, d, 76, 54), 16, 0.34); yield 0.32; H.ground(L, k); k.play(L, 'crouchland', 0.24, 1, 3); thud(S, L.x, 0.6); for (i = 0; i < 3; i++) { O('key', S, L.x + d * i * 9); note(S, 1.5 - i * 0.3, 0.5); L.x += d * 3; yield 0.08; } k.play(A, 'land', 0.2); yield 0.1;
  }
  add('SS', 'seesaw', 'x', 'h', seesaw); add('GG', 'fermata', 'x', '', fermata); add('FF', 'trill', 'x', '', trill);

  // ================================================================ the last note
  // The picture is white, and then there is no sound. He stays where he is: the stage is asked, once, not to stand them up again
  function last(cell, id, fn) { [cell, cell + cell].forEach(function (z) { add(z, id + (z === cell ? '' : '2'), 'p', 'hz', function* (c, A, L, d, S, k, K) { var s0 = S.settle; c.big = true; yield* fn(c, A, L, d, S, k, K); if (!c.done) c.fire(); c.quick = true; S.over = 'p'; S.settle = function* () { S.settle = s0; }; }); }); }
  function* white(S, t) { var o = S.o; o.flash = 1; o.calm = 0; S.P.tint = WO[1]; sfx('final_blow', 0.5); sfx('big_bell', 0.35, 1); S.kit.hold(0.2); S.kit.shake(6); yield t; sfx('silence', 1, 1); S.kit.hit.hush(1.4, 0.05); yield 0.3; o.flash = 0; S.P.tint = 0; tw(o, 'calm', 1, 0.8); tw(o, 'thin', 0, 1.2); }      // and then the small ones fall silent, only the four of you two stay

  // Up a stair of keys that rise under each step, a note for each, and down from the top of it through everything
  last('S', 'finale', function* (c, A, L, d, S, k, K) {
    var i, q, x0, X, HH = [18, 38, 60, 84], st = [];
    near(S, 1); k.play(L, 'tell_F', 0.2, 0, 3); k.play(A, 'tell_G', 0.2, 0, 1); yield 0.16; k.cut(L, 'thrust', 0.12); k.go(L, A.x + d * 52, 0.13, k.eIn); yield 0.08; k.play(A, 'flip', 0.32, 1, 5); k.hop(A, L.mx1 - d * 116, 22, 0.32); sfx('leap', 1); yield 0.32; H.ground(A, k); k.play(A, 'low', 0.1, 0, 0); near(S, 1, L.x - d * 48); yield* on(S, 0.2); X = L.x; x0 = A.x;
    k.play(A, 'sprint'); for (i = 0; i < 4; i++) { q = pop(K, x0 + d * (24 + i * 24), HH[i], 0.12); st.push(q); k.go(A, q.x, 0.2, k.eLin); tw(A, 'y', -HH[i], 0.16, 'out'); yield 0.12; note(S, [0.75, 0.94, 1.12, 1.5][i], 0.9); O('key', S, q.x); chord(S, 'SGFS'[i], 0.35 + i * 0.1); k.puff(q.x, d * 30, true); k.shake(1 + i * 0.4); if (i === 2) k.play(L, 'tell_G', 0.4, 0, 2); yield 0.08; }
    k.play(A, 'leap', 0.08); k.lift(A, -128, 0.24, k.eOut); k.go(A, X - d * 24, 0.3); sfx('silence', 1, 1); k.hit.hush(0.7, 0.2); yield 0.24; k.halt(A); k.pose(A, 'overback', 1); k.play(L, 'guard', 0.2, 2, 2); yield* on(S, 0.11);      // for one beat you hang there
    k.cut(A, 'axe', 0.11); tw(A, 'y', -40, 0.11, 'in'); tw(A, 'x', X - d * 60, 0.11); yield 0.11; S.fx.back.push(function (g, ox, fy) { if (A.tint) torn(g, INK, X - d * 84 - ox, fy - 250, X + d * 24 - ox, fy - 4, 10); }); strike(c, S, d, 'S'); k.pose(A, 'axe', 2); k.play(L, 'oh_cut', 1); tw(A, 'y', -24, 0.8, 'lin'); yield* white(S, 0.5);      // you are still in the air, and it has gone through him: one stroke
    k.play(A, 'fall'); tw(A, 'y', 0, 0.1, 'in'); tw(A, 'x', X - d * 58, 0.2);
    st.forEach(function (q, i) { tw(q, 'h', 0, 0.5 + (3 - i) * 0.16, 'io'); }); near(S, 1.2, X - d * 14); yield 0.1; H.ground(A, k); k.play(A, 'crouchland', 0.4, 1, 3); k.play(L, 'oh_kneel', 0.9, 0, 2); yield 0.36; sfx('step', 0.4, 0.8); O('key', S, X); k.shake(2); k.play(A, 'land', 0.3); yield 0.5; k.play(L, 'oh_kneel');
  });

  // You stop his hand in the air, before the last accent. A whole bar long. Then you play it, with his hand
  last('G', 'hishand', function* (c, A, L, d, S, k, K) {
    var i, X, q, j = 0.6;
    near(S, 1.1); k.play(A, 'tell_G', 0.14, 0, 2); k.play(L, 'tell_S', 0.14, 0, 3); yield 0.1; for (i = 0; i < 4; i++) { yield* on(S, 0.1, 1); k.cut(L, i & 1 ? 'slash2' : 'strike', 0.1); k.go(L, A.x + d * 42, 0.1, k.eIn); yield 0.1; k.play(A, i & 1 ? 'parry' : 'deflect', 0.1, 0, 1); k.arc(L, i & 1, 32, 0); H.clang(S, A.x + d * 20, -24 - i * 5, 0.4 + i * 0.12, rad(d, 2.6)); note(S, 0.7 + i * 0.18, 0.9); O('key', S, A.x); k.go(A, A.x - d * 7, 0.08); yield 0.07; }
    k.play(L, 'tell_S', 0.16, 0, 3); k.go(L, A.x + d * 44, 0.16); yield 0.16; k.cut(L, 'strike', 0.16); yield 0.08; k.play(A, 'graspwrist', 0.1, 0, 1); k.go(A, L.x - d * 37, 0.08); yield 0.07; k.play(L, 'wristheld', 0.2, 1, 3); k.play(A, 'graspwrist', 0.2, 1, 3); sfx('shove', 0.7); sfx('silence', 1, 1); k.hit.hush(1.5, 0.05); k.ring(A.x + d * 14, -34, 22, 1, 0.2, 23, 3); k.hold(0.08); cut(S, 1.8, A.x + d * 16); X = L.x;
    S.yh = function () { j = -j; L.x = X + j; }; for (i = 0; i < 3; i++) { yield* on(S, 0.02); sfx('tick_low', 1 + i * 0.05, 0.9); k.punch(0.05); yield 0.06; if (i === 1) { k.play(A, 'graspwrist', 0.3, 3, 4); S.st.cam.zf = 2; } if (i > 1) break; yield 0.2; }      // one. two. three. He cannot give it
    S.yh = null; L.x = X; near(S, 1.6, X - d * 24); tw(A, 'x', X - d * 52, 0.16); k.play(A, 'oy_drive', 0.18, 0, 0); k.play(L, 'oh_played', 0.18, 0, 0); q = pop(K, X - d * 26, 0); yield 0.2; yield* on(S, 0.09, 1); k.cut(A, 'oy_drive', 0.09); k.cut(L, 'oh_played', 0.09); yield 0.09; tw(q, 'h', -9, 0.05, 'out'); sfx('organ_key', 0.5, 1); sfx('stone', 0.7, 0.7); k.shake(2); k.puff(q.x, -d * 40, true); L.flip = d > 0; k.pose(L, 'oh_played', 2); yield 0.16;      // his own long hand, down on the key
    k.play(A, 'stand', 0.1); k.go(A, X - d * 72, 0.12, k.eOut); near(S, 1, X - d * 26); yield 0.12; strike(c, S, d, 'G'); k.pose(L, 'oh_played', 2); L.x = L.px = X; yield* white(S, 0.5);      // you have let go. It is still his hand
    near(S, 1.25, X - d * 12); k.play(A, 'land', 0.4); A.trail = 0; k.go(A, X - d * 62, 0.4, k.eOut); yield 0.3; tw(q, 'h', 0, 0.8); k.play(L, 'oh_kneel', 0.7, 1, 2); O('key', S, X); sfx('step', 0.4, 0.8); yield 0.6; k.play(L, 'oh_kneel');      // he looks at it: it was his hand
  });

  // You put the sword away and bow. A conductor bows back, always. And you play the last note with one toe
  last('F', 'encore', function* (c, A, L, d, S, k, K) {
    var X, q, w = { w: 0 };
    near(S, 1.15); k.play(L, 'guard', 0.3, 0, 2); k.play(A, 'walk'); k.go(A, L.x - d * 58, 0.36, k.eLin); yield 0.34; X = L.x; sfx('silence', 1, 1); k.play(A, 'sheathe7', 0.44); sfx('sheathe', 0.9, 0.8); yield 0.42; k.play(A, 'oy_bow'); k.halt(L); X = L.x; k.go(A, X - d * 67, 0.34, k.eOut); sfx('bow', 1.2, 0.6); k.play(L, 'stand', 0.3); yield 0.42; L.x = X;
    k.play(L, 'oh_bow'); sfx('bow', 0.7, 0.8); near(S, 1.35, X - d * 26); yield 0.74; k.play(A, 'oy_toe', 0.3, 0, 0); yield 0.24; q = pop(K, A.x + d * 17, 0); yield* on(S, 0.1); k.cut(A, 'oy_toe', 0.1); yield 0.1; tw(q, 'h', -5, 0.05); sfx('tick', 0.7); near(S, 1, X - d * 28); yield 0.1;
    S.fx.back.push(function (g, ox, fy) { if (w.w > 1) beam(g, X - ox, fy - 40, d * 0.56, w.w, 0, d, fy); });      // the last pipe's own blade, along its own slant
    tw(w, 'w', 84, 0.07, 'out'); strike(c, S, d, 'F'); L.flip = d > 0; k.play(L, 'oh_blast'); tw(L, 'y', -34, 0.16, 'out'); L.trail = 0; yield* white(S, 0.5);      // out of the corner, through him, up into the roof
    k.play(L, 'oh_blast'); tw(L, 'y', -52, 0.5, 'out'); tw(L, 'x', X + d * 12, 0.5, 'out'); yield 0.36; tw(w, 'w', 0, 0.4, 'in'); yield 0.2; tw(L, 'y', 0, 0.22, 'in'); X = L.x; yield 0.22; k.play(L, 'oh_kneel', 0.6, 1, 2); O('key', S, X); thud(S, X, 0.7); near(S, 1.2, X - d * 18); k.play(A, 'oy_bow', 0.4, 1, 2); tw(q, 'h', 0, 0.5); yield 0.6; k.play(L, 'oh_kneel');
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
