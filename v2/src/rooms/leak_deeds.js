// SHOW ME MY RIVAL 2.0 - the Leak: he is beaten, and you do one of three things. See _fort.js (R.Fort.on) and leak_place.js.
// The picture has turned over (S.o.over 1): what stands upright now is what used to be the reflection, in the light, and the black half hangs below. So here
//   a.glass (R.Leak.own) is the one you see upright, and the body itself is the dark one underneath. When the two do not agree, that is the point of the scene.
// The colour of a deed comes out of the spot where it is done: dye() starts it, spread() lets it go on.
(function (R) {
  'use strict';
  if (!R.Fort || !R.Grit || !R.Grit.stain) return;
  var M = Math, F = R.Fort, H = F.H, ST = R.Grit.stain, s = H.sfx, G7 = R.Rig7;
  function tw(o, k, v, t, e) { return R.Engine.tween(o, k, v, t, e); }
  function cam(S, z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 3; }
  function dye(deed, x, y, k, t) { ST.hue = ST.DEED[deed]; ST.x = x; ST.y = y; ST.k = 0.001; tw(ST, 'k', k, t, 'out'); }
  function spread(k, t, e) { tw(ST, 'k', k, t, e || 'io'); }
  function begin(S) { var k = S.kit, st = S.st; S.busy = true; st.anchor = null; S.P.free = S.V.free = true; k.halt(S.P); k.halt(S.V); S.fx = { back: [], front: [], hook: null }; S.o.late = 0; S.lw = null;
    st.behind = function (g, ox, fy) { for (var i = 0; i < S.fx.back.length; i++) S.fx.back[i](g, ox, fy, st.clock); }; st.front = function (g, ox, fy) { for (var i = 0; i < S.fx.front.length; i++) S.fx.front[i](g, ox, fy, st.clock); }; return R.LeakW.open(S); }
  function wade(S, x) { var k = S.kit, P = S.P, t = M.abs(x - P.x) / 24; if (t < 0.05) return 0; k.play(P, 'walk'); P.haste = 0.6; P.flip = x < P.x; k.go(P, x, t, k.eLin); return t; }
  function* step(t, p) { for (var i = 0, n = M.max(1, M.round(t / 0.6)); i < n; i++) { s('plash', p + (i & 1) * 0.08, 0.45); yield t / n; } }
  function drop(x, v) { R.Leak.ring(x, v || 0.9); R.Leak.splash(x, 3, 0.5, 0); s('plash', 1.5, 0.7); }

  // ================================================================ bodies only for this. In: a hand that lets go, seen from the side
  function clip(n, dur, o, his, yours) { o.quiet = true; G7.clip(n, dur, o); G7.POSE.rival[n] = his || G7.POSE.rival.stand.slice(0, 1); G7.POSE.player[n] = yours || G7.POSE.player.stand.slice(0, 1); }
  clip('lk_open', [300, 260, 900, 900], { loop: true, loopFrom: 2, fast: 0.12 }, null, [
    { h: [0, 11], n: [2.4, 20], b: -0.4, f: [5, 0], g: [-5, 0], a: [-4, 9], l: 0, o: [13.6, 14.6], of: 1, fg: 1, r: -10 }, { h: [0, 11.2], n: [1.8, 20.2], b: -0.2, f: [5, 0], g: [-5, 0], a: [-4, 9], l: 0, o: [13.4, 17.6], oe: 1, of: 1, r: -4 },
    { h: [0, 11.2], n: [1.4, 20.4], f: [5, 0], g: [-5, 0], a: [-4, 9], l: 0, o: [13, 18.4], oe: 1, of: 1, r: -14 }, { h: [0, 11.2], n: [1.4, 20.2], f: [5, 0], g: [-5, 0], a: [-4, 9], l: 0, o: [13, 18.2], oe: 1, of: 1, r: -18 }]);
  // going down on his back, one arm still up where the hand was
  clip('lk_lost', [260, 500, 900], { fast: 0.16 }, [
    { h: [0, 14], n: [-3, 25], b: 0.8, f: [6, 0], g: [-2, 0], a: [12, 26], e: 1, l: 0, o: [-6, 18], oe: 1, fg: 1, r: 4 }, { h: [0, 12], n: [-7, 21], b: 1.2, f: [8, 2], g: [2, 0], a: [7, 33], e: 1, l: 0, o: [-12, 18], oe: 1, fg: 1, r: 20 },
    { h: [0, 11], n: [-8.6, 18], b: 1.4, f: [10, 4], g: [4, 1], a: [2, 35], e: 1, l: 0, o: [-15, 14], oe: 1, fg: 1, r: 30 }]);

  // ================================================================ to his chest in it. He does not look at you
  F.on('leak', {
    kneel: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, e, t; begin(S); ST.set('', 0); P.y = V.y = 0; o.over = o.over > 0.5 ? 1 : 0; e = V.x >= P.x ? 1 : -1; V.flip = e > 0; P.flip = e < 0;
      k.play(V, 'kneel', 0.3); cam(S, 1.15, V.x - e * M.min(30, M.abs(V.x - P.x) / 2)); s('plash', 0.5, 0.7); yield 0.4; tw(o, 'sinkRT', 2.4, 0.5, 'io'); tw(o, 'sinkPT', 0.6, 0.5); s('water_rise', 0.6, 0.6); s('big_bell', 0.35, 0.6); yield 0.5; k.play(V, 'lk_deep'); s('silence', 1, 0.7);
      t = wade(S, V.x - e * 44); cam(S, 1.45, V.x - e * 21, 1.6); yield* step(t, 0.6); k.play(P, 'stand'); P.flip = e < 0; yield 0.3; o.dripX = V.x - e * 20; yield 0.6; s('plash', 1.5, 0.6);
    },
    wait: function (S, dt) { S.lt = (S.lt || 0) + dt; if (S.lt > 2.6) { S.lt = 0; drop(S.V.x + (S.V.flip ? -1 : 1) * 8, 0.6); } },

    // ================================================================ BREAK: red. You wait
    // His hands come up. You fold your arms. He goes under, with the fingers last; bubbles, fewer, none. In the dark half he is still there
    break: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, e = V.x >= P.x ? 1 : -1, g, i, x = V.x, p; begin(S); g = R.Leak.own(S, 'r'); P.flip = e < 0; k.play(P, 'stand'); cam(S, 1.5, x - e * 20, 3); o.bubX = x;
      yield 0.3; k.play(g, 'lk_reach', 0.6, 0, 2); s('plash', 0.7, 0.8); R.Leak.splash(x, 8, 0.7, 0); R.Leak.ring(x, 1); yield 0.6; k.play(g, 'lk_hold'); s('silence', 1, 0.6); yield 0.5;       // he asks
      k.play(P, 'lk_fold'); s('tick', 0.5, 0.8); yield 0.8;                                                                                     // no
      for (i = 0; i < 3; i++) { s('yank', 0.35, 0.5); s('water_rise', 0.55 - i * 0.06, 0.8); s('big_bell', 0.36 - i * 0.03, 0.6); k.lift(g, 16 + i * 19, 0.5, k.eOut); R.Leak.ring(x, -1.6); R.Leak.splash(x, 9 - i * 2, 0.6, 0); o.bubK = 0.5 + i * 0.25; if (i === 0) dye('break', x, -4, 0.06, 0.8); else spread(0.06 + i * 0.07, 0.8); k.shake(1); yield 0.86; }
      cam(S, 1.8, x - e * 14, 1.4); k.lift(g, 78, 0.8, k.eIn); s('tide', 0.5, 0.6); yield 0.8; g.hidden = true; o.bubK = 1; spread(0.3, 1.4); for (i = 0; i < 5; i++) { s('plash', 1.1 - i * 0.08, 0.5); yield 0.18; }         // the fingers
      o.bubK = 0.35; for (i = 0; i < 3; i++) { s('plash', 0.8 - i * 0.1, 0.4 - i * 0.08); yield 0.3; } o.bubK = 0; s('silence', 1, 1); yield 0.9;                                                              // fewer. none
      s('final_blow', 0.4, 0.6); s('big_bell', 0.28, 0.9); R.Leak.ring(x, 2); spread(1, 1.6, 'out'); cam(S, 1.1, x - e * 24, 1.2); yield 1; p = R.Leak.own(S, 'p'); k.play(p, 'walk'); p.haste = 0.6; p.flip = e > 0; k.go(p, P.x - e * 30, 1.3, k.eLin); yield* step(1.2, 0.55); k.play(p, 'turnaway', 0.6, 0, 3); yield 0.3;      // you go. The one below stays with him
      ST.set('break', 1);
    },

    // ================================================================ LETUP: gold. You pull him out
    // Your hand, one pull, and the picture turns back with him. Then the water runs out of the tunnel, and there is one of him
    letup: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, e = V.x >= P.x ? 1 : -1, i, x = V.x; begin(S); yield* reach(S, e);
      dye('letup', x - e * 18, -14, 0.09, 1); s('bell', 1.1, 0.4); s('water_rise', 0.7, 0.8); tw(o, 'sinkRT', 1.4, 0.7, 'io'); R.Leak.ring(x, 1.4); yield 0.75;
      s('yank', 0.6, 0.6); s('whoosh_s', 0.4, 0.8); s('big_bell', 0.5, 0.8); tw(o, 'over', 0, 0.95, 'lin'); tw(o, 'sinkRT', 0, 0.8, 'io'); tw(o, 'sinkPT', 0, 0.8, 'io'); cam(S, 1.1, x - e * 20, 4); spread(0.22, 1); yield 0.46; s('bell', 0.9, 0.6); s('splash', 0.6); R.Leak.splash(x, 34, 1.3, 0); R.Leak.ring(x, 2.4); k.play(P, 'offhand', 0.3, 5, 5); k.play(V, 'takehand', 0.3, 5, 5); yield 0.6;
      k.play(V, 'stand'); k.play(P, 'stand'); s('tide', 0.8, 1); s('tide', 0.5, 0.8); for (i = 0; i < 3; i++) R.Leak.ring(x + e * i * 30, -1.6); tw(o, 'dry', 1, 2.4, 'io'); spread(1, 2.6); cam(S, 1, x - e * 20, 1); for (i = 0; i < 6; i++) { s('plash', 0.6 + i * 0.14, 0.5 - i * 0.06); yield 0.4; }      // it runs away from under them
      s('silence', 1, 0.5); s('step', 0.7, 0.6); cam(S, 1.35, x - e * 18, 2); yield 0.3; k.play(V, 'lookhands7', 1.1, 0, 2); yield 0.7; k.halt(V); V.flip = e < 0; k.play(V, 'stand'); s('step', 0.6, 0.7); yield 0.6; V.flip = e > 0; s('step', 0.66, 0.7); yield 0.35;        // stone. He looks for the other one
      k.play(V, 'bow', 0.9); s('bell', 0.8, 0.6); yield 0.6; k.play(P, 'bow', 0.8); yield 1; ST.set('letup', 1);
    },

    // ================================================================ BETRAY: violet. The same hand
    // It begins as mercy does. Then you open your fingers. In the dark half the two of you still hold on
    betray: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, e = V.x >= P.x ? 1 : -1, i, x = V.x, p, g, q; begin(S); yield* reach(S, e);
      dye('letup', x - e * 18, -14, 0.09, 1); s('bell', 1.1, 0.4); s('water_rise', 0.7, 0.7); tw(o, 'sinkRT', 1.1, 0.9, 'io'); R.Leak.ring(x, 1.4); cam(S, 1.75, x - e * 19, 2); yield 1; s('silence', 1, 1); yield 0.5;
      p = R.Leak.own(S, 'p'); g = R.Leak.own(S, 'r'); p.haste = g.haste = 1; P.haste = V.haste = 0.02; yield 0.4; ST.k = 0; k.play(p, 'lk_open'); s('tick', 0.5, 1); s('lie', 0.7, 0.6); k.hold(0.08); yield 0.34;       // you open it
      dye('betray', x - e * 16, -26, 0.07, 0.5); k.play(g, 'lk_lost'); s('deathblow', 0.5, 0.6); s('yank', 0.5, 0.5); k.go(g, x + e * 12, 1.3, k.eOut); cam(S, 1.5, x - e * 8, 5); yield 0.3; k.lift(g, 26, 0.5, k.eIn); yield 0.4; s('splash', 0.45); s('big_bell', 0.34, 0.9); R.Leak.splash(x + e * 12, 28, 1.1, 0); R.Leak.ring(x + e * 12, -2.6); k.shake(3); spread(0.2, 1); yield 0.2;
      o.bubX = x + e * 14; o.bubK = 0.6; k.lift(g, 40, 1.1, k.eLin); s('tide', 0.45, 0.7); yield 1.1; s('plash', 0.6, 0.6); k.lift(g, 84, 1, k.eIn); yield 0.8; g.hidden = true; s('plash', 0.4, 0.6); R.Leak.ring(x + e * 14, 1); o.bubK = 0.2; spread(1, 2.2); yield 0.6; o.bubK = 0;      // looking at your fingers
      cam(S, 1.2, x - e * 16, 1.4); yield 0.8; k.play(p, 'stand'); s('sheathe', 0.6, 0.4); yield 0.5; p.flip = e > 0; k.play(p, 'walk'); p.haste = 0.6; k.go(p, P.x - e * 26, 1.1, k.eLin); yield* step(1.1, 0.55); k.play(p, 'stand'); p.haste = 1; yield 0.5; ST.set('betray', 1);
    }
  });
  // your hand, and his in it
  function* reach(S, e) {
    var k = S.kit, P = S.P, V = S.V, t; P.flip = e < 0; V.flip = e > 0; cam(S, 1.6, V.x - e * 19, 2.4); t = wade(S, V.x - e * 38); if (t) { yield* step(t, 0.6); } k.halt(P); P.x = V.x - e * 38; P.haste = 1; P.flip = e < 0; S.st.top = 'p';
    k.play(P, 'offhand', 0.5, 0, 1); k.play(V, 'takehand', 0.8, 0, 1); s('plash', 0.6, 0.6); yield 0.8; k.play(P, 'offhand', 0.4, 2, 3); k.play(V, 'takehand', 0.4, 2, 3); s('land', 1.3, 0.4); s('bow', 0.8, 0.4); R.Leak.ring(V.x, 0.8); k.hold(0.05); yield 0.5;
  }
})(globalThis.RIVAL = globalThis.RIVAL || {});
