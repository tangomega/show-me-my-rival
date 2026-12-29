// SHOW ME MY RIVAL 2.0 - the Icehouse: he hangs on the rim, half in the water, and you do one of three things. See _fort.js (R.Fort.on). Shared drawings: R.IceY (ice_yours.js).
//   kneel    black water, nothing. Then the saw comes up and bites into the ice, and he drags himself on to it, as far as the hip
//   break    red.    you stamp the crack that is already there. The piece he holds on to comes off, and floats away with him. He is not even pushed
//   letup    gold.   you lie down flat and give him your sword, the hilt first. He takes it, and it could go two ways. Then he pushes one of his two skates over to you
//   betray   violet. the same rescue. You stand on the far side of a line that you know, and hold out your hand. He comes. The lid turns under him and lies still again; the end of his scarf is caught in it
// S.id: what is drawn for these scenes. e = S.ic.e is the side of you he hangs on (1 right), X = S.ic.x where the ice ends there.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.kit) return;
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, K = R.Grit.kit, fill = K.fill, ST = R.Grit.stain, P7 = R.Pal.R7, INK = P7.night[0], G7 = R.Rig7, s = H.sfx, Y = null;
  function tw(o, k, v, t, e) { return R.Engine.tween(o, k, v, t, e); }
  function cam(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 3; }
  function level(S, x) { var I = R.IceRoom; if (I && I.X) S.o.at = [(x - I.X([0, 0])) / I.STEP, 0]; }      // the floe leans about the place where they are now, so that both have ice under them
  function dye(deed, x, y, k, t) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', k, t, 'out'); }
  function spread(k, t, e) { tw(ST, 'k', k, t, e || 'io'); }
  function tone() { return K.HUES[ST.k > 0.6 ? ST.hue : 0]; }
  function clip(n, dur, o, his, yours) { o.quiet = true; G7.clip(n, dur, o); G7.POSE.rival[n] = his || G7.POSE.rival.stand.slice(0, 1); G7.POSE.player[n] = yours || G7.POSE.player.stand.slice(0, 1); }
  function V0(q) { var p = { h: [-0.4, 16.4], n: [0, 28.4], b: 0.2, f: [3, 0], g: [-3.4, 0], a: [2.6, 11.6], l: 0, o: [-3.4, 11.8], of: 1, r: 0 }, k; for (k in q) p[k] = q[k]; return p; }
  function P0(q) { var p = { h: [0, 11.2], n: [0.4, 20.4], f: [3, 0], g: [-3, 0], a: [2.8, 8.4], l: 0, in: 2, s: 205, o: [-3, 8.6], of: 1, r: 0 }, k; for (k in q) p[k] = q[k]; return p; }

  // ================================================================ bodies. His feet are at the bottom of the water: what is under the line is cut off (sink)
  var HG = { h: [-7, -3], n: [0, 7.4], b: -1.6, f: [-9, -16], g: [-13, -15], a: [12, 1.4], l: 0, o: [9, 1.4], of: 1, oe: 1, fg: 1 };
  function hg(q) { var p = {}, k; for (k in HG) p[k] = HG[k]; for (k in q) p[k] = q[k]; return p; }
  clip('ic_hang', [900, 800], { loop: true, fast: 0.16 }, [hg({ r: -26 }), hg({ r: -34, n: [0, 6.6] })]);
  clip('ic_haul', [160, 260, 200], { fast: 0.08 }, [hg({ n: [-4, 1], a: [8, 16], e: 1, o: [6, 0], r: 0 }), hg({ n: [-1, 3], a: [14, 1.4], o: [10, 1.4], r: 6 }), hg({ r: -16 })]);
  clip('ic_look', [320, 900, 900], { loop: true, loopFrom: 1, fast: 0.14 }, [hg({ n: [0, 7.6], r: -10 }), hg({ n: [0.4, 8.6], r: 14 }), hg({ n: [0.4, 8.4], r: 17 })]);
  clip('ic_ask', [260, 900, 900], { loop: true, loopFrom: 1, fast: 0.14 }, [hg({ n: [1, 8.6], o: [11, 8], r: 6 }), hg({ n: [2, 8.8], o: [18, 13], r: 14 }), hg({ n: [2, 8.6], o: [18.4, 12.4], r: 16 })]);
  clip('ic_take', [240, 200, 500], { fast: 0.1 }, [hg({ n: [1, 8.6], a: [13, 6], r: 0 }), hg({ n: [2.4, 8], a: [17, 3], o: [15, 2.6], r: -14 }), hg({ n: [2.4, 8.2], a: [16.6, 3], o: [14.6, 2.6], r: 4 })]);
  // out of it: on his belly; on his hands; sitting with one leg drawn up, busy with a strap; sitting
  clip('ic_out', [300, 300], { loop: true, fast: 0.12 }, [V0({ h: [-6, 4], n: [6, 7], b: -1.6, f: [-17, 0], g: [-14, 1], a: [16, 2], o: [14, 2], r: -10 }), V0({ h: [-6, 4.2], n: [5.6, 7.6], b: -1.8, f: [-17, 0], g: [-14, 1], a: [16, 2], o: [14, 2], r: -4 })]);
  clip('ic_lies', [1000, 1000], { loop: true, fast: 0.16 }, [V0({ h: [-3, 3], n: [-14, 3.6], b: -0.4, f: [12, 0], g: [8, 8], k: [1, 1], a: [-10, 1], o: [-6, 7], r: 80 }), V0({ h: [-3, 3], n: [-14, 4], b: -0.9, f: [12, 0], g: [8, 8], k: [1, 1], a: [-10, 1], o: [-6, 7.8], r: 80 })], [P0({ h: [-2, 2.4], n: [-12, 2.8], b: -0.4, f: [9, 0], g: [6, 5.4], k: [1, 1], a: [-8, 0.8], o: [-6, 5], r: 80 }), P0({ h: [-2, 2.4], n: [-12, 3.2], b: -0.9, f: [9, 0], g: [6, 5.4], k: [1, 1], a: [-8, 0.8], o: [-6, 5.8], r: 80 })]);
  clip('ic_strap', [200, 200], { loop: true, fast: 0.1 }, [V0({ h: [-5, 3.4], n: [-1, 15.6], b: -2, f: [10, 0], g: [5, 0], k: [1, 1], a: [10, 3.4], o: [8, 4], r: -44 }), V0({ h: [-5, 3.4], n: [-0.6, 15.2], b: -2.2, f: [10, 0], g: [5, 0], k: [1, 1], a: [11, 2.4], o: [8, 3], r: -46 })]);
  clip('ic_push', [160, 160, 900], { contact: 1, fast: 0.08, snap: [0.4, 0, 0] }, [V0({ h: [-5, 3.4], n: [-2, 15.6], b: -1.6, f: [10, 0], g: [5, 0], k: [1, 1], a: [6, 2], o: [2, 6], r: -30 }), V0({ h: [-4, 3.4], n: [2, 14.6], b: -2, f: [9, 0], g: [4, 0], k: [1, 1], a: [17, 2], o: [-2, 4], r: -12 }), V0({ h: [-5, 3.4], n: [-2, 16.4], b: -1.2, f: [10, 0], g: [5, 0], k: [1, 1], a: [8, 6], o: [-6, 3], r: 6 })]);
  clip('ic_sits', [260, 900, 900], { loop: true, loopFrom: 1, fast: 0.16 }, null, [P0({ h: [-3, 3], n: [-6, 11], b: -0.6, f: [7, 0], g: [3, 0], k: [1, 1], a: [-10, 2], o: [-6, 2], r: 20 }), P0({ h: [-3, 2.6], n: [-3.4, 11.6], b: -0.8, f: [7, 0], g: [3, 0], k: [1, 1], a: [6, 3], o: [8, 5], r: 0 }), P0({ h: [-3, 2.6], n: [-3.4, 11.3], b: -1, f: [7, 0], g: [3, 0], k: [1, 1], a: [6, 3], o: [8, 5], r: 3 })]);
  // you: flat, the sword held out by its blade; and all of you going back with it
  clip('ic_offer', [400, 700, 700], { loop: true, loopFrom: 1, fast: 0.14 }, null, [P0({ h: [-7, 4], n: [2, 9], b: -1, f: [-13, 0], g: [-16, 0], a: [8, 6], in: 1, o: [9, 4], r: 0 }), P0({ h: [-6, 3], n: [5, 5.4], b: -1, f: [-16, 0], g: [-13, 1], a: [14, 2.4], in: 1, o: [11, 2], r: 14 }), P0({ h: [-6, 3], n: [5, 5.8], b: -1.2, f: [-16, 0], g: [-13, 1], a: [14, 2.4], in: 1, o: [11, 2], r: 12 })]);
  // your open hand, held out low. Both his arms out a little, like a child on ice: he glides to it
  clip('ic_come', [400, 900, 900], { loop: true, loopFrom: 1, fast: 0.16 }, null, [P0({ o: [6, 12] }), P0({ n: [1.2, 20], o: [13, 14], fg: 1, oe: 1, r: -2 }), P0({ n: [1.2, 20.2], o: [13, 14.6], fg: 1, oe: 1, r: 2 })]);
  clip('ic_trusts', [600, 600], { loop: true, fast: 0.2 }, [V0({ h: [0, 15], n: [2, 26.4], b: -0.6, f: [4, 0], g: [-4, 0], a: [9, 15], e: 1, o: [-9, 16], oe: 1, fg: 1, r: 2 }), V0({ h: [0, 14.8], n: [1.4, 26.4], b: -0.4, f: [4, 0], g: [-4, 0], a: [9.4, 17], e: 1, o: [-9.4, 14.6], oe: 1, fg: 1, r: 6 })]);
  clip('ic_seesit', [240, 420, 260, 1200], { fast: 0.12 }, [V0({ h: [0, 15], n: [3, 25.4], b: -1.2, a: [8, 14], o: [-7, 14], fg: 1, r: -40 }), V0({ h: [0, 15], n: [3.2, 25], b: -1.4, a: [8, 13], o: [-7, 13], fg: 1, r: -48 }), V0({ h: [0, 15.6], n: [1, 27], b: -0.2, a: [6, 12], o: [-5, 12], r: 0 }), V0({ h: [0, 15.8], n: [0.4, 27.6], a: [4, 12], o: [-4, 12], r: 5 })]);
  clip('ic_done', [500, 1200], { fast: 0.16 }, null, [P0({ o: [8, 9], r: -14 }), P0({ r: -26, n: [1, 20] })]);

  // ================================================================ the scene's own drawings, under and over the bodies
  function begin(S) {
    var k = S.kit, st = S.st, q; Y = R.IceY; q = Y.state(S); S.busy = true; S.over = 'p'; st.breathe(false); st.anchor = null; S.P.free = S.V.free = true; k.halt(S.P); k.halt(S.V); S.fx = { back: [], front: [], hook: null }; if (!q.b0) q.b0 = true; S.o.calm = 1; S.o.edge = null; q.own = true;
    st.behind = function (g, ox, fy) { if (R.Scenes.nfight.stage !== S) return; Y.back(S, g, ox, fy); for (var i = 0; i < S.fx.back.length; i++) S.fx.back[i](g, ox, fy, st.clock); }; st.front = function (g, ox, fy) { if (R.Scenes.nfight.stage !== S) return; for (var i = 0; i < S.fx.front.length; i++) S.fx.front[i](g, ox, fy, st.clock); };
    S.fx.front.push(function (g, ox, fy, t) { if (q.line !== undefined && q.line !== null) lap(g, q.line - ox, fy, t, q); }); return q;
  }
  // the water round his body: two torn strokes that never lie still
  function lap(g, x, fy, t, q) { var i, m = tone(), w; for (i = 0; i < 4; i++) { w = 9 + i * 5 + 3 * M.sin(t * 2.2 + i); fill(g, i & 1 ? m[4] : m[6], x - w - (i & 1) * 3, fy + 1 + i * 2, 5 + i * 2, 1); fill(g, i & 1 ? m[4] : m[6], x + w - 5, fy + 1 + i * 2, 5 + i * 2, 1); } }
  function* glide(S, a, x, t, n) { S.kit.play(a, n || 'ic_ride'); a.flip = n && a === S.P && n === 'ic_belly' ? a.flip : x < a.x; S.kit.go(a, x, t, S.kit.eIO); s('draw', 0.5, 0.25); yield t; }
  function drip(S, x, v) { s('plash', 1.3 + M.random() * 0.4, v || 0.5); S.kit.ring(x, 2, 18, 0.26, 0.7, P7.bone[4], 1); }

  // the rescue, the same in letup and in betray: until he lies on the ice. Q.sw: 1 while the sword is held out
  function* rescue(S, q) {
    var k = S.kit, P = S.P, V = S.V, e = q.e, X = q.x, Q = { on: 0, x: 0 }, i, p;
    P.flip = e < 0; k.play(P, 'crouchland', 0.36, 0, 3); s('step', 0.6, 0.5); cam(S, 1.4, X - e * 14, 3); yield 0.34; k.play(P, 'ic_belly'); k.go(P, X - e * 50, 0.7, k.eIO); for (i = 0; i < 3; i++) { s('draw', 0.45 + i * 0.05, 0.3); if (i === 1) s('crack', 1.7, 0.25); yield 0.24; }      // on your belly: the ice must not notice you
    k.play(P, 'ic_offer', 0.4, 0, 1); S.fx.front.push(function (g, ox, fy) { if (!Q.on) return; p = Y.hand(P, 11); Y.sword(g, p.x - ox + e * 25, fy + p.y + 1, e > 0 ? PI : 0, 25); }); Q.on = 1; s('draw', 0.9, 0.6); yield 0.2; k.play(V, 'ic_look'); yield 0.55;      // the hilt lies before him
    s('silence', 1, 0.8); k.play(V, 'ic_take', 0.5, 0, 2); k.go(V, V.x - e * 3, 0.3); yield 0.34; s('lock', 0.8, 0.8); k.hold(0.05); dye('letup', X - e * 6, -4, 0.07, 0.7); s('bell', 1.1, 0.4); yield 0.36;
    for (i = 0; i < 3; i++) { s('yank', 0.5 + i * 0.1, 0.5); k.go(P, P.x - e * 13, 0.2, k.eOut); k.go(V, V.x - e * (13 + (i === 2 ? 3 : 0)), 0.2, k.eOut); k.lift(V, [3, 1, 0][i], 0.18); Y.chips(S, P.x - e * 10, 4, -e); Y.splash(S, X + e * 4, 0.15); if (i === 1) { V.sink = false; k.play(V, 'ic_out'); q.line = null; s('water_rise', 1.2, 0.5); } yield 0.3; }
    V.y = 0; V.airborne = false; V.sink = false; Q.on = 0; k.go(P, P.x - e * 14, 0.6, k.eOut); k.go(V, V.x - e * 14, 0.6, k.eOut); cam(S, 1.35, V.x - e * 40, 3); return Q;
  }

  F.on('ice', {
    kneel: function* (S) {
      var q, k = S.kit, P = S.P, V = S.V, e, X, i; k.reset(); q = begin(S); ST.set('', 0); if (!q.wet) { q.e = V.x >= P.x ? 1 : -1; q.x = R.IceRoom.rim(S.o, q.e); } e = q.e; X = q.x; P.y = 0; P.airborne = false; V.hidden = true; V.sink = true; V.trail = P.trail = 0;
      cam(S, 1.1, X - e * 20, 3); if (M.abs(P.x - (X - e * 58)) > 5) yield* glide(S, P, X - e * 58, 0.6); k.play(P, 'stand'); P.flip = e < 0; s('silence', 1, 1); q.line = X + e * 14; yield 0.4; drip(S, X + e * 14, 0.5); yield 0.5;      // nothing. Rings
      cam(S, 1.35, X - e * 18, 3); V.x = V.px = X + e * 5; V.flip = e > 0; V.y = 34; V.hidden = false; k.play(V, 'ic_haul', 0.4, 0, 1); k.lift(V, 8, 0.24, k.eOut); s('splash', 0.9, 0.8); Y.splash(S, X + e * 10, 0.4); yield 0.24; s('stone', 0.8, 1); s('crack', 1.2, 0.6); Y.chips(S, X - e * 3, 10, -e); k.shake(2.5); yield 0.3;
      k.lift(V, 15, 0.36, k.eIn); s('draw', 0.6, 0.5); yield 0.38; k.play(V, 'ic_haul', 0.3, 0, 2); k.lift(V, 1, 0.26, k.eOut); s('stone', 0.65, 1); Y.chips(S, X - e * 5, 8, -e); k.shake(2); yield 0.34; k.play(V, 'ic_hang'); k.lift(V, 2, 0.3); s('plash', 0.6, 0.7); yield 0.4; k.halt(V); V.airborne = false; V.y = 2; q.slip = 0;      // to the hip. Further he cannot
    },
    wait: function (S, dt) { var q = S.ic, V = S.V; if (!q) return; V.sink = true; V.y = 2 + M.sin(S.st.clock * 1.7) * 1.1; q.lt = (q.lt || 0) + dt; if (q.lt > 2.4) { q.lt = 0; drip(S, V.x + q.e * 6, 0.35); } },

    // ================================================================ BREAK: red
    break: function* (S) {
      var q = begin(S), k = S.kit, P = S.P, V = S.V, e = q.e, X = q.x, C = X - e * 34, z = { d: 0, a: 0, k: 0, y: 0, on: 0, r: 0 }, i, x0 = V.x, old = q.open.length;
      P.flip = e < 0; V.sink = true; cam(S, 1.45, X - e * 24, 3); k.play(V, 'ic_look');
      S.fx.back.push(function (g, ox, fy) {                             // the crack; then the piece itself, and black water where it was
        var j, y, m = K.HUES[ST.k > 0 && ST.k * 520 > z.d + 16 ? ST.hue : 0], w, a, b, p, t; if (!z.on) { for (y = -40; y < 46; y += 2) if ((y + 40) / 86 < z.k) { a = C - ox + (K.h((y + 40) >> 3, 5, 53) - 0.5) * 12 - y * 0.12 * e; if (y === -40) b = a; w = 1.6 + 1.8 * K.h(y + 40 >> 2, 2, 71); fill(g, INK, M.min(a, b), fy + y, M.abs(a - b) + w, 2); b = a; } return; }
        t = z.d * e; a = []; b = []; for (j = 0; j <= 8; j++) { y = -34 + j * 9; a.push([C + e * 3 + (K.h((y + 70) >> 3, 5, 53) - 0.5) * 12 - y * 0.12 * e, y]); b.unshift([X + e * (4 + 5 * K.h(j, 4, 72)) - (j < 2 || j > 6 ? e * 9 : 0) - y * 0.1 * e, y * 0.9]); }
        p = a.concat(b).map(function (n) { var u = n[0] - C; return [n[0] - ox + t, fy + n[1] + z.y + u * e * z.a]; }); Y.shape(g, INK, p.map(function (n) { return [n[0], n[1] + 13]; }), 3); Y.shape(g, m[3], p.map(function (n) { return [n[0], n[1] + 11]; }), 4); Y.shape(g, m[1], p.map(function (n) { return [n[0], n[1] + 5]; }), 6); Y.shape(g, INK, p.map(function (n) { return [n[0], n[1] + 1]; }), 7); Y.shape(g, m[6], p, 5);
        for (j = 0; j < 4; j++) fill(g, m[j & 1 ? 2 : 4], C - ox + t + e * (9 + j * 3), fy - 18 + j * 11 + z.y, 7, 1); for (j = 0; j < 5; j++) fill(g, m[j & 1 ? 3 : 5], C - ox + e * (6 + K.h(j, 1, 73) * M.max(4, z.d - 8)), fy - 26 + j * 14, 4 + 5 * K.h(j, R.Grit.beat() % 3, 74), 1);
      });
      yield* glide(S, P, C - e * 17, 0.6); k.play(P, 'stand'); P.flip = e < 0; tw(z, 'k', 0.62, 0.4); s('crack', 1.5, 0.4); yield 0.5; k.play(P, 'ic_done', 0.3, 0, 1); yield 0.5;      // it is there already. You both look at it
      s('silence', 1, 1); k.play(V, 'ic_ask'); s('plash', 0.8, 0.4); yield 0.75;                                   // he holds up his hand
      k.play(P, 'axe', 0.42, 0, 1); yield 0.42; k.play(P, 'axe', 0.14, 2, 3); yield 0.05; s('final_blow', 0.6, 0.6); Y.song(0.5, 1); k.shake(6); k.kick(0, 9); Y.chips(S, C, 26, 0); k.hold(0.12); z.k = 1; dye('break', C - e * 8, 0, 0.045, 0.5); yield 0.4;
      z.on = 1; q.open.push({ x: C, e: e }); q.line = null; k.play(P, 'stand'); s('stone', 0.35, 1); s('tide', 0.5, 0.8); tw(z, 'd', 26, 1.1, 'io'); S.fx.hook = 1; q.line = x0; for (i = 0; i < 22; i++) { V.x = V.px = x0 + e * z.d; q.line = V.x; if (i === 5) k.play(V, 'ic_ask'); if (i % 7 === 0) s('water_rise', 0.6, 0.35); yield 0.05; }      // black water, as wide as a step. As wide as an arm
      cam(S, 1, C + e * 38, 1.4); spread(0.2, 2.8, 'in'); tw(z, 'd', 66, 3, 'out'); tw(z, 'a', 0.16, 3, 'in'); s('string', 0.4, 0.5); for (i = 0; i < 44; i++) { V.x = V.px = x0 + e * z.d; V.y = 2 + z.a * 40; q.line = V.x; if (i === 16) k.play(V, 'ic_look'); if (i === 24) { k.play(P, 'turnaway'); s('step', 0.5, 0.4); } if (i % 14 === 0) { s('draw', 0.35, 0.25); s('plash', 0.7, 0.3); } yield 0.05; }
      k.play(V, 'ic_hang'); s('big_bell', 0.3, 0.9); s('final_blow', 0.4, 0.5); spread(1, 1.4, 'out'); tw(z, 'a', 0.5, 1.4, 'in'); k.lift(V, 44, 1.5, k.eIn); z.sc = 0; S.fx.front.push(function (g, ox, fy, t) { if (z.sc > 0) ribbon(g, V.x - ox, fy + 4 + z.sy, e, 30 * (1 - z.sl), t, 1); }); z.sy = 0; z.sl = 0; yield 0.8; z.sc = 1; yield 0.6; V.hidden = true; q.line = null; drip(S, V.x, 0.6); ST.set('break', 1); tw(z, 'sl', 0.94, 6, 'in'); k.play(P, 'walk'); k.go(P, P.x - e * 12, 1.8, k.eLin); yield 0.2;      // his scarf goes last, and you do not wait for it
    },

    // ================================================================ LETUP: gold
    letup: function* (S) {
      var q = begin(S), k = S.kit, P = S.P, V = S.V, e = q.e, Q, Z = { x: 0, on: 0, w: 0 }, i; Q = yield* rescue(S, q); level(S, (P.x + V.x) / 2); spread(0.2, 0.8); yield 0.5;
      k.play(P, 'ic_lies'); P.flip = e < 0; k.play(V, 'ic_lies'); V.flip = e > 0; s('land', 0.8, 0.6); s('silence', 1, 0.6); yield 0.9;      // flat on your backs, both of you
      S.fx.front.push(function (g, ox, fy) { if (Z.on) skate(g, Z.x - ox, fy + 1, -e, tone()); });
      k.play(V, 'ic_strap'); s('clank', 1.5, 0.4); cam(S, 1.45, (P.x + V.x) / 2, 2); yield 0.3; k.play(P, 'ic_sits', 0.4, 0, 1); yield 0.35; s('clank', 1.8, 0.4); yield 0.25; k.play(V, 'ic_push', 0.34, 0, 1); yield 0.2; k.play(V, 'ic_push', 0.6, 1, 2); Z.on = 1; Z.x = V.x - e * 24; tw(Z, 'x', P.x + e * 15, 0.8, 'out'); s('draw', 1.5, 0.6); s('whoosh_f', 1.6, 0.3); for (i = 0; i < 5; i++) { Y.chips(S, Z.x, 2, e); yield 0.14; }
      s('glass_clink', 1, 0.7); s('bell', 0.9, 0.6); spread(1, 1.5); yield 0.8;                                  // one for you, one for him
      Z.on = 0; k.play(P, 'rise', 0.4); k.play(V, 'rise', 0.4); yield 0.4; P.flip = V.flip = e > 0; S.st.top = 'p'; k.play(V, 'ic_ride'); k.play(P, 'ic_ride'); cam(S, 1, V.x - e * 69, 1.6); level(S, V.x - e * 69); s('draw', 0.8, 0.5); s('dash', 0.5, 0.4); k.go(P, V.x - e * 106, 1.7, k.eIO); k.go(V, V.x - e * 32, 1.7, k.eIO); S.o.spin = 0.25; for (i = 0; i < 6; i++) { if (i % 2) s('draw', 0.7 + i * 0.05, 0.25); yield 0.28; } ST.set('letup', 1);      // each on one leg, the same way
    },

    // ================================================================ BETRAY: violet
    betray: function* (S) {
      var q = begin(S), k = S.kit, P = S.P, V = S.V, e = q.e, Q, z = { r: 0, a: 0, on: 0, open: 0, tail: 0, y: 0, pull: 1 }, i, C; Q = yield* rescue(S, q); yield 0.3;
      C = V.x - e * 8; level(S, C - e * 62); k.play(P, 'rise', 0.3); s('step', 0.7, 0.4); yield 0.24; k.play(P, 'ic_ride'); P.flip = e > 0; k.go(P, C - e * 66, 0.6, k.eOut); yield 0.4; cam(S, 1.3, C - e * 26, 2.4); k.play(V, 'rise', 0.5); k.halt(V); yield 0.24; P.flip = e < 0; k.play(P, 'ic_come'); s('bell', 1.2, 0.35); spread(0.12, 0.5); yield 0.45;      // come
      S.fx.back.push(function (g, ox, fy, t) {
        var x = C - e * 20 - ox, m = tone(), j, u, w, n = K.HUES[ST.DEED.betray]; if (z.r > 0 && !z.open) for (j = 0; j < 70 * z.r; j++) { u = j * 0.09; w = 1 + (K.h(j >> 1, 1, 81) > 0.5); fill(g, INK, x + M.cos(u) * 31, fy + 1 + M.sin(u) * 10, 3, w); }
        if (z.open) { for (j = -11; j < 12; j++) { w = M.sqrt(1 - j * j / 144) * 33 + (K.h(j + 20, 2, 82) - 0.5) * 3; fill(g, z.a > 2.9 ? INK : n[1], x - w, fy + 1 + j, w * 2, 1); } if (z.a < 2.9) for (j = 0; j < 6; j++) fill(g, n[3 + (j & 1)], x - 20 + K.h(j, 1, 83) * 34, fy - 5 + j * 3, 8, 1); if (z.a < 1 || z.a > 1.9) Y.plate(g, x, fy + 1 - M.abs(M.sin(z.a)) * 16, 30, e * z.a); } });
      S.fx.front.push(function (g, ox, fy, t) { var x = C - e * 20 - ox; if (z.open && z.a >= 1 && z.a <= 1.9) Y.plate(g, x - e * 12, fy - 13, 30, e * z.a); if (z.tail > 0) ribbon(g, x + e * 9, fy + 12, e, 24 * z.tail, t, z.pull); });
      k.play(V, 'ic_trusts'); V.flip = e > 0; k.go(V, C - e * 20, 1.1, k.eIO); s('draw', 0.7, 0.5); for (i = 0; i < 4; i++) { s('draw', 0.8 - i * 0.06, 0.25); yield 0.27; }      // he comes, like somebody who has never been asked
      s('silence', 1, 1); s('crack', 1.6, 0.5); tw(z, 'r', 1, 0.5, 'lin'); yield 0.5; k.play(V, 'ic_seesit', 1, 0, 3); ST.hue = ST.DEED.betray; ST.x = C - e * 20; ST.y = 2; ST.k = 0.02; spread(0.1, 0.8); s('lie', 0.6, 0.6); yield 0.95;       // he looks at it. He looks at you
      s('tick', 0.5, 1); z.open = 1; V.sink = true; k.play(V, 'ic_through', 0.6, 2, 2); k.play(V, 'ic_trusts'); tw(z, 'a', PI, 0.55, 'io'); k.lift(V, 60, 0.34, k.eIn); Y.song(0.6, 0.8); s('plash', 0.4, 0.9); yield 0.36; V.hidden = true; yield 0.2; s('stone', 0.4, 1); s('door_burst', 0.5, 0.5); k.shake(5); k.kick(0, 7); z.tail = 1; Y.chips(S, C - e * 20, 14, 0); spread(1, 1.4, 'out'); s('big_bell', 0.32, 0.9); cam(S, 1.5, C - e * 34, 2); yield 0.7;      // the lid lies as it lay before
      s('gust', 1.4, 0.3); k.play(P, 'ic_done', 0.5, 0, 1); yield 0.5; tw(z, 'tail', 0.74, 0.1, 'out'); s('yank', 0.5, 0.4); yield 0.55; tw(z, 'tail', 0.5, 0.1, 'out'); s('yank', 0.42, 0.5); yield 0.3; tw(z, 'pull', 0, 0.7); yield 0.5; ST.set('betray', 1); k.play(P, 'turnaway'); yield 0.3; k.play(P, 'walk'); k.go(P, P.x - e * 34, 5.5, k.eLin);      // something pulls at the end of the scarf. Twice. Then it lies still
    }
  });
  // the torn end of his scarf on the ice or the water: thin, in two tails. w: how much it still moves
  function ribbon(g, x, y, e, l, t, w) { var n, j, u, X, Z, d; for (n = 0; n < 2; n++) for (j = 0; j < l; j++) { u = j / 24; X = x + e * j * 0.95; Z = y + j * 0.22 + M.sin(t * 5 - j * 0.35) * 2.2 * u * w + M.sin(j * 0.5) * 0.8; d = j > 13 ? (j - 13) * 0.28 : 0; fill(g, n ? P7.cloth[j % 7 < 2 ? 3 : 4] : INK, X, Z - d - !n, 1 + !n, n ? 2 : 4); if (d) fill(g, n ? P7.cloth[3] : INK, X, Z + d + 1, 1, n ? 1 : 2); } }
  // one of his skates: a long blade, a strap, nothing in it
  function skate(g, x, y, f, m) {
    var i, c = [[14, 0], [17, 1], [19, 3], [20, 6], [19, 9], [17, 10]];
    fill(g, INK, x - 17, y - 4, 32, 5); fill(g, P7.bone[5], x - 16, y - 2, 30, 2);      // one long low blade
    for (i = 0; i < 6; i++) fill(g, INK, x + f * c[i][0] - 2, y - c[i][1] - 3, 4, 4);
    for (i = 0; i < 6; i++) fill(g, P7.bone[5], x + f * c[i][0] - 1, y - c[i][1] - 2, 2, 2);      // its tip curls up
    fill(g, INK, x - 12, y - 7, 22, 4); fill(g, P7.wood[3], x - 11, y - 6, 20, 2);      // the sole lies right on it
    for (i = 0; i < 8; i++) fill(g, INK, x - f * (4 + i * 2), y - 8 - Math.round(Math.sin(i / 7 * 3.1) * 4), 2, 2);      // one strap, hanging loose
  }
})(globalThis.RIVAL = globalThis.RIVAL || {});
