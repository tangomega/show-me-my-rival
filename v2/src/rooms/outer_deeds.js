// SHOW ME MY RIVAL 2.0 - the outer gate: he is beaten, he kneels in the open gate, and you do one of three things. Coroutines on the stage S (_fort.js, F.on).
//   kneel    he goes back until he stands under the grille. It runs up, all the way, and the light falls over him. He goes down on both knees behind his sword
//   break    red.    you take the sword out of his hands, break it over your knee and throw him past you, down the road you came
//   letup    gold.   your hand. He gets up, puts the sword away and goes in first. On the stairs he looks back once
//   betray   violet. the same hand. The chains slip; he catches the grille and holds it up. You go in under his arms, and then you kick his knee
// Q = S.od: what this scene draws besides the two bodies, for as long as this fight is on the stage.
(function (R) {
  'use strict';
  var M = Math, PI = M.PI, F = R.Fort, H = F.H, G = R.Rig7, V7 = G.POSE.rival, P7 = G.POSE.player, PR = R.Pal.R7, INK = PR.night[0], ST = R.Grit.stain, sfx = H.sfx, X = 180, HIGH = 118, KX = 190;      // X, HIGH: as in R.OuterKit, which is made after this file is read
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e); }
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }

  // ================================================================ poses. Units and letters as in poses7.js
  var IN = { l: 0, in: 2, s: 205 }, BARE = { l: 0, s: -80, u: [0, 1, 1, 0] }, POST = { a: [9.4, 18.9], s: -90, of: 1 };
  function mine(p) { return mix(IN, p); } function sword(p) { return mix(POST, p); } function bare(p) { return mix(BARE, p); } function away(p) { return mix(IN, p); }
  // behind his sword: he leans on it, one knee, both knees, and the brow goes down to his hands
  clip('od_sink', [300, 420, 260, 500], { snap: [0, 0.5, 0.3, 0], fast: 0.12 }, [
    sword({ h: [-3, 13], n: [1.6, 22.6], b: -1.6, f: [5, 0], g: [-9, 0], o: [8.6, 18], r: -22 }), sword({ h: [-4, 8.6], n: [2, 19.4], b: -1.6, f: [6, 0], g: [-13, 0], o: [8.6, 18], r: -34 }),
    sword({ h: [-6, 6], n: [0.4, 16.4], b: -2, f: [-12, 0], g: [-14, 0], o: [8.6, 17.8], r: -30 }), sword({ h: [-6, 6.4], n: [0, 17], b: -1.8, f: [-12, 0], g: [-14, 0], o: [8.6, 17.8], r: -36 })]);
  var KN = sword({ h: [-6, 6.4], n: [0, 17], b: -1.8, f: [-12, 0], g: [-14, 0], o: [8.6, 17.8], r: -36 });
  clip('od_kneel', [1000, 900], { loop: true, fast: 0.24 }, [KN, mix(KN, { h: [-6, 6.1], n: [0.5, 16], b: -2.4, r: -40 })]);
  clip('od_look', [420, 1400], { fast: 0.2 }, [mix(KN, { n: [-0.6, 17.6], b: -1.2, r: -8 }), mix(KN, { n: [-1.4, 18.2], b: -0.8, r: 14 })]);
  clip('od_slip', [160, 260, 500], { fast: 0.07 }, [mix(KN, { n: [1.4, 14.6], b: -2.8, o: [9, 13], r: -46 }), mix(KN, { n: [1.8, 14], b: -3, o: [9, 11], r: -44 }), KN]);
  // his hands are empty: they stay where the sword was, they sink, he looks at you
  clip('od_empty', [140, 500, 900], { fast: 0.12 }, [bare({ h: [-6, 6.4], n: [1.4, 17], b: -1.6, f: [-12, 0], g: [-14, 0], a: [12, 20], o: [11, 18], of: 1, fg: 1, r: 4 }), bare({ h: [-6, 6.2], n: [0, 17], b: -1.6, f: [-12, 0], g: [-14, 0], a: [8, 9], o: [6, 8], of: 1, fg: 1, r: 12 }), bare({ h: [-6, 6], n: [0, 16.6], b: -1.8, f: [-12, 0], g: [-14, 0], a: [4, 6], o: [3, 5.6], of: 1, r: 16 })]);
  clip('od_flinch', [100, 700], { fast: 0.05 }, [bare({ h: [-6, 6], n: [-2.4, 15.6], b: 0.6, f: [-12, 0], g: [-14, 0], a: [7, 16], o: [6, 18], of: 1, fg: 1, e: 1, oe: 1, r: -20 }), bare({ h: [-6, 6], n: [0.4, 15.4], b: -2.4, f: [-12, 0], g: [-14, 0], a: [3, 5], o: [2, 5], of: 1, r: -46 })]);
  // on the road: on his back, over on his side, on hands and knees, one foot under him
  clip('od_rise', [500, 600, 900, 700, 1600], { fast: 0.24 }, [bare({ h: [-3, 3], n: [-9, 6], b: -1, f: [10, 0], g: [6, 3], a: [-13, 1], o: [-3, 6], of: 1, r: 40 }), bare({ h: [-6, 4.4], n: [2, 8], b: -2, f: [-14, 0], g: [-16, 0], a: [6, 0.6], o: [8, 0.6], of: 1, r: -40 }), bare({ h: [-7, 7], n: [3, 11], b: -2.4, f: [-14, 0], g: [-16, 0], a: [6, 0.6], o: [8, 0.6], of: 1, r: -34 }), bare({ h: [-6, 7.4], n: [2, 13], b: -2.4, f: [4, 0], g: [-15, 0], a: [6, 1], o: [5, 9], of: 1, r: -14 }), bare({ h: [-5, 7.6], n: [0, 17], b: -1.6, f: [5, 0], g: [-15, 0], a: [5, 4], o: [6, 9], of: 1, r: 12 })]);
  // under the grille: it falls on his neck, and he has it, both arms out along it like a yoke; held; a nod: go on
  var UP = { a: [13.4, 22.4], e: 1, o: [-13.4, 22.4], oe: 1, of: 1, f: [7, 0], g: [-7, 0], h: [0, 9.6], n: [0, 17.6], b: 0, y: -66, r: -6 };      // he turns to us for it
  clip('od_catch', [90, 260, 400], { fast: 0.04 }, [bare(mix(UP, { a: [13, 18], o: [-13, 18], h: [0, 6.6], n: [0, 14], r: -24 })), bare(mix(UP, { a: [13.2, 19.4], o: [-13.2, 19.4], h: [0, 7.4], n: [0, 15], r: -20 })), bare(UP)]);
  clip('od_hold', [260, 260], { loop: true, fast: 0.1 }, [bare(UP), bare(mix(UP, { a: [13.4, 22], o: [-13.4, 22], h: [0, 9.2], n: [0, 17.2], r: -12 }))]);
  clip('od_nod', [260, 300, 700], { fast: 0.14 }, [bare(mix(UP, { t: 60, r: 6 })), bare(mix(UP, { h: [0, 9.4], n: [0, 17.3], t: 60, r: -24 })), bare(mix(UP, { r: 0 }))]);
  // you, with your head down
  clip('od_duck', [150, 150], { loop: true, fast: 0.12 }, null, [mine({ h: [-2, 6.6], n: [4, 13], b: -2, f: [6, 0], g: [-6, 0], a: [3, 6], o: [7, 7], of: 1, r: 0 }), mine({ h: [-1, 7], n: [5, 13.4], b: -2, f: [-4, 0], g: [5, 1], a: [1, 6], o: [8, 8], of: 1, r: 4 })]);
  // the knee goes, and he goes over it, forwards
  clip('od_buckle', [110, 130, 160, 500], { fast: 0.04 }, [bare(mix(UP, { h: [4, 9], n: [-2.4, 17], b: 2, g: [-6, 3], a: [11, 26], o: [-13, 22], y: -30, r: 24 })), bare({ h: [3, 7.4], n: [7, 15], b: -0.6, f: [-4, 0], g: [-10, 2], a: [15, 14], o: [13, 18], of: 1, fg: 1, r: 4 }), bare({ h: [-3, 5.4], n: [7, 7], b: -1.4, f: [-14, 1], g: [-17, 2], a: [15, 1], o: [13, 1], of: 1, fg: 1, r: -6 }), bare({ h: [-5, 4.4], n: [5.4, 6.4], b: -2, f: [-15, 0], g: [-18, 0], a: [13, 0.6], o: [11, 0.6], of: 1, fg: 1, r: -30 })]);
  // on his knees before the bars, both hands on them; then they slide down
  var BAR = { h: [-6, 7], n: [-0.6, 17.6], b: -0.6, f: [-13, 0], g: [-15, 0], a: [11, 25], o: [12, 20], of: 1, fg: 1, e: -1, r: 12 };
  clip('od_bars', [260, 160, 900, 1200], { fast: 0.12 }, [bare({ h: [-6, 6], n: [1, 13], b: -2, f: [-13, 0], g: [-15, 0], a: [8, 5], o: [7, 3], of: 1, r: -6 }), bare(BAR), bare(mix(BAR, { r: 18 })), bare(mix(BAR, { n: [-0.2, 17.2], r: 14 }))]);
  clip('od_slide', [900, 900, 900], { fast: 0.4 }, [bare(mix(BAR, { n: [0.6, 16.6], b: -1.4, a: [11.6, 20], o: [12, 15], r: -6 })), bare(mix(BAR, { n: [3, 15], b: -2.4, a: [12, 13], o: [12, 9], r: -34 })), bare(mix(BAR, { n: [3, 14.6], b: -2.6, a: [12, 11.6], o: [12, 8], r: -38 }))]);
  // his side of the hand: the other stays on the sword, which does not move. Hands 38 apart, as in 'offhand'
  function palm(i) { var o = P7.offhand[i].o; return [(38 - o[0] * 1.32) / 1.45, o[1] * 1.42 / 1.66]; }
  clip('od_take', [260, 420, 160, 300, 380, 900], { contact: 2, snap: [0, 0.4, 0, 0, 0, 0], fast: 0.14 }, [
    mix(KN, { n: [-0.6, 17.6], r: -8 }), mix(KN, { n: [-1, 18], b: -1, o: [6, 11], fg: 1, r: 12 }), mix(KN, { n: [0.4, 17.4], b: -1.4, o: palm(2), r: 8 }), sword({ h: [-3, 9], n: [2.6, 19.6], b: -1.8, f: [7, 0], g: [-13, 0], o: palm(3), r: -4 }), sword({ h: [-1, 14.6], n: [1.4, 25], b: -0.8, f: [6, 0], g: [-8, 0], o: palm(4), r: 0 }), sword({ h: [-1, 16.4], n: [0.6, 27], f: [4, 0], g: [-5, 0], o: palm(5), r: -8 })]);
  clip('od_calm', [900, 800], { loop: true, fast: 0.2 }, [away(mix(V7.stand[0], { a: [-3, 14] })), away(mix(V7.stand[1], { a: [-3, 13.8] }))], [mine(mix(P7.stand[0], { a: [-3, 9.4] })), mine(mix(P7.stand[1], { a: [-3, 9.2], r: -5 }))]);
  clip('od_bow', [300, 420, 400], { fast: 0.18 }, [away({ h: [-1, 16.4], n: [2, 26.6], b: -0.6, f: [4, 0], g: [-4, 0], a: [2, 18], o: [3.4, 19], of: 1, r: -12 }), away({ h: [-2, 16], n: [4.4, 24.8], b: -1.4, f: [4, 0], g: [-4, 0], a: [3, 18], o: [4.4, 19], of: 1, r: -26 }), away(mix(V7.stand[0], { a: [-3, 14] }))]);
  clip('od_walk', [167, 166, 167, 167, 166, 167], { loop: true, even: 1, feet: 1, fast: 0.14, go: [50, 0] }, V7.walk.map(function (p) { return away(p); }), P7.walk.map(function (p) { return mine(p); }));
  // you: a step aside and an open hand towards the gate
  clip('od_after', [260, 1200, 500], { fast: 0.16 }, null, [mine({ h: [-1, 11], n: [0, 20], f: [4, 0], g: [-4, 0], a: [-3, 9.4], o: [8, 13], of: 1, r: 4 }), mine({ h: [-1.6, 10.6], n: [1, 19], b: -1, f: [4, 0], g: [-5, 0], a: [-3, 9], o: [14, 14.6], of: 1, fg: 1, r: -8 }), mine(mix(P7.stand[0], { a: [-3, 9.4] }))]);
  // you: a hand on the hilt, over the head, down on the knee, and what is left in your hands
  clip('od_hilt', [150, 260, 200], { fast: 0.1 }, null, [mine({ h: [1, 10], n: [4, 18.4], b: -0.8, f: [8, 0], g: [-6, 0], a: [2, 14], o: [14, 21], of: 1, fg: 1, r: 2 }), mine({ h: [1, 10], n: [4.6, 18.4], b: -0.8, f: [8, 0], g: [-6, 0], a: [13, 19], o: [15, 22], of: 1, r: 0 }), mine({ h: [-1, 10], n: [1.6, 19], b: 0.4, f: [7, 0], g: [-6, 0], a: [9, 23], e: 1, o: [11, 26], oe: 1, of: 1, r: 8 })]);
  clip('od_knee', [200, 240, 60, 260, 300], { contact: 2, snap: [0.3, 0.5, 0, 0, 0], fast: 0.06 }, null, [mine({ h: [0, 11], n: [0, 20.4], b: 0.4, f: [5, 0], g: [-5, 0], a: [-6, 28.6], e: 1, o: [9, 28.6], oe: 1, of: 1, r: 8 }), mine({ h: [-1, 11.6], n: [-1, 21], b: 1, f: [4, 5], g: [-3, 0], a: [-6, 30], e: 1, o: [9, 30], oe: 1, of: 1, r: 12 }), mine({ h: [-1, 11], n: [2, 18.6], b: -2, f: [6, 8], g: [-2, 0], a: [-2, 14.4], o: [13, 14.4], of: 1, r: -26 }), mine({ h: [0, 9.4], n: [3, 17], b: -2, f: [9, 0], g: [-5, 0], a: [-5, 9], o: [15, 9], of: 1, r: -22 }), mine({ h: [0, 10.4], n: [1.4, 19], b: -0.6, f: [7, 0], g: [-5, 0], a: [-5, 10], o: [12, 10], of: 1, r: -6 })]);
  clip('od_kick', [200, 150, 60, 300], { contact: 2, snap: [0.4, 0.4, 0, 0], fast: 0.05 }, null, [mine({ h: [-1, 11], n: [-1, 20], f: [4, 0], g: [-4, 0], a: [-3, 10], o: [4, 12], of: 1, r: -14 }), mine({ h: [-2, 11.4], n: [-3.4, 20], b: 0.8, f: [-6, 9], g: [-2, 0], a: [-7, 14], o: [6, 16], of: 1, r: -8 }), mine({ h: [-1, 10.6], n: [-4, 19], b: 1.4, f: [14, 9], g: [-3, 0], a: [-10, 14], o: [2, 17], of: 1, r: -8 }), mine({ h: [-1, 11], n: [-2, 19.8], b: 0.6, f: [8, 3], g: [-3, 0], a: [-6, 11], o: [3, 13], of: 1, r: -10 })]);

  // clips that everybody has, without the sword that is broken or put away by now
  function strip(n, to, w, f) { var d = R.Art.anim(w === 'p' ? 'ash7' : 'r1', n), o = {}, k; for (k in d) if (/^(contact|loop|loopFrom|snap|fast)$/.test(k)) o[k] = d[k]; clip(to, Array.prototype.slice.call(d.dur), o, w === 'p' ? null : V7[n].map(f), w === 'p' ? P7[n].map(f) : null); }
  strip('caught', 'od_caught', 'r', bare); strip('flung', 'od_flung', 'r', bare); strip('slam', 'od_slam', 'r', bare); strip('catch', 'od_grab', 'p', mine); strip('hurl', 'od_hurl', 'p', mine); strip('offhand', 'od_give', 'p', mine);

  // ================================================================ brush
  function fill(g, c, x, y, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(y * 2) / 2, M.max(0.5, M.round(w * 2) / 2), M.max(0.5, M.round(q * 2) / 2)); }
  function seg(g, c, x0, y0, x1, y1, w) { var n = M.max(1, M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)))), i; for (i = 0; i <= n; i++) fill(g, c, x0 + (x1 - x0) * i / n - w / 2, y0 + (y1 - y0) * i / n - w / 2, w, w); }
  function rig(a) { return G.stateOf(a); }
  function pt(a, i) { var s = rig(a); return { x: a.x + (a.flip ? -1 : 1) * s.P[i], y: a.y - s.P[i + 1] }; }      // 11 the sword hand, 16 the other, 2 the neck, 0 the hip
  // his sword, whole or one of its halves. x y: the middle of the piece; a: the way its point looks. from .. to along the blade, the hand's end at 0
  function steel(g, q, ox, fy) {
    var c = M.cos(q.a), s = M.sin(q.a), m = (q.from + q.to) / 2, i, u, x = q.x - ox - c * m, y = fy + q.y - s * m, r; function at(v) { return [x + c * v, y + s * v]; }
    for (r = 0; r < 2; r++) for (i = q.from; i <= q.to; i += 0.5) { if (i < 0) { u = at(i); fill(g, r ? PR.wood[3] : INK, u[0] - (r ? 0.5 : 1.5), u[1] - (r ? 0.5 : 1.5), r ? 1.5 : 3, r ? 1.5 : 3); } else { u = at(i); fill(g, r ? PR.bone[5] : INK, u[0] - (r ? 0.5 : 1.5), u[1] - (r ? 0.5 : 1.5), r ? 1 : 3, r ? 1 : 3); } }
    if (q.from < 0) { u = at(0); seg(g, INK, u[0] + s * 4, u[1] - c * 4, u[0] - s * 4, u[1] + c * 4, 3); seg(g, PR.bone[4], u[0] + s * 3.4, u[1] - c * 3.4, u[0] - s * 3.4, u[1] + c * 3.4, 1.2); }
  }
  function hang(S) {
    var st = S.st, q = S.od = { o: S.o, t: 0, w: 0, n: 0, bits: [], deep: null, bars: false, held: false, dust: [], each: null };
    function live() { return R.Scenes.nfight.stage === S && S.od === q && q.o === S.o; }
    st.behind = function (g, ox, fy) { if (live()) inside(S, q, g, ox, fy); };
    st.front = function (g, ox, fy) { if (!live()) return; var i, d; for (i = 0; i < q.bits.length; i++) steel(g, q.bits[i], ox, fy); for (i = 0; i < q.dust.length; i++) { d = q.dust[i]; fill(g, i & 1 ? INK : PR.bone[3], d.x - ox, fy + d.y, d.s, d.s); } };
    st.each = function (dt) {
      if (!live()) return; var i, b, l; q.t += dt;
      for (i = 0; i < q.bits.length; i++) { b = q.bits[i]; if (!b.fly) continue; b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt; if (b.y > -1 && b.vy > 0) { b.y = 1; l = b.stick; b.hits = (b.hits || 0) + 1; sfx(l ? 'stone' : 'clang', l ? 1.3 : 1.2 - b.hits * 0.2, 0.5 / b.hits); S.kit.spark(b.x, 0, 5, -PI / 2, 1.8, 100, 23, 22); if (l) { b.fly = false; b.a = 1.9; b.y = -(b.to - b.from) / 2 + 4; } else if (b.hits > 2) { b.fly = false; b.a = M.round(b.a / PI) * PI + 0.05; b.y = 2; } else { b.vy *= -0.36; b.vx *= 0.5; b.va *= -0.5; } } }
      for (i = q.dust.length - 1; i >= 0; i--) { b = q.dust[i]; b.v += 260 * dt; b.y += b.v * dt; if (b.y > 1) q.dust.splice(i, 1); }
      if (q.held) S.o.lift = M.max(0, (-pt(S.V, 11).y - 9) / (HIGH - 10));
      if (q.each) q.each(dt);
    };
    return q;
  }
  // whoever is inside: farther off, so smaller and higher in the picture; and when the grille is down, behind it
  function inside(S, q, g, ox, fy) {
    var d = q.deep, a, s, x; if (!d) return; a = d.who; s = 1 - (d.small || 0.34) * d.u; x = a.x - ox; a.hidden = false; g.save(); g.translate(x, fy - 20 * d.u - d.up); g.scale(s, s); g.translate(-x, -fy); try { S.kit.drawActor(g, a, fy, false); } finally { g.restore(); a.hidden = true; }
    if (d.bars) { a = S.set.arena(); S.o.inside = 1; try { a.front(g, S.st.clock, { x: ox, y: 0 }, { floorY: fy }); } finally { S.o.inside = 0; } }
  }
  function grit(q, n, x, w) { while (n-- > 0) q.dust.push({ x: x + (M.random() - 0.5) * w, y: -HIGH + M.random() * 8, v: 0, s: M.random() < 0.3 ? 2 : 1 }); if (q.dust.length > 60) q.dust.splice(0, q.dust.length - 60); }
  function late(q, l) { var t = 0, n = 0; q.each = function (dt) { t += dt; while (n < l.length && t >= l[n][0]) l[n++][1](); }; }      // what still happens while the last words stand there
  function cam(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 4; }
  function walk(S, a, x, sp, n) { var t = M.abs(x - a.x) / sp; S.kit.play(a, n || 'od_walk'); a.haste = sp / (a === S.P ? 40 : 50); a.flip = x < a.x; S.kit.go(a, x, t, S.kit.eLin); return t; }
  function* steps(t, p, v) { var n = M.max(1, M.round(t / 0.32)), i; for (i = 0; i < n; i++) { sfx('step', p + (i & 1) * 0.06, v || 0.55); yield t / n; } }
  function dye(deed, x, y, k, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', k, sec, 'out'); }
  function start(S) { var k = S.kit, P = S.P, V = S.V, q = S.od && S.od.o === S.o ? S.od : hang(S); S.busy = true; S.pace = null; S.st.breathe(false); S.st.anchor = null; R.Engine.timeScale = 1; S.over = 'p'; P.free = V.free = true; H.ground(P, k); H.ground(V, k); V.haste = P.haste = 1; S.st.top = 'p'; q.each = null; return q; }
  // your hand and his; from here letup and betray are the same thing
  function* hand(S, sp) {
    var k = S.kit, P = S.P, V = S.V, t; k.play(V, 'od_look'); cam(S, 1.45, V.x - 16, 3); t = walk(S, P, V.x - 38, 40); yield* steps(t, 0.62); k.halt(P); P.flip = false; P.x = V.x - 38; k.play(P, 'od_give'); k.play(V, 'od_take'); P.haste = V.haste = sp; yield 0.68 / sp;
    sfx('grab', 0.9, 0.7); sfx('land', 1.3, 0.3); k.shake(0.8); yield 0.3 / sp; sfx('resist', 0.7, 0.35); sfx('step', 0.5, 0.6); yield 0.5 / sp;
  }
  function* sheathe(S, sec) { S.kit.play(S.V, 'sheathe7', sec); sfx('draw', 0.7, 0.4); yield sec * 0.75; sfx('sheathe', 0.8, 0.8); yield sec * 0.25; S.kit.play(S.V, 'od_calm'); }

  F.on('outer', {
    kneel: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, q, t; S.od = null; q = start(S); ST.set('', 0); o.inside = 0; o.lean = 0; V.hidden = P.hidden = false;
      // the blow still carries him, back, until he stands under the points
      V.flip = true; k.play(V, 'stagger', 0.5); k.go(V, KX, 0.5, k.eOut); V.skid = 0.3; cam(S, 1, X, 6); sfx('step', 0.45, 0.7); if (P.x > V.x) t = walk(S, P, 144, 90); else { P.flip = false; k.play(P, 'land', 0.4); k.go(P, 144, 0.4, k.eOut); t = 0.4; } yield 0.42;
      // the last chain
      sfx('tick', 0.5, 0.8); o.shake = 1; k.play(V, 'od_sink', 1.3, 0, 0); grit(q, 14, X, 88); yield 0.16; R.OuterKit.raise(S, 1, 1.25); sfx('big_bell', 0.8, 0.35); k.shake(2); buzz([30]); yield M.max(0, t - 0.58); P.flip = false; k.play(P, 'sheathe7', 1.1); yield 0.3; grit(q, 10, X, 88); yield 0.3; sfx('sheathe', 1, 0.6); yield 0.4;
      o.lift = M.max(o.lift, 0.99); k.shake(4); k.kick(0, -3); sfx('lock', 0.6, 0.9); sfx('big_bell', 0.55, 0.6); grit(q, 16, X, 88); k.puff(X - 40, -40, true); k.puff(X + 40, 40, true); yield 0.12; o.lift = 1;
      // and now there is nothing left to guard
      k.play(V, 'od_sink'); cam(S, 1.25, X - 10, 2.4); yield 0.62; sfx('land', 0.7, 0.5); sfx('step', 0.4, 0.6); k.puff(V.x + 8, 18, false); yield 0.32; sfx('land', 0.6, 0.6); sfx('clang', 0.7, 0.2); k.puff(V.x + 8, 24, false); k.play(P, 'od_calm'); yield 0.5; k.play(V, 'od_kneel'); q.w = 0; q.n = 0;
    },
    // he breathes; grit comes out of the arch; his hand slips on the pommel; he looks up at you, and at his hands again
    wait: function (S, dt) {
      var q = S.od, k = S.kit, V = S.V, a = [0.7, 1.8, 3.4, 4.6, 6]; if (!q || q.o !== S.o) return; q.w += dt; if (M.random() < dt * 1.4) grit(q, 1, X, 80); if (q.w < a[q.n]) return; q.n++;
      if (q.n === 1) { grit(q, 5, X + 20, 30); sfx('tick', 0.8, 0.3); } else if (q.n === 2) { k.play(V, 'od_look'); sfx('step', 0.5, 0.2); } else if (q.n === 3) k.play(V, 'od_kneel'); else if (q.n === 4) { k.play(V, 'od_slip'); sfx('clank', 1.2, 0.25); S.o.shake = 0.6; tw(S.o, 'shake', 0, 0.5); } else { k.play(V, 'od_kneel'); q.w = 0; q.n = 0; }
    },

    break: function* (S) {
      var k = S.kit, P = S.P, V = S.V, q = start(S), t, w, c, l, r; cam(S, 1.45, KX - 18, 3.4); k.play(V, 'od_look'); t = walk(S, P, V.x - 34, 44); yield* steps(t, 0.6, 0.7); k.halt(P); P.flip = false;
      // out of his hands
      k.play(P, 'od_hilt', 0.5); yield 0.24; sfx('grab', 0.8); yield 0.16; sfx('yank', 0.8); sfx('draw', 0.7, 0.8); k.shake(1.6); k.play(V, 'od_empty'); w = { x: V.x - 14, y: -15, a: PI / 2, from: -7, to: 32 }; q.bits.push(w); k.spark(V.x - 14, -1, 7, -PI / 2, 1.4, 130, 23, 22); tw(w, 'x', P.x + 2, 0.24, 'io'); tw(w, 'y', -42, 0.24, 'io'); tw(w, 'a', 0, 0.24, 'io'); yield 0.1;
      k.cut(P, 'od_knee', 0.62); yield 0.16; function carry() { var a = pt(P, 11), b = pt(P, 16); w.x = (a.x + b.x) / 2 + 3; w.y = (a.y + b.y) / 2; w.a = M.atan2(b.y - a.y, b.x - a.x); } q.each = carry; sfx('silence', 1, 0.8); cam(S, 1.6, P.x + 14, 3); yield 0.44;
      // over your knee
      yield 0.03; q.each = null; carry(); c = { x: w.x, y: w.y }; q.bits.length = 0; l = { x: c.x - 9, y: c.y + 2, a: 0.42, from: -7, to: 12 }; r = { x: c.x + 10, y: c.y + 2, a: -0.42, from: 12, to: 32 }; q.bits.push(l, r);
      sfx('crack', 0.7); sfx('clang', 0.55); sfx('guard_break', 0.8, 0.8); buzz([50]); k.shake(6); k.punch(0.14); k.hold(0.16); k.spark(c.x, c.y, 24, -PI / 2, 5, 240, 23, 21); H.stone(S, c.x, c.y, 7, 1); k.ring(c.x, c.y, 26, 1, 0.2, 23, 3); k.play(V, 'od_flinch'); dye('break', c.x, c.y, 0.1, 0.5); yield 0.2;
      // one half this way, the other at his knees
      l.fly = r.fly = true; l.vx = -70; l.vy = -110; l.va = -13; r.vx = 26; r.vy = -150; r.va = 9; r.stick = true; sfx('whoosh_f', 1.2, 0.5); yield 0.42;
      // and him after it: past you, all the way back
      cam(S, 1, 140, 6); k.play(P, 'od_grab', 0.2, 0, 1); k.go(P, V.x - 30, 0.18, k.eIn); sfx('dash', 0.8, 0.6); yield 0.18; sfx('grab', 0.6); sfx('hit', 0.7, 0.5); k.shake(2); k.play(V, 'od_caught', 0.3, 1, 2); k.go(V, P.x + 27, 0.1); k.lift(V, -4, 0.12); k.play(P, 'od_grab', 0.24, 2, 3); yield 0.26;
      k.play(P, 'od_hurl', 0.2, 0, 1); sfx('whoosh_h', 0.6); sfx('yank', 0.5, 0.7); V.trail = 0.5; k.go(V, P.x + 6, 0.12, k.eLin); k.lift(V, -26, 0.12); yield 0.12; k.go(V, P.x - 24, 0.09, k.eLin); k.lift(V, -20, 0.09, k.eLin); yield 0.08; P.flip = true; k.play(P, 'od_hurl', 0.3, 3, 4); V.flip = false; k.play(V, 'od_flung'); k.hop(V, 100, 22, 0.44); k.shake(3); sfx('whoosh_s', 0.6); tw(ST, 'k', 0.2, 0.5, 'out'); k.scar(P.x, 14, -1); yield 0.43;
      H.ground(V, k); V.trail = 0; k.play(V, 'od_slam', 0.34, 1, 4); sfx('slam', 0.7); sfx('hit', 0.5); sfx('stone', 0.6, 0.8); buzz([70]); k.shake(6); k.kick(-4, 4); k.hold(0.09); k.puff(92, -90, true); k.puff(108, 60, true); H.stone(S, 100, -2, 8, -1); V.skid = 0.4; k.go(V, 84, 0.5, k.eOut); tw(ST, 'k', 1, 1.5, 'out'); k.play(P, 'od_calm'); yield 0.55;
      // alone in the gate
      cam(S, 1, 132, 2); yield 0.25; t = walk(S, P, X, 34); if (t < 0.3) t = 0.3; yield* steps(t, 0.55, 0.6); P.flip = true; k.play(P, 'od_calm'); yield 0.5; sfx('bell_far', 0.7, 0.5); yield 0.5; ST.set('break', 1);
      late(q, [[0.2, function () { k.play(V, 'od_rise'); sfx('step', 0.4, 0.3); }], [1.3, function () { sfx('stone', 0.8, 0.25); }], [2.2, function () { sfx('step', 0.45, 0.4); k.puff(V.x + 6, 10, false); }]]);
    },

    letup: function* (S) {
      var k = S.kit, P = S.P, V = S.V, q = start(S), t, d; yield* hand(S, 1.15); dye('letup', V.x - 18, -26, 0.09, 1); sfx('bell', 1.2, 0.35); yield 0.45;
      // the sword goes away; you make room, and show him the way
      k.play(P, 'od_calm'); t = 0.5; P.flip = false; k.go(P, 146, t, k.eIO); yield* sheathe(S, 0.8); k.play(P, 'od_after'); sfx('bow', 0.8, 0.5); cam(S, 1, X - 6, 2.6); yield 0.4; k.play(V, 'od_bow', 0.6); yield 0.6;
      // in, and smaller, and up
      d = q.deep = { who: V, u: 0, up: 0, bars: false }; V.hidden = true; tw(ST, 'k', 0.24, 1.3, 'io'); t = walk(S, V, 170, 15); V.haste = 0.8; tw(d, 'u', 1, t, 'lin'); yield* steps(t, 0.62, 0.5); k.play(P, 'od_calm'); tw(ST, 'k', 1, 2.2, 'io'); sfx('bell', 0.9, 0.4); t = walk(S, V, 185.5, 24); tw(d, 'up', 2, t); yield t;
      function stair(i) { var t = walk(S, V, 185.5 + 7 * i, 24); tw(d, 'up', 2 + 9 * i, 0.18, 'out'); sfx('step', 0.7 + i * 0.04, 0.42); return t; }
      yield stair(1); k.halt(V); k.play(V, 'od_calm'); yield 0.55; V.flip = true; k.play(V, 'od_bow', 1.1); sfx('bell', 1.35, 0.4); yield 1.1; ST.set('letup', 1);
      late(q, [[1, function () { stair(2); }], [1.29, function () { stair(3); }], [1.58, function () { k.halt(V); k.play(V, 'od_calm'); }]]);
    },

    betray: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, q = start(S), t, d; yield* hand(S, 1.4); dye('letup', V.x - 18, -26, 0.06, 0.8); sfx('bell', 1.2, 0.3); yield 0.25; k.play(P, 'od_calm'); k.go(P, 146, 0.45, k.eIO); yield* sheathe(S, 0.6);
      // the chains slip. He is the one who stands under it, and he has always been the one who stands under it
      cam(S, 1, X, 8); sfx('crack', 0.6); sfx('guard_break', 0.5, 0.8); o.shake = 1; grit(q, 14, X, 88); yield 0.16; tw(o, 'lift', 0.2, 0.26, 'in'); for (t = 0; t < 3; t++) sfx('clang', 0.7 - t * 0.08, 0.35); k.play(V, 'od_catch', 0.26, 0, 0); yield 0.25;
      k.play(V, 'od_catch'); q.held = true; tw(o, 'shake', 0, 0.6); tw(ST, 'k', 0.001, 0.3); sfx('clash_g', 0.5); sfx('resist', 0.5); sfx('land', 0.5); k.shake(5); k.hold(0.08); buzz([40]); k.puff(V.x - 8, -30, true); k.puff(V.x + 8, 30, true); k.spark(V.x + 18, -34, 7, PI / 2, 3, 130, 23, 22); k.spark(V.x - 18, -34, 7, PI / 2, 3, 130, 23, 22); grit(q, 12, X, 88); yield 0.7;
      k.play(V, 'od_nod'); sfx('step', 0.5, 0.3); yield 0.45;
      // you go in under his arms
      S.st.top = 'r'; t = walk(S, P, 213, 44, 'od_duck'); P.haste = 1; yield t * 0.3; k.play(V, 'od_hold'); sfx('step', 0.6, 0.5); yield t * 0.35; sfx('step', 0.66, 0.5); yield t * 0.35; P.flip = false; k.play(P, 'od_calm'); d = q.deep = { who: P, u: 0, up: 0, bars: true, small: 0.16 }; P.hidden = true; tw(d, 'u', 0.14, 0.4, 'io'); yield 0.35;
      // he is still looking the other way
      P.flip = true; sfx('silence', 1, 1); yield 0.45; k.cut(P, 'od_kick', 0.22); yield 0.21; sfx('hit', 0.7); sfx('crack', 0.9, 0.7); k.shake(3); k.hold(0.1); buzz([40]); k.spark(V.x + 5, -12, 8, PI, 1.4, 120, 23, 22); q.held = false; k.play(V, 'od_buckle'); k.go(V, 158, 0.34, k.eOut); o.chain = 0; sfx('yank', 0.6, 0.6); yield 0.06;
      R.OuterKit.drop(S, 0, 0.15); yield 0.15; k.hold(0.1); k.kick(0, 6); buzz([90]); k.puff(X + 34, 60, true); for (t = -3; t < 4; t++) k.spark(X + t * 15, -1, 3, -PI / 2, 1.4, 130, 23, 22); grit(q, 20, X, 90); dye('betray', X, -4, 0.2, 0.5); yield 0.5; tw(ST, 'k', 1, 2, 'io');
      // both hands on the bars. You look at them, and go
      k.play(P, 'od_calm'); yield 0.25; V.flip = false; k.play(V, 'od_bars'); k.go(V, 162, 0.4, k.eIO); walk(S, P, 197, 26); tw(d, 'u', 0.34, 0.6, 'lin'); yield 0.28; sfx('clank', 0.7, 0.7); sfx('clang', 0.6, 0.35); o.shake = 0.7; tw(o, 'shake', 0, 0.4); yield 0.34; k.halt(P); k.play(P, 'od_calm'); yield 0.8; P.flip = false; t = 0.9; walk(S, P, 199, 24); P.haste = 0.8; k.go(P, 185.5, t, k.eLin); tw(d, 'u', 1, t, 'lin'); tw(d, 'up', 2, t); yield* steps(t, 0.6, 0.45); ST.set('betray', 1);
      function stair(i) { walk(S, P, 185.5 + 7 * i, 24); tw(d, 'up', 2 + 9 * i, 0.18, 'out'); sfx('step', 0.7 + i * 0.04, 0.36); }
      late(q, [[0, function () { stair(1); }], [0.29, function () { stair(2); }], [0.58, function () { stair(3); }], [0.87, function () { k.halt(P); k.play(P, 'od_calm'); }], [1.2, function () { k.play(V, 'od_slide'); sfx('stone', 1.1, 0.2); }]]);
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
