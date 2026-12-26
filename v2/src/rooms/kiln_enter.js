// SHOW ME MY RIVAL 2.0 - the Kiln: how it begins (8 s). A black room and one red line. It breathes, and it is him. The hammer gets up first and takes him with it. Two blows on the anvil; the third is for you.
(function (R) {
  'use strict';
  if (!R.Fort) return;
  var F = R.Fort, H = F.H, PI = Math.PI;
  F.on('kiln', { enter: function* (S) {
    var k = S.kit, P = S.P, V = S.V, st = S.st, cam = k.cam, o = S.o, m = S.mid, E = R.Engine, A = o.anvil, SM = R.Art.smith7, i, sfx = H.sfx, tick = st.tick;
    function tw(q, key, v, sec, e) { E.tween(q, key, v, sec, e || 'io'); }
    function* steps(n, gap, p) { for (var j = 0; j < n; j++) { yield gap; sfx('step', p + (j & 1) * 0.08, 0.6); } }
    // his blow on the anvil: the world rings
    function ring(x, y, v) { k.spark(x, y, 18 + 14 * v | 0, -PI / 2, 2.6, 300 + 80 * v, 23, 21); k.ring(x, y, 24 + 26 * v, 1, 0.2, 23, 4); k.shake(3 + 3 * v); k.kick(0, 4 + 3 * v); k.hold(0.06 + 0.05 * v); S.jolt(0.6 + 0.4 * v); S.flare(0.7 * v, 0.5); A.hot = 1; }
    try {
      P.free = V.free = true; o.fire = 0.02; SM.heat = 0; S.live.flare = S.live.jolt = 0; P.flip = false; V.flip = true; P.x = P.px = m - 92; V.x = V.px = m + 44; k.pose(V, 'kneel', 1); k.play(V, 'kneel'); V.hidden = true; cam.zf = 1; cam.zt = 1; cam.hold = cam.foc = m; cam.look = 0;
      k.play(P, 'walk'); k.go(P, m - 50, 1.5, k.eLin); yield* steps(1, 0.42, 0.7);
      // it breathes in
      sfx('gust', 0.5, 0.6); tw(o, 'fire', 0.26, 0.55); S.jolt(0.3); yield* steps(1, 0.42, 0.7); tw(o, 'fire', 0.07, 0.5); yield* steps(1, 0.42, 0.7); yield 0.1; k.play(P, 'idle', 0.2); yield 0.1;
      // and out, and this time it stays: there is a face on the heap of slag
      sfx('gust', 0.42, 0.9); sfx('ember', 0.6, 0.8); tw(o, 'fire', 0.5, 0.7); SM.heat = 0.5; S.live.jolt = 0.25; yield 0.2; V.hidden = false; yield 0.14; k.play(P, 'tell_G', 0.2, 0, 1); yield 0.3;
      H.jump(S, 1.75, V.x - 16); sfx('stone', 0.6, 0.7); yield 0.16; k.play(V, 'rise', 0.9, 0, 1); yield 0.3; sfx('eye_open', 0.6, 0.6); k.burst('ash', V.x, -44, 8, PI / 2, 2, 1); yield 0.36;
      // the hammer goes up, he is behind it
      H.jump(S, 1.3, m + 4); k.play(V, 'smithHeavy', 1.05, 0, 3); sfx('shove', 0.5, 0.8); tw(o, 'fire', 0.85, 0.9); 
      for (i = 0; i < 5; i++) { k.spark(V.x + 20 - i * 3, -1, 4, -0.5, 0.8, 150, 22, 20); yield 0.1; } sfx('clank', 0.5, 0.8); yield 0.5; sfx('silence', 1, 0.4); yield 0.1;
      // one
      k.cut(V, 'strike', 0.08); sfx('whoosh_s', 0.45); yield 0.08; ring(m - 2, -16, 0.7); sfx('clang', 0.55); sfx('big_bell', 0.8, 0.5); SM.heat = 0.55; k.play(P, 'guard', 0.12, 0, 2); k.go(P, P.x - 7, 0.25, k.eOut); P.skid = 0.25; yield 0.34;
      // two, and one of the hanging blades cannot bear it
      k.play(V, 'tell_S', 0.4, 2, 3); yield 0.34; k.cut(V, 'slash2', 0.07); yield 0.07; ring(m - 2, -16, 1); sfx('clang', 0.42); sfx('guard_break', 0.62, 0.7); sfx('big_bell', 0.62, 0.6); R.KilnRoom.drop(S, m - 78, { sec: 0.3, lean: 1 }); yield 0.3;
      k.play(P, 'crouchland', 0.2, 1, 3); k.go(P, m - 47, 0.2, k.eOut); P.trail = 0.2; yield 0.16; P.flip = true; k.play(P, 'tell_F', 0.16, 0, 1); yield 0.18;      // it comes down where you stood; you look at it
      // three: over the anvil
      sfx('leap', 0.5, 0.8); k.play(V, 'smithHeavy', 0.4, 2, 3); k.go(V, m + 16, 0.42, k.eIO); H.near(S, 1.22, m - 14); yield 0.22; P.flip = false; k.play(P, 'crouchland', 0.14, 0, 1); yield 0.18; sfx('silence', 1, 0.5);
      k.cut(V, 'smithHeavy', 0.1); sfx('whoosh_s', 0.36, 1); k.play(P, 'overback', 0.36); k.hop(P, m - 66, 15, 0.36); yield 0.1;
      o.scars.push(m - 34); k.hit.slabs(m - 34, -1, 1.1); k.hit.dust(m - 34, 0, 0.9); k.ring(m - 34, 0, 66, 0.22, 0.4, 21, 5); k.spark(m - 34, -3, 26, -PI / 2, 2.4, 330, 22, 20); k.shake(8); k.kick(-4, 8); k.hold(0.13); S.jolt(1); S.flare(1, 0.9); sfx('door_burst', 0.55); sfx('land', 0.45); sfx('guard_break', 0.5, 0.7); yield 0.3;
      k.play(P, 'land', 0.2); k.halt(P); P.y = 0; sfx('step', 0.8); yield 0.34;
      // he pulls it out of the floor, and it draws a line of fire back to him
      SM.heat = 0; tw(o, 'fire', 0.55, 1.1); tw(A, 'hot', 0, 1.6); k.play(V, 'smithLift', 1.05, 0, 3); sfx('stone', 0.5, 0.8); yield 0.24; k.go(V, m + 38, 0.8, k.eIO); H.near(S, 1.2, m); sfx('clash_s', 0.4, 0.7); for (i = 0; i < 5; i++) { k.spark(V.x - 40, -1, 5, -0.6, 0.8, 190, 22, 20); yield 0.07; }
      k.play(P, 'walk', 0.1); k.go(P, m - 38, 0.5, k.eIO); yield 0.45; k.play(P, 'idle', 0.24); sfx('clank', 0.6, 0.8); k.play(V, 'idle', 0.4); yield 0.4;
    } finally {
      SM.heat = 0; st.tick = tick; st.each = null; o.fire = Math.max(o.fire, 0.5); A.hot = Math.min(A.hot, 0.6); P.free = V.free = false; k.halt(P); k.halt(V); P.y = V.y = 0; P.airborne = V.airborne = false; P.land = V.land = ''; P.x = P.px = m - 38; V.x = V.px = m + 38; P.flip = false; V.flip = true; if (P.clip !== 'idle') k.play(P, 'idle'); if (V.clip !== 'idle') k.play(V, 'idle'); cam.hold = null; cam.zf = 0; cam.fast = 6;
    }
  } });
})(globalThis.RIVAL = globalThis.RIVAL || {});
