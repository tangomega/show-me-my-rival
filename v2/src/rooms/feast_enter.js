// SHOW ME MY RIVAL 2.0 - the Feast: how he comes in (F.on enter), and what he does with himself between the blows. The place and R.FeastKit: feast_place.js, his body: feast_body.js.
(function (R) {
  'use strict';
  if (!R.Fort || !R.FeastKit) return;
  var M = Math, F = R.Fort, H = F.H, K = R.FeastKit, END = 326;
  function ting(p, v) { H.sfx('glass_clink', p, v === undefined ? 0.6 : v); }

  // The table is laid and dark. At its far end somebody hangs asleep over his own plate. You walk up between the plates, the candles take light one after the other, as if they were counting, and
  // the last one lights him. He lifts his mask, strikes his fork three times - and comes, chair and all, the whole length of the table, and nothing that stands in his way is asked
  F.on('feast', {
    enter: function* (S) {
      var k = S.kit, P = S.P, V = S.V, o = S.o, cam = S.st.cam, to = S.mid + 50, i, x, D = 126, was = null;
      function eye(x, t, z) { var a = cam.hold === null ? cam.foc : cam.hold; k.cam.zf = z; k.cam.fast = 30; pan = { a: a, b: x, t: 0, d: t }; } var pan = null, each = S.st.each, q;
      S.st.each = function (dt) { if (each) each(dt); if (pan) { pan.t += dt; q = M.min(1, pan.t / pan.d); q = q * q * (3 - 2 * q); cam.hold = pan.a + (pan.b - pan.a) * q; } };
      try {
        K.snuff(S); H.sfx('silence'); o.dim = 2; o.chand.lit = false; P.free = V.free = true; P.flip = false; V.flip = true;
        P.x = P.px = 26; V.x = V.px = END; k.play(V, 'kneel', 0.01, 2, 2); k.halt(V); cam.foc = cam.hold = 62; cam.zf = cam.zt = 1.45; k.play(P, 'walk'); k.go(P, D, 2.5, k.eLin); yield 0.35;
        eye(END - 34, 3.1, 1.3);                                       // the eye goes along the cloth, a little faster than you do
        for (x = 60, i = 0; x < END; x += 40, i++) { K.light(S, x, 24); H.sfx('ember', 1.5, 0.35); ting(0.8 + i * 0.09, 0.18); if (i === 3) o.dim = 1; if (i % 2 === 0) H.sfx('step', 1.1, 0.35); yield 0.33; }
        P.x = D; k.halt(P); k.play(P, 'idle', 0.3); yield 0.3;
        K.light(S); o.chand.lit = true; o.dim = 0; H.sfx('ember', 0.8, 0.8); k.play(V, 'rise', 0.75); H.sfx('hunt_breath', 0.7, 0.5); yield 0.85; k.play(V, 'listen', 0.7, 1, 2); H.near(S, 1.55, END - 34); pan = null; yield 0.6;
        k.play(V, 'tap', 0.95); for (i = 0; i < 3; i++) { yield 0.2; ting(1.15 + i * 0.12, 0.8); k.ring(V.x - 17, -92, 14, 1, 0.3, 23, 2); if (i < 2) K.hop(S, V.x - 60, 50, 30); }
        yield 0.42;                                                    // silence. Then the feet of the chair
        k.play(V, 'point', 0.4, 0, 2); K.lean(S, 14, 0.42); eye(END - 60, 0.35, 1.05); H.sfx('draw', 0.35, 0.9); H.sfx('hunt_silence', 1, 0.5); yield 0.45;
        k.play(V, 'dash'); K.lean(S, -16, 0.55); k.go(V, to, 0.72, k.eIn); eye(S.mid, 0.72, 1.1); H.sfx('dash', 0.6, 1); H.sfx('shove', 0.45, 1); k.play(P, 'tell_G', 0.4);
        for (i = 0; i < 12; i++) { k.puff(V.x + 20, 40, false); k.spark(V.x - 14, -1, 4, -0.5, 0.8, 180, 23, 21); if (i % 3 === 1) H.sfx('draw', 0.4 + i * 0.03, 0.6); yield 0.06; }
        k.halt(V); V.x = to; K.lean(S, -26, 0.16); k.shake(6); k.kick(-6, 2); K.hop(S, S.mid, 130, 130); H.sfx('land', 0.45, 1); H.sfx('clang', 1.4, 0.6); k.puff(to - 18, -70, true); k.go(P, S.mid - 58, 0.3, k.eOut); k.play(P, 'skid', 0.3); k.play(V, 'pin', 0.28, 0, 2); eye(S.mid, 0.2, 1.3); yield 0.2;
        ['S', 'G', 'F'].forEach(function (n) { K.throwLid(S, n, K.dish(S, n).x, 0, 0.4, 24, 360); }); yield 0.1; K.lean(S, 12, 0.2); yield 0.34;
        k.play(V, 'cross', 0.1, 0, 1); H.sfx('clash_g', 1.4, 0.8); k.spark(V.x - 34, -46, 12, -M.PI / 2, 3, 200, 23, 22); k.hold(0.05); yield 0.5; k.play(P, 'idle', 0.2); k.play(V, 'idle', 0.3); k.go(P, S.mid - 48, 0.4, k.eIO); k.go(V, S.mid + 48, 0.4, k.eIO); yield 0.45;
      } finally { S.st.each = each; pan = null; K.light(S); o.dim = 0; o.chand.lit = true; H.loose(S, 0); }
    }
  });

  // ---------------------------------------------------------------- between the blows: a host who has all the time in the world
  // [clip, seconds, what is heard: [after, name, pitch, how loud], ...]
  var SEAT = [['wipe', 1.9, [0.5, 'draw', 1.6, 0.25], [0.95, 'draw', 1.9, 0.25], [1.35, 'glass_clink', 1.5, 0.2]], ['tap', 1.3, [0.28, 'glass_clink', 1.2, 0.35], [0.48, 'glass_clink', 1.2, 0.35], [0.7, 'glass_clink', 1.45, 0.45]],
    ['listen', 2.1, [0.4, 'hunt_breath', 0.8, 0.25]], ['point', 1.7, [0.4, 'whoosh_f', 0.8, 0.2]], ['drink', 2.3, [0.7, 'splash', 0.6, 0.2], [1.5, 'splash', 0.9, 0.15]], ['offer', 1.8]], SMALL = [['wipe', 1.9, [0.5, 'draw', 1.9, 0.25]], ['listen', 1.8], ['tap', 1.3, [0.4, 'clank', 1.8, 0.2]]];
  K.idle = function (S, dt) {
    var o = S.o, k = S.kit, q = o.act, L, i;
    if (S.over || S.kneeling) return; if (q) { q.t += dt; for (i = 2; i < q.a.length; i++) if (q.t >= q.a[i][0] && q.n < i) { q.n = i; H.sfx(q.a[i][1], q.a[i][2], q.a[i][3]); } if (q.t > q.a[1] || S.V.clip !== q.a[0]) o.act = null; return; }
    o.wait = (o.wait === undefined ? 1.6 : o.wait) - dt; if (o.wait > 0 || S.pace || S.V.clip !== 'idle') return;
    L = K.small(S) ? SMALL : SEAT; i = M.floor(M.random() * L.length); if (i === o.last) i = (i + 1) % L.length; o.last = i; o.wait = 2.4 + M.random() * 3; o.act = { a: L[i], t: 0, n: 1 }; k.play(S.V, L[i][0], L[i][1] - 0.05); S.pace = { a: S.V, t: L[i][1] };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
