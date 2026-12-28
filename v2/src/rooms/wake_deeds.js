// SHOW ME MY RIVAL 2.0 - the end of the Wake: how he comes to his knees, and the three things you can do. Coroutines on the stage S (R.Fort.on).
//   kneel   his last swing has no strength. The box drops between you, goes through the floor of the grave, and hangs in a deeper hole on two straps: one round his sleeve, one round yours
//   break   red.    You cut your strap. The box swings under him and takes him down by his own sleeve
//   letup   gold.   You let it down together, hand under hand. It touches the ground. The dress folds on the lid
//   betray  violet. You take his strap too. He climbs down on the box to set it straight, and looks up. You open your hand
// Everything here lives in Q = S.wd: the hole, the two straps, the box (Q.b, driven from here while Q.own), what flies. It hangs on st.behind, st.front and st.each and leaves by itself with the fight.
// Places are given from the middle of the hole: X(u), u > 0 is his side, u < 0 yours, whichever way round you stand.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Rig7 || !R.Grit || !R.Grit.stain) return;
  var F = R.Fort, H = F.H, M = Math, PI = M.PI, G = R.Rig7, ST = R.Grit.stain, HUES = ST.HUES, V7 = G.POSE.rival, P7 = G.POSE.player, sfx = H.sfx, cl = H.cl;
  var HW = 33, DEEP = 41, STAND = 49, FAR = 170;                       // half the hole's width, where its ground is, how far from its middle the two of you stand, out of sight

  // ================================================================ bodies. No sword in your hand but where it says so
  function mix(a, b) { var r = {}, k; for (k in a) r[k] = a[k]; for (k in b) r[k] = b[k]; return r; }
  function clip(n, dur, o, his, yours) { o.quiet = true; G.clip(n, dur, o); V7[n] = his || V7.stand.slice(0, 1); P7[n] = yours || P7.stand.slice(0, 1); }
  var IN = { l: 0, in: 2, s: 205, of: 1 }, YH = mix(IN, { h: [-2.6, 10.2], n: [-2.4, 18.8], b: 0.4, f: [6, 0], g: [-6, 0], a: [9, 12.6], o: [3.6, 11.4], r: -8 });
  function y(q) { return mix(YH, q); }
  clip('wd_hold', [700, 800, 700, 900], { loop: true, fast: 0.16 }, null, [y({}), y({ h: [-3, 9.8], n: [-3.4, 18.2], a: [8.4, 12.2], r: -5 }), y({ n: [-2, 18.8] }), y({ h: [-3.2, 9.6], n: [-3.8, 18], a: [8.2, 12], r: -10 })]);
  clip('wd_snatch', [90, 260, 300], { fast: 0.03, snap: [0, 0.3, 0] }, null, [y({ h: [0, 10.6], n: [2, 19.6], a: [7, 24], o: [-6, 12], of: 0, r: 14 }), y({ h: [2, 7], n: [8, 13.4], b: -1.4, f: [9, 0], g: [-9, 0], a: [16, 7], o: [10, 8], r: -24 }), y({ h: [-5, 8], n: [-6.4, 15.4], b: 1, f: [7, 0], g: [-6, 0], a: [8.4, 11], o: [3, 10], r: 0 })]);
  clip('wd_strain', [380, 420, 380, 460], { loop: true, fast: 0.14 }, null, [y({ h: [-6.4, 7.6], n: [-10, 14.6], b: 1.2, f: [7, 0], g: [-4.6, 0], a: [4.6, 12], o: [1, 10.4], r: 4 }), y({ h: [-7, 7], n: [-11.4, 13.4], b: 1.4, f: [7, 0], g: [-4.6, 0], a: [3.4, 11], o: [0, 9.6], r: 12 }), y({ h: [-6.4, 7.4], n: [-10.4, 14.4], b: 1.2, f: [7, 0], g: [-4.6, 0], a: [4.4, 11.8], o: [1, 10.2], r: 2 }), y({ h: [-7, 7], n: [-11.6, 13.2], b: 1.4, f: [7, 0], g: [-4.6, 0], a: [3.2, 10.8], o: [0, 9.4], r: 8 })]);
  // hand under hand: 0 the near hand is down at the strap, 1 the other has taken over
  clip('wd_pay', [300, 300], { loop: true, fast: 0.1 }, [{ h: [-2, 15], n: [4, 24.6], b: -1.4, f: [3, 0], g: [-3, 0], a: [14, 9], s: -80, o: [-4, 14], r: -12 }, { h: [-2, 15.4], n: [2, 26], b: -0.8, f: [3, 0], g: [-3, 0], a: [8.6, 16], s: -80, o: [-4, 14], r: -4 }], [y({ h: [-2, 9.6], n: [0.6, 17.6], a: [12, 9.4], o: [4, 14], r: -20 }), y({ h: [-2.6, 9.8], n: [-0.4, 18.2], a: [4, 14.6], o: [12, 9.4], r: -14 })]);
  clip('wd_nod', [260, 300, 300, 500], { fast: 0.14 }, null, [y({ r: 4 }), y({ n: [-1, 18.4], r: -30 }), y({ r: -2 }), y({ r: -4 })]);
  clip('wd_look', [500, 1200], { fast: 0.2 }, null, [y({ h: [-1, 10], n: [2.6, 18.2], b: -0.8, r: -26 }), y({ h: [-1, 9.8], n: [3.4, 17.8], b: -1, r: -32 })]);
  // the sword comes out, goes up, and your strap is gone. The other hand has held it out to the blade
  clip('wd_cut', [200, 420, 50, 260, 500], { contact: 2, snap: [0, 0.4, 0, 0.3, 0], fast: 0.1 }, null, [
    { h: [-2.4, 10.4], n: [-1.6, 19], b: 0.2, f: [6, 0], g: [-6, 0], a: [2, 14], s: 118, in: 1, o: [11, 12.4], of: 1, r: -4 },
    { h: [-3.4, 10.2], n: [-4, 19], b: 1, f: [7, 0], g: [-6, 0], a: [-6, 27], s: 132, e: 1, o: [11.6, 12.6], of: 1, r: -14, y: -14 },
    { h: [1.6, 8.8], n: [6, 16.4], b: -1, f: [9, 0], g: [-8, 0], a: [14, 8.4], s: -26, o: [9, 13.4], of: 1, r: -18, y: 14 },
    { h: [1.8, 8.4], n: [6.4, 15.6], b: -1.2, f: [9, 0], g: [-8, 0], a: [12, 5.4], s: -48, o: [4, 14], of: 1, r: -12, y: 18 },
    { h: [0, 10], n: [1.6, 18.8], b: -0.3, f: [6, 0], g: [-6, 0], a: [8, 8], s: -52, o: [1, 12], of: 1, r: -20 }]);
  // the open hand
  clip('wd_open', [120, 500, 900], { fast: 0.04 }, null, [y({ h: [-1, 10.6], n: [0.6, 19.6], a: [13, 15], o: [2, 10], e: 1, r: -26 }), y({ h: [-0.8, 11], n: [0.8, 20], a: [13, 16.4], o: [0, 10], of: 0, e: 1, r: -30 }), y({ h: [-0.8, 11], n: [0.4, 20], a: [12, 15.8], o: [-1, 10], of: 0, e: 1, r: -26 })]);
  clip('wd_tug', [90, 240, 420], { fast: 0.03 }, null, [y({ h: [1, 9.6], n: [5, 17.4], b: -0.6, a: [15, 7.4], o: [0, 11], r: -30 }), y({ h: [0, 10.2], n: [2, 18.6], a: [12.6, 9], o: [0, 11], r: -26 }), y({ h: [-0.6, 10.8], n: [0.4, 19.8], a: [9, 12], o: [2, 11], r: -30 })]);
  clip('wd_rest', [900, 900], { loop: true, fast: 0.24 }, null, [y({ h: [-0.6, 11], n: [0.2, 20], b: 0, f: [4, 0], g: [-4, 0], a: [8, 11.6], o: [1, 10], r: -26 }), y({ h: [-0.6, 10.9], n: [0.3, 19.8], b: 0, f: [4, 0], g: [-4, 0], a: [8, 11.4], o: [1, 9.8], r: -30 })]);
  var HB = { h: [-2, 15], n: [3.4, 25.4], b: -1.2, f: [3, 0], g: [-3, 0], a: [13, 12], s: -86, o: [-4, 13], r: 10 }; function h(q) { return mix(HB, q); }
  clip('wd_bear', [800, 700, 900, 700], { loop: true, fast: 0.2 }, [h({}), h({ n: [4.4, 24.4], a: [13.6, 11], r: 4 }), h({ r: 14 }), h({ n: [4.6, 24.2], a: [13.6, 10.8], r: 8 })]);
  clip('wd_wind', [170, 150, 150, 170, 170, 150, 200], { fast: 0.1 }, [h({ a: [13, 11] }), h({ a: [15, 17], r: 0 }), h({ a: [10, 20], r: -6 }), h({ a: [8, 14], r: -12 }), h({ a: [14, 16], r: -6 }), h({ a: [10, 19.6], r: -4 }), h({ a: [11, 13], r: 0 })]);
  clip('wd_haul', [80, 260, 160, 400], { fast: 0.03, snap: [0, 0.3, 0, 0] }, [h({ h: [1, 14], n: [9, 21.6], b: -2, a: [19, 5], r: 22 }), h({ h: [-1, 13.6], n: [6, 21.6], b: -2, a: [18, 7], r: 24 }), h({ h: [2, 13], n: [11, 19.6], b: -2.4, a: [21, 3], r: 28 }), h({ h: [1, 12.6], n: [9, 19.4], b: -2.4, a: [20, 4], r: 34 })]);
  clip('wd_over', [120, 300], { fast: 0.05 }, [h({ h: [3, 14], n: [13, 15], b: -2, a: [20, 1], o: [2, 9], r: 10 }), h({ h: [-1, 22], n: [6, 12], b: 1, a: [9, -4], o: [2, 14], r: -34 })]);
  clip('wd_give', [240, 400, 300], { fast: 0.14 }, [h({ a: [16, 14] }), h({ h: [1, 15.4], n: [8, 25], a: [25, 15], r: 4 }), h({ h: [0, 15.8], n: [2, 27], a: [10, 14], r: 0 })]);
  clip('wd_stoop', [260, 240, 240, 260], { loop: true, fast: 0.16 }, [h({ h: [-2, 13], n: [6, 20], b: -2, a: [12, 6], r: -26 }), h({ h: [-2, 13], n: [7, 19], b: -2.2, a: [15, 4], r: -30 }), h({ h: [-2, 13.4], n: [6, 20.4], b: -2, a: [11, 6], r: -26 }), h({ h: [-2, 13], n: [7, 19], b: -2.2, a: [15, 4.4], r: -30 })]);
  clip('wd_up', [420, 1600], { fast: 0.2 }, [h({ h: [-1, 15.6], n: [0.4, 26], b: 0.2, a: [7, 12], r: 34 }), h({ h: [-1, 15.8], n: [-1, 26.4], b: 0.5, a: [6.4, 12], r: 50 })]);
  clip('wd_light', [900, 900], { loop: true, fast: 0.3 }, [h({ h: [-1, 16.4], n: [0.4, 28], b: 0, a: [6, 13], r: -10 }), h({ h: [-1, 16.6], n: [0.2, 28.2], b: 0, a: [6.4, 13.2], r: -4 })]);

  // ================================================================ the hole, drawn at two dots a unit like the box
  var PIT = null, BED = null, PW = 92, PH = 136, OFF = 3;
  function rim(K, yy, side) { return HW + (K.big(side * 7 + 3, yy, 13) - 0.5) * 8 + (K.big(side * 5 + 9, yy, 4) - 0.5) * 3 - M.min(6, yy * 0.05); }
  function pit(v, bed) {                                               // bed: with its ground, lit; without: it goes on down
    var K = R.Grit.kit; return K.sheet(PW * 2, PH * 2, function (X, Y) {
      var x = X / 2 - PW / 2, yy = Y / 2 - OFF, f = K.fl(X + v * 40, Y + v * 9), s = K.st(X + v * 17, Y + v * 29), d = rim(K, yy, x < 0 ? 0 : 1) - M.abs(x) + (f - 0.5) * 2, b, t, u;
      if (yy < 0) return -1; if (d < -2.4) return -1; if (d < 0) return yy < 3 ? (f > 0.2 ? 5 : 0) : f > 0.36 ? (yy < 50 || bed ? 4 : 2) : 0; if (d < 2) return 0;
      if (bed && yy > DEEP + 7) return -1; if (bed && yy > DEEP) return yy < DEEP + 1.5 ? (f > 0.1 ? 6 : 4) : s > 0.4 + (yy - DEEP) * 0.08 ? 4 : 0;
      b = yy + (K.big(x + 60, 2, 20) - 0.5) * 9; b = ((b % 15) + 15) % 15; u = bed ? yy * 0.36 - (yy > 30 ? (yy - 30) * 0.7 : 0) : yy;      // how deep the light has come
      t = u < 9 + (f - 0.5) * 8 ? (s > 0.3 ? 5 : 4) : u < 21 + (f - 0.5) * 10 ? (s > 0.66 ? 5 : s > 0.3 ? 4 : 3) : u < 36 ? (s > 0.74 ? 4 : s > 0.44 ? 3 : 2) : u < 56 ? (s > 0.84 ? 3 : s > 0.6 ? 2 : s > 0.4 ? 1 : 0) : s > 0.93 ? 2 : s > 0.86 ? 1 : 0;
      if (d < 7 && s > 0.42) t = M.max(0, t - 1); if (b < 1 && f > 0.4) t = M.max(0, t - 2); return t;
    });
  }
  function* bake() { var v, a = [], b = []; if (PIT) return; for (v = 0; v < 3; v++) { a.push(pit(v, false)); yield 0.02; b.push(pit(v, true)); yield 0.02; } PIT = a; BED = b; }

  // ================================================================ small tools
  function tw(o, k, v, s, e) { return R.Engine.tween(o, k, v, s, e || 'io'); }
  function rnd(a, b) { return a + M.random() * (b - a); }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  function cam(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 5; }
  function hand(a, i) { var q = G.stateOf(a).P; return [a.x + (a.flip ? -1 : 1) * q[i], a.y - q[i + 1]]; }                          // 11 the near hand, 16 the other
  function ramp() { return HUES[ST.k > 0.6 ? ST.hue : 0]; }
  function pour(deed, x, yy, k, sec) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = yy; ST.k = 0.001; tw(ST, 'k', k, sec, 'out'); }
  function fill(g, c, x, yy, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x * 2) / 2, M.round(yy * 2) / 2, M.max(0.5, M.round(w * 2) / 2), M.max(0.5, M.round(q * 2) / 2)); }
  function drops(Q, x, yy, n, vx, vy, w) { while (n-- > 0) Q.drops.push({ x: x + rnd(-w, w), y: yy, vx: vx + rnd(-40, 40), vy: vy * rnd(0.4, 1), r: rnd(1, 3.2), c: 3 + (M.random() * 3 | 0) }); if (Q.drops.length > 140) Q.drops.splice(0, Q.drops.length - 140); }

  function rope(g, m, x0, y0, x1, y1, sag, ox, fy) {                    // as R.WakeBox.rope, but it may go on below the floor
    var n = M.max(3, M.ceil(M.hypot(x1 - x0, y1 - y0) * 1.3 + sag * 2)), i, j, u; for (j = 0; j < 2; j++) for (i = 0; i <= n; i++) { u = i / n; if (j) fill(g, m[(i + (sag > 3 ? i >> 2 : 0)) % 9 === 0 ? 3 : 5], x0 + (x1 - x0) * u - ox - 0.5, fy + y0 + (y1 - y0) * u + sag * 4 * u * (1 - u) - 0.5, 1.5, 1.5); else fill(g, m[0], x0 + (x1 - x0) * u - ox - 1.5, fy + y0 + (y1 - y0) * u + sag * 4 * u * (1 - u) - 1.5, 3.5, 3.5); }
  }
  // how low the upper side of the box is under x, also when it hangs in the hole
  function lid(Q, x) { var e = Q.b.a - Q.d * PI / 2; return Q.b.y - 10.5 / M.cos(e) + (x - Q.b.x) * M.tan(e); }
  // from here on he is below the floor. The stage lets no cloth fall lower than the floor, so he stays at 0 for it and is drawn from here, Q.deep further down
  function sink(S, Q, y) { S.kit.halt(S.V); S.V.y = 0; S.V.airborne = false; S.V.hidden = true; Q.deep = y; }

  // ---------------------------------------------------------------- what is on the stage besides the two of you
  function hang(S, c, d) {
    var st = S.st, b = S.o.coffin, Q = S.wd = { c: c, d: d, open: 0, bed: 0, heap: 0, crack: 0, own: false, b: { x: c, y: -11, a: d * PI / 2 }, sway: 0, you: '', his: '', sy: 0, sh: 0, yi: 11, tail: 0, stub: 0, stand: false, home: 0, line: null, deep: null, drops: [], t: 0 };
    function gone() { return !R.WakeBox || R.WakeBox.stage() !== S; }
    Q.back = function (g, ox, fy) { if (gone()) { if (st.behind === Q.back) st.behind = null; return; } hole(S, Q, g, ox, fy); };
    Q.over = function (g, ox, fy) { if (gone()) { if (st.front === Q.over) st.front = null; return; } things(S, Q, g, ox, fy); };
    Q.each = function (dt) {
      var q, i, s; if (gone()) { if (st.each === Q.each) st.each = null; return; } Q.t += dt; R.Grit.rush.k = 0;      // the place stays: what happens in the hole must be seen
      if (Q.own) { s = M.sin(Q.t * 1.5) * Q.sway; b.mode = 'held'; b.job = null; b.who = null; b.front = true; b.x = Q.b.x + s * 2.4; b.y = Q.b.y + M.abs(s) * 0.8; b.a = Q.b.a + s * 0.05; }
      if (Q.stand) Q.deep = lid(Q, S.V.x) + 1;                                                 // he is on the box
      for (i = Q.drops.length - 1; i >= 0; i--) { q = Q.drops[i]; q.vy += 330 * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.vy > 0 && q.y > (M.abs(q.x - c) < HW - 3 && Q.heap < 0.5 ? 90 : 1)) Q.drops.splice(i, 1); }
    };
    st.behind = Q.back; st.front = Q.over; st.each = Q.each; return Q;
  }
  function hole(S, Q, g, ox, fy) {
    var v = M.floor(S.st.clock * 6) % 3, K = R.Grit.kit, m = ramp(), x = Q.c - ox, i, w, j, q, top;
    if (Q.crack > 0 && Q.open < 1) for (i = -1; i < 2; i += 2) { q = 0; for (j = 0; j < HW * Q.crack; j += 3) { w = q; q = (K.h(j, i + 1, 61) - 0.3) * 7; fill(g, m[0], x + i * j - 1, fy + M.min(w, q) - 1, 4, M.abs(q - w) + 3); if (j % 9 === 0) fill(g, m[5], x + i * j, fy + q + 2, 3, 1); } }
    if (!(Q.open > 0) || !PIT) return;
    function draw(hue) {
      var p = M.round(PH * 2 * M.min(1, Q.open)), r; w = M.round(PW * 2 * cl(Q.open * 1.6, 0, 1)); if (p > 1 && w > 1) g.drawImage(PIT[v].get(hue), PW - w / 2, 0, w, p, x - w / 4, fy - OFF, w / 2, p / 2);
      if (Q.bed > 0) { r = Q.bed * 78; g.save(); K.torn(g, x, fy + DEEP, r); g.clip(); g.drawImage(BED[v].get(hue), x - PW / 2, fy - OFF, PW, PH); g.restore(); }
    }
    if (ST.hue && ST.k >= 1) draw(ST.hue); else { draw(0); if (ST.hue && ST.k > 0) { g.save(); K.torn(g, ST.x - ox, fy + ST.y, ST.k * 520); g.clip(); draw(ST.hue); g.restore(); } }
    if (Q.heap > 0) for (i = -HW - 3; i <= HW + 3; i++) {                                                                         // earth, from the bottom up, and at last higher than the floor
      q = 1 - M.abs(i) / (HW + 6); top = 96 * (1 - Q.heap) - 9 * M.pow(q, 0.7) * Q.heap + (K.big(i + 50, 3, 7) - 0.5) * 7 * M.min(1, 2 - Q.heap * 1.4); if (M.abs(i) > HW - 3) top = M.max(top, 0); if (top > 100) continue;
      fill(g, m[0], x + i, fy + top, 1, 100 - top); if (K.h(i, v, 5) > 0.24) fill(g, m[4], x + i, fy + top, 1, 1.5); if (K.h(i, v, 6) > 0.5) fill(g, m[2], x + i, fy + top + 4 + K.h(i, 1, 7) * 16, 1, 3);
    }
  }
  // those who had left come back to the edge. One is there: he belongs to the place again (o.mourn), and the next one is on his way
  function back(S, Q, g, ox, fy, m) {
    var o = S.o, W = R.WakeBox, i, w, s, u, st; function bx(X, Y, w, h) { fill(g, m[0], X - ox, fy + Y, w, h); }
    for (i = o.mourn; i < 9; i++) { w = W.WHO[i]; s = w[0] < 180 ? -1 : 1; u = 1.1 + i * 0.24 - (Q.t - Q.home); if (u <= 0) { if (o.mourn === i) o.mourn = i + 1; else u = 0; } if (u > 2.4) continue; st = M.floor(u * 5) & 1; W.figure(bx, w[0] + s * u * 26, W.TOP - 2 - st, w[1], w[2], -s * 2, true, st, 0, 0); }
  }
  function things(S, Q, g, ox, fy) {
    var W = R.WakeBox, m = ramp(), P = S.P, V = S.V, a = hand(P, Q.yi), dy = Q.deep || 0, b, c, i, q, u, s;
    if (Q.deep !== null && Q.deep < 130) R.Art.live7(g, V, V.x - ox, fy + dy, S.st.clock, 0);
    if (Q.you && !P.hidden) { b = W.at(0, -25); rope(g, m, a[0], a[1], b[0], b[1], Q.sy, ox, fy); }
    if (Q.his && !(Q.his === 'r' && V.hidden && Q.deep === null)) { c = Q.his === 'r' ? hand(V, 11) : hand(P, 11); if (Q.his === 'r') c[1] += dy; b = W.at(0, 25); rope(g, m, c[0], c[1], b[0], b[1], Q.sh, ox, fy); }
    if (Q.tail > 0 && !P.hidden) { b = hand(P, Q.yi === 11 ? 16 : 11); rope(g, m, a[0], a[1], b[0], b[1], 0, ox, fy); rope(g, m, b[0], b[1], b[0] - Q.d * 6, M.min(-1, b[1] + 6 + Q.tail * 16), 2, ox, fy); }      // what is still to be paid out
    if (Q.stub) { b = hand(P, Q.stub); s = M.sin(S.st.clock * 2.1) * 1.4; rope(g, m, b[0], b[1], b[0] + s, M.min(-1, b[1] + 11), 1, ox, fy); }                                                                    // the cut end
    if (Q.line) {                                                                                                                 // over the lip and down into the dark
      rope(g, m, a[0], a[1], Q.c - Q.d * (HW - 5), -0.5, Q.line.sag, ox, fy);
      for (i = 0; i < 74; i++) { u = Q.c - Q.d * (HW - 5) + Q.d * M.sin(i * 0.09) * Q.line.sag * 0.4 - ox; fill(g, m[0], u - 1.5, fy + i, 3.5, 1); if (i < 60 || i & 2) fill(g, m[i % 9 === 0 ? 3 : 5], u - 0.5, fy + i, 1.5, 1); }
    }
    if (Q.home) back(S, Q, g, ox, fy, m);
    for (i = 0; i < Q.drops.length; i++) { q = Q.drops[i]; fill(g, HUES[ST.hue || 1][q.c], q.x - ox, fy + q.y, q.r, q.r + M.abs(q.vy) * 0.014); }
  }
  function box(Q, u, yy, a, sec, e) { tw(Q.b, 'x', Q.c + Q.d * u, sec, e); tw(Q.b, 'y', yy, sec, e); tw(Q.b, 'a', Q.d * a, sec, e); }      // a: PI / 2 level, less: his end is the higher one

  // ================================================================ he is beaten
  function* kneel(S) {
    var k = S.kit, P = S.P, V = S.V, W = R.WakeBox, o = S.o, b = o.coffin, d = V.x >= P.x ? 1 : -1, c, Q, X, t; k.reset(); W.hush = false; W.unride(); b.hide = false; o.pour = null; P.y = V.y = 0; P.airborne = V.airborne = false; ST.set('', 0);
    P.free = V.free = true; P.flip = d < 0; V.flip = d > 0; c = cl((P.x + V.x) / 2, 112, 248); c += (cl(c, 160, 200) - c) * 0.5; Q = hang(S, c, d); X = function (u) { return c + d * u; };
    // up once more, too tall, and the strap round his sleeve
    cam(S, 1.16, c, 5); t = cl(M.abs(P.x - X(-STAND)) / 80, 0.5, 0.9); k.play(P, M.abs(P.x - X(-STAND)) > 30 ? 'walk' : 'guard', t); k.go(P, X(-STAND), t, k.eIO); k.play(V, 'veilwalk'); k.go(V, X(STAND), t, k.eIO); tw(V, 'fill', 1.06, t); tw(V, 'lean', 0, t); W.open(0, 0.2); if (b.who !== 'r' || b.mode !== 'back') W.drag('r', 32); sfx('string', 0.5, 0.7); yield t * 0.7; yield* bake();
    // the last swing. It is not strong enough
    k.play(V, 'tell_S', 0.3, 0, 3); tw(V, 'lean', -14, 0.26, 'out'); sfx('string', 0.6, 0.8); k.play(P, 'sheathe7', 0.7); W.swing('r', { d: -d, from: PI * 1.02, to: PI * 0.56, r: 42, sec: 0.36, front: true, then: 'held' }); yield 0.36; sfx('whoosh_s', 0.5, 0.8); tw(V, 'lean', 16, 0.3); W.swing('r', { d: -d, from: PI * 0.56, to: 0.1, r: STAND - 3, sec: 0.34, front: true, then: 'held' }); yield 0.3;
    Q.b.x = b.x; Q.b.y = b.y; Q.b.a = b.a; Q.own = true; b.job = null; Q.his = 'r'; while (M.abs(Q.b.a - d * PI / 2) > PI) Q.b.a -= H.sgn(Q.b.a - d * PI / 2) * PI * 2; box(Q, 0, -11, PI / 2, 0.09, 'in'); yield 0.09;
    sfx('land', 0.4, 1); sfx('guard_break', 0.5, 0.7); sfx('stone', 0.5); k.shake(5); k.kick(0, 5); k.puff(X(-20), -d * 60, true); k.puff(X(20), d * 60, true); W.clods(c, -80, 8, 70); tw(Q, 'crack', 1, 0.3, 'out'); tw(V, 'fill', 0.86, 0.3); k.play(P, 'wd_hold'); k.play(V, 'wd_bear'); tw(V, 'lean', 4, 0.3); buzz([30]); tw(o, 'earth', 0, 0.8); yield 0.34; sfx('stone', 0.8, 0.5); sfx('crack', 0.7, 0.5); k.shake(1.5); W.clods(c, -4, 4, 50); yield 0.24;
    // and the floor of the grave is no floor
    sfx('door_burst', 0.6); sfx('stone', 0.36); k.shake(6); tw(Q, 'open', 1, 0.2, 'out'); H.stone(S, X(-26), -2, 7, -d); H.stone(S, X(26), -2, 7, d); k.puff(X(-34), -d * 70, true); k.puff(X(34), d * 70, true); box(Q, 7, 40, PI / 2 - 1.05, 0.26, 'in'); Q.sh = 5; k.play(P, 'wd_snatch', 0.1, 0, 0); X2(S, c); yield 0.22;
    Q.sh = 0; sfx('string', 0.36, 1); sfx('yank', 0.7); k.shake(3); k.play(V, 'wd_haul', 0.5); tw(V, 'lean', 12, 0.1, 'out'); k.go(V, X(STAND - 7), 0.16, k.eOut); tw(V, 'fill', 0.62, 0.3, 'out'); k.puff(X(STAND), d * 20, false); yield 0.14;
    Q.you = 'p'; k.play(P, 'wd_snatch', 0.4, 1, 2); k.go(P, X(-STAND + 6), 0.12, k.eOut); sfx('string', 0.5, 0.9); k.punch(0.06); buzz([20]); yield 0.3;      // the other strap has come up, and you have it
    // level again, up to the lip, two pulls
    k.play(P, 'wd_strain'); k.go(P, X(-STAND), 0.5, k.eIO); k.go(V, X(STAND), 0.6, k.eIO); box(Q, 1, 18, PI / 2 - 0.16, 0.42); sfx('string', 0.56, 0.6); yield 0.46; box(Q, 0, -4, PI / 2, 0.42); sfx('string', 0.68, 0.6); W.clods(c, 0, 4, 60); yield 0.4;
    k.play(P, 'wd_hold'); k.play(V, 'wd_bear'); tw(V, 'lean', 0, 0.5); tw(V, 'fill', 0.5, 0.9); sfx('gust', 0.7, 0.35); sfx('curtain', 0.8, 0.4); tw(Q, 'sway', 1, 0.8); cam(S, 1.26, c, 3); o.look = c; yield 0.5; S.wdt = 0;
  }
  // The box does not hang still while you think. By turns: it slips on his side; it slips on yours; somebody knocks in it; they throw down a first handful of earth. And he gets a little less
  function wait(S, dt) {
    var Q = S.wd, t = S.wdt || 0, n, u, k = S.kit, P = S.P, V = S.V, W = R.WakeBox, d; if (!Q) return; S.wdt = t + dt; d = Q.d; n = M.floor(S.wdt / 1.8); u = S.wdt - n * 1.8; t -= n * 1.8;
    function at(s) { return t < s && u >= s; } function X(v) { return Q.c + d * v; }
    if (!Q.slip) V.fill = 0.5 - M.min(0.1, n * 0.012) + M.sin(S.wdt * 1.3) * 0.025;
    switch (n % 4) {
      case 0: if (at(0.5)) { Q.slip = true; box(Q, 3, 9, PI / 2 + 0.36, 0.13, 'in'); sfx('string', 1.2, 0.6); k.play(V, 'wd_haul', 0.4); k.go(V, X(STAND - 11), 0.14, k.eOut); tw(V, 'fill', 0.72, 0.12); k.shake(2); W.clods(X(HW), 1, 7, 10); k.puff(X(HW + 8), -d * 30, false); }
        if (at(0.9)) { box(Q, 0, 3, PI / 2 + 0.12, 0.3); sfx('string', 0.6, 0.6); k.go(V, X(STAND - 4), 0.3, k.eIO); } if (at(1.35)) { box(Q, 0, -4, PI / 2, 0.36); k.go(V, X(STAND), 0.36, k.eIO); k.play(V, 'wd_bear'); tw(V, 'fill', 0.5, 0.4); sfx('string', 0.7, 0.5); } break;
      case 1: Q.slip = false; if (at(0.4)) { box(Q, -3, 8, PI / 2 - 0.34, 0.13, 'in'); sfx('string', 1.3, 0.6); k.play(P, 'wd_snatch', 0.4, 1, 2); k.go(P, X(-STAND + 10), 0.14, k.eOut); k.shake(2); W.clods(X(-HW), 1, 7, 10); k.puff(X(-HW - 6), d * 30, false); buzz([15]); }
        if (at(0.8)) { k.play(P, 'wd_strain'); box(Q, 0, 2, PI / 2 - 0.1, 0.34); k.go(P, X(-STAND + 3), 0.34, k.eIO); sfx('string', 0.6, 0.6); } if (at(1.3)) { box(Q, 0, -4, PI / 2, 0.34); k.go(P, X(-STAND), 0.34, k.eIO); k.play(P, 'wd_hold'); } break;
      case 2: [0.4, 0.66, 0.92].forEach(function (s, i) { if (at(s)) { box(Q, i & 1 ? 2 : -2, -9, PI / 2 + (i & 1 ? 0.08 : -0.08), 0.05, 'out'); sfx('stone', 1.2 - i * 0.1, 0.6); sfx('land', 1.3 - i * 0.12, 0.5); k.shake(1.2); if (!i) { k.play(V, 'wd_up', 0.2, 0, 0); W.gasp(0.5); } } if (at(s + 0.08)) box(Q, 0, -4, PI / 2, 0.1, 'in'); }); if (at(1.4)) k.play(V, 'wd_bear'); break;
      default: if (at(0.3)) { W.gasp(0.35); W.clods(Q.c - 26, W.TOP + 2, 9, 10, 30, 10); } if (at(0.7)) W.clods(Q.c + 28, W.TOP + 2, 9, 10, -30, 10); if (at(0.95)) { sfx('stone', 1.3, 0.4); k.shake(0.8); box(Q, 0, -1, PI / 2 + 0.05, 0.08); } if (at(1.2)) box(Q, 0, -4, PI / 2, 0.4);
    }
  }
  // the other box, if it lies where the hole opens, goes down with the floor
  function X2(S, c) { var z = S.o.second; if (z.mode === 'stuck' || M.abs(z.x - c) > HW + 17) return; z.mode = 'held'; z.job = null; tw(z, 'y', 420, 0.7, 'in'); tw(z, 'a', z.a + 0.7, 0.4, 'in'); sfx('clank', 0.5, 0.5); }
  function begin(S) { var Q = S.wd, k = S.kit; k.halt(S.P); k.halt(S.V); S.P.free = S.V.free = true; S.V.y = S.P.y = 0; tw(Q, 'sway', 0.2, 0.5); box(Q, 0, -4, PI / 2, 0.24); k.play(S.P, 'wd_hold'); k.play(S.V, 'wd_bear'); k.go(S.P, Q.c - Q.d * STAND, 0.24, k.eIO); k.go(S.V, Q.c + Q.d * STAND, 0.24, k.eIO); return Q; }
  function thud(S, v) { var k = S.kit; sfx('land', 0.34, v); sfx('big_bell', 0.36, v * 0.7); sfx('stone', 0.34, v * 0.8); k.shake(3 + 4 * v); k.kick(0, 4 * v); buzz([50]); }

  // ================================================================ BREAK: red
  function* broke(S) {
    var k = S.kit, P = S.P, V = S.V, W = R.WakeBox, o = S.o, Q = begin(S), d = Q.d, c = Q.c, X = function (u) { return c + d * u; }, i;
    // he winds it round his sleeve once more, to be sure
    cam(S, 1.36, X(9), 6); k.play(V, 'wd_wind', 1); sfx('string', 0.6, 0.5); yield 0.4; sfx('string', 0.72, 0.5); yield 0.45;
    cam(S, 1.36, X(-5), 7); Q.yi = 16; k.play(P, 'wd_cut', 0.3, 0, 0); sfx('draw', 0.8, 0.8); yield 0.28; k.play(P, 'wd_cut', 0.4, 1, 1); k.play(V, 'wd_up', 0.5, 0, 0); tw(V, 'fill', 0.62, 0.4); sfx('silence', 1, 0.8); yield 0.75;
    // it is through
    k.cut(P, 'wd_cut', 0.05); sfx('swing', 1.1, 0.6); yield 0.05; Q.you = ''; Q.stub = 16; k.line(X(-52), -34, X(-18), -2, 3, 0.2, 23, 20); sfx('screen_cut', 0.8, 0.8); sfx('string', 1.7, 1); sfx('deathblow', 0.8, 0.6); k.hold(0.16); k.shake(4); k.punch(0.1); buzz([40]);
    cam(S, 1.2, X(6), 7); box(Q, 12, 32, 0.16, 0.24, 'in'); yield 0.2;      // your end goes down, his does not
    // he holds it. All of it
    sfx('yank', 0.5); sfx('string', 0.3, 1); k.shake(4); k.play(V, 'wd_haul', 0.5); k.go(V, X(STAND - 9), 0.12, k.eOut); tw(V, 'lean', 9, 0.1, 'out'); tw(V, 'fill', 0.74, 0.12, 'out'); k.puff(X(STAND - 4), -d * 30, true); W.clods(X(HW), 0, 6, 8); tw(Q.b, 'a', -d * 0.1, 0.4); yield 0.5;
    for (i = 0; i < 2; i++) { sfx('shove', 0.7 - i * 0.12, 0.6); sfx('string', 0.36 - i * 0.05, 0.8); k.go(V, V.x - d * 5, 0.12, k.eOut); tw(Q.b, 'y', 38 + i * 5, 0.12, 'out'); k.puff(V.x + d * 10, d * 26, false); W.clods(X(HW), 0, 5, 8); k.shake(1.5); if (i) k.play(V, 'wd_up', 0.3, 0, 1); yield 0.36 + i * 0.3; }
    // then he does not
    k.play(V, 'wd_over', 0.42); sfx('whoosh_f', 0.5); sfx('curtain', 0.6, 0.9); k.go(V, X(13), 0.24, k.eIn); V.airborne = true; tw(Q.b, 'y', FAR + 40, 0.86, 'in'); tw(Q.b, 'x', X(9), 0.3); k.lift(V, -5, 0.12, k.eOut); yield 0.2; sink(S, Q, -4); tw(V, 'x', X(10), 0.3); tw(Q, 'deep', FAR, 0.74, 'in'); tw(V, 'fill', 0.8, 0.3); tw(V, 'lean', 0, 0.2); W.clods(X(HW - 4), 0, 10, 12, -d * 20); yield 0.75;
    Q.deep = null; Q.his = ''; k.halt(V); Q.own = false; o.coffin.hide = true; o.coffin.mode = 'held'; k.play(P, 'wd_cut', 0.3, 4, 4); yield 0.5;
    // it is a long way
    thud(S, 1); sfx('final_blow', 0.6, 0.6); W.clods(c, -84, 16, 160); drops(Q, c, 60, 60, 0, -430, 16); k.puff(X(-HW), -d * 50, true); k.puff(X(HW), d * 50, true); pour('break', c, 46, 0.24, 0.35); yield 0.35; tw(ST, 'k', 1, 1.3, 'in'); drops(Q, c, 50, 30, 0, -300, 18); cam(S, 1.02, c - d * 8, 2.4); k.play(P, 'wd_look'); sfx('gust', 0.5, 0.8); yield 0.8;
    // nobody stays, and the earth goes back where it was
    o.look = null; o.mourn = 0; tw(o, 'shut', 0.3, 1.6); tw(Q, 'heap', 1, 1.5, 'in'); for (i = 0; i < 5; i++) { W.clods(c, -96, 13, 46, 0, 60); sfx(i & 1 ? 'stone' : 'shove', 0.5 + i * 0.05, 0.5); if (i === 3) k.play(P, 'wd_rest'); yield 0.32; }
    k.shake(2); sfx('land', 0.5, 0.7); k.puff(X(-20), -30, true); k.puff(X(20), 30, true); yield 0.5; ST.set('break', 1);
  }

  // ================================================================ LETUP: gold
  function* letup(S) {
    var k = S.kit, P = S.P, V = S.V, W = R.WakeBox, o = S.o, Q = begin(S), d = Q.d, c = Q.c, X = function (u) { return c + d * u; }, i, y0;
    k.play(P, 'wd_nod', 0.9); cam(S, 1.3, c, 4); yield 0.5; k.play(V, 'wd_bear'); tw(V, 'fill', 0.62, 0.7); yield 0.4; Q.tail = 1;
    // hand under hand: his side, yours, his, yours. One is always a little ahead, the other waits for him
    for (i = 0; i < 4; i++) {
      y0 = -4 + (i + 1) * (DEEP - 11 + 4) / 4; k.play(i & 1 ? P : V, 'wd_pay', 0.2, 0, 0); if (i & 1) Q.yi = 11; sfx('string', 0.7 - i * 0.06, 0.55); box(Q, 0, y0 - 3, PI / 2 + (i & 1 ? -0.09 : 0.09), 0.26); yield 0.28;
      k.play(i & 1 ? V : P, 'wd_pay', 0.2, 1, 1); if (!(i & 1)) Q.yi = 16; sfx('string', 0.64 - i * 0.06, 0.4); box(Q, 0, y0, PI / 2, 0.24); tw(Q, 'tail', 1 - (i + 1) / 4.4, 0.3); if (i === 1) tw(Q, 'bed', 0.62, 0.9); if (i === 1) cam(S, 1.16, c, 2.4); W.clods(X(i & 1 ? HW : -HW), 2, 2, 4); yield 0.3;
    }
    // it has
    Q.tail = 0; sfx('land', 0.8, 0.55); k.puff(X(-22), -14, false, DEEP); k.puff(X(22), 14, false, DEEP); k.shake(1); Q.sway = 0; tw(Q, 'sy', 5, 0.5); tw(Q, 'sh', 6, 0.5); yield 0.55;
    sfx('bell', 0.7, 0.6); pour('letup', c, DEEP - 6, 0.16, 1.2); tw(Q, 'bed', 1, 0.8); Q.yi = 11; k.play(P, 'wd_rest'); yield 0.5;
    // nothing pulls at him any more
    Q.his = ''; sfx('string', 1.1, 0.3); k.play(V, 'wd_light'); tw(V, 'fill', 1.04, 0.8); tw(V, 'lean', 0, 0.4); sfx('gust', 1.1, 0.4); cam(S, 1.06, c, 2); yield 0.45; Q.home = Q.t; yield 0.3; tw(ST, 'k', 1, 2.4, 'io'); sfx('bell', 0.9, 0.45); yield 0.35;
    // over the edge like a sheet that somebody spreads, and down
    V.airborne = true; k.lift(V, -9, 0.6, k.eOut); k.go(V, X(3), 0.74, k.eIO); tw(V, 'fill', 1.12, 0.5); yield 0.75; S.st.top = 'p'; sink(S, Q, -9); V.x = X(3); tw(Q, 'deep', DEEP - 21, 1.2, 'io'); tw(V, 'fill', 0, 1.25, 'in'); sfx('curtain', 0.7, 0.4); yield 1.25; sfx('curtain', 1.3, 0.3); k.puff(c, 8, false, DEEP - 22); yield 0.3;
    // up there they take off their hats
    cam(S, 1, c, 2); o.look = null; yield 0.3; tw(o, 'hats', 1, 1.1, 'lin'); sfx('bell', 0.6, 0.4); yield 1.2;
    // and your strap, once
    sfx('string', 0.5, 0.6); tw(Q, 'sy', 0, 0.07, 'out'); k.play(P, 'wd_tug', 0.7); buzz([15]); yield 0.2; tw(Q, 'sy', 5, 0.4, 'out'); yield 0.6; k.play(P, 'wd_rest'); yield 0.4; ST.set('letup', 1);
  }

  // ================================================================ BETRAY: violet
  function* betray(S) {
    var k = S.kit, P = S.P, V = S.V, W = R.WakeBox, o = S.o, Q = begin(S), d = Q.d, c = Q.c, X = function (u) { return c + d * u; };
    // it begins like mercy: you nod, and hold out your hand for his strap
    k.play(P, 'wd_nod', 0.8); cam(S, 1.26, X(-4), 4); yield 0.5; k.play(V, 'wd_give', 0.9); tw(V, 'fill', 0.72, 0.5); pour('letup', X(-34), -18, 0.05, 1); k.go(V, X(HW + 7), 0.4, k.eIO); yield 0.4; Q.yi = 16; Q.his = 'p'; sfx('string', 0.8, 0.6); tw(ST, 'k', 0.001, 0.5, 'in');
    k.play(P, 'wd_strain'); box(Q, 0, 9, PI / 2 + 0.34, 0.3, 'out'); sfx('string', 0.4, 0.9); k.shake(1.5); k.puff(X(-STAND), -d * 24, false); yield 0.55; ST.set('', 0);      // all of it is yours now. It hangs askew
    // he sees it, and goes down to put it right
    k.play(V, 'wd_light'); tw(V, 'fill', 0.95, 0.4); tw(V, 'lean', 6, 0.5); sfx('gust', 1.2, 0.3); yield 0.55; V.airborne = true; S.st.top = 'p'; tw(V, 'fill', 0.8, 0.5); k.play(V, 'wd_stoop'); k.go(V, X(9), 0.55, k.eIO); k.lift(V, -6, 0.22, k.eOut); sfx('curtain', 0.9, 0.5); yield 0.26; sink(S, Q, -6); tw(V, 'x', X(9), 0.28, 'out'); tw(Q, 'deep', lid(Q, X(9)) + 1, 0.2, 'in'); yield 0.21;
    Q.stand = true; sfx('land', 1, 0.5); sfx('string', 0.34, 0.8); box(Q, 0, 20, PI / 2 + 0.3, 0.16, 'out'); k.shake(1.5); tw(V, 'lean', 0, 0.3); cam(S, 1.36, X(-9), 3); yield 0.45; box(Q, 0, 27, PI / 2 + 0.13, 0.3); sfx('stone', 1, 0.4); yield 0.42; box(Q, 0, 32, PI / 2, 0.34); sfx('stone', 1.1, 0.35); tw(V, 'x', X(4), 0.3); yield 0.5;
    // it is straight. He looks up
    k.play(V, 'wd_up', 0.5, 0, 1); tw(V, 'fill', 0.56, 0.5); o.look = P.x; sfx('silence', 1, 0.8); k.play(P, 'wd_look', 0.5, 0, 0); yield 1.05;
    // your hand
    k.play(P, 'wd_open', 0.6); Q.you = ''; Q.his = ''; Q.yi = 11; pour('betray', P.x + d * 16, -24, 0.09, 0.5); sfx('string', 1.5, 0.9); sfx('lie', 0.8, 0.7); k.hold(0.1); k.punch(0.08); buzz([40]); box(Q, 0, FAR + 30, PI / 2, 0.66, 'in'); yield 0.62; Q.stand = false; Q.deep = null; Q.own = false; o.coffin.hide = true; o.coffin.mode = 'held'; cam(S, 1.24, X(-12), 3); yield 0.5;
    thud(S, 0.8); W.clods(c, -84, 12, 150); k.puff(X(-HW + 4), -d * 30, true); k.puff(X(HW - 4), d * 30, true); tw(ST, 'k', 0.2, 0.3, 'out'); yield 0.4; tw(ST, 'k', 1, 1.5, 'io'); cam(S, 1.08, X(-8), 2); sfx('gust', 0.6, 0.6); yield 0.8;
    // you had not seen that he left the end of his strap round your sleeve
    o.mourn = M.min(o.mourn, 2); k.play(P, 'wd_rest'); Q.line = { sag: 6 }; yield 0.5; sfx('string', 0.4, 0.7); tw(Q.line, 'sag', 0, 0.08, 'out'); k.play(P, 'wd_tug', 0.6); k.go(P, P.x + d * 3, 0.1, k.eOut); W.clods(X(-HW), 0, 4, 5); buzz([20]); yield 0.5; tw(Q.line, 'sag', 5, 0.5); k.play(P, 'wd_rest'); yield 0.7; sfx('string', 0.34, 0.5); tw(Q.line, 'sag', 0, 0.3, 'out'); yield 0.5; ST.set('betray', 1);
  }

  F.on('wake', { kneel: kneel, wait: wait, break: broke, letup: letup, betray: betray });
})(globalThis.RIVAL = globalThis.RIVAL || {});
