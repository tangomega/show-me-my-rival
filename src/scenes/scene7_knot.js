// SHOW ME MY RIVAL - the strings: the scene of the Wager's held blow (SEVENTH_PACING.md). Rules: src/game/knot7.js. The screen round it: src/scenes/_knot7.js.
// Movement only: nothing here knows what is sealed, and nothing is decided here.
//
// The hand above closes, and both of them are off the boards. From here to the end nobody stands on anything: they swing, they wind round each other, they
// are let down and snatched up. Each hangs by four strings, a colour for each move. What you play is the string you swing on, and it goes.
//   open    the blow is in him already when the strings go tight. It stays between them
//   link    three ways through each exchange, one for each of your moves, and with every string that goes the two of them hang worse (HANG)
//   last    one string each. They play themselves
//   fall    through the boards. There is a stage under it, with the two of you on it. And under that
//
// c: { hit(k), fall(), mark(n, of), dead } what the numbers do.
(function (R) {
  'use strict';
  var PI = Math.PI, AIR = -44, LOW = -18, COL = { S: 19, G: 28, F: 30 }, PALE = { S: 24, G: 29, F: 9 };
  var D = { strike: [30, 42], slash2: [31, 43], kick: [34, 44], pommel: [36, 39], spincut: [32, 44], aerial: [32, 42], thrust: [38, 50] };
  function create(st) {
    var K = st.kit, P = st.p, V = st.r, cam = K.cam, X = 90, on = false, tight = 0, seen = {}, falls = 0;
    var ropes = { p: [], r: [] }, ends = [];       // ropes: the strings of each, { m, k: where in the fan }; ends: the ones that have just gone
    if (!K.hit) { K = Object.create(K); K.hit = {}; ['dust', 'gash', 'hot', 'hush', 'peak', 'slabs', 'speed'].forEach(function (n) { K.hit[n] = function () {}; }); }
    function g(a, you, he) { return a === P ? you : he; }
    function sg(a, b) { return b.x < a.x ? -1 : 1; }
    function face2(a, b) { a.flip = b.x < a.x; b.flip = a.x < b.x; }
    function put(a, x, y) { K.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = false; a.land = ''; }
    function top(a) { st.top = a === P ? 'p' : 'r'; K.col(a === P ? 9 : 19); }
    function near(a, b, clip, t) { K.go(a, b.x - sg(a, b) * D[clip][g(a, 0, 1)], t, K.eIn); K.lift(a, b.y, t, K.eIn); }
    function reset() { st.still = false; cam.zf = 0; cam.hold = null; cam.fast = 8; K.ts(1); P.free = V.free = false; P.hidden = V.hidden = false; P.sink = V.sink = false; }
    function begin() { st.scene = true; st.busy = true; reset(); on = true; V.bare = true; if (K.wheel) K.wheel.mute = true; X = Math.max(20, Math.min(160, (P.x + V.x) / 2)); }
    // It is not left without them: they come down for him again, one by one, and he is stood up by them
    function* mend() {
      var i, l = 'SGFS'; V.free = false; ropes = { p: [], r: [] }; for (i = 0; i < 4; i++) { ropes.r.push({ m: l.charAt(i), k: i - 1.5 }); tight = 0.35; K.sfx('string', 0.7 + i * 0.12, 0.8); yield 0.075; }
      tight = 0.8; K.play(V, 'caught', 0.2, 1, 2); K.lift(V, -14, 0.09); K.sfx('yank', 0.8, 1); K.shake(2); if (api.told) api.told(); yield 0.2; K.lift(V, 0, 0.12, K.eIn); yield 0.13; K.play(V, 'idle');
    }
    function* end(dead) {
      if (!dead) yield* mend(); on = false; V.bare = false; ropes.p = []; ropes.r = []; if (K.wheel) K.wheel.mute = false; reset(); K.reset(); yield 0.1; st.busy = false; st.scene = false;
      if (!V.down) { K.face(V); if (V.clip !== 'idle') K.play(V, 'idle'); } if (!P.down) { K.face(P); if (P.clip !== 'idle') K.play(P, 'idle'); }
    }
    function meet(k, y, x) { K.tink({ clash: k > 1, W: P, L: V, o: {} }, 5 + k * 5, k, y); if (x !== undefined) K.ring(x, y, 14 + 8 * k, 1, 0.18, 22, 3); }
    function land(A, L, pw, how, y) {
      var s = sg(A, L); top(A); L.white = 30; L.hurt = 0.1; if (y === undefined) y = L.y - 24; K.hold(0.05 + 0.07 * pw); K.kick(s * (3 + 4 * pw), 0, s * 2 * pw); K.punch(0.08 + 0.12 * pw); K.shake(1.5 + 1.5 * pw); if (pw >= 1) K.hit.peak(how || 'cut');
      K.blood(L.x, y, 5 + Math.round(6 * pw), s > 0 ? -0.35 : PI + 0.35); if (R.Art.fx7) R.Art.fx7.hit(L.x, y, s, pw, true, false, L === V, 9, st); K.sfx(pw > 1.2 ? 'final_blow' : 'hit', 1, 1);
    }
    function nick(A, L, y) { L.white = 16; L.hurt = 0.05; K.hold(0.03); K.sfx('hit', 1.35, 0.5); K.spark(L.x, y, 5, sg(A, L) > 0 ? 0 : PI, 1.4, 190, 23, 19); }
    // On a string: down through the lowest point and up on the other side
    function swing(a, x, y, t, deep) { K.hop(a, x, -(deep === undefined ? 26 : deep), t, y); a.trail = t; }

    // ---------------------------------------------------------------- the strings
    function strung(p, r) { var a, i, k, s = { p: p, r: r }; for (a in s) { ropes[a] = []; for (i = 0; i < s[a].length; i++) ropes[a].push({ m: s[a].charAt(i), k: i }); k = s[a].length; ropes[a].forEach(function (q) { q.k -= (k - 1) / 2; }); } }
    function foot(a, q) { return { x: a.x + q.k * 5 * (a.flip ? -1 : 1), y: a.y - g(a, 22, 31) + Math.abs(q.k) * 4 }; }
    function snap(a, m) {
      var s = a === P ? 'p' : 'r', l = ropes[s], i, q, f; for (i = 0; i < l.length; i++) if (l[i].m === m) { q = l[i]; l.splice(i, 1); break; } if (!q) return;
      f = foot(a, q); ends.push({ t: 0, x: f.x, y: f.y, col: COL[m], pale: PALE[m] }); K.sfx('yank', 1.5, 1); K.sfx('whoosh_s', 1.7, 0.5); K.spark(f.x, f.y - 14, 9, -PI / 2, 2.4, 190, 23, COL[m]); K.shake(1.6); tight = 0.4;
    }
    function thread(q, x0, y0, x1, y1, c, c2, wob) {
      var dx = x1 - x0, dy = y1 - y0, n = Math.max(1, Math.round(Math.max(Math.abs(dx), Math.abs(dy)))), w = Math.abs(dx) > Math.abs(dy), u, z;
      for (u = 0; u <= n; u++) { z = wob ? Math.sin(u * 0.3 + st.clock * 60) * wob * Math.sin(u / n * PI) : 0; q.fillStyle = R.Pal.hex[(u >> 2) & 1 ? c2 : c]; q.fillRect(Math.round(x0 + dx * u / n + (w ? 0 : z)), Math.round(y0 + dy * u / n + (w ? z : 0)), 1, 1); }
    }
    function tip(k, fy) { var p = R.Art.PLACE7 && R.Art.PLACE7[6]; return st.act === 6 && p && p.tip && p.tip(k, fy) || { x: 90 + (k - 1.5) * 8, y: -4 }; }
    function draw(q, ox, fy) {                   // the one hand has all of them: his to the left of the fingers or the right, whichever side he is on
      var s, a, i, l, f, h, y, k;
      if (on) for (s in ropes) { a = s === 'p' ? P : V; if (a.hidden) continue; l = ropes[s]; for (i = 0; i < l.length; i++) { f = foot(a, l[i]); h = tip(Math.max(0, Math.min(3, Math.round(l[i].k + 1.5))), fy); thread(q, f.x - ox, fy + f.y, h.x, h.y, COL[l[i].m], PALE[l[i].m], tight > 0 ? tight * 3 : 0); thread(q, f.x - ox + 1, fy + f.y, h.x + 1, h.y, COL[l[i].m], COL[l[i].m], tight > 0 ? tight * 3 : 0); } }
      for (i = 0; i < ends.length; i++) { k = ends[i]; h = tip(1 + (i & 1), fy); y = fy + k.y - 14; f = Math.max(0, 1 - k.t * 2); thread(q, h.x + (k.x - ox - h.x) * f, h.y + (y - h.y) * f + 6, h.x, h.y, k.col, k.pale, 5); thread(q, k.x - ox, y + 12 + k.t * k.t * 420, k.x + Math.sin(k.t * 20) * 6 - ox, y - 10 + k.t * k.t * 380, k.col, k.pale, 2); }
    }
    function update(dt) { var i; if (tight > 0) tight -= dt; for (i = ends.length - 1; i >= 0; i--) if ((ends[i].t += dt) > 0.7) ends.splice(i, 1); }

    // ================================================================ how they hang while the world waits. i: strings gone
    function held(a, clip) { K.play(a, clip); a.t = 300; }
    function hang(i, A, L, lead) {              // A is ahead, or was the last to hit
      var s = sg(A, L);
      if (lead) {                                // somebody pays for it if it falls now: he is low, up to his knees in the boards, with it over his head. The other is up in the ropes, out of its way
        put(A, X - s * (30 + i * 3), LOW - 30 - i * 5); put(L, X + s * (24 + i * 3), 9 + i * 2); L.sink = true; K.pose(A, 'aerial', 1); held(L, L === P ? 'bentback' : 'undone'); cam.zf = 1; cam.hold = X; A.flip = L.x < A.x; L.flip = A.x < L.x; return;
      }
      if (i === 0) { put(A, X - s * g(A, 16, 21), LOW + 2); put(L, X + s * g(A, 16, 21), LOW - 2); K.pose(A, 'thrust', 2); K.pose(L, 'bentback', 2); cam.zf = 1.15; }
      else if (i === 1) { put(A, X - s * 24, LOW - 9); put(L, X + s * 24, LOW + 9); K.pose(A, 'spincut', 1); held(L, 'undone'); cam.zf = 1.15; }
      else { put(A, X - s * 29, LOW); put(L, X + s * 29, LOW); held(P, 'airlock'); held(V, 'airlock'); A.flip = L.flip = V.x < P.x; cam.zf = 1.15; cam.hold = X; return; }
      A.flip = L.x < A.x; L.flip = A.x < L.x; cam.hold = X;
    }
    function freeze(k, side) {                  // side: who is ahead (or was the last one to hit)
      var A = side === 'p' ? P : V, L = A === P ? V : P; begin(); strung(k.p, k.r); hang(k.n, A, L, k.lead); top(A); st.still = true; if (R.Art.hit7) R.Art.hit7.choose(true);
    }
    function show(m) { K.pose(V, 'tell_' + m, 2); }      // his stance, in his body, wherever he hangs
    function thaw() { st.still = false; P.sink = V.sink = false; if (R.Art.hit7) R.Art.hit7.choose(false); cam.zf = 0; }

    // ================================================================ open
    function* open(side, m, k, c) {
      var A = side === 'p' ? P : V, L = A === P ? V : P, s, i; begin(); face2(A, L); top(A); s = sg(A, L); cam.fast = 9;
      // the blow, and it is good
      K.play(A, 'dash'); A.trail = 0.2; K.go(A, L.x - s * 60, 0.12); K.sfx('dash', 1.1, 0.9); yield 0.1; if (m === 'G') { K.cut(L, 'strike', 0.08); near(L, A, 'strike', 0.08); L.y = 0; yield 0.08; K.play(A, 'deflect'); meet(1, -34); yield 0.1; } else if (m === 'F') { K.vanish(A); yield 0.12; A.hidden = false; put(A, L.x + s * 50, 0); face2(A, L); s = -s; }
      K.cut(A, 'thrust', 0.08); K.go(A, L.x - s * D.thrust[g(A, 0, 1)], 0.08); yield 0.08; K.sfx('hit', 0.8, 1); L.white = 20; K.ts(0.12); K.hit.hush(0.25, 0.9); yield 0.05; K.ts(1);
      // and nothing falls. Something above them has closed
      K.play(L, 'bentback', 0.3, 0, 2); st.still = true; yield 0.34; st.still = false; strung(k.p, k.r); tight = 1; K.sfx('yank', 0.6, 1); K.kick(0, -8); K.shake(3); yield 0.22;
      X = Math.max(20, Math.min(160, (A.x + L.x) / 2)); cam.hold = X; for (i = 0; i < 2; i++) { K.lift(i ? L : A, -10, 0.06); K.play(i ? L : A, 'caught', 0.14, 1, 2); K.sfx('yank', 0.9 + i * 0.2, 0.8); yield 0.09; }
      K.puff(A.x, -60, true); K.puff(L.x, 60, true); K.sfx('whoosh_f', 0.5, 1); K.go(A, X - s * 34, 0.3); K.go(L, X + s * 34, 0.3); K.lift(A, AIR - 26, 0.3); K.lift(L, AIR - 26, 0.3); A.trail = L.trail = 0.3; K.hit.speed(0.25, s, true); yield 0.3; tight = 0.6; c.hit(1); K.play(A, 'undone'); K.play(L, 'undone'); swing(A, X + s * 30, AIR, 0.34, 22); swing(L, X - s * 30, AIR, 0.34, 34); yield 0.17; meet(0.8, AIR - 10, X); yield 0.17; face2(A, L); s = sg(A, L);
      swing(A, X - s * 28, AIR, 0.3, 14); swing(L, X + s * 28, AIR, 0.3, 20); K.play(A, 'spincut', 0.3, 0, 4); yield 0.15; meet(0.6, AIR - 12, X); yield 0.15; face2(A, L); K.hit.hush(0.2, 0.5);
    }

    // ================================================================ three ways through. W will take it, L will not; until the end nobody can tell
    var WAY = {
      // the full length of the string, and past each other, from one end of the house to the other
      S: function* (W, L, i) {
        var k, s = sg(W, L), f = 74 - i * 6; cam.fast = 10; K.sfx('whoosh_f', 0.7); K.play(W, 'leap'); K.play(L, 'leap'); swing(W, X - s * f, AIR - 34, 0.22, 4); swing(L, X + s * f, AIR - 34, 0.22, 4); yield 0.22; tight = 0.5; K.sfx('yank', 0.8, 0.6);
        for (k = 0; k < 4; k++) {
          s = sg(W, L); K.play(W, k & 1 ? 'aerial' : 'dash', 0.14, 0, 1); K.play(L, k & 1 ? 'dash' : 'aerial', 0.14, 0, 1); swing(W, X + s * f, AIR - 34, 0.34 - k * 0.03, k & 1 ? 44 : 64); swing(L, X - s * f, AIR - 34, 0.34 - k * 0.03, k & 1 ? 64 : 44); yield 0.12 - k * 0.012;
          K.cut(k & 1 ? L : W, 'slash2', 0.05); K.cut(k & 1 ? W : L, 'spincut', 0.05); yield 0.05; meet(0.4 + k * 0.2, (W.y + L.y) / 2 - 24, X); K.line(X - 70, W.y - 26, X + 70, L.y - 22, 2, 0.2, k & 1 ? 19 : 1); if (k === 3) { K.ts(0.3); yield 0.04; K.ts(1); } yield 0.17 - k * 0.018; face2(W, L);
        }
        swing(W, X - sg(W, L) * 34, AIR, 0.16, 8); swing(L, X + sg(W, L) * 34, AIR, 0.16, 8); yield 0.14;
      },
      // round and round each other until the strings are one rope, and then it lets go
      G: function* (W, L, i) {
        var k, q, r, s = sg(W, L), n = 26; K.play(W, 'lock', 0.08); K.play(L, 'lock', 0.08); K.go(W, X - s * 21, 0.1); K.go(L, X + s * 21, 0.1); K.lift(W, AIR, 0.1); K.lift(L, AIR, 0.1); yield 0.1; meet(1.2, AIR - 32, X); cam.zf = 1.5; K.sfx('clash_g', 0.7);
        for (k = 1; k <= n; k++) {              // wound up, tighter and higher
          q = k / n; q = q * q * PI * 4; r = 23 - 10 * k / n; W.x = X - s * r * Math.cos(q); L.x = X + s * r * Math.cos(q); W.y = AIR - k * 0.8 + Math.sin(q) * 5; L.y = AIR - k * 0.8 - Math.sin(q) * 5; W.flip = L.x < W.x; L.flip = !W.flip; st.top = Math.sin(q) > 0 === (W === P) ? 'p' : 'r'; if (k % 5 === 0) { meet(0.25, L.y - 28); K.play(W, k % 2 ? 'lock' : 'parry', 0.06); } tight = k / n; yield 0.03;
        }
        K.ts(0.15); K.hit.hush(0.15, 0.6); yield 0.03; K.ts(1); K.sfx('yank', 0.7, 1); K.shake(3); K.play(W, 'spin', 0.16); K.play(L, 'spin', 0.16);
        for (k = 1; k <= 9; k++) { q = k / 9 * PI * 5; r = 13 + k * 3.4; W.x = X - s * r * Math.cos(q); L.x = X + s * r * Math.cos(q); W.y = AIR - 21 + k * 2.4; L.y = AIR - 21 + k * 2.4; if (k & 1) { K.line(X - r * 2, W.y - 30 + k, X + r * 2, W.y - 18 - k, 1 + k * 0.2, 0.2, k & 2 ? 19 : 1); meet(0.2 + k * 0.05, W.y - 22); } yield 0.032; }
        cam.zf = 0; face2(W, L); s = sg(W, L); K.go(W, X - s * 38, 0.12); K.go(L, X + s * 38, 0.12); yield 0.1;
      },
      // let go of, all the way down; three steps on the boards; and snatched away again
      F: function* (W, L, i) {
        var s = sg(W, L), k, f = i & 1 ? 1 : -1; K.play(W, 'fall'); K.play(L, 'fall'); tight = 0; K.go(W, X - s * 60, 0.16); K.go(L, X + s * 60, 0.16); K.lift(W, 0, 0.16, K.eIn); K.lift(L, 0, 0.16, K.eIn); K.hit.speed(0.14, s, true); yield 0.17; K.play(W, 'crouchland', 0.14, 1, 2); K.play(L, 'crouchland', 0.14, 1, 2); K.shake(3); K.sfx('land', 0.7, 1); K.hit.dust(W.x, s, 0.8); K.hit.dust(L.x, -s, 0.8); yield 0.12;
        K.play(W, 'sprint'); K.play(L, 'sprint'); K.go(W, X - s * 20, 0.17, K.eLin); K.go(L, X + s * 20, 0.17, K.eLin); W.trail = L.trail = 0.3; yield 0.12; K.cut(W, 'slash2', 0.05); K.cut(L, 'slash2', 0.05); yield 0.05; meet(0.9, -26, X);
        for (k = 0; k < 3; k++) {               // one is on the ground while the other is in the air, and then not
          var a = (k & 1) === (f > 0 ? 1 : 0) ? W : L, b = a === W ? L : W, d = sg(a, b); K.play(a, 'spin', 0.12); tight = 0.4; K.sfx('yank', 1 + k * 0.15, 0.8); a.trail = 0.2; K.hop(a, b.x + d * (28 + k * 4), 54, 0.22, 0); K.play(b, 'slide', 0.2); K.go(b, b.x - d * 14, 0.2, K.eLin); yield 0.1; K.cut(a, 'aerial', 0.04); K.cut(b, 'kick', 0.05); yield 0.05; meet(0.5 + k * 0.2, -46 + k * 6); yield 0.09; a.y = 0; face2(a, b);
        }
        K.play(W, 'caught', 0.12, 1, 2); K.play(L, 'caught', 0.12, 1, 2); tight = 0.6; K.sfx('yank', 0.6, 1); K.kick(0, -7); K.go(W, X - sg(W, L) * 36, 0.2); K.go(L, X + sg(W, L) * 36, 0.2); K.lift(W, AIR - 8, 0.2); K.lift(L, AIR - 8, 0.2); W.trail = L.trail = 0.2; yield 0.19;
      }
    };
    // and another for each, so that the next time they hang there it is not the same evening
    var ALSO = {
      // one hangs quite still. The other goes over him and under him, all the way round, and there is a cut in every quarter of it
      S: function* (W, L, i) {
        var s = sg(W, L), a = i & 1 ? W : L, b = a === W ? L : W, k, n = 30, q, r, u; K.play(b, 'guard', 0.1, 0, 1); K.go(b, X, 0.2, K.eIO); K.lift(b, AIR + 10, 0.2, K.eIO); K.play(a, 'leap'); s = a.x < X ? -1 : 1; K.go(a, X + s * 62, 0.2); K.lift(a, AIR - 10, 0.2); yield 0.2; cam.zf = 1; tight = 0.6; K.sfx('whoosh_f', 0.6, 1); st.top = a === P ? 'p' : 'r';
        for (k = 1; k <= n; k++) {
          u = k / n; q = u * u * PI * 5 + (s < 0 ? PI : 0); r = 62 - 12 * u; a.x = X + r * Math.cos(q); a.y = AIR + 8 - r * 0.92 * Math.sin(q) * (s < 0 ? -1 : 1); if (a.y > 0) a.y = 0; a.flip = b.x < a.x; b.flip = a.x < b.x; a.trail = 0.2;
          if (k % 6 === 0) { K.cut(a, k % 12 ? 'aerial' : 'spincut', 0.05); K.play(b, k % 12 ? 'parry' : 'deflect', 0.1); meet(0.3 + u * 0.6, (a.y + b.y) / 2 - 24, (a.x + b.x) / 2); K.line(a.x, a.y - 24, X, b.y - 24, 2, 0.16, k % 12 ? 19 : 1); } yield 0.037;
        }
        K.ts(0.2); yield 0.03; K.ts(1); cam.zf = 0; a.x = Math.max(16, Math.min(164, a.x)); s = a.x < X ? -1 : 1; K.go(a, X + s * 36, 0.14); K.lift(a, AIR, 0.14); K.go(b, X - s * 34, 0.14); K.lift(b, AIR, 0.14); yield 0.14; face2(W, L);
      },
      // hand over hand, up each other's strings, a blow at every hold; at the top there is nothing but the hand. And down they come
      G: function* (W, L, i) {
        var s = sg(W, L), k, y = AIR + 20; K.play(W, 'fall'); K.play(L, 'fall'); K.go(W, X - s * 24, 0.16); K.go(L, X + s * 24, 0.16); K.lift(W, y, 0.16); K.lift(L, y, 0.16); yield 0.16; cam.fast = 8;
        for (k = 0; k < 6; k++) {
          var a = k & 1 ? L : W, b = a === W ? L : W; y -= 13; K.play(a, 'wallrun', 0.12); K.lift(a, y - 9, 0.1); K.go(a, X + (a === W ? -s : s) * (22 + (k & 1) * 4), 0.1); K.sfx('string', 0.8 + k * 0.12, 0.7); tight = 0.25; yield 0.085; K.cut(a, k & 2 ? 'kick' : 'pommel', 0.05); K.play(b, 'deflect', 0.12); K.lift(b, y, 0.09); yield 0.05; meet(0.35 + k * 0.14, y - 26, X); yield 0.09 - k * 0.006;
        }
        K.play(W, 'lock', 0.08); K.play(L, 'lock', 0.08); K.go(W, X - s * 21, 0.08); K.go(L, X + s * 21, 0.08); K.lift(W, y - 6, 0.08); K.lift(L, y - 6, 0.08); K.ts(0.25); meet(1.2, y - 34, X); K.hit.hush(0.2, 0.7); yield 0.06; K.ts(1); K.sfx('yank', 0.5, 1); tight = 1;
        K.play(W, 'spin', 0.12); K.play(L, 'spin', 0.12); W.trail = L.trail = 0.4; K.lift(W, AIR + 26, 0.24, K.eIn); K.lift(L, AIR + 26, 0.24, K.eIn); K.go(W, X - s * 30, 0.24); K.go(L, X + s * 30, 0.24); K.hit.speed(0.24, s, true); for (k = 0; k < 3; k++) { yield 0.075; meet(0.4, W.y - 24, X); } K.shake(4); K.kick(0, 8); K.lift(W, AIR, 0.12); K.lift(L, AIR, 0.12); yield 0.11; face2(W, L);
      },
      // a pair of scales. When one goes down the other goes up, and they only ever meet in the middle
      F: function* (W, L, i) {
        var s = sg(W, L), k, hi = AIR - 48, u = i & 1 ? 1 : 0, t; K.go(W, X - s * 27, 0.2); K.go(L, X + s * 27, 0.2); K.play(W, u ? 'caught' : 'fall'); K.play(L, u ? 'fall' : 'caught'); K.lift(W, u ? hi : 0, 0.22, K.eIn); K.lift(L, u ? 0 : hi, 0.22, K.eIn); yield 0.22; cam.zf = 1; K.sfx('land', 0.8, 0.8); K.hit.dust((u ? L : W).x, 1, 0.8);
        for (k = 0; k < 5; k++) {
          u = 1 - u; t = 0.34 - k * 0.045; K.sfx('yank', 0.7 + k * 0.12, 0.9); tight = 0.4; K.play(u ? W : L, 'leap', 0.1); K.play(u ? L : W, 'fall'); W.trail = L.trail = t; K.lift(W, u ? hi : 0, t, K.eLin); K.lift(L, u ? 0 : hi, t, K.eLin); yield t * 0.36; K.cut(u ? W : L, 'aerial', 0.05); K.cut(u ? L : W, 'slash2', 0.05); yield t * 0.14; meet(0.4 + k * 0.18, (W.y + L.y) / 2 - 24, X); if (k === 4) { K.ts(0.2); yield 0.04; K.ts(1); } yield t * 0.5; if (k < 4) { K.shake(1.5); K.puff((u ? L : W).x, 40, true); }
        }
        K.lift(W, AIR, 0.16); K.lift(L, AIR, 0.16); K.go(W, X - s * 34, 0.16); K.go(L, X + s * 34, 0.16); yield 0.15; face2(W, L);
      }
    };
    // the hit that decides it, by the move that wins it
    var BLOW = {
      S: function* (A, L, c) { K.cut(A, 'aerial', 0.1); swing(A, L.x - sg(A, L) * D.aerial[g(A, 0, 1)], L.y - 8, 0.1, -10); yield 0.1; c.hit(1); K.arc(A, 0, 36, 1); land(A, L, 1.2, 'cut'); },
      G: function* (A, L, c) { K.cut(L, 'thrust', 0.12); swing(L, A.x + sg(A, L) * 44, A.y, 0.12, 6); yield 0.12; K.play(A, 'deflect'); meet(1.2, A.y - 28); yield 0.1; K.cut(A, 'kick', 0.07); near(A, L, 'kick', 0.07); yield 0.07; c.hit(1); land(A, L, 1.2, 'burst'); },
      F: function* (A, L, c) { var s = sg(A, L); K.play(L, 'guard', 0.08, 0, 1); K.play(A, 'fall'); K.lift(A, -8, 0.1, K.eIn); yield 0.1; K.sfx('yank', 1.4, 0.9); tight = 0.3; K.go(A, L.x + s * D.spincut[g(A, 0, 1)], 0.12); K.lift(A, L.y + 4, 0.12); A.trail = 0.12; yield 0.07; A.flip = s > 0; L.flip = s < 0; K.cut(A, 'spincut', 0.05); yield 0.05; c.hit(1); land(A, L, 1.2, 'lines'); }
    };
    function* tie(A, L, c) {
      var s = sg(A, L); K.cut(A, 'strike', 0.09); K.cut(L, 'strike', 0.09); swing(A, X - s * 21, AIR, 0.09, 6); swing(L, X + s * 21, AIR, 0.09, 6); yield 0.09; meet(1.7, AIR - 34, X); c.hit(0.5); K.play(A, 'lock', 0.08); K.play(L, 'lock', 0.08); cam.zf = 1.6; for (s = 0; s < 5; s++) { tight = 0.7; K.spark(X, AIR - 32, 3, -PI / 2, 2, 120, 23, 19); yield 0.07; }
    }
    // Both strings go. What was held up by them is not held up any more
    function* gone(pm, rm, i, A, L) {
      var s; K.ts(0.4); snap(P, pm); yield 0.05; snap(V, rm); K.ts(1); K.play(L, 'undone'); K.play(A, i ? 'undone' : 'spin', 0.2); A.trail = L.trail = 0.2; K.lift(A, AIR + 14, 0.12, K.eIn); K.lift(L, AIR + 26, 0.12, K.eIn); yield 0.13; K.sfx('yank', 0.8, 0.8); K.shake(1.5); tight = 0.4; s = sg(A, L); K.go(A, X - s * 22, 0.2); K.go(L, X + s * 20, 0.2); K.lift(A, AIR - 8, 0.2); K.lift(L, AIR + 8, 0.2); yield 0.2;
    }
    // o: { pm, rm, winner }, i: the exchange it is, side: who is ahead after it
    function* link(i, o, side, c) {
      var A = (o.winner || side) === 'p' ? P : V, L = A === P ? V : P, w = o.pm, k, way = api.vary & 1 ? ALSO : WAY; thaw(); face2(A, L); top(A); K.ring(P.x, P.y - 22, 30, 1, 0.24, COL[o.pm], 4); K.ring(V.x, V.y - 30, 30, 1, 0.24, COL[o.rm], 4);
      if (seen[w]) for (k in WAY) if (!seen[k]) { w = k; break; }      // nothing twice while there is something else
      seen[w] = 1; yield* way[w](A, L, i);
      if (o.winner) yield* BLOW[o.winner === 'p' ? o.pm : o.rm](A, L, c); else yield* tie(A, L, c);
      yield* gone(o.pm, o.rm, i, A, L);
    }

    // ================================================================ one string each
    function* last(o, side, c) {
      var W = (o.winner || side) === 'p' ? P : V, L = W === P ? V : P, s, k; face2(W, L); s = sg(W, L); cam.hold = X; cam.fast = 4; cam.zf = 1.15; K.play(W, 'caught'); K.play(L, 'caught'); W.t = L.t = 300; swing(W, X - s * 46, AIR + 10, 0.5, 6); swing(L, X + s * 46, AIR + 10, 0.5, 6); W.trail = L.trail = 0; K.hit.hush(1.2, 0.7); K.sfx('string', 0.5, 0.8); yield 0.55; tight = 0.5; K.sfx('string', 0.7, 0.8); yield 0.45;
      // drawn back, as far as it goes, by nobody they can see
      K.play(W, 'tell_' + (W === P ? o.pm : o.rm), 0.5, 0, 1); K.play(L, 'tell_' + (L === P ? o.pm : o.rm), 0.5, 0, 1); K.go(W, X - s * 84, 0.55, K.eIO); K.go(L, X + s * 84, 0.55, K.eIO); K.lift(W, AIR - 26, 0.55, K.eIO); K.lift(L, AIR - 26, 0.55, K.eIO); K.sfx('draw', 0.6, 0.9); yield 0.62; tight = 1; yield 0.1;
      cam.fast = 10; K.sfx('dash', 0.8, 1); K.hit.speed(0.4, s); K.play(W, 'aerial', 0.2, 0, 2); K.play(L, 'aerial', 0.2, 0, 2); swing(W, X - s * 19, AIR + 4, 0.2, 30); swing(L, X + s * 19, AIR + 4, 0.2, 30); yield 0.17; K.cut(W, 'spincut', 0.04); K.cut(L, 'slash2', 0.04); yield 0.03; K.ts(0.1); meet(1.4, AIR - 20, X); yield 0.05; K.ts(1); swing(W, X + s * 40, AIR, 0.2, 10); swing(L, X - s * 40, AIR, 0.2, 10); yield 0.05;
      K.sfx('cut_big', 0.7, 1); K.line(X - 130, AIR - 34, X + 130, AIR - 10, 4, 0.5, 19); if (o.winner) K.line(X + 130, AIR - 40, X - 130, AIR - 8, 2, 0.4, 1); yield 0.2; c.hit(o.winner ? 1 : 0.5); W.trail = L.trail = 0; K.play(W, 'caught'); K.play(L, 'caught'); W.t = L.t = 300;
      for (k = 0; k < 3; k++) { tight = 0.3; K.sfx('string', 1.2 - k * 0.2, 0.4 + k * 0.2); yield 0.2; }       // both still hang there. One of the two strings is wrong
    }

    // ================================================================ it falls: the one under it, through every stage there is
    var N = 3;
    function* fall(side, c, quick) {
      var L = side === 'p' ? P : V, A = L === P ? V : P, s, k, n = quick ? 1 : N, x, m = ropes[side].map(function (q) { return q.m; }); thaw(); top(A); s = sg(A, L); x = L.x; cam.hold = X; cam.fast = 6;
      while (m.length > 1) { snap(L, m.pop()); K.play(L, 'undone'); K.lift(L, L.y + 5, 0.08, K.eIn); yield 0.12; }
      K.play(L, 'caught'); L.t = 300; K.hit.hush(0.5, 0.8); yield 0.4; if (m.length) snap(L, m[0]); L.free = true; K.play(L, 'undone'); K.ts(0.3); yield 0.05; K.ts(1); K.lift(L, 4, 0.24, K.eIn); L.trail = 0.3; yield 0.2; L.sink = true;
      for (k = 0; k < n; k++) {
        // the boards break; he is under them; and he comes in again from above, because that is what is under them
        K.hit.slabs(x, 1, 1.5); K.hit.slabs(x, -1, 1.5); K.shake(4 + k); K.kick(0, 8 + k * 2); K.sfx('land', 0.7 - k * 0.1, 1); K.sfx('final_blow', 0.9 - k * 0.12, 0.7); K.spark(x, -2, 14, -PI / 2, 2.2, 260, 25, 24); L.white = 20; if (c.mark) c.mark(k + 1, n);
        if (quick) break; K.lift(L, 60, 0.1, K.eLin); yield 0.11; L.hidden = true; L.sink = false; yield 0.06; put(L, x, -210); L.hidden = false; L.airborne = true; K.play(L, k & 1 ? 'undone' : 'flung'); L.flip = !L.flip; K.lift(L, 2, 0.3 - k * 0.05, K.eLin); L.trail = 0.4; K.hit.speed(0.25, s, true); K.sfx('whoosh_f', 0.5 + k * 0.15, 1);
        if (A.y < -30 && k === 0) { K.lift(A, AIR + 26, 0.5, K.eIO); } yield 0.27 - k * 0.05; if (k < n - 1) L.sink = true;
      }
      L.sink = false; put(L, x, 0); K.play(L, 'slam', 0.6, 1, 4); L.trail = 0; c.fall(); land(A, L, 1.6, 'burst', -4); K.hold(0.2); K.hit.slabs(x, 1, 1.8); K.hit.slabs(x, -1, 1.8); K.shake(8); K.kick(0, 12); K.sfx('land', 0.4, 1); yield 0.3;
      // the other one is put down, quite gently
      s = x > 90 ? 1 : -1; K.play(A, 'fall'); K.go(A, x - s * 66, 0.5, K.eIO); K.lift(A, 0, 0.5, K.eIO); yield 0.5; ropes = { p: [], r: [] }; K.play(A, 'land', 0.24); yield 0.24; L.free = false;
      if (c.dead) { if (L === V && c.kneel) K.play(L, 'kneel', 0.4); yield 0.4; yield* end(true); return; }
      L.flip = A.x < L.x; K.play(L, 'getup7', 0.6, 1, 6); yield 0.45; yield* end();
    }
    // Even. The hand has no use for either of them: down they go, both, and they go on with it all the way
    function* both(c) {
      var s, k, m, i; thaw(); face2(P, V); s = sg(P, V); top(P); cam.hold = X; cam.fast = 6; K.play(P, 'caught'); K.play(V, 'caught'); P.t = V.t = 300; K.hit.hush(0.6, 0.8); yield 0.5; ['p', 'r'].forEach(function (q) { var a = q === 'p' ? P : V; ropes[q].slice().forEach(function (e) { snap(a, e.m); }); }); K.sfx('cut_big', 0.7, 1); P.free = V.free = true;
      K.ts(0.3); yield 0.05; K.ts(1); K.play(P, 'fall'); K.play(V, 'fall'); K.go(P, X - s * 24, 0.24); K.go(V, X + s * 24, 0.24); K.lift(P, 4, 0.24, K.eIn); K.lift(V, 4, 0.24, K.eIn); yield 0.23;
      for (k = 0; k < N; k++) {
        K.hit.slabs(X, 1, 1.8); K.hit.slabs(X, -1, 1.8); K.shake(5 + k); K.kick(0, 9 + k * 2); K.sfx('land', 0.7 - k * 0.1, 1); K.sfx('final_blow', 0.9 - k * 0.12, 0.7); if (c.mark) c.mark(k + 1, N); P.sink = V.sink = true; K.lift(P, 60, 0.1, K.eLin); K.lift(V, 60, 0.1, K.eLin); yield 0.11; P.sink = V.sink = false;
        put(P, X - s * (30 - k * 3), -200 - (k & 1 ? 26 : 0)); put(V, X + s * (30 - k * 3), -200 - (k & 1 ? 0 : 26)); P.airborne = V.airborne = true; m = 0.42 - k * 0.04; K.lift(P, k < N - 1 ? 4 : 0, m, K.eLin); K.lift(V, k < N - 1 ? 4 : 0, m, K.eLin); P.trail = V.trail = 0.5; K.hit.speed(m, s, true); K.sfx('whoosh_f', 0.5 + k * 0.15, 1);
        for (i = 0; i < 3; i++) { yield m / 4 - 0.02; K.cut(i & 1 ? P : V, 'spincut', 0.05); K.cut(i & 1 ? V : P, 'slash2', 0.05); K.go(P, X - s * (i & 1 ? 30 : 21), 0.05); K.go(V, X + s * (i & 1 ? 30 : 21), 0.05); yield 0.02; meet(0.5 + k * 0.25, (P.y + V.y) / 2 - 26, X); } yield Math.max(0.01, m / 4 - 0.02);
      }
      // he is on the ground first. It does not help you
      put(V, V.x, 0); K.play(V, 'slam', 0.6, 1, 4); put(P, P.x, 0); K.play(P, 'slam', 0.6, 1, 4); P.trail = V.trail = 0; c.fall(); land(P, V, 1.6, 'burst', -4); P.white = c.dead === 'p' ? 0 : 30; K.hold(0.2); K.hit.slabs(X, 1, 2); K.hit.slabs(X, -1, 2); K.shake(9); K.kick(0, 13); K.sfx('land', 0.4, 1); K.go(P, X - s * 38, 0.3); K.go(V, X + s * 38, 0.3); yield 0.7; ropes = { p: [], r: [] };
      if (c.dead === 'r') { yield 0.4; yield* end(true); return; } K.play(P, 'getup7', 0.6, 1, 6); if (c.dead === 'p') { yield 0.3; K.play(V, 'kneel', 0.4); yield 0.4; } else { yield 0.2; K.play(V, 'getup7', 0.5, 1, 6); yield 0.5; } P.free = V.free = false; yield* end(!!c.dead);
    }
    // Let go of while it is even:  the hand opens, and there they stand
    function* down(c) {
      var s = sg(P, V); thaw(); top(P); K.hit.hush(0.6, 0.8); K.play(P, 'caught'); K.play(V, 'caught'); P.t = V.t = 300; K.sfx('string', 0.5, 0.8); swing(P, X - s * 44, AIR - 12, 0.4, 4); swing(V, X + s * 44, AIR - 12, 0.4, 4); yield 0.42;
      // every string of both of them, at once
      K.ts(0.35); ['p', 'r'].forEach(function (q) { var a = q === 'p' ? P : V; ropes[q].slice().forEach(function (e) { snap(a, e.m); }); }); K.sfx('cut_big', 0.8, 1); K.line(X - 130, AIR - 60, X + 130, AIR - 66, 4, 0.4, 1); yield 0.08; K.ts(1); K.play(P, 'fall'); K.play(V, 'fall'); P.trail = V.trail = 0.3; K.lift(P, 0, 0.2, K.eIn); K.lift(V, 0, 0.2, K.eIn); yield 0.2; if (c && c.fall) c.fall(); K.play(P, 'crouchland', 0.3, 1, 3); K.play(V, 'crouchland', 0.3, 1, 3); K.hit.slabs(P.x, -s, 1); K.hit.slabs(V.x, s, 1); K.shake(6); K.kick(0, 10); K.sfx('land', 0.5, 1); yield 0.45; yield* end();
    }
    // You cut every one of his. It is over sooner
    function* cutloose(c) {
      var s = sg(P, V), i, m; thaw(); top(P); K.play(P, 'leap'); swing(P, X - s * 60, AIR - 20, 0.2, 4); yield 0.2; K.cut(P, 'spincut', 0.12); swing(P, V.x + s * 40, V.y - 44, 0.2, 26); yield 0.12; K.line(V.x - 60, V.y - 52, V.x + 60, V.y - 62, 4, 0.4, 1); K.sfx('cut_big', 0.8, 1); m = ropes.r.map(function (q) { return q.m; }); for (i = 0; i < m.length - 1; i++) { snap(V, m[i]); yield 0.05; } yield 0.06; yield* fall('r', c, true);
    }
    var api = { open: open, freeze: freeze, show: show, link: link, last: last, fall: fall, down: down, cutloose: cutloose, draw: draw, update: update, on: function () { return on; }, mid: function () { return X; }, strung: strung, both: both, vary: 0 };      // vary: which of the two sets of ways is played this time (_knot7.js)
    return api;
  }
  R.Knot7Moves = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
