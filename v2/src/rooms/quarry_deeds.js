// SHOW ME MY RIVAL 2.0 - the end of the Quarry: the last big stone lies on his two hands, and what you do about it. Coroutines on the stage S (_fort.js, F.on).
//   kneel    one last stone comes out of the wall. He gets both hands under it; its other end lies on a little heap with a black wedge on top. It would fall on you both
//   break    red.    you knock the wedge out. It comes down as slowly as a lid. A hand with a pick stays outside, and lets go of it
//   letup    gold.   you go in and take the other side. Together: up, over, and it stands. You sit down on one side of it and he on the other
//   betray   violet. you go in and take the weight. He lets go, looks at his hands, bows. You step out
// Q = S.qy: the stone and what belongs to it, for as long as this fight is on the stage. Shared with quarry_yours.js: R.Quarry (poses, brush, how he comes out of a heap).
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, PR = R.Pal.R7, INK = PR.night[0], ST = R.Grit.stain, sfx = H.sfx, h = R.Grit.h, W0 = 74, H0 = 25;
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e); }
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  var BARE = { l: 0, in: 2, s: 205 }, HOLD = { l: 0, s: -80, u: [0, 1, 1, 0] };
  function mine(p) { return mix(BARE, p); } function his(p) { return mix(HOLD, p); }

  // ================================================================ poses. Units and letters as in poses7.js
  // under it, on one knee. hands 24.2 up; then the arms give; then they have it again
  clip('qy_kn', [700, 700], { loop: true, fast: 0.12 }, [his({ h: [-5, 7.4], n: [-2, 18], b: -0.8, f: [7, 0], g: [-13, 0], a: [6, 30], e: 1, o: [-6, 30], oe: 1, r: -8 }), his({ h: [-5, 7], n: [-1.6, 17.4], b: -1.2, f: [7, 0], g: [-13, 0], a: [6, 30], e: 1, o: [-6, 30], oe: 1, r: -14 })]);
  clip('qy_knsee', [260, 900], { fast: 0.14 }, [his({ h: [-5, 7], n: [-1.4, 17.4], b: -1.2, f: [7, 0], g: [-13, 0], a: [6, 30], e: 1, o: [-6, 30], oe: 1, r: -20 }), his({ h: [-5, 7.4], n: [-2.4, 18], b: -0.4, f: [7, 0], g: [-13, 0], a: [6, 30], e: 1, o: [-6, 30], oe: 1, r: 16 })]);
  clip('qy_kngive', [140, 200, 260, 300], { fast: 0.05 }, [his({ h: [-5, 6], n: [-0.6, 15.6], b: -2, f: [7, 0], g: [-13, 0], a: [6, 27], e: 1, o: [-6, 27], oe: 1, r: -30 }), his({ h: [-5, 5.6], n: [0, 14.6], b: -2.4, f: [7, 0], g: [-13, 0], a: [6, 25.6], e: 1, o: [-6, 25.6], oe: 1, r: -36 }), his({ h: [-5, 6.6], n: [-1, 16.6], b: -1.6, f: [7, 0], g: [-13, 0], a: [6, 28.6], e: 1, o: [-6, 28.6], oe: 1, r: -20 }), his({ h: [-5, 7.4], n: [-2, 18], b: -0.8, f: [7, 0], g: [-13, 0], a: [6, 30], e: 1, o: [-6, 30], oe: 1, r: -8 })]);
  // it comes down: the elbows, the second knee, the back, and flat, one arm out behind him
  clip('qy_lid', [700, 600, 600, 500, 400], { fast: 0.2 }, [his({ h: [-5, 7], n: [-1.6, 17], b: -1.4, f: [7, 0], g: [-13, 0], a: [6, 28], e: 1, o: [-6, 28], oe: 1, r: -14 }), his({ h: [-6, 5.6], n: [0, 14], b: -2.6, f: [4, 0], g: [-14, 0], a: [7, 23], e: 1, o: [-7, 23], oe: 1, r: -30 }), his({ h: [-7, 4.4], n: [2, 10.4], b: -3, f: [-10, 0], g: [-16, 0], a: [9, 16], e: 1, o: [-8, 16], oe: 1, r: -20 }), his({ h: [-7, 3], n: [5, 6.4], b: -2, f: [-14, 0], g: [-18, 0], a: [13, 5], o: [-9, 4], r: 4 }), his({ h: [-6, 2.4], n: [7, 3.4], b: -0.6, f: [-17, 0], g: [-20, 0], a: [15, 1], o: [-10, 2], r: 10 })]);
  // both of you against it: low and far away first, then upright with straight arms
  clip('qy_push', [220, 220], { loop: true, fast: 0.1 }, [his({ h: [-5, 13], n: [2, 23], b: -1, f: [3, 0], g: [-13, 0], a: [12, 27], o: [13, 24], of: 1, fg: 1, r: -4 }), his({ h: [-4, 12.4], n: [3, 22.4], b: -1.4, f: [-6, 0], g: [2, 2], a: [12, 26.6], o: [13, 23.6], of: 1, fg: 1, r: -10 })], [mine({ h: [-6, 8.6], n: [1, 16], b: -1, f: [1, 0], g: [-12, 0], a: [9.6, 18], o: [10, 15.6], of: 1, fg: 1, r: -12 }), mine({ h: [-6, 8.2], n: [1.6, 15.4], b: -1.2, f: [-5, 0], g: [-1, 2], a: [9.6, 17.4], o: [10, 15], of: 1, fg: 1, r: -20 })]);
  // sitting, a back against stone; a breath; and the head goes back until it rests
  var SITV = his({ h: [-4, 3], n: [-6, 14.6], b: -0.6, f: [12, 0], g: [7, 0], k: [1, 1], a: [8, 8], o: [2, 6], of: 1, r: -12 }), SITP = mine({ h: [-3, 2.6], n: [-4.6, 11.6], b: -0.6, f: [9, 0], g: [5, 0], k: [1, 1], a: [5, 7], o: [2, 5], of: 1, r: -8 });
  clip('qy_sit', [420, 900, 900, 900], { loop: true, loopFrom: 1, fast: 0.28 }, [mix(SITV, { h: [-5, 7], n: [-3, 18], g: [4, 0], r: -20 }), SITV, mix(SITV, { n: [-6.6, 14.8], r: 16 }), mix(SITV, { n: [-6.4, 15], r: 10 })], [mix(SITP, { h: [-4, 6], n: [-2, 14.6], r: -16 }), SITP, mix(SITP, { n: [-5, 11.8], r: 14 }), mix(SITP, { n: [-5, 11.4], r: 4 })]);
  clip('qy_knee', [900, 400, 2600], { fast: 0.2 }, [mix(SITV, { n: [-5, 13.8], r: -38, a: [11, 9] }), mix(SITV, { n: [-6.4, 14.8], r: 6 }), mix(SITV, { n: [-7.4, 14.4], r: 8, t: 100 })]); clip('qy_glance', [400, 2600], { fast: 0.2 }, null, [mix(SITP, { n: [-5, 11.8], r: 10 }), mix(SITP, { n: [-6, 11.2], r: 8, t: 100 })]);
  // both hands over the head, with something on them. Yours and his have the same height, 45
  clip('qy_over', [260, 260], { loop: true, fast: 0.08 }, [his({ h: [0, 12], n: [0, 21], b: -0.6, f: [7, 0], g: [-7, 0], a: [6, 31.6], e: 1, o: [-6, 31.6], oe: 1, r: 4 }), his({ h: [0, 11.6], n: [0.4, 20.6], b: -1, f: [7, 0], g: [-7, 0], a: [6, 31.6], e: 1, o: [-6, 31.6], oe: 1, r: -4 })], [mine({ h: [0, 11], n: [0, 20], b: 0, f: [5, 0], g: [-5, 0], a: [3.6, 31.6], e: 1, o: [-3.6, 31.6], oe: 1, fg: 1, r: 10 }), mine({ h: [0, 10.8], n: [0, 19.8], b: 0.2, f: [5, 0], g: [-5, 0], a: [3.6, 31.6], e: 1, o: [-3.6, 31.6], oe: 1, fg: 1, r: 4 })]);
  clip('qy_sag', [200, 200], { loop: true, fast: 0.05 }, [his({ h: [-2, 8], n: [0, 16], b: -2, f: [7, 0], g: [-8, 0], a: [6, 25.2], e: 1, o: [-6, 25.2], oe: 1, r: -24 }), his({ h: [-2, 7.6], n: [0.4, 15.4], b: -2.4, f: [7, 0], g: [-8, 0], a: [6, 25.2], e: 1, o: [-6, 25.2], oe: 1, r: -32 })], [mine({ h: [-1, 6.6], n: [0, 15], b: -1, f: [6, 0], g: [-7, 0], a: [4, 25.2], e: 1, o: [-4, 25.2], oe: 1, fg: 1, r: -10 }), mine({ h: [-1, 6.2], n: [0.4, 14.6], b: -1.4, f: [6, 0], g: [-7, 0], a: [4, 25.2], e: 1, o: [-4, 25.2], oe: 1, fg: 1, r: -18 })]);
  // it is off him: the arms sink, the shoulders; he turns his hands over; he bows
  clip('qy_free', [420, 520, 520, 460, 900], { fast: 0.24 }, [his({ h: [-4, 8], n: [-1, 18.4], b: -1, f: [7, 0], g: [-12, 0], a: [11, 18], o: [-2, 16], oe: 1, r: -16 }), his({ h: [-4, 8], n: [-2, 18], b: -0.4, f: [7, 0], g: [-12, 0], a: [6, 6], o: [1, 5], r: 10 }), his({ h: [-4, 8], n: [-1, 17.6], b: -1.4, f: [7, 0], g: [-12, 0], a: [11, 13], o: [9, 12], of: 1, fg: 1, r: -30 }), his({ h: [-4, 8], n: [-1, 17.8], b: -1, f: [7, 0], g: [-12, 0], a: [9, 10], o: [6, 9], of: 1, r: 8 }), his({ h: [-4, 7.6], n: [3, 15.2], b: -2.8, f: [7, 0], g: [-12, 0], a: [7, 7], o: [5, 6], of: 1, r: -44 })]);
  // you
  clip('qy_wait', [800, 800], { loop: true, fast: 0.2 }, [mix(V7.stand[0], { l: 0 }), mix(V7.stand[1], { l: 0 })], [mine(mix(P7.stand[0], { a: [-3, 9.4], l: 0, in: 2, s: 205 })), mine(mix(P7.stand[1], { a: [-3, 9.2], l: 0, in: 2, s: 205, r: -8 }))]);
  clip('qy_duck', [150, 150], { loop: true, fast: 0.12 }, null, [mine({ h: [-2, 7], n: [4, 14.4], b: -1.8, f: [6, 0], g: [-6, 0], a: [3, 7], o: [7, 9], of: 1, r: 4 }), mine({ h: [-1, 7.4], n: [5, 15], b: -1.8, f: [-4, 0], g: [5, 1], a: [1, 7], o: [8, 10], of: 1, r: 8 })]);
  clip('qy_kick', [200, 150, 60, 300], { contact: 2, snap: [0.4, 0.4, 0, 0], fast: 0.05 }, null, [mine({ h: [-1, 11], n: [-1, 20], f: [4, 0], g: [-4, 0], a: [-3, 10], o: [4, 12], of: 1, r: -14 }), mine({ h: [-2, 11.4], n: [-3.4, 20], b: 0.8, f: [-6, 9], g: [-2, 0], a: [-7, 14], o: [6, 16], of: 1, r: -8 }), mine({ h: [-1, 11], n: [-4, 19.4], b: 1.4, f: [13, 13], g: [-3, 0], a: [-10, 14], o: [2, 17], of: 1, r: -4 }), mine({ h: [-1, 11], n: [-2, 19.8], b: 0.6, f: [8, 3], g: [-3, 0], a: [-6, 11], o: [3, 13], of: 1, r: -10 })]);
  clip('qy_back', [120, 500], { fast: 0.06 }, null, [mine({ h: [-3, 9], n: [-3, 17.4], b: 1, f: [9, 0], g: [-7, 0], a: [8, 24], e: 1, o: [6, 26], oe: 1, of: 1, fg: 1, r: 8 }), mine({ h: [-2, 10.4], n: [-1.6, 19], b: 0.2, f: [5, 0], g: [-5, 0], a: [7, 12], o: [8, 11], of: 1, fg: 1, r: -14 })]);

  // ================================================================ brush
  function hue() { return ST.k > 0.34 ? ST.hue : 0; }
  function fill(g, c, x, y, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, M.max(0.5, M.round(w * 2) / 2), M.max(0.5, M.round(q * 2) / 2)); }
  function seg(g, c, x0, y0, x1, y1, w, w1) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i, u, q; for (i = 0; i <= n; i++) { u = i / n; q = w1 === undefined ? w : w + (w1 - w) * u; fill(g, c, x0 + (x1 - x0) * u - q / 2, y0 + (y1 - y0) * u - q / 2, q, q); } }
  // one flat colour, rows a little too high: no gap between them however near the camera is
  function flat(g, c, x, y, w, q, a, rough) { var C = M.cos(a), s = M.sin(a), W = w / 2, Q = q / 2, X = [-W * C + Q * s, W * C + Q * s, W * C - Q * s, -W * C - Q * s], Y = [-W * s - Q * C, W * s - Q * C, W * s + Q * C, -W * s + Q * C], lo = M.floor(M.min(Y[0], Y[1], Y[2], Y[3])), hi = M.ceil(M.max(Y[0], Y[1], Y[2], Y[3])), r, i, j, l, n, e, u; g.fillStyle = R.Pal.hex[c] || c; for (r = lo; r < hi; r++) { l = 1e9; n = -1e9; for (i = 0; i < 4; i++) { j = (i + 1) & 3; e = Y[j] - Y[i]; if (M.abs(e) < 1e-4) continue; u = (r + 0.5 - Y[i]) / e; if (u < 0 || u > 1) continue; u = X[i] + (X[j] - X[i]) * u; if (u < l) l = u; if (u > n) n = u; } if (rough) { l -= 2 * h(r - lo >> 1, rough, 251); n += 2 * h(r - lo >> 1, rough, 252); } if (n > l) g.fillRect(M.round(x + l), M.round(y) + r, M.round(n - l), R.Pal.hex[c] ? 1.6 : 1); } }
  // a stone that somebody has to do with: pale on a pale wall, so a broad black edge lies round it, broadest below
  // the last flat(): a breath of another colour. The lens (lens7.js, FS: fix.z) takes a pixel that equals the picture behind it for that picture and moves it when the camera is near: black holes in a pale stone
  function block(g, x, y, w, q, a, seed) { var u = hue(); flat(g, INK, x, y + 1, w + 3, q + (q < 16 ? 3 : 6), a || 0, seed || 1); if (q > 9) flat(g, ST.HUES[u][5], x, y - 1, w - 6, q - 6, a || 0); F.quarry.block(g, ST.HUES[u], x, y, w, q, a || 0, seed || 1, u); flat(g, 'rgba(210,40,210,0.018)', x, y + 1, w + 4, q + 7, a || 0); }
  function rig(a) { return G.stateOf(a); }
  function pt(a, i) { var s = rig(a); return { x: a.x + (a.flip ? -1 : 1) * s.P[i], y: a.y - s.P[i + 1] }; }      // 11 the sword hand, 16 the other, 2 the neck, 0 the hip, 5 7 the feet
  // a pick: x y the end of the shaft, a the way to its head
  function pick(g, x, y, a, len) { var c = M.cos(a), s = M.sin(a), X, Y, i, b = PR.bone; len = len || 34; X = x + c * len; Y = y + s * len; seg(g, INK, x, y, X, Y, 4); seg(g, b[4], x, y, X, Y, 1.6); for (i = -1; i < 2; i += 2) { seg(g, INK, X, Y, X - s * 7 * i - c * 1.5, Y + c * 7 * i - s * 1.5, 5, 4); seg(g, INK, X - s * 7 * i - c * 1.5, Y + c * 7 * i - s * 1.5, X - s * 15 * i - c * 6, Y + c * 15 * i - s * 6, 4, 1); seg(g, PR.steel[4], X - s * 3 * i + c, Y + c * 3 * i + s, X - s * 11 * i - c * 2.6, Y + c * 11 * i - s * 2.6, 1); } }
  function shards(S, x, y, n, dir, v) { S.st.fx.burst('shard', x, y, n, { dir: dir === undefined ? -PI / 2 : dir, spread: 2.4, speed: v || 1.4, colors: [5, 6, 7, 8] }); }
  function thud(S, x, v) { var k = S.kit; k.ring(x, 0, 28 + 30 * v, 0.22, 0.3, 11, 4); k.puff(x - 10, -70 - 40 * v, true); k.puff(x + 10, 70 + 40 * v, true); k.shake(2 + 4 * v); k.kick(0, 3 + 5 * v); sfx('land', 0.6, 1); sfx('stone', 0.7 - 0.2 * v, 0.6 + 0.4 * v); }

  R.Quarry = { mix: mix, clip: clip, mine: mine, his: his, fill: fill, seg: seg, block: block, pt: pt, rig: rig, tw: tw, cl: cl, pick: pick, shards: shards, thud: thud, hue: hue, buzz: buzz, gear: gear };
  // what he carries. slab / pick: true he has it
  function gear(S, slab, pk) { S.o.noslab = slab ? 0 : 1; S.o.nopick = pk ? 0 : 1; }

  // ================================================================ the last stone
  function hang(S) {
    var st = S.st, q = S.qy; if (!q || q.o !== S.o || q.over) q = S.qy = { o: S.o, on: false, x: 0, y: -90, a: 0, front: false, stack: 0, wedge: null, pk: null, rag: 0, t: 0, w: 0, n: 0, crumbs: [], shake: 0 };
    function live() { return R.Scenes.nfight.stage === S && S.qy === q; }
    st.behind = function (g, ox, fy) { if (live()) { heapUp(q, g, ox, fy); if (!q.front) stone(q, g, ox, fy); } };
    st.front = function (g, ox, fy) { if (live()) { if (q.front) stone(q, g, ox, fy); front(S, q, g, ox, fy); } };
    st.each = function (dt) { if (!live()) return; q.t += dt; q.shake = M.max(0, q.shake - dt * 2); for (var i = q.crumbs.length - 1; i >= 0; i--) { var c = q.crumbs[i]; c.v += 300 * dt; c.y += c.v * dt; c.x += c.vx * dt; if (c.y > 0) q.crumbs.splice(i, 1); } if (q.each) q.each(dt); };
    return q;
  }
  function stone(q, g, ox, fy) { if (!q.on) return; block(g, q.x - ox + (q.shake > 0 ? M.sin(q.t * 70) * 1.2 * q.shake : 0), fy + q.y, W0, H0, q.a, 11); }
  function heapUp(q, g, ox, fy) { if (!q.stack) return; var x = q.sx - ox, s = q.stack; block(g, x - 3, fy - 6 * s, 27, 13 * s, 0.04, 21); block(g, x + 2, fy - 17 * s, 21, 12 * s, -0.07, 23); block(g, x - 1, fy - 28 * s, 17, 12 * s, 0.05, 25); }
  function front(S, q, g, ox, fy) {
    var i, c, w = q.wedge, x, y, u; for (i = 0; i < q.crumbs.length; i++) { c = q.crumbs[i]; fill(g, INK, c.x - ox, fy + c.y, c.s + 1, c.s + 0.5); fill(g, INK, c.x - ox + 1, fy + c.y - 3 - c.s, 0.5, 2.5); fill(g, PR.bone[4], c.x - ox, fy + c.y, c.s - 0.5, c.s - 1); }
    if (w) { x = w.x - ox; y = fy + w.y; c = M.cos(w.a); u = M.sin(w.a); for (i = 0; i < 17; i++) seg(g, INK, x + (i - 8) * c - (-3.6 + i * 0.05) * -u, y + (i - 8) * u - 3.6 * (1 - i / 22), x + (i - 8) * c, y + (i - 8) * u + 3.6 * (1 - i / 22), 1.5); seg(g, PR.steel[4], x - 7 * c + 2.6 * u, y - 7 * u - 2.6 * c, x + 5 * c + 1.4 * u, y + 5 * u - 1.4 * c, 1); }      // black iron, as long as a hand
    if (q.pk) pick(g, q.pk.x - ox, fy + q.pk.y, q.pk.a, 32);
    if (q.fist !== undefined) {      // a black glove out of a black sleeve, a rim of light on its upper edge, a bit of the scarf at the wrist
      x = q.hx - ox; y = fy - 5; u = q.fist; seg(g, INK, x - 15, y + 1, x - 2, y, 8, 7); for (i = -14; i < -3; i++) if (h(i, q.t * 6 | 0, 253) > 0.25) fill(g, PR.bone[3], x + i, y - 3.5 + (i & 3 ? 0 : 0.5), 1, 0.5); for (i = 0; i < 7; i++) fill(g, PR.cloth[i % 3 ? 4 : 3], x - 7 + i * 0.4, y - 4 + i * 1.3, 2.5, 1.5);
      seg(g, INK, x - 1, y, x + 3, y + 0.5 * u, 8, 7); for (i = 0; i < 4; i++) { c = i * 1.9 - 3; w = 3 + 6 * u; seg(g, INK, x + 3, y + c, x + 3 + w, y + c * (1 + 0.5 * u) + 2.6 * u, 2.6, 2); fill(g, PR.bone[4], x + 2.5 + w * 0.5, y + c * (1 + 0.3 * u) + 1.2 * u - 1, 1.5, 0.5); if (!i) for (w = 0; w < 6; w++) fill(g, PR.bone[4], x - 1 + w, y - 4.5 + (w > 3 ? 1 : 0), 1, 0.5); }
    }
    if (q.rag) for (i = 0; i < 26 * q.rag; i++) { u = i / 26; y = fy - 3 - 5 * M.sin(u * 2.4) - M.sin(q.t * 7 - u * 6) * 2.4 * u * (q.calm === undefined ? 1 : q.calm); fill(g, INK, q.rx - ox + i - 0.5, y - 3, 1.5, 6.5); fill(g, PR.cloth[(i + (q.calm ? 0 : q.t * 6 | 0)) % 5 ? 4 : 3], q.rx - ox + i, y - 2.5, 1, 5 - 2 * u); }      // the end of his scarf
  }
  function crumb(q, x, y, s) { q.crumbs.push({ x: x, y: y, v: 0, vx: (M.random() - 0.5) * 8, s: s || 2 }); if (q.crumbs.length > 40) q.crumbs.shift(); }
  function run(q, n) { for (var i = 0; i < n; i++) crumb(q, q.x + (M.random() - 0.5) * (W0 - 8), q.y + H0 / 2, M.random() < 0.3 ? 3 : 1.5); }
  // what still happens while the last words stand there: [seconds, what]
  function late(q, l) { var t = 0, n = 0; q.each = function (dt) { t += dt; while (n < l.length && t >= l[n][0]) l[n++][1](); }; }
  function under(S) { return pt(S.V, 11).y - 2 - H0 / 2; }                              // where the stone lies when it lies on his hands
  function cam(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 4; }
  function walk(S, a, x, sp, n) { var t = M.abs(x - a.x) / sp; S.kit.play(a, n || 'walk'); a.haste = sp / (a === S.P ? 40 : 50); a.flip = x < a.x; S.kit.go(a, x, t, S.kit.eLin); return t; }
  function* steps(t, n, p, v) { for (var i = 0; i < n; i++) { sfx('step', p + (i & 1) * 0.06, v || 0.6); yield t / n; } }
  function dye(deed, x, y, k, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', k, sec, 'out'); }
  function start(S) { var k = S.kit, q = hang(S), V = S.V; S.busy = true; S.pace = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; S.P.free = V.free = true; k.halt(S.P); H.ground(S.P, k); H.ground(V, k); V.hidden = false; V.haste = 1; gear(S, false, false); if (!q.on) { q.on = true; q.x = V.x - 16; q.sx = q.x - 34; q.stack = 1; k.play(V, 'qy_kn'); q.y = -45 - H0 / 2; q.wedge = { x: q.sx, y: -39, a: -0.08 }; } S.st.top = 'p'; return q; }

  F.on('quarry', {
    kneel: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, q = hang(S), x, t, i; gear(S, false, false); o.heap = 0; o.look = 0; o.tilt = 0; H.ground(V, k); H.ground(P, k); x = cl(V.x, 196, 214); q.on = false;
      k.play(V, 'rise', 0.5); V.flip = true; k.go(V, x, 0.4, k.eIO); k.play(P, 'walk'); P.flip = false; if (P.x > x - 68) { k.play(P, 'land', 0.4); k.go(P, x - 76, 0.36, k.eOut); } cam(S, 1, x - 26, 5); sfx('step', 0.5, 0.6); yield 0.36;
      // the wall is not quite empty. It lets go at one end
      sfx('crack', 0.45); sfx('tide', 0.5, 0.7); k.shake(3); q.x = x - 16; q.sx = x - 50; q.a = 0; q.y = -78; q.on = true; q.front = false; run(q, 9); tw(q, 'a', -0.16, 0.24, 'io'); tw(q, 'y', -73, 0.24, 'io'); o.quiet = 0; k.play(V, 'qy_up', 0.24, 0, 1); yield 0.3;
      k.play(V, 'qy_over', 0.12, 0, 0); q.stack = 0.01; tw(q, 'stack', 1, 0.16, 'out'); tw(q, 'y', -60, 0.16, 'in'); yield 0.15; thud(S, x, 0.8); sfx('resist', 0.5); k.hold(0.06); buzz([50]); q.wedge = { x: q.sx, y: -39, a: -0.08 }; shards(S, q.sx, -36, 8); tw(q, 'a', 0, 0.2, 'io'); k.play(V, 'qy_sag', 0.3); run(q, 8); yield 0.2;
      k.play(V, 'qy_kn'); sfx('land', 0.7, 0.7); sfx('stone', 0.5, 0.6); q.shake = 1; tw(q, 'y', -45 - H0 / 2, 0.12, 'in'); yield 0.3; q.each = function () { if (q.held) q.y += (under(S) - q.y) * 0.5; }; q.held = true;
      cam(S, 1.35, x - 28, 3); t = walk(S, P, x - 68, 36); P.flip = false; yield* steps(t, M.max(1, M.round(t / 0.3)), 0.6); P.flip = false; k.play(P, 'qy_wait'); yield 0.15; q.w = 0; q.n = 0;
    },
    // crumbs run, an arm gives and has it again, the wedge slides a finger's width, he looks at you, you look up
    wait: function (S, dt) {
      var q = S.qy, k = S.kit, V = S.V, P = S.P, a = [0.4, 1, 1.7, 2.5, 3.2, 3.9, 4.6]; if (!q || !q.held) return; q.w += dt; if (M.random() < dt * 5) run(q, 1); if (q.w < a[q.n]) return; q.n++;
      if (q.n === 1) { run(q, 5); sfx('tick', 0.7, 0.4); } else if (q.n === 2) { k.play(V, 'qy_kngive'); q.shake = 0.8; run(q, 7); sfx('stone', 0.45, 0.5); sfx('resist', 0.4, 0.4); k.shake(1); }
      else if (q.n === 3) { q.wedge.x -= 1; q.wedge.a -= 0.05; sfx('clank', 1.3, 0.35); crumb(q, q.sx - 6, -20, 3); } else if (q.n === 4) { k.play(V, 'qy_knsee'); sfx('step', 0.5, 0.3); } else if (q.n === 5) { crumb(q, P.x + 3, -58, 3); sfx('tick', 0.9, 0.5); k.play(P, 'qy_up', 0.4, 0, 1); }
      else if (q.n === 6) { k.play(V, 'qy_kn'); k.play(P, 'qy_wait'); run(q, 4); sfx('stone', 0.6, 0.3); } else { q.wedge.x += 1; q.wedge.a += 0.05; q.w = 0; q.n = 0; }
    },

    break: function* (S) {
      var k = S.kit, P = S.P, V = S.V, q = start(S), x = V.x, i, w = q.wedge; q.held = true; cam(S, 1.4, x - 30, 4); i = walk(S, P, q.sx - 30, 34); P.flip = false; yield* steps(i, M.max(1, M.round(i / 0.3)), 0.62); P.flip = false; k.play(V, 'qy_knsee');
      // twice with the heel, and it only slides
      for (i = 0; i < 2; i++) { k.cut(P, 'qy_kick', 0.26); yield 0.25; sfx('clank', 0.8 - i * 0.12); sfx('hit', 1.2, 0.4); k.spark(w.x - 8, w.y, 8, PI, 1.4, 130, 23, 22); tw(w, 'x', w.x + 4, 0.06); w.a += 0.12; q.shake = 1; run(q, 6); k.shake(1.4); buzz([20]); if (i) k.play(V, 'qy_kngive', 0.3, 0, 1); else dye('break', q.sx, -39, 0.09, 0.7); yield 0.34; }
      k.play(P, 'qy_wait', 0.2); k.play(V, 'qy_knsee', 0.2, 1, 1); sfx('silence', 1, 1); yield 0.42; k.cut(P, 'qy_kick', 0.2); yield 0.19; sfx('clang', 0.6); sfx('crack', 0.6); k.hold(0.06); k.shake(4); k.spark(w.x, w.y, 16, 0, 1.4, 220, 23, 22); shards(S, w.x, w.y, 8, 0); tw(w, 'x', x + 44, 0.42, 'out'); tw(w, 'a', 9, 0.42, 'lin'); tw(w, 'y', -3, 0.42, 'in'); tw(ST, 'k', 0.22, 0.8, 'out');
      // like a lid
      q.held = false; k.play(V, 'qy_lid', 2.5); sfx('stone', 0.32, 1); sfx('tide', 0.4, 0.6); tw(q, 'a', -0.2, 0.3, 'in'); tw(q, 'stack', 0.62, 0.3, 'in'); yield 0.3; k.play(P, 'qy_back'); k.go(P, q.sx - 26, 0.4, k.eOut); cam(S, 1.06, x - 12, 2); q.shake = 0.6; run(q, 8);
      tw(q, 'y', -H0 / 2 - 1, 2.0, 'io'); tw(q, 'a', 0, 2.0, 'io'); tw(q, 'stack', 0, 1.9, 'io'); tw(q, 'x', x - 8, 1.6, 'io'); for (i = 0; i < 7; i++) { run(q, 4); if (i % 2 === 0) sfx('stone', 0.42 - i * 0.02, 0.6); if (i === 2) { q.hx = x + 34; q.pk = { x: q.hx + 5, y: -1, a: -PI / 2 + 0.06 }; q.fist = 0; } k.shake(0.8); tw(ST, 'k', 0.22 + i * 0.05, 0.3, 'lin'); if (i === 4) q.front = true; yield 0.28; }
      V.hidden = true; thud(S, q.x, 0.4); sfx('lock', 0.4, 0.9); sfx('land', 0.4, 0.8); S.o.dust = 0.3; buzz([80]); tw(ST, 'k', 1, 1.3, 'out'); yield 0.6; k.play(P, 'qy_wait'); sfx('tick', 0.5, 0.5); tw(q.pk, 'a', -PI / 2 + 0.2, 0.16); yield 0.4; tw(q.pk, 'a', -PI / 2, 0.4, 'io'); cam(S, 1.2, x + 15, 1.4); yield 0.8;
      late(q, [[0.9, function () { tw(q.pk, 'a', -PI / 2 + 0.12, 0.3, 'io'); crumb(q, x + 20, -50, 2); }], [2.2, function () { tw(q.pk, 'a', -PI / 2 + 0.04, 0.4, 'io'); sfx('tick', 0.5, 0.4); }], [3.9, function () { tw(q, 'fist', 1, 0.6, 'io'); tw(q.pk, 'a', -PI / 2 + 0.3, 0.6, 'in'); }], [4.5, function () { tw(q.pk, 'a', -0.05, 0.34, 'in'); sfx('whoosh_f', 0.6, 0.3); }], [4.84, function () { sfx('clang', 0.7, 0.6); sfx('clank', 0.5, 0.6); k.shake(1.6); k.puff(q.pk.x + 28, 14, false); tw(q.pk, 'a', -0.16, 0.08, 'out'); }], [4.93, function () { tw(q.pk, 'a', -0.03, 0.1, 'in'); }]]); ST.set('break', 1);
    },

    letup: function* (S) {
      var k = S.kit, P = S.P, V = S.V, q = start(S), x = V.x, i, t, E = { a: 0 }, px = x + 25; q.held = true; yield* inside(S, q, 0.9); dye('letup', x - 16, -44, 0.09, 1.2); sfx('bell', 1.2, 0.3); yield 0.45;
      // one, two: up. Its far end finds the ground behind him
      k.play(V, 'qy_sag', 0.24); k.play(P, 'qy_sag', 0.24); q.held = false; tw(q, 'y', -38 - H0 / 2, 0.2, 'io'); run(q, 5); yield 0.24; sfx('resist', 0.6); sfx('yank', 0.5, 0.8); k.play(V, 'qy_over'); k.play(P, 'qy_over'); tw(q, 'y', -47 - H0 / 2, 0.24, 'out'); k.shake(1.4); yield 0.3;
      px = x - 62; E.a = 0; q.wedge = null; q.stack = 0; shards(S, q.sx, -8, 14); cam(S, 1, x - 34, 4); V.flip = P.flip = true; S.st.top = 'p'; tw(q, 'x', px + (W0 / 2) * M.cos(0.62) - (H0 / 2) * M.sin(0.62), 0.24, 'in'); tw(q, 'y', -(W0 / 2) * M.sin(0.62) - (H0 / 2) * M.cos(0.62), 0.24, 'in'); tw(q, 'a', -0.62, 0.24, 'in');
      k.play(V, 'qy_push'); k.play(P, 'qy_push'); k.go(V, px + 84, 0.24); k.go(P, px + 48, 0.24); yield 0.24; thud(S, px, 0.6); run(q, 6); E.a = 0.62;      // it slips off the little heap on your side, and he keeps his end up. You left, he right, as before
      function set() { var a = E.a, c = M.cos(a), s = M.sin(a); q.a = -a; q.x = px + (W0 / 2) * c - (H0 / 2) * s; q.y = -(W0 / 2) * s - (H0 / 2) * c; k.halt(P); k.halt(V); P.x = P.px = px + 14 + 24 * c / s; V.x = V.px = px + 47 + 26 * c / s; }
      q.each = set; for (i = 0; i < 3; i++) { sfx('shove', 0.6 + i * 0.1, 0.8); sfx('stone', 0.4 + i * 0.05, 0.9); tw(E, 'a', [0.86, 1.12, 1.4][i], 0.3, 'io'); tw(ST, 'k', 0.16 + i * 0.07, 0.4, 'out'); k.shake(1.2); P.t = V.t = 0; yield 0.3; run(q, 3); if (i < 2) { tw(E, 'a', E.a - 0.05, 0.1); yield 0.14; } }      // and it slips back a little each time
      tw(E, 'a', PI / 2 + 0.05, 0.36, 'in'); yield 0.36; thud(S, px - 12, 0.9); sfx('big_bell', 0.5, 0.35); buzz([60]); tw(E, 'a', PI / 2, 0.12); S.o.pressT = 0; S.o.shiver = 0.6; F.quarry.crumbs(S, px - 10, 9); k.play(P, 'qy_wait'); k.play(V, 'qy_wait'); yield 0.3; q.each = null; sfx('silence', 1, 0.8); tw(ST, 'k', 0.5, 1.6, 'out');      // it stands. The wall lies on it, and is quiet
      cam(S, 1.1, px - 8, 2); k.play(V, 'qy_up', 0.5, 0, 1); k.play(P, 'qy_up', 0.5, 0, 1); yield 0.5; q.front = false; t = walk(S, P, px - H0 - 11, 76); yield 0.26; V.flip = false; k.play(V, 'qy_sit'); k.go(V, px + 17, 0.3); yield 0.3; sfx('land', 0.7, 0.5); k.puff(V.x, 20, false); yield* steps(M.max(0.1, t - 0.56), 1, 0.8, 0.5); P.flip = true; k.play(P, 'qy_sit'); sfx('land', 1, 0.4); k.puff(P.x, -14, false); tw(ST, 'k', 1, 1.4, 'out'); sfx('bell', 0.9, 0.35);      // you go round it to your side
      cam(S, 1.4, px - 10, 1.5); for (i = 0; i < 2; i++) { yield 0.5; crumb(q, px - 4 - i * 9, -74, 2); if (i === 1) sfx('tick', 1, 0.4); } ST.set('letup', 1);
      late(q, [[0.9, function () { crumb(q, V.x + 15, -88, 3); }], [1.4, function () { sfx('tick', 0.8, 0.7); k.puff(V.x + 15, 8, false, -16); k.play(V, 'qy_knee'); }], [3.3, function () { k.play(P, 'qy_glance'); }], [4.1, function () { sfx('bell', 1.35, 0.2); }]]);      // one crumb, on his knee. He looks at it, then round the stone at you; and you at him
    },

    betray: function* (S) {
      var k = S.kit, P = S.P, V = S.V, q = start(S), x = V.x, i; q.held = true; yield* inside(S, q, 0.9); dye('letup', x - 16, -44, 0.09, 1); sfx('bell', 1.1, 0.3); yield 0.4;
      // it is yours now. He looks at his empty hands, and bows
      q.held = false; q.each = function () { q.y += (pt(P, 11).y - 2 - H0 / 2 - q.y) * 0.3; }; k.play(P, 'qy_sag'); k.play(V, 'qy_free', 2.3); sfx('resist', 0.5, 0.6); run(q, 6); k.shake(1); cam(S, 1.5, x - 16, 2.4); yield 0.5; sfx('step', 0.5, 0.4); k.play(P, 'qy_over'); yield 0.75; sfx('tick', 1.1, 0.4); yield 0.75; q.shake = 0.5; run(q, 3); yield 0.45;
      sfx('silence', 1, 1); ST.set('', 0); ST.k = 0; k.play(P, 'qy_back', 0.4); q.each = null; dye('betray', x - 24, -30, 0.1, 0.5); sfx('lie', 0.6, 0.6); k.go(P, q.sx - 26, 0.26, k.eOut); k.play(V, 'qy_free', 0, 2, 3); V.haste = 2; cam(S, 1.15, x - 20, 7); yield 0.13;      // his head comes up
      tw(q, 'y', -H0 / 2, 0.15, 'in'); tw(q, 'x', x - 6, 0.15); tw(q, 'stack', 0, 0.12, 'in'); q.wedge = null; yield 0.09; q.front = true; yield 0.06; V.hidden = true; q.a = 0.03; thud(S, q.x, 1); k.hold(0.1); S.o.dust = 0.85; sfx('door_burst', 0.4); sfx('big_bell', 0.35, 0.5); buzz([90]); shards(S, x, -4, 20); tw(ST, 'k', 0.5, 0.6, 'out'); q.rag = 0.01; q.rx = q.x + W0 / 2 - 2; tw(q, 'rag', 1, 0.4); yield 0.9;
      tw(ST, 'k', 1, 1.2, 'out'); k.play(P, 'qy_wait'); yield 0.7; sfx('tick', 0.5, 0.5); crumb(q, q.x, -58, 3); yield 0.5; P.flip = true; i = walk(S, P, P.x - 14, 22); cam(S, 1.02, x - 28, 1.4); yield* steps(i, 2, 0.55, 0.5); k.play(P, 'qy_wait'); yield 0.3; q.calm = 1;
      late(q, [[1.2, function () { tw(q, 'calm', 0.5, 0.8, 'io'); }], [2.4, function () { tw(q, 'calm', 0, 1.2, 'io'); }], [3.9, function () { sfx('tick', 0.5, 0.5); crumb(q, q.x + 20, -58, 3); }], [4.4, function () { P.flip = false; k.play(P, 'qy_wait'); }]]);      // the end of the scarf moves, less, and not any more. Then you look round
      ST.set('betray', 1);
    }
  });
  // the same for the two of them that need it: you go in under it, beside him, and put up your hands
  function* inside(S, q, sec) { var k = S.kit, P = S.P, V = S.V, x = V.x, t; cam(S, 1.45, x - 20, 3); t = walk(S, P, q.sx - 14, 40); yield* steps(t, M.max(1, M.round(t / 0.3)), 0.62); S.st.top = 'p'; P.flip = false; k.play(V, 'qy_knsee'); k.play(P, 'qy_duck'); t = 0.6; k.go(P, x - 33, t, k.eLin); yield* steps(t, 2, 0.8, 0.5); P.flip = false; k.play(P, 'qy_sag', 0.3); yield 0.26; sfx('land', 1.3, 0.4); q.shake = 0.6; run(q, 4); k.play(V, 'qy_kn'); yield 0.1; }
})(globalThis.RIVAL = globalThis.RIVAL || {});
