// SHOW ME MY RIVAL - it kept this one: three short scenes for a win that wins nothing (SEVENTH.md "What it kept"). Rules: src/game/lesson7.js.
// Movement only. The first time in a fight, the last run hangs itself up over you: a wall of glass, and in every pane you, doing this same thing, one after
// another, faster and faster, and then all of you at once, twice. Then you do it, and it is already standing where that ends; and when it hits you, all of
// them break.
//   S  you come down on it: its hand is there before your blade, and it puts you on the floor
//   G  you stand and wait for its blow: it stops a finger from your blade, walks round it, and kicks
//   F  you go round behind it: it has turned round first, and you arrive on the point of its sword
// Each: function* (c, A, L, d) as in R.Stage's phrases: A is you, L is he, d the way you face. The second time in a fight the panes stay away.
(function (R) {
  'use strict';
  var PI = Math.PI;
  function create(st) {
    var K = st.kit, P = st.p, V = st.r, cam = K.cam, told = 0;
    function put(a, x, y) { K.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = false; a.land = ''; }
    function look(a, x) { a.flip = x < a.x; }
    function hit(c) { gone(); if (c.done) return; c.done = true; if (c.o.hit) c.o.hit(); }
    // Both of them to where it starts, and the world goes quiet
    function* stand(gap) {
      var m = (P.x + V.x) / 2, b = K.bounds, d = V.x < P.x ? -1 : 1; m = Math.max(b[0] + 90, Math.min(b[1] - 90, m));
      cam.hold = m; cam.fast = 6; K.go(V, m + d * 26, 0.2); K.play(V, 'idle'); K.go(P, m + d * (26 - gap), 0.2); K.play(P, 'dash', 0.2); yield 0.2; put(P, m + d * (26 - gap)); put(V, m + d * 26); K.play(P, 'idle'); look(P, V.x); look(V, P.x); return d;
    }
    // The last run, all of it: a wall of panes over the two of you, COLS by ROWS, and in every one of them you, doing this same thing
    var COLS = 6, ROWS = 4, PW = 28, PH = 58, STEP = 0.045, wall = [], broke = 0, ORDER = [8, 15, 4, 19, 1, 12, 22, 9, 6, 17, 3, 20, 11, 0, 14, 23, 7, 16, 2, 13, 21, 5, 18, 10], CLIP = { S: 'strike', G: 'deflect', F: 'thrust' };
    function open(at, m) { var a = K.actor(P.who, 0, at % COLS > 2); K.pose(a, CLIP[m], 0); wall.push({ a: a, at: at, t0: st.clock, far: Math.abs(at % COLS - 2.5) + Math.floor(at / COLS) }); }
    function all() { for (var i = 0; i < wall.length; i++) wall[i].t0 = st.clock; K.shake(2); K.punch(0.05); K.sfx('clash_s', 0.6, 0.8); K.sfx('drum', 0.8, 0.8); }
    function* gallery(m) {
      var i; wall = []; broke = 0; K.play(V, 'idle'); cam.zf = 0;
      for (i = 0; i < COLS * ROWS; i++) { open(ORDER[i], m); K.sfx('tick', 0.6 + 0.04 * i, 0.6); if (i < 6) K.sfx('whoosh_f', 0.8 + 0.08 * i, 0.4); yield Math.max(0.025, 0.24 - 0.028 * i); }
      yield 0.18; all(); yield 0.3; all(); yield 0.34;
    }
    function gone() { if (!wall.length || broke) return; broke = st.clock; K.sfx('glass_storm', 0.7, 1); K.shake(6); K.punch(0.16); }
    function draw(g, ox, fy) {
      var i, w, x, y, t, hex = R.Pal.hex, n, u; if (!wall.length) return; if (!st.busy || broke && st.clock - broke > 0.7) { wall = []; return; }
      for (i = 0; i < wall.length; i++) {      // each of them stops where the blow lands
        w = wall[i]; x = 1 + (w.at % COLS) * 30; y = fy - 62 - (Math.floor(w.at / COLS) + 1) * (PH + 3); t = st.clock - w.t0;
        u = broke ? st.clock - broke - w.far * 0.05 : -1;
        if (u >= 0) {                            // this one is in pieces, falling
          for (n = 0; n < 7; n++) { g.fillStyle = hex[n & 1 ? 28 : 27]; g.fillRect(Math.round(x + (n * 11 + w.at * 5) % PW + (n - 3) * u * 22), Math.round(y + (n * 17) % PH + 260 * u * u - 30 * u), 3 + (n % 3) * 2, 3 + (n + w.at) % 5); } continue;
        }
        g.fillStyle = hex[t < 0.07 ? 28 : 1]; g.fillRect(x, y, PW, PH); g.fillStyle = hex[t < 0.2 ? 9 : 27]; g.fillRect(x, y, PW, 1); g.fillRect(x, y + PH - 1, PW, 1); g.fillRect(x, y, 1, PH); g.fillRect(x + PW - 1, y, 1, PH);
        n = w.a.def.contact >= 0 ? w.a.def.contact : w.a.def.n >> 1; K.pose(w.a, w.a.clip, Math.min(n, Math.floor(t / STEP))); w.a.x = ox + x + PW / 2; w.a.y = y + PH - 4 - fy; w.a.white = t < 0.07 ? 1 : 0;
        g.save(); g.beginPath(); g.rect(x + 1, y + 1, PW - 2, PH - 2); g.clip(); K.pale(g, w.a, fy); g.restore();
      }
    }
    function skidOff(d) { P.trail = 0.3; K.go(P, P.x - d * 46, 0.36); P.skid = 0.3; }
    function thump(x, y, pw) { K.hold(0.06 + 0.05 * pw); K.shake(2 + 2 * pw); K.punch(0.1 * pw); P.white = 40; P.hurt = 0.12; K.spark(x, y, 10, -PI / 2, 4, 170, 28, 9); K.sfx('hit', 0.7, 1); }

    function* strike(c) {
      var first = !told++, d; d = yield* stand(78);
      function* down(a, sec) { K.play(a, 'sprint'); a.trail = 0.3; K.sfx('dash', a === P ? 1 : 1.3, 0.6); K.go(a, V.x - d * 60, 0.14, K.eLin); yield 0.13; K.play(a, 'leap', 0.1); K.hop(a, V.x - d * 43, 46, sec, 0); yield sec * 0.55; }
      if (first) yield* gallery('S');
      cam.zf = 1.15; st.top = 'r'; yield* down(P, 0.34); K.play(V, 'catch', 0.16, 0, 1); K.cut(P, 'strike', 0.1); yield 0.06; K.ts(0.2); yield 0.03; K.ts(1);
      put(P, V.x - d * 43, P.y); K.play(V, 'catch'); K.play(P, 'caught'); K.go(P, V.x - d * 30, 0.16); K.lift(P, -17, 0.16); K.hit.hush(0.7, 0.9); K.ring(V.x - d * 26, -40, 26, 1, 0.2, 10, 3); K.sfx('clash_g', 0.6, 1); K.hold(0.08); yield 0.72;
      cam.zf = 0; K.play(V, 'hurl'); yield 0.2; K.play(P, 'flung'); P.trail = 0.3; K.hop(P, V.x - d * 84, 22, 0.3, 0); K.sfx('whoosh_f', 0.6, 1); yield 0.3; put(P, V.x - d * 84); K.play(P, 'slam', undefined, 1); thump(P.x, -4, 1.4); K.ring(P.x, 0, 44, 0.24, 0.3, 9, 4); K.hit.dust(P.x, -d, 0.8); hit(c); yield 0.5; K.play(P, 'rise'); yield 0.3;
    }
    function* guard(c) {
      var first = !told++, d; d = yield* stand(64);
      if (first) yield* gallery('G');
      // the same blow. It does not arrive
      st.top = 'r'; K.play(P, 'guard', 0.24, 0, 1); yield 0.16; cam.zf = 1.2; V.trail = 0.2; K.go(V, P.x + d * 46, 0.2, K.eIn); K.play(V, 'strike', 0.22, 0, 2); K.sfx('whoosh_s', 0.7, 0.8); yield 0.2; K.play(V, 'bladeat', 0.1, 1, 1); K.hit.hush(0.8, 0.95); K.sfx('tick', 0.5, 1); K.spark(P.x + d * 14, -30, 3, -PI / 2, 1, 60, 23, 9); yield 0.66;
      // round the blade, as if it were a door
      K.play(V, 'walk'); K.go(V, P.x + d * 38, 0.28, K.eLin); V.lag = 0; yield 0.28; K.play(V, 'kick', 0.16, 0, 2); yield 0.13; cam.zf = 0; K.line(V.x, -26, P.x - d * 40, -22, 3, 0.14, 10); thump(P.x, -24, 1.2); hit(c); K.play(P, 'launch', 0.3); K.hop(P, P.x - d * 52, 14, 0.32, 0); P.trail = 0.3; yield 0.34; P.airborne = false; P.y = 0; K.play(P, 'crouchland', undefined, 1); K.hit.dust(P.x, -d, 0.6); yield 0.4;
    }
    function* feint(c) {
      var first = !told++, d, x; d = yield* stand(74); x = V.x + d * 41;
      if (first) yield* gallery('F');
      st.top = 'r'; K.play(P, 'dash'); P.trail = 0.2; K.go(P, V.x - d * 40, 0.17, K.eIn); K.sfx('dash', 1, 0.7); yield 0.16; K.vanish(P); cam.zf = 1.2; yield 0.1;
      // nobody is there yet. It turns round, and puts its sword where you will be
      V.flip = d < 0; K.play(V, 'bladeat', 0.2, 0, 1); K.hit.hush(0.8, 0.9); yield 0.36; K.sfx('tick', 0.5, 1); yield 0.12; P.hidden = false; put(P, x); P.flip = d > 0; K.play(P, 'bentback', 0.2, 0, 1); K.ghost(P, 27, 0.3); K.ring(x - d * 8, -26, 22, 1, 0.2, 10, 3); K.sfx('clash_s', 0.7, 0.7); yield 0.7;
      cam.zf = 0; K.play(V, 'pommel', 0.14, 0, 2); K.go(V, x - d * 38, 0.12); yield 0.13; thump(x, -30, 1.1); hit(c); K.play(P, 'stagger', 0.4, 0, 3); skidOff(-d); yield 0.46;
    }
    function wrap(f) { return function* (c) { yield* f(c); hit(c); cam.zf = 0; cam.hold = null; P.hidden = false; }; }
    return { S: wrap(strike), G: wrap(guard), F: wrap(feint), reset: function () { told = 0; wall = []; }, draw: draw };
  }
  R.Lesson7Moves = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
