// SHOW ME MY RIVAL 2.0 - the Duel read from his body: THE LAST HOUR.
//   R.DuelFlow.last       your fifth cut. They go half round each other, stand, and cross ONCE. The picture is cut in two at the height of the blades. Nothing. Your knee gives; a piece of red falls. Then the cut opens, and there is light in it
//   R.DuelFlow.crossCut   an ordinary cut of this hour, in passing: you cut him        R.DuelFlow.crossHit   he cuts you        three ways each, afterwards you stand left and he right again
// The end of the hour goes on from here (won3 in rooms/duel_deeds.js): S.crossed says that they have crossed already. You left, he right, back to back, and the great sword cut through at its foot: that is why it falls.
// The pictures are the place itself (R.DuelRoom.place), painted for an eye of our own (st.wild): so it can be drawn twice, an upper and a lower half that have slid apart.
(function (R) {
  'use strict';
  var DF = R.DuelFlow; if (!DF || !R.DuelRoom || !R.Grit || !R.Grit.kit) return;
  var M = Math, PI = M.PI, G = R.Grit, K = G.kit, h = K.h, U = G.stain.HUES[0], RED = R.Pal.R7.cloth, E = R.Engine, S, k, P, V, st, A = null, AO = null, lastC = -1, lastH = -1, live = false;
  // the place does not smear behind these steps: the sign and the blow have to be seen
  if (R.Art.hit7) R.Art.hit7.lights = (function (f) { return function () { var r = f.apply(this, arguments); if (live) G.rush.k = 0; return r; }; })(R.Art.hit7.lights);
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function buzz(a) { try { if (E.buzz) E.buzz(a); } catch (e) { /* no motor */ } }
  function cl(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function sm(u) { u = cl(u); return u * u * (3 - 2 * u); }
  function out(u) { u = 1 - cl(u); return 1 - u * u * u; }
  function mix(a, b, u) { return a + (b - a) * u; }
  function box(g, c, x, y, w, q) { g.fillStyle = R.Pal.hex[c]; g.fillRect(M.round(x), M.round(y), M.max(1, M.round(w)), M.max(1, M.round(q))); }
  function* over(sec, f) { var t = 0; while (t < sec) { t = M.min(sec, t + 1 / 60); f(t / sec); yield 1 / 60; } }
  function fig(g, a, x, y, z, col, sy) { g.save(); g.imageSmoothingEnabled = false; g.translate(M.round(x), M.round(y)); g.scale(z, sy === undefined ? z : sy); try { R.Art.live7(g, a, 0, 0, st.clock, col === undefined ? 0 : 1, col); } finally { g.restore(); } }
  function begin(s, sc) { S = s; k = s.kit; P = s.P; V = s.V; st = s.st; if (AO !== s.o) { AO = s.o; A = R.DuelRoom.place(s.o); } }
  // a body: a thread of bone round it, so that it is found on the black half as well. flat: a cut-out
  function body(g, a, x, y, z, flat) { var n; for (n = 0; n < 4; n++) fig(g, a, x + (n === 0) - (n === 1), y + (n === 2) - (n === 3), z, U[flat ? 6 : 5]); fig(g, a, x, y, z, flat ? U[0] : undefined); }
  // ------------------------------------------------------------------ the picture. w: { cx, fy: how far the floor is moved, z, p: { x, y, z }, r, dx: how far the halves have slid, gap: how far the cut is open, cut: its height over the floor, long: shadows of ours, line, flat, over }
  function picture(w) {
    st.wild = function (g, H, fy) {
      var i, q, l, f = fy + (w.fy || 0), dx = w.dx || 0, gap = w.gap || 0, Y = f - (w.cut || 53), t = st.clock, v = M.floor(t * 6) % 3, was = S.o.shade;
      function back(c) { S.o.shade = false; try { A.back(g, t, { x: M.round(w.cx + c), y: 0 }, { floorY: f }); } finally { S.o.shade = was; } }
      function half(y0, y1, c, sy) { if (y1 <= y0) return; g.save(); g.beginPath(); g.rect(0, y0, 180, y1 - y0); g.clip(); g.translate(0, sy); back(c); g.restore(); }      // the eye goes a little to the one side for the upper half and to the other for the lower: so they slide, and no edge of the picture comes in
      if (w.flat) { box(g, U[6], 0, 0, 180, H); q = S.o.swordX - w.cx; box(g, U[0], q - 12 - dx, 0, 25, Y); box(g, U[0], q - 11 + dx, Y, 23, 14); }
      else if (dx < 0.5 && gap < 0.5) back(0); else { half(0, M.round(Y - gap * 0.7), dx, -M.round(gap * 0.7)); half(M.round(Y + gap * 0.3), H, -dx, M.round(gap * 0.3)); }
      if (G.lay) G.lay('duel', 'back', S.o);
      if (gap >= 0.5) { g.fillStyle = R.Pal.hex[U[6]]; for (i = 0; i < 180; i += 3) { q = K.big(i, 3, 40) * gap * 0.35 + h(i, v, 41) * 1.6; g.fillRect(i, M.round(Y - gap * 0.7 - q), 3, M.round(gap + q * 1.7)); } }
      else if (dx > 0.5 && !w.flat) for (i = 0; i < 180; i += 4) if (h(i >> 2, v, 42) > 0.12) box(g, U[i % 12 ? 6 : 0], i, Y, 4, 1);
      l = [[P, w.p], [V, w.r]]; if (w.r.y > w.p.y) l.reverse(); l.reverse();
      if (w.long) l.forEach(function (b) { var q = b[1]; if (w.flat) return; g.save(); g.translate(M.round(q.x + dx), M.round(f + (q.y || 0) + 1)); g.transform(1, 0, (q.x - w.sun) * 0.013, 1, 0, 0); g.scale(q.z * 1.25, -q.z * w.long); g.imageSmoothingEnabled = false; R.Art.live7(g, b[0], 0, 0, t, 1, U[0]); g.restore(); });
      if (!w.none) l.forEach(function (b) { var q = b[1]; if (w.flat && b[0] === V) for (i = 0; i < 46; i++) box(g, RED[i % 5 ? 4 : 3], q.x - 4 - i, f + q.y - 27 + M.sin(i * 0.16) * 2, 1, 4 - i * 0.07); body(g, b[0], q.x + (w.flat ? 0 : dx), f + (q.y || 0), q.z, w.flat); });
      if (w.line > 0) { q = w.line; for (i = -3; i < 4; i++) box(g, M.abs(i) === 1 ? U[6] : U[0], h(i, 1, 43) * 30 * (1 - q), Y + i * q, 180 - h(i, 2, 43) * 30 * (1 - q), 1); }
      if (w.over) w.over(g, f, t, H, v); if (G.lay) G.lay(null); return true;
    }; return w;
  }
  // a piece of his scarf that comes down like a leaf
  function rag(w) { var t0 = st.clock; w.over = function (g, f, t) { var u = t - t0, x = w.r.x + 2 - 15 * u + M.sin(u * 3.2) * 7, y = M.min(f - 28, f - 78 + u * 21 + M.cos(u * 6.4) * 2), i, s = y > f - 29 ? 0 : M.sin(u * 3.2 + 1); for (i = 0; i < 15; i++) box(g, U[0], x + i - 1, y + s * i * 0.5 + M.sin(t * 7 + i * 0.6) - 1, 2, 6); for (i = 0; i < 14; i++) box(g, RED[i % 4 ? 4 : 3], x + i, y + s * i * 0.5 + M.sin(t * 7 + i * 0.6), 1, 4); }; }
  // where the cut went through the great sword a thread of light stays, until it falls
  function thread() { var b = st.behind, f = function (g, ox, fy, H) { if (b) b(g, ox, fy, H); if (!S.crossedAt || S.o.turn > 0 || st.wild) return; var i, x = S.o.swordX - ox; for (i = -12; i < 13; i += 2) if (h(i, M.floor(st.clock * 6) % 3, 44) > 0.15) box(g, R.Pal.R7.bone[5], x + i, fy - 45, 2, 1); }; st.behind = f; }

  // ------------------------------------------------------------------ THE LAST CROSSING
  DF.last = function* (s, sc, res) {
    var o, w, m, a, i, dw; begin(s, sc); o = S.o; dw = o.dawn; S.crossed = S.crossedAt = false; sc.view = R.DuelWatch.clone(sc.F);      // the hour goes no further by his cuts: from here on by our hand
    try {
      // steel, once, as light as two glasses. Both step back from it: this one does not count. They both know which one will
      m = M.min(0.12, M.max(0.06, 0.1)); k.cut(V, { S: 'strike', G: 'guard', F: 'feint' }[res.real] || 'strike', m); k.go(V, P.x + 46, m, k.eIn); k.cut(P, res.k === 'G' ? 'parry' : res.k === 'F' ? 'feint' : 'strike', res.k === 'G' ? 0 : m); DF.D.look(1.7, (P.x + V.x) / 2); yield m;
      sfx('parry', 1.5, 0.7); sfx('bell', 1.4, 0.6); k.spark((P.x + V.x) / 2, -34, 7, -PI / 2, 1.8, 160, 23, 22); k.hold(0.1); yield 0.08; DF.D.still(); k.play(P, 'stand', 0.3); k.play(V, 'stand', 0.3); k.go(P, P.x - 16, 0.4, k.eOut); k.go(V, V.x + 16, 0.4, k.eOut); o.wind = 0; sfx('gust', 0.4, 0.5); yield 0.32;
      // far: at the foot of a sword as tall as the sky they go half round each other, and their shadows with them, like the hands of a clock
      w = picture({ cx: 90, fy: 6, long: 2.6, sun: 104, p: {}, r: {} }); function go(u) { var c = M.cos(u * PI) * 46, n = M.sin(u * PI); w.p = { x: 90 - c, y: -14 + 14 * n, z: 0.5 + 0.09 * n }; w.r = { x: 90 + c, y: -14 - 13 * n, z: 0.5 - 0.08 * n }; o.dawn = mix(dw, 1, sm(u)); }
      k.play(P, 'du_walk'); k.play(V, 'du_walk'); P.haste = V.haste = 1.2; P.flip = false; V.flip = true; go(0); a = 0; yield* over(1.3, function (u) { go(sm(u) * 0.4 + u * 0.6); if (u * 5 > a) { a++; sfx('step', 0.7 - a * 0.04, 0.4); } });
      P.haste = V.haste = 1; P.flip = true; V.flip = false; k.play(P, 'stand', 0.3); k.play(V, 'stand', 0.3); yield 0.3;
      // near: his blade before his face, yours before yours. Then both go down into the stance, and no sound is left
      w = picture({ cx: 90, fy: 32, long: 1.9, sun: 104, p: { x: 143, y: -32, z: 1 }, r: { x: 37, y: -32, z: 1 } }); P.x = P.px = 233; V.x = V.px = 127; k.halt(P); k.halt(V); k.play(V, 'du_salute', 0.8, 0, 1); yield 0.16; k.play(P, 'du_salute', 0.7, 0, 1); sfx('draw', 0.8, 0.4); yield 0.62;
      k.play(V, 'du_low', 0.7, 0, 1); k.play(P, 'du_low', 0.7, 0, 1); sfx('heartbeat', 0.7, 0.7); yield 0.5; sfx('heartbeat', 0.62, 0.6); yield 0.52;
      // ONE STEP. Black and bone, a line from edge to edge, and in it two cut-outs that go through one another
      res.health(); sc.sign = null; sc.note = null; DF.breath(2); sfx('screen_cut', 0.8); buzz([30]); w.flat = true; w.line = 1; w.p.z = w.r.z = 1.7; w.cut = 68; k.play(P, 'du_low', 2, 2, 3); k.play(V, 'du_low', 2, 2, 3); yield* over(0.07, function (u) { w.p.x = mix(143, 90, u); w.r.x = mix(37, 90, u); }); sfx('final_blow', 0.8, 1); sfx('door_burst', 0.5, 1); sfx('guard_break', 0.6, 1); sfx('thunder', 0.6, 1); sfx('cut_big', 0.6, 1); sfx('slam', 0.5, 1); sfx('big_bell', 0.45, 1); k.shake(5); k.hold(0.3); yield 0.02;
      yield* over(0.07, function (u) { w.p.x = mix(90, 34, u); w.r.x = mix(90, 130, u); w.dx = 11 * u; }); P.x = P.px = 124; V.x = V.px = 238; yield 0.75; yield* over(0.12, function (u) { w.line = 1 - u; }); w.line = 0; w.flat = false; w.dx = 11; w.p.z = w.r.z = 1; w.cut = 0; k.play(P, 'du_low', 0.5, 0, 1);
      // Nothing. The world has been cut and has not noticed yet
      yield 1.15;
      // which of the two? You stay as you are, low, your sword out
      sfx('land', 0.8, 0.45); yield 0.5;
      // and then a hand's breadth of red comes off him. He has not moved
      rag(w); sfx('tick', 0.5, 0.6); yield 0.9;
      // the consequence, without haste: the halves slide home, and in the cut there is light. It goes through the great sword, and through everything
      sfx('big_bell', 0.3, 0.9); sfx('stone', 0.35, 0.6); k.play(V, 'stand', 0.9); buzz([60]); yield* over(1.5, function (u) { w.dx = 11 * (1 - sm(u * 1.2)); w.r.x = mix(130, 148, sm(u * 1.2)); w.gap = 46 * sm(u); if (u > 0.5 && P.clip === 'du_low') { k.play(P, 'rise', 0.6); } }); k.play(P, 'stand', 0.3); yield 0.2;
      yield* over(0.55, function (u) { w.gap = 46 * (1 - sm(u)); }); sfx('bell_far', 0.5, 0.6); w.gap = 0; w.dx = 0; yield 0.12;
      // the stage takes over: the same two places, the same stances
      S.crossed = S.crossedAt = true; thread();
    } finally {
      st.wild = null; o.dawn = 1; o.wind = 0; k.halt(P); k.halt(V); P.y = V.y = 0; P.haste = V.haste = 1; P.trail = V.trail = 0; k.ts(1); P.x = P.px = 124; V.x = V.px = 238; P.flip = true; V.flip = false; P.free = V.free = true; k.cam.zf = 1; k.cam.zt = 1; k.cam.hold = k.cam.foc = 180; k.cam.look = 0; if (!res.done) res.health(); sc.sign = null;
    }
  };

  // ------------------------------------------------------------------ the ordinary cuts of this hour: in passing. W wins, L is cut
  function both(z) { DF.D.look(z || 1.15, 180); st.cam.fast = 9; }
  function wound(L, d) { L.hurt = 0.2; L.white = 40; k.blood(L.x, L === P ? -22 : -30, 4, d > 0 ? -0.35 : PI + 0.35); buzz(L === P ? [35] : [12]); }
  function flips(a, b) { P.flip = a; V.flip = b; }
  // back to their own sides: half a circle round one another, he behind, you before him, never taking the eyes off
  function* round(sec) { var x = P.x, y = V.x, m = mix((x + y) / 2, 180, 0.7), f; both(1.12); st.top = 'p'; flips(x > y, y > x); k.play(P, 'walk'); k.play(V, 'walk'); P.haste = V.haste = 1.7; k.go(P, m - 31, sec, k.eIO); k.go(V, m + 31, sec, k.eIO); sfx('step', 0.8, 0.5); f = sec * 0.5; yield f; flips(false, true); P.flip = false; V.flip = true; sfx('step', 0.7, 0.5); yield sec - f; }
  var WAYS = [
    // ONE STEP: the long low line, through him and out. He stands a moment before he knows
    function* (c, W, L, d, who) {
      var x = W.x, e = L.x + d * 40; k.cut(L, who === 'p' ? c.his : c.mine, 0.16); k.play(W, 'du_low', 0.07, 0, 1); W.trail = 0.12; yield 0.07; k.play(W, 'du_low', 1.2, 2, 3); k.go(W, e, 0.07, k.eIn); yield 0.035; c.res.health(); st.top = who; k.line(x, -24, e + d * 70, -26, 3, 0.24); k.hold(0.09); k.shake(2); sfx('cut_big', 0.9); yield 0.05; wound(L, d); DF.D.look(1.2, (e + L.x) / 2); st.cam.fast = 9; yield 0.34;
      k.play(L, 'dy_nod', 0.55, 0, 2); L.skid = 0.2; k.go(L, L.x - d * 5, 0.2, k.eOut); yield 0.3; yield* round(0.5);
    },
    // THE SHADOWS: nobody moves any more. The two stand on the edge of the world, and on the pale ground before them only their shadows cross, as tall as houses. After that it is so
    function* (c, W, L, d, who) {
      var w; k.cut(L, who === 'p' ? c.his : c.mine, 0.12); k.cut(W, 'strike', 0.1); k.go(W, L.x - d * 38, 0.1, k.eIn); yield 0.1; c.res.health(); st.top = who; wound(L, d); k.hold(0.07); k.spark(L.x - d * 6, -30, 9, d > 0 ? 0 : PI, 1.2, 230, 23, 21); sfx('cut_big', 1); yield 0.26;
      k.play(P, 'stand'); k.play(V, 'rk_watch'); k.halt(P); k.halt(V); flips(false, true); w = shades(who); sfx('whoosh_f', 0.6, 0.8); yield 0.12; yield* over(0.2, function (u) { w.p = mix(44, 136, u * u * (3 - 2 * u)); w.r = 180 - w.p; w.u = u; }); sfx('silence', 1, 0.6); yield 0.1; sfx('tick', 0.5, 0.5); yield* over(0.4, function (u) { w.cut = 1 + 15 * out(u * 1.4); });
      st.wild = null; P.x = P.px = 149; V.x = V.px = 211; both(1.4); k.cam.zf = 1.3; k.play(W, 'stand', 0.2); k.play(L, 'dy_nod', 0.6, 1, 4); sfx('step', 0.7, 0.5); yield 0.46;
    },
    // THE WHEEL: blade on blade they go once round each other, a whole turn. Who lets go first is cut
    function* (c, W, L, d, who) {
      var m = (P.x + V.x) / 2, a, f = function (u) { var q = u * PI * 2, n = M.cos(q) * 21; P.x = P.px = m - n; V.x = V.px = m + n; st.top = M.sin(q) > 0 ? 'p' : 'r'; flips(n < 0, n > 0); }; k.cut(V, c.his, 0.1); k.cut(P, c.mine === 'guard' ? 'parry' : c.mine, 0.1); k.go(V, m + 21, 0.1, k.eIn); k.go(P, m - 21, 0.1, k.eIn); yield 0.1;
      c.res.health(); k.spark(m, -32, 9, -PI / 2, 2, 180, 23, 22); sfx('parry', 1.1); both(1.45); k.hold(0.05); yield 0.2; k.halt(P); k.halt(V); k.play(P, 'lock'); k.play(V, 'lock'); sfx('shove', 0.8, 0.6); a = 0; yield* over(0.62, function (u) { f(sm(u)); if (u > 0.3 * (a + 1)) { a++; k.puff(P.x, 0, false); k.puff(V.x, 0, false); sfx('step', 0.8 + a * 0.1, 0.5); k.spark(m, -34, 3, -PI / 2, 3, 120, 23, 22); } }); f(0);
      st.top = who; k.cut(W, who === 'p' ? 'slash2' : 'strike', 0.05); k.play(L, 'swept', 0.12); yield 0.05; wound(L, d); k.line(L.x - d * 26, -14, L.x + d * 20, -48, 3, 0.18); k.hold(0.09); k.shake(2.5); sfx('cut_big', 1); k.go(L, L.x + d * 20, 0.32, k.eOut); DF.D.look(1.25, m + d * 10); L.skid = 0.32; k.play(L, 'stagger', 0.34, 0, 2); yield 0.42; k.play(L, 'stand', 0.2); yield 0.16;
    }];
  // the ground is a page of bone below the edge of the world; the bodies stand on the edge, their shadows lie on the page, feet to feet, until they let go of them
  function shades(who) {
    var w = { p: 44, r: 136, u: 0, cut: 0 }; st.wild = function (g, H) {
      var F = M.round(H * 0.4), i, q, t = st.clock, v = M.floor(t * 6) % 3, c, was = S.o.shade;
      S.o.shade = false; try { A.back(g, t, { x: 90, y: 0 }, { floorY: F }); } finally { S.o.shade = was; }
      if (G.lay) G.lay('duel', 'back', S.o); box(g, U[6], 0, F, 180, H - F); box(g, U[0], 0, F - 1, 180, 1);
      for (i = 0; i < 46; i++) { q = h(i, 1, 51); box(g, U[5], h(i, 2, 51) * 190 - 10, F + 3 + q * q * (H - F), 5 + q * 26, 1 + q); }      // the wind has gone over it
      c = M.min(2.1, (H - F) / 110); q = M.round(c * 27);
      function lay(b, x, y0, y1, dx) { g.save(); g.beginPath(); g.rect(0, F + y0, 180, y1 - y0); g.clip(); g.imageSmoothingEnabled = false; g.translate(M.round(x + dx), F + 1); g.scale(1.6, -c); R.Art.live7(g, b, 0, 0, t, 1, U[0]); g.restore(); if (b === V && y1 > c * 36) for (i = 0; i < 44; i++) box(g, RED[i % 5 ? 4 : 3], x + dx + 3 + i, F + c * 36 + M.sin(i * 0.13 + t * 9) * 3, 1, 9 - i * 0.14); }
      // who is cut comes apart at the belt: feet and all stay, the rest slides away over the page. Who cut is whole
      function shade(b, x, lost) { if (!lost || !w.cut) return lay(b, x, 0, H - F, 0); lay(b, x, 0, q, 0); lay(b, x, q + 4, H - F, w.cut * (b === P ? 1 : -1)); }
      shade(who === 'p' ? V : P, who === 'p' ? w.r : w.p, 1); shade(who === 'p' ? P : V, who === 'p' ? w.p : w.r);
      body(g, V, 136, F, 0.8); body(g, P, 44, F, 0.8); if (G.lay) G.lay(null); return true;
    }; return w;
  }
  var BAG = []; function pick() { if (!BAG.length) { BAG = [0, 1, 2].filter(function (i) { return i !== lastC; }); BAG.sort(function () { return M.random() - 0.5; }); if (lastC >= 0) BAG.push(lastC); } return BAG.shift(); }      // each of the three once, whoever wins, before one comes again
  function* cross(s, sc, res, who, i) {
    var c, NAME = { S: 'strike', G: 'guard', F: 'feint' }; begin(s, sc); live = true; c = { res: res, sc: sc, his: NAME[res.real] || 'strike', mine: NAME[res.k] || 'guard' }; DF.D.still();
    try { yield* WAYS[i](c, who === 'p' ? P : V, who === 'p' ? V : P, who === 'p' ? 1 : -1, who); }
    finally { live = false; st.wild = null; k.ts(1); k.halt(P); k.halt(V); P.trail = V.trail = 0; P.haste = V.haste = 1; P.y = V.y = 0; flips(false, true); if (P.x > V.x - 40) { c = (P.x + V.x) / 2; P.x = P.px = c - 31; V.x = V.px = c + 31; } k.play(P, 'idle'); k.play(V, 'rk_watch'); DF.D.still(); if (!res.done) res.health(); }
  }
  DF.crossCut = function* (s, sc, res) { var i = pick(); lastC = i; yield* cross(s, sc, res, 'p', i); };
  DF.crossHit = function* (s, sc, res) { var i = pick(); lastC = i; yield* cross(s, sc, res, 'r', i); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
