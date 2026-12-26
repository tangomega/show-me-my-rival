// SHOW ME MY RIVAL 2.0 - the Wake: how he comes.
// They let the box down on two ropes, with a black cloth over it. You are already down there. It lands. The cloth slides off, lies there, and gets up; there is nobody in it. He takes the strap, and the box is his.
(function (R) {
  'use strict';
  if (!R.Fort) return;
  var F = R.Fort, H = F.H, M = Math, PI = M.PI;
  F.on('wake', {
    enter: function* (S) {
      var k = S.kit, P = S.P, V = S.V, W = R.WakeBox, E = R.Engine, o = S.o, b = o.coffin, x = S.mid, c = S.st.cam, on = true, lay = 'top'; if (!W) return;
      P.free = V.free = true; c.hold = c.foc = x - 14; c.zf = 1.02; c.zt = 1.02; c.fast = 5; b.who = null; W.move(x + 14, -146, PI / 2 - 0.05, 0); b.ropes = 1; V.fill = 0; V.flip = true; k.play(V, 'veilbear'); P.x = P.px = x - 104; P.flip = false; o.look = x + 14;
      S.st.each = function () { if (!on) return; if (lay === 'top') { V.x = V.px = b.x; V.y = b.y - 9; V.airborne = true; } };      // the cloth lies over it like a pall
      W.move(x + 14, -108, PI / 2 + 0.05, 0.7, k.eLin); k.play(P, 'walk'); k.go(P, x - 50, 1.35, k.eLin); H.sfx('string', 0.5, 0.6); H.sfx('step', 0.7, 0.5); yield 0.45; H.sfx('step', 0.76, 0.5); yield 0.3;
      W.move(x + 14, -68, PI / 2 - 0.08, 0.6, k.eIO); H.sfx('string', 0.44, 0.6); yield 0.6; k.play(P, 'idle', 0.3);
      W.move(x + 14, -30, PI / 2 + 0.06, 0.62, k.eIO); H.sfx('string', 0.4, 0.6); yield 0.66;
      W.drop(); H.sfx('string', 0.9, 0.7); yield 0.24; H.sfx('big_bell', 0.5, 0.5); k.shake(4); k.ring(x + 14, 0, 60, 0.2, 0.5, 20, 4); k.play(P, 'guard', 0.2, 0, 1); E.tween(b, 'ropes', 0, 0.7, 'in'); yield 0.75;      // they have let go of the ropes
      // the cloth slides off, and lies there
      lay = ''; H.sfx('gust', 1.5, 0.35); V.airborne = true; k.go(V, x + 52, 0.42, k.eIn); k.lift(V, 0, 0.42, k.eIn); E.tween(V, 'fill', 0, 0.4, 'in'); c.hold = x + 4; yield 0.5; V.y = 0; V.airborne = false; H.sfx('curtain', 1.2, 0.4); k.puff(x + 52, 30, false); yield 0.42;
      // and gets up: the head first, then too tall, then as he is
      H.sfx('gust', 0.6, 0.6); E.tween(V, 'fill', 0.5, 0.36, 'out'); yield 0.44; E.tween(V, 'fill', 1.14, 0.44, 'io'); k.play(V, 'idle', 0.3); o.look = x + 50; yield 0.4; H.sfx('shove', 0.6, 0.5); o.mourn = 8; yield 0.12; E.tween(V, 'fill', 1, 0.3, 'io'); k.play(P, 'idle', 0.3); yield 0.42;
      // he pulls, and it comes late
      W.strap('r', 34); H.sfx('string', 0.7, 0.8); k.play(V, 'tell_G', 0.3, 0, 2); E.tween(V, 'lean', -10, 0.24, 'out'); yield 0.3; H.sfx('string', 0.52, 0.9); k.go(V, x + 74, 0.3, k.eIO); E.tween(V, 'lean', -20, 0.2, 'out'); yield 0.22;
      c.hold = x + 26; W.swing('r', { d: -1, from: -0.35, to: PI * 0.96, r: 40, sec: 0.62, up: 30, front: true, then: 'back' }); H.sfx('whoosh_s', 0.45, 0.8); yield 0.2; E.tween(V, 'lean', 12, 0.4, 'io'); yield 0.44;
      k.shake(3); H.sfx('land', 0.5, 0.9); H.sfx('stone', 0.5, 0.6); k.puff(V.x - 8, -50, true); k.puff(V.x + 8, 50, true); k.play(V, 'veilbear', 0.4); E.tween(V, 'lean', 2, 0.6, 'out'); yield 0.55;
      k.play(V, 'veilwalk'); k.go(V, x + 44, 0.9, k.eLin); k.play(P, 'walk'); k.go(P, x - 44, 0.4, k.eLin); E.tween(V, 'lean', 0, 0.5, 'io'); c.hold = x; H.sfx('step', 0.4, 0.5); yield 0.45; k.play(P, 'idle', 0.2); H.sfx('step', 0.42, 0.5); yield 0.45;
      on = false; S.st.each = null; k.play(V, 'idle', 0.3); V.fill = 1; V.lean = 0; o.look = null; P.free = V.free = false; c.hold = null; c.zf = 0; c.fast = 6;
    }
  });
})(globalThis.RIVAL = globalThis.RIVAL || {});
