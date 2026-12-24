// SHOW ME MY RIVAL - it kept this one: three short scenes for a win that wins nothing (SEVENTH.md "What it kept"). Rules: src/game/lesson7.js.
// Movement only. The one you were in the last run comes out of the glass, a beat ahead of you, and does what you are about to do. It lets him.
// Then you do it, in the same steps, and it is already standing where that ends.
//   S  you come down on it: its hand is there before your blade, and it puts you on the floor
//   G  you stand and wait for its blow: it stops a finger from your blade, walks round it, and kicks
//   F  you go round behind it: it has turned round first, and you arrive on the point of its sword
// Each: function* (c, A, L, d) as in R.Stage's phrases: A is you, L is he, d the way you face. The second time in a fight the one from the last run stays away.
(function (R) {
  'use strict';
  var PI = Math.PI;
  function create(st) {
    var K = st.kit, P = st.p, V = st.r, cam = K.cam, told = 0;
    function put(a, x, y) { K.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = false; a.land = ''; }
    function look(a, x) { a.flip = x < a.x; }
    function hit(c) { if (c.done) return; c.done = true; if (c.o.hit) c.o.hit(); }
    // Both of them to where it starts, and the world goes quiet
    function* stand(gap) {
      var m = (P.x + V.x) / 2, b = K.bounds, d = V.x < P.x ? -1 : 1; m = Math.max(b[0] + 90, Math.min(b[1] - 90, m));
      cam.hold = m; cam.fast = 6; K.go(V, m + d * 26, 0.2); K.play(V, 'idle'); K.go(P, m + d * (26 - gap), 0.2); K.play(P, 'dash', 0.2); yield 0.2; put(P, m + d * (26 - gap)); put(V, m + d * 26); K.play(P, 'idle'); look(P, V.x); look(V, P.x); return d;
    }
    // The one from the last run steps out of you
    function past() { var g = st.echo && st.echo.cast ? st.echo.cast(P.who, P.x, P.flip) : null; if (g) { K.pane(P.x, 0.5); K.sfx('crack', 0.7, 0.8); K.hit.hush(0.6, 0.8); } return g; }
    function gone() { if (st.echo && st.echo.dismiss) st.echo.dismiss(); K.shake(1.5); }
    function skidOff(d) { P.trail = 0.3; K.go(P, P.x - d * 46, 0.36); P.skid = 0.3; }
    function thump(x, y, pw) { K.hold(0.06 + 0.05 * pw); K.shake(2 + 2 * pw); K.punch(0.1 * pw); P.white = 40; P.hurt = 0.12; K.spark(x, y, 10, -PI / 2, 4, 170, 28, 9); K.sfx('hit', 0.7, 1); }

    function* strike(c) {
      var first = !told++, d, g; d = yield* stand(78);
      function* down(a, sec) { K.play(a, 'sprint'); a.trail = 0.3; K.sfx('dash', a === P ? 1 : 1.3, 0.6); K.go(a, V.x - d * 60, 0.14, K.eLin); yield 0.13; K.play(a, 'leap', 0.1); K.hop(a, V.x - d * 43, 46, sec, 0); yield sec * 0.55; }
      if (first && (g = past())) {
        yield 0.3; yield* down(g, 0.3); K.go(V, V.x + d * 14, 0.1); K.play(V, 'sway', 0.2); K.cut(g, 'strike', 0.08); yield 0.12; K.arc(g, 0, 34, 1); K.sfx('whoosh_s', 0.9, 0.8); K.play(g, 'crouchland', 0.2, 1, 3); yield 0.26; gone(); K.go(V, V.x - d * 14, 0.2); K.play(V, 'idle'); yield 0.3;
      }
      cam.zf = 1.15; st.top = 'r'; yield* down(P, 0.34); K.play(V, 'catch', 0.16, 0, 1); K.cut(P, 'strike', 0.1); yield 0.06; K.ts(0.2); yield 0.03; K.ts(1);
      put(P, V.x - d * 43, P.y); K.play(V, 'catch'); K.play(P, 'caught'); K.go(P, V.x - d * 30, 0.16); K.lift(P, -17, 0.16); K.hit.hush(0.7, 0.9); K.ring(V.x - d * 26, -40, 26, 1, 0.2, 10, 3); K.sfx('clash_g', 0.6, 1); K.hold(0.08); yield 0.72;
      cam.zf = 0; K.play(V, 'hurl'); yield 0.2; K.play(P, 'flung'); P.trail = 0.3; K.hop(P, V.x - d * 84, 22, 0.3, 0); K.sfx('whoosh_f', 0.6, 1); yield 0.3; put(P, V.x - d * 84); K.play(P, 'slam', undefined, 1); thump(P.x, -4, 1.4); K.ring(P.x, 0, 44, 0.24, 0.3, 9, 4); K.hit.dust(P.x, -d, 0.8); hit(c); yield 0.5; K.play(P, 'rise'); yield 0.3;
    }
    function* guard(c) {
      var first = !told++, d, g; d = yield* stand(64);
      if (first && (g = past())) {
        K.play(g, 'guard', 0.3, 0, 1); yield 0.36; K.go(V, g.x + d * 44, 0.14, K.eIn); K.cut(V, 'strike', 0.14); yield 0.14; K.play(g, 'deflect'); K.arc(V, 0, 34, 1); K.tink({ clash: true, W: P, L: V, o: {} }, 12, 0.8, -28); yield 0.24; K.go(V, V.x + d * 20, 0.2); K.play(V, 'guard', 0.2, 0, 1); yield 0.2; gone(); yield 0.24; look(V, P.x);
      }
      // the same blow. It does not arrive
      st.top = 'r'; K.play(P, 'guard', 0.24, 0, 1); yield 0.16; cam.zf = 1.2; V.trail = 0.2; K.go(V, P.x + d * 46, 0.2, K.eIn); K.play(V, 'strike', 0.22, 0, 2); K.sfx('whoosh_s', 0.7, 0.8); yield 0.2; K.play(V, 'bladeat', 0.1, 1, 1); K.hit.hush(0.8, 0.95); K.sfx('tick', 0.5, 1); K.spark(P.x + d * 14, -30, 3, -PI / 2, 1, 60, 23, 9); yield 0.66;
      // round the blade, as if it were a door
      K.play(V, 'walk'); K.go(V, P.x + d * 38, 0.28, K.eLin); V.lag = 0; yield 0.28; K.play(V, 'kick', 0.16, 0, 2); yield 0.13; cam.zf = 0; K.line(V.x, -26, P.x - d * 40, -22, 3, 0.14, 10); thump(P.x, -24, 1.2); hit(c); K.play(P, 'launch', 0.3); K.hop(P, P.x - d * 52, 14, 0.32, 0); P.trail = 0.3; yield 0.34; P.airborne = false; P.y = 0; K.play(P, 'crouchland', undefined, 1); K.hit.dust(P.x, -d, 0.6); yield 0.4;
    }
    function* feint(c) {
      var first = !told++, d, g, x; d = yield* stand(74); x = V.x + d * 41;
      if (first && (g = past())) {
        yield 0.26; K.play(g, 'dash'); g.trail = 0.2; K.go(g, V.x - d * 40, 0.15, K.eIn); yield 0.14; K.vanish(g); K.play(V, 'guard', 0.12, 0, 1); yield 0.16; g.hidden = false; put(g, x); g.flip = d > 0; K.cut(g, 'thrust', 0.1); yield 0.12; K.line(g.x, -26, V.x - d * 30, -26, 2, 0.16, 28); K.sfx('whoosh_f', 1.2, 0.6); yield 0.3; gone(); yield 0.26;
      }
      st.top = 'r'; K.play(P, 'dash'); P.trail = 0.2; K.go(P, V.x - d * 40, 0.17, K.eIn); K.sfx('dash', 1, 0.7); yield 0.16; K.vanish(P); cam.zf = 1.2; yield 0.1;
      // nobody is there yet. It turns round, and puts its sword where you will be
      V.flip = d < 0; K.play(V, 'bladeat', 0.2, 0, 1); K.hit.hush(0.8, 0.9); yield 0.36; K.sfx('tick', 0.5, 1); yield 0.12; P.hidden = false; put(P, x); P.flip = d > 0; K.play(P, 'bentback', 0.2, 0, 1); K.ghost(P, 27, 0.3); K.ring(x - d * 8, -26, 22, 1, 0.2, 10, 3); K.sfx('clash_s', 0.7, 0.7); yield 0.7;
      cam.zf = 0; K.play(V, 'pommel', 0.14, 0, 2); K.go(V, x - d * 38, 0.12); yield 0.13; thump(x, -30, 1.1); hit(c); K.play(P, 'stagger', 0.4, 0, 3); skidOff(-d); yield 0.46;
    }
    function wrap(f) { return function* (c) { yield* f(c); hit(c); cam.zf = 0; cam.hold = null; P.hidden = false; }; }
    return { S: wrap(strike), G: wrap(guard), F: wrap(feint), reset: function () { told = 0; } };
  }
  R.Lesson7Moves = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
