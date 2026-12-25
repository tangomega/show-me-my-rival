// SHOW ME MY RIVAL - the shapes: the scene of the Thief's held moment (SEVENTH_PACING.md). Rules: src/game/shape7.js. The screen round it: src/scenes/_shape7.js.
// Movement only: nothing here knows what is sealed, and nothing is decided here.
//
// The light of the paper house goes out. When it is back, whoever hides is not there; in the window, in the door and on the stairs there is a hole in his shape.
//   open    out, and three cuts in the dark, and three of him
//   cut     somebody goes to one of them with a sword. It is him, and he falls out of it; or it is paper, and paper falls
//   came    nobody found him. So he comes out, from where he was
//   swap    out, and three of you
//   snip    the end of it: the scissors that have hung over this house all the time
//
// c: { hit(), fall(), dead, kneel } what the numbers do.
(function (R) {
  'use strict';
  var PI = Math.PI, M = 90, PAPER = 23, WAITS = 58;                                                       // WAITS: where whoever looks stands and thinks
  // The three places as the camera at M sees them (place7_3.js: the far wall at half the parallax). at: where one stands to cut it
  var PLACE = {
    S: { x: 39, y: -65, clip: 'kneel', f: 2, flip: false, at: 40, up: -48 },
    G: { x: 91, y: -25, clip: 'idle', f: 0, flip: true, at: 74, up: -14 },
    F: { x: 145, y: -58, clip: 'guard', f: 1, flip: true, at: 129, up: -47 }
  }, ORDER = ['S', 'G', 'F'];
  function create(st) {
    var K = st.kit, P = st.p, V = st.r, cam = K.cam, on = false, k0 = 0, holes = [], eyes = '', mark = '', sc = null, clock = 0, who = '';
    if (!K.hit) { K = Object.create(K); K.hit = {}; ['dust', 'gash', 'hot', 'hush', 'peak', 'slabs', 'speed'].forEach(function (n) { K.hit[n] = function () {}; }); }
    function put(a, x, y) { K.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = false; a.land = ''; }
    function look(a, x) { a.flip = x < a.x; }
    function top(a) { st.top = a === V ? 'r' : 'p'; K.col(a === V ? 19 : 9); }
    function reset() { st.still = false; cam.zf = 0; cam.hold = null; cam.fast = 8; K.ts(1); P.free = V.free = false; }
    function begin() { if (!on) k0 = st.opts.k || 0; st.scene = true; st.busy = true; reset(); on = true; st.opts.whole = 1; cam.hold = M; cam.zf = 1; P.free = V.free = true; if (K.wheel) K.wheel.mute = true; }
    function* end(gone) {                        // gone: you, and there is only the hole of you left
      on = false; holes = []; eyes = mark = who = ''; sc = null; st.each = null; st.opts.k = k0; st.opts.whole = null; if (K.wheel) K.wheel.mute = false; K.black(0); K.dark(0); reset(); K.reset(); P.hidden = V.hidden = false; if (gone) { K.pose(gone, 'slam', 4); gone.down = true; }
      yield 0.1; st.busy = false; st.scene = false; [P, V].forEach(function (a) { if (a.down) return; K.face(a); if (a.clip !== 'idle') K.play(a, 'idle'); });
    }
    function lamp(n) { st.opts.k = Math.max(st.opts.k || 0, Math.min(1, n)); }
    function off() { K.black(1); K.sfx('tick', 0.5, 1); }
    function light() { K.black(0); st.opts.flash = 1; }

    // ================================================================ the holes
    function hole(m, a) {
      var q = PLACE[m], h = { m: m, x: q.x, y: q.y, def: a.def, who: a.who, clip: q.clip, f: q.f, flip: q.flip, cut: -1, d: 1 };
      holes.push(h); return h;
    }
    function at(m) { return holes.filter(function (h) { return h.m === m; })[0]; }
    function drop(m) { holes = holes.filter(function (h) { return h.m !== m; }); }
    function sync(a, gone) { ORDER.forEach(function (m) { if (m === gone) drop(m); else if (!at(m) || who !== a.who) { drop(m); hole(m, a); } }); who = a.who; }
    function body(g, h, col, x, y) { K.drawGhost(g, h.def, h.who, h.clip, h.f, h.flip, col, 0, x, y); }
    function half(g, h, X, Y, up) {                // one side of the cut, which goes from the upper left to the lower right (d: 1) or the other way
      var u = h.d * 40; g.save(); g.beginPath(); g.moveTo(X - 60, Y - 30 - u * 1.5); g.lineTo(X + 60, Y - 30 + u * 1.5); g.lineTo(X + 60, up ? Y - 140 : Y + 20); g.lineTo(X - 60, up ? Y - 140 : Y + 20); g.closePath(); g.clip();
    }
    function draw(g, ox, fy) {
      var i, h, x, y, t, s; if (!on) return;
      for (i = 0; i < holes.length; i++) {
        h = holes[i]; x = h.x - ox; y = fy + h.y;
        if (h.cut < 0) {
          body(g, h, 1, x + (h.x < M ? -1 : 1), y); body(g, h, PAPER, x, y);
          if (eyes === h.m && (clock * 1.3) % 1 < 0.86) { s = h.flip ? -1 : 1; g.fillStyle = R.Pal.hex[19]; t = y - (h.who === 'player' ? 34 : h.m === 'S' ? 33 : 50); g.fillRect(Math.round(x + s * 2), Math.round(t), 2, 2); g.fillRect(Math.round(x + s * 6), Math.round(t), 2, 2); }
          continue;
        }
        t = clock - h.cut;                         // what was a hole is a piece of paper, in two
        s = Math.min(1, t / 0.12) * 5; half(g, h, x, y, true); g.translate(Math.round(h.d * s + Math.sin(t * 7) * t * 9), Math.round(s + Math.max(0, t - 0.14) * Math.max(0, t - 0.14) * 210)); body(g, h, PAPER, x, y); g.restore();
        half(g, h, x, y, false); g.translate(Math.round(-h.d * s * 0.6 - Math.sin(t * 6) * t * 6), Math.round(Math.max(0, t - 0.34) * Math.max(0, t - 0.34) * 190)); body(g, h, PAPER, x, y); g.restore();
      }
    }
    // before everything: who is meant, and the scissors
    function over(g, ox, fy) {
      var h, x, y, a, i, s, L; if (!on) return;
      if (mark && (h = at(mark)) && h.cut < 0) { x = Math.round(h.x - ox); y = fy + h.y + 4; g.fillStyle = R.Pal.hex[1]; g.fillRect(x - 11, y, 22, 11); R.Font.draw(g, 'YOU', x, y + 2, 9, { align: 'center' }); }
      if (!sc) return; L = sc.L; x = Math.round(L.x - ox); y = fy + sc.y; a = sc.a;                     // two blades about one bolt, taller than the picture
      if (sc.dash > 0) for (i = 0; i < Math.min(40, sc.dash * 40); i++) { s = i < 12 ? [x - 30, fy - i * 6] : i < 22 ? [x - 30 + (i - 12) * 6, fy - 72] : i < 34 ? [x + 30, fy - 72 + (i - 22) * 6] : [x + 30 - (i - 34) * 10, fy]; g.fillStyle = R.Pal.hex[PAPER]; g.fillRect(Math.round(s[0]), Math.round(s[1]), i < 12 || i > 21 && i < 34 ? 1 : 4, i < 12 || i > 21 && i < 34 ? 4 : 1); }
      for (i = -1; i < 2; i += 2) blade(g, x, y, i, a);
      g.fillStyle = R.Pal.hex[21]; g.fillRect(x - 3, y - 3, 7, 7); g.fillStyle = R.Pal.hex[1]; g.fillRect(x - 3, y, 7, 1);
    }
    function blade(g, x, y, s, a) {
      var c = Math.cos(a), n = Math.sin(a) * s, q, f = [[0, -8], [s * 13, -2], [s * 11, 60], [s * 2, 128], [0, 128]], b = [[0, 0], [s * -4, -10], [s * -22, -170], [s * -10, -170], [s * 5, -8]], w = [[0, 0], [s * 2, 0], [s * 2, 126], [0, 128]];
      [[b, 6], [f, s < 0 ? 7 : 9], [w, PAPER]].forEach(function (k) { g.fillStyle = R.Pal.hex[k[1]]; g.beginPath(); for (q = 0; q < k[0].length; q++) g[q ? 'lineTo' : 'moveTo'](Math.round(x + k[0][q][0] * c - k[0][q][1] * n), Math.round(y + k[0][q][0] * n + k[0][q][1] * c)); g.closePath(); g.fill(); });
    }
    function update(dt) { if (on) clock += dt; }

    // ================================================================ while the game waits
    // k: what the rules know (R.Shape7), and where you stood if it is you who hides
    function freeze(k) {
      var L = k.half ? P : V, A = L === P ? V : P; begin(); K.halt(A); L.hidden = true; A.hidden = false; sync(L, k.gone); put(A, WAITS); K.pose(A, 'idle', 0); look(A, 200); top(A); lamp(k0 + 0.25 + 0.25 * k.half); K.dark(0.2); eyes = ''; mark = k.half && k.at || ''; cam.fast = 3; st.still = true; if (R.Art.hit7) R.Art.hit7.choose(true);
    }
    // what he shows: eyes in one of the holes; or, when he has the blade, which of them he has turned to
    function show(m, half_) {
      var q = PLACE[m]; if (!half_) { eyes = m; return; }
      put(V, m === 'S' ? 68 : m === 'G' ? 56 : 108); V.flip = q.x < V.x; K.pose(V, m === 'G' ? 'tell_S' : 'tell_G', 2);
    }
    function turn() { return api.vary & 1; }                    // the two ways of everything that can happen in a place
    function thaw() { st.still = false; if (R.Art.hit7) R.Art.hit7.choose(false); }

    // ================================================================ open
    function* three(L, A) {
      var i, o = ['F', 'S', 'G'], q; holes = []; who = L.who; L.hidden = true; st.inDark = true;
      for (i = 0; i < 3; i++) {                    // somebody cuts, in the dark
        q = PLACE[o[i]]; K.line(q.x - 14, q.y - 62, q.x + 14, q.y - 62, 2, 0.3); yield 0.06; K.line(q.x + 14, q.y - 60, q.x + 10, q.y - 4, 3, 0.3); K.line(q.x - 14, q.y - 60, q.x - 10, q.y - 4, 3, 0.3); K.sfx('clank', 1.5 - i * 0.2, 0.9); yield 0.05; K.sfx('draw', 1.7 - i * 0.2, 0.7); K.shake(1 + i * 0.4); hole(o[i], L); yield 0.12 - i * 0.02;
      }
      yield 0.06; st.inDark = false; light(); K.sfx('mind', 0.7, 0.8); K.shake(2); K.dark(0.2); st.opts.flash = 0; look(A, 0); yield 0.3;
    }
    function* open() {
      begin(); st.opts.whole = null; clock = 0; top(P); K.halt(P); K.halt(V); K.play(P, 'guard', 0.2, 0, 1); K.play(V, 'tell_F', 0.24, 0, 3); K.face(P); K.face(V); yield 0.3; K.play(V, 'bow', 0.3, 0, 1); K.sfx('mind', 0.5, 0.6); yield 0.36;      // he looks at his empty hand. Then at the lamp
      off(); st.opts.whole = 1; lamp(k0 + 0.25); put(P, WAITS); K.pose(P, 'idle', 0); yield 0.12; K.sfx('step', 0.7, 0.8); yield 0.1; K.sfx('step', 0.6, 0.5); yield 0.1; yield* three(V, P);      // the dark is short: under a second, and something is cut in it all the time
      K.play(P, 'guard', 0.2, 0, 1); look(P, 200); yield 0.26; look(P, 0); yield 0.24; K.play(P, 'idle'); look(P, 200);
    }
    // and now it is you
    function* swap() {
      holes.forEach(function (h) { if (h.cut < 0) h.cut = clock; }); K.sfx('step', 1.4, 0.5); yield 0.24; K.halt(P); K.halt(V); K.play(V, 'idle'); K.play(P, 'idle'); K.face(P); K.face(V); yield 0.1;
      off(); lamp(k0 + 0.5); yield 0.14; put(V, WAITS); P.y = V.y = 0; P.airborne = V.airborne = false; V.hidden = false; K.pose(V, 'idle', 0); top(V); K.sfx('step', 1, 0.7); yield 0.12; yield* three(P, V); K.play(V, 'tell_S', 0.3, 0, 2); yield 0.3;
    }
    // the dark in which one may step over into the other
    function* between(step) {
      off(); yield 0.2; if (step) { K.sfx('step', 0.9, 1); yield 0.16; K.sfx('step', 0.8, 0.8); yield 0.2; } else { K.sfx('silence', 1); yield 0.3; }
      holes = holes.filter(function (h) { return h.cut < 0; }); K.black(0);
    }

    // ================================================================ a cut
    function* go(A, m) {
      var q = PLACE[m]; A.flip = q.at < A.x; K.play(A, 'dash'); A.trail = 0.24; K.sfx('dash', 1, 0.8);
      if (m === 'G') { K.go(A, q.at - 26, 0.16, K.eOut); yield 0.2; K.play(A, 'tell_S', 0.24, 0, 3); A.flip = false; yield 0.32; K.cut(A, 'strike', 0.09); K.go(A, q.at, 0.09, K.eIn); K.lift(A, q.up, 0.09, K.eIn); }
      else if (m === 'S') { K.go(A, q.at + 26, 0.16, K.eOut); yield 0.18; A.flip = true; K.play(A, 'tell_G', 0.2, 0, 2); yield 0.28; K.play(A, 'leap', 0.1); K.go(A, q.at + 16, 0.16); K.lift(A, q.up, 0.18, K.eOut); yield 0.14; K.cut(A, 'spin', 0.09); }
      else {
        K.go(A, 112, 0.18, K.eLin); yield 0.18; A.flip = false; K.hop(A, 123, 5, 0.12, -36); K.sfx('step', 1, 0.8); yield 0.13; K.sfx('step', 1.1, 0.8); K.play(A, 'tell_S', 0.24, 0, 3); yield 0.3; K.cut(A, 'slash2', 0.09); K.go(A, q.at, 0.09, K.eIn); K.lift(A, q.up, 0.09);
      }
      yield 0.09; A.airborne = true; K.lune(A, m === 'S' ? 1 : 0, 36, 1); K.sfx('whoosh_s', 0.9, 1);
    }
    function* down(A) { var x = A.x < M ? A.x + 14 : A.x - 14; K.play(A, 'flip', 0.2); K.go(A, x, 0.24); K.lift(A, 0, 0.24, K.eIn); yield 0.24; put(A, x); K.play(A, 'crouchland', 0.24, 1, 3); K.sfx('land', 1, 0.5); K.puff(A.x, 0, true); }
    // how a body leaves its place
    function* falls(L, A, m, c) {
      var q = PLACE[m], d = m === 'F' ? -1 : m === 'S' ? 1 : A.flip ? -1 : 1, j;
      put(L, q.x, q.y); L.airborne = true; L.hidden = false; drop(m); K.pose(L, 'hit', 1); L.flip = q.flip; L.white = 30; L.hurt = 0.2; K.hold(0.1); K.hit.peak('cut'); K.shake(4); K.kick(d * 6, 2); K.punch(0.14); K.blood(L.x, L.y - 24, 9, d > 0 ? 0 : PI); if (R.Art.fx7) R.Art.fx7.hit(L.x, L.y - 24, d, 1.1, true, false, L === V, 9, st); K.sfx('hit', 0.9, 1); K.burst('shard', L.x, L.y - 26, 12, -PI / 2, 3, 1.4); c.hit(); st.opts.flash = 1; yield 0.1; st.opts.flash = 0; L.trail = 0.3;
      if (turn() && m === 'S') {                   // out through the window, into the night. The night gives him back through the ceiling
        K.play(L, 'flung'); K.go(L, -8, 0.2); K.lift(L, -96, 0.2, K.eOut); K.sfx('glass_storm', 1.2, 0.9); yield 0.2; L.hidden = true; A.flip = true; K.hit.hush(0.3, 0.8); yield 0.24; K.sfx('step', 0.5, 0.5); A.flip = false; yield 0.12;
        L.hidden = false; put(L, 98, -128); L.airborne = true; K.play(L, 'flung'); K.lift(L, 0, 0.2, K.eIn); K.sfx('whoosh_f', 0.7, 1); yield 0.2; put(L, 98); K.play(L, 'slam', 0.5, 1, 4); K.shake(6); K.kick(0, 9); K.hit.dust(98, 1, 1.2); K.hit.slabs(98, 1, 1); K.sfx('land', 0.6, 1); yield 0.2;
      } else if (turn() && m === 'G') {            // on the blade, and over the shoulder of whoever holds it
        d = -d; K.cut(A, 'spin', 0.12); K.play(L, 'flung'); K.go(L, A.x + d * 50, 0.32); K.lift(L, -74, 0.17, K.eOut); K.arc(A, 1, 40, 1); K.sfx('whoosh_s', 0.7, 1); yield 0.17; A.flip = !A.flip; K.lift(L, 0, 0.15, K.eIn); yield 0.15; put(L, Math.max(26, Math.min(148, A.x + d * 50))); K.play(L, 'slam', 0.4, 1, 4); K.shake(5); K.kick(0, 7); K.hit.dust(L.x, d, 1.2); K.sfx('land', 0.7, 1); yield 0.2;
      } else if (turn()) {                         // up, off the last step, and down again quicker
        K.play(L, 'flung'); K.go(L, 108, 0.24, K.eOut); K.lift(L, -104, 0.24, K.eOut); K.sfx('whoosh_f', 1.2, 0.9); yield 0.12; K.play(A, 'leap', 0.1); K.go(A, 122, 0.14, K.eOut); K.lift(A, -112, 0.14, K.eOut); A.trail = 0.3; yield 0.15; A.flip = true; K.cut(A, 'aerial', 0.08); K.hold(0.05); yield 0.08; K.lune(A, 0, 42, 1); L.white = 30; K.sfx('cut_big', 1, 1); K.shake(4);
        K.lift(L, 0, 0.1, K.eIn); K.go(L, 100, 0.1); yield 0.1; put(L, 100); K.play(L, 'slam', 0.5, 1, 4); K.shake(6); K.kick(0, 10); K.hit.slabs(100, -1, 1.2); K.hit.dust(100, -1, 1.2); K.sfx('land', 0.6, 1); K.lift(A, 0, 0.18, K.eIn); yield 0.18;
      } else if (m === 'S') { K.play(L, 'flung'); K.go(L, 74, 0.34); K.lift(L, 0, 0.34, K.eIn); K.sfx('glass_storm', 1.1, 0.8); yield 0.33; put(L, 74); K.play(L, 'slam', 0.5, 1, 4); K.shake(4); K.hit.dust(L.x, 1, 1); K.sfx('land', 0.7); yield 0.2; }
      else if (m === 'G') { K.play(L, 'flung'); K.go(L, M + d * 42, 0.24); K.lift(L, 0, 0.2, K.eIn); K.sfx('crack', 0.6, 1); yield 0.22; put(L, M + d * 42); K.play(L, 'tumble', 0.3); K.go(L, M + d * 52, 0.3); L.skid = 0.3; K.hit.dust(L.x, d, 1); K.sfx('land', 0.8); yield 0.3; }
      else { K.play(L, 'tumble', 0.2); for (j = 0; j < 3; j++) { K.hop(L, 132 - j * 15, 9, 0.14, j === 2 ? 0 : -36 + j * 14); yield 0.14; K.sfx('land', 1 - j * 0.12, 0.7); K.shake(1.6 + j); K.puff(L.x, -20, true, L.y); K.play(L, 'tumble', 0.14); } put(L, 102); K.play(L, 'slam', 0.4, 1, 4); K.hit.dust(L.x, -1, 1); yield 0.2; }
    }
    // o: what the rules say of this cut (R.Shape7.play)
    function* cut(o, c) {
      var A = o.hides === 'p' ? V : P, L = A === P ? V : P, h; thaw(); top(A); eyes = ''; if (o.half) { mark = o.place; } K.hit.hush(0.5, 0.5); yield 0.12;
      yield* go(A, o.cut); h = at(o.cut);
      if (o.found) { mark = ''; yield* falls(L, A, o.cut, c); yield* down(A); }
      else {
        if (h) { h.cut = clock; h.d = A.flip ? -1 : 1; } K.sfx('draw', 1.8, 1); K.burst('ash', PLACE[o.cut].x, PLACE[o.cut].y - 24, 8, -PI / 2, 2, 0.8); K.shake(1); yield 0.2; yield* down(A); K.play(A, 'bow', 0.2, 0, 1); yield 0.34;      // paper
        if (o.came) yield* came(L, A, o.place, c);
      }
      mark = ''; if (c.dead) yield* snip(L === (c.dead === 'p' ? V : P) ? L : A, c); else yield 0.2;
    }
    function* came(L, A, m, c) {
      var q = PLACE[m], d, j, h = at(m); mark = ''; top(L); K.sfx('silence', 1); cam.fast = 2; yield 0.16; eyes = m; K.sfx('tick', 1.4, 0.8); yield 0.34; eyes = ''; drop(m); L.hidden = false; put(L, q.x, q.y); L.airborne = true; look(L, A.x); d = L.x < A.x ? 1 : -1; L.trail = 0.4; cam.fast = 8;
      if (turn() && m === 'S') {                   // along the ceiling, and down behind whoever still looks at the window
        K.play(L, 'dash'); K.lift(L, -98, 0.12, K.eOut); K.go(L, A.x + d * 34, 0.26, K.eLin); K.sfx('step', 1.3, 0.8); yield 0.13; K.sfx('step', 1.5, 0.8); yield 0.13; K.play(L, 'aerial', 0.2, 0, 2); K.lift(L, 0, 0.13, K.eIn); yield 0.13; put(L, A.x + d * 34); look(L, A.x); d = -d; K.play(L, 'crouchland', 0.1, 1, 3); K.sfx('land', 1.2, 0.6); yield 0.12; look(A, L.x); K.cut(L, 'spincut', 0.08); yield 0.08; bite(L, A, d, 0.9, 'cut', c); K.lune(L, 1, 34, 1); K.play(A, 'stagger', 0.3); K.go(A, A.x + d * 22, 0.24, K.eOut); yield 0.28;
      } else if (turn() && m === 'G') {            // three times through him, and only the third is the blade
        K.sfx('crack', 0.6, 1); K.burst('shard', L.x, L.y - 30, 14, d > 0 ? 0 : PI, 2, 1.6); K.shake(3); K.lift(L, 0, 0.1, K.eIn); for (j = 0; j < 2; j++) { K.play(L, 'dash'); K.go(L, A.x + d * 44, 0.14, K.eLin); K.sfx('dash', 1 + j * 0.2, 0.9); yield 0.07; K.play(A, j ? 'guard' : 'twisted', 0.1, 0, 1); K.tink({ clash: true, W: L, L: A, o: {} }, 6 + j * 4, 1, -24); yield 0.07; look(A, L.x); d = -d; L.flip = d < 0; yield 0.03; }
        K.play(L, 'dash'); K.go(L, A.x - d * 30, 0.08, K.eIn); yield 0.05; K.cut(L, 'slash2', 0.07); K.go(L, A.x + d * 36, 0.1); yield 0.06; bite(L, A, d, 1.2, 'lines', c); K.play(A, 'flung'); K.hop(A, Math.max(30, Math.min(146, A.x + d * 30)), 16, 0.26); L.flip = d > 0; yield 0.26; K.play(A, 'slam', 0.3, 2, 4); K.shake(3); K.hit.dust(A.x, d, 1); K.sfx('land', 0.8); yield 0.12;
      } else if (turn() && m === 'F') {            // down the rail
        K.play(L, 'slide', 0.5); K.sfx('draw', 0.5, 1); K.go(L, 104, 0.3, K.eIn); K.lift(L, 0, 0.3, K.eIn); A.flip = false; K.play(A, 'guard', 0.2, 0, 1); for (j = 0; j < 5; j++) { K.spark(L.x, L.y, 4, 0, 1, 90, 22, 23); K.shake(0.8 + j * 0.3); yield 0.056; } put(L, A.x + 40); L.flip = true; K.cut(L, 'kick', 0.07); K.go(L, A.x + 30, 0.07); yield 0.07; K.play(A, 'flung'); K.hop(A, A.x, 74, 0.6); K.sfx('hit', 0.8, 0.9); K.shake(4); K.hold(0.06); yield 0.2;
        K.play(L, 'leap', 0.1); K.lift(L, -92, 0.16, K.eOut); K.go(L, A.x + 12, 0.16); yield 0.16; K.cut(L, 'aerial', 0.08); yield 0.07; L.y = -92; d = -1; K.lune(L, 0, 46, 1); bite(L, A, d, 1.6, 'burst', c); K.lift(A, 0, 0.08, K.eIn); yield 0.08; A.y = 0; K.play(A, 'slam', 0.6, 1, 4); K.kick(0, 12); K.hit.slabs(A.x, 1, 1.2); K.hit.dust(A.x, 1, 1.2); K.sfx('land', 0.5, 1); L.airborne = true; put(L, L.x, -60); L.airborne = true; K.lift(L, 0, 0.14, K.eIn); yield 0.14; K.play(L, 'crouchland', 0.3, 1, 3); yield 0.24;
      } else if (m === 'S') { K.play(L, 'leap', 0.1); K.lift(L, -84, 0.1); yield 0.08; K.play(L, 'slide', 0.3); K.go(L, A.x - d * 26, 0.24, K.eIn); K.lift(L, 0, 0.2, K.eIn); K.sfx('whoosh_f', 1.2, 1); yield 0.2; look(A, L.x); K.cut(L, 'slash2', 0.07); K.go(L, A.x + d * 24, 0.1); yield 0.07; bite(L, A, d, 0.8, 'cut', c); K.play(A, 'stagger', 0.3); K.go(A, A.x + d * 14, 0.3, K.eOut); yield 0.34; }
      else if (m === 'G') {
        K.sfx('crack', 0.6, 1); K.burst('shard', L.x, L.y - 30, 14, d > 0 ? 0 : PI, 2, 1.6); K.shake(3); K.play(L, 'dash'); K.go(L, A.x - d * 44, 0.12, K.eIn); K.lift(L, 0, 0.1, K.eIn); yield 0.12; look(A, L.x); K.play(A, 'guard', 0.08, 0, 1); K.cut(L, 'pommel', 0.08); K.go(L, A.x - d * 34, 0.08); yield 0.08; K.tink({ clash: true, W: L, L: A, o: {} }, 10, 1, -26); K.play(A, 'stagger', 0.2); yield 0.12;
        K.cut(L, 'thrust', 0.07); K.go(L, A.x - d * 38, 0.07); yield 0.07; bite(L, A, d, 1.1, 'lines', c); K.play(A, 'skid'); A.skid = 0.3; K.go(A, Math.max(30, Math.min(142, A.x + d * 48)), 0.3, K.eOut); yield 0.3;
      } else {                                     // from the top of the stairs. He walks up them first, so that one can hear it
        for (j = 0; j < 3; j++) { K.play(L, 'dash', 0.12); K.hop(L, 148 + j * 6, 4, 0.13, -65 - j * 8); K.sfx('step', 1.1 + j * 0.14, 1); yield 0.15; } look(L, A.x); K.play(L, 'tell_S', 0.2, 0, 3); K.play(A, 'guard', 0.2, 0, 1); A.flip = false; K.hit.hush(0.3, 0.7); yield 0.3;
        K.play(L, 'leap', 0.1); K.go(L, A.x + 14, 0.4, K.eIn); K.lift(L, -104, 0.22, K.eOut); K.sfx('whoosh_f', 0.6, 1); yield 0.2; K.cut(L, 'aerial', 0.16); K.ts(0.35); yield 0.04; K.ts(1); K.lift(L, 0, 0.16, K.eIn); yield 0.15; L.y = 0; d = -1; bite(L, A, d, 1.6, 'burst', c); K.lune(L, 0, 46, 1); K.play(A, 'slam', 0.6, 1, 4); K.kick(0, 12); K.hit.slabs(A.x, 1, 1.2); K.hit.slabs(A.x, -1, 1.2); K.hit.dust(A.x, 1, 1.2); K.sfx('land', 0.5, 1); K.play(L, 'crouchland', 0.4, 1, 3); yield 0.5;
      }
    }
    function bite(L, A, d, pw, how, c) { L.y = 0; L.airborne = false; A.white = 30; A.hurt = 0.2; K.hold(0.05 + 0.06 * pw); K.kick(d * 5 * pw, 1); K.shake(2 + 2 * pw); K.punch(0.08 + 0.1 * pw); K.blood(A.x, A.y - 24, 6 + Math.round(5 * pw), d > 0 ? 0 : PI); if (R.Art.fx7) R.Art.fx7.hit(A.x, A.y - 24, d, pw, true, false, A === V, 9, st); K.hit.peak(how); K.sfx('hit', 1.1 - pw * 0.2, 1); c.hit(); }

    // ================================================================ the end of it. L is what is cut next
    function* snip(L, c) {
      var A = L === P ? V : P, i, h; top(A); holes = []; eyes = mark = ''; K.halt(L); L.hidden = false; L.y = 0; L.airborne = false; K.play(L, 'kneel', 0.3); K.go(L, M, 0.3); K.go(A, M - 62, 0.4); K.play(A, 'dash'); yield 0.36; K.halt(A); A.y = 0; A.hidden = false; look(A, M); K.play(A, 'idle'); cam.fast = 2; lamp(1); K.dark(0.5); yield 0.3;
      sc = { L: L, y: -190, a: 0.09, dash: 0 }; st.opts.whole = 2; for (i = 0; i < 10; i++) { sc.dash = (i + 1) / 10; K.sfx('tick', 1.2 + i * 0.05, 0.5); yield 0.055; }      // the line it will go along
      K.play(L, 'bentback', 0.3, 0, 2); K.sfx('draw', 0.4, 1); for (i = 0; i < 12; i++) { sc.a += 0.022; sc.y += 4; yield 0.035; } yield 0.3; K.play(A, 'bow', 0.3, 0, 1); yield 0.26;
      for (i = 0; i < 2; i++) { sc.a = 0.02; K.sfx('clank', 0.7 - i * 0.1, 1); K.sfx('draw', 0.7, 1); K.shake(3 + i * 3); K.kick(i ? 5 : -5, 3); yield 0.1; if (!i) { sc.a = 0.3; sc.y += 40; yield 0.24; } }
      K.black(1); K.sfx('final_blow', 1, 1); c.fall(); K.hold(0.14); yield 0.16; K.dark(0); K.black(0); st.opts.flash = 1; K.hit.peak('burst'); K.shake(8); sc = null; st.opts.whole = 1;
      PLACE.X = { x: M, y: 0, clip: 'bentback', f: 2, flip: L.flip }; h = hole('X', L); L.free = true; K.pose(L, 'bentback', 2); L.airborne = true; K.lift(L, 220, 0.8, K.eIn); L.tint = 1; K.go(L, M + 8, 0.8); yield 0.3; st.opts.flash = 0; yield 0.6; L.hidden = true; K.sfx('land', 0.4, 0.6);      // he falls out of the picture, and there is a place where he was
      K.halt(L); L.y = 0; L.airborne = false; L.tint = 0; cam.fast = 3; K.play(A, 'dash'); K.go(A, M - 28, 0.5, K.eIO); K.sfx('step', 0.9, 0.7); yield 0.5; K.play(A, 'idle'); yield 0.5;
      if (L === V && c.kneel) { off(); yield 0.24; drop('X'); L.hidden = false; put(L, M + 24); K.pose(L, 'kneel', 0); L.flip = true; K.black(0); K.play(L, 'kneel', 0.3); yield 0.3; yield* end(); } else { K.play(A, 'bow', 0.5, 0, 2); K.sfx('bow'); yield 0.9; off(); yield 0.3; yield* end(L === P ? P : null); }
    }
    // the light is on again, and there are two of them, and it is a room
    function* rise() { holes.forEach(function (h) { if (h.cut < 0) h.cut = clock; }); yield 0.16; [P, V].forEach(function (a) { a.hidden = false; a.y = 0; a.airborne = false; if (a.clip === 'slam') K.play(a, 'getup7', 0.5, 2, 6); else K.play(a, 'land', 0.2); }); yield 0.3; off(); st.opts.whole = null; yield 0.2; put(P, M - 34); put(V, M + 34); K.pose(P, 'idle', 0); K.pose(V, 'idle', 0); K.face(P); K.face(V); K.black(0); K.dark(0); st.opts.flash = 1; K.sfx('mind', 1.2, 0.5); yield 0.1; st.opts.flash = 0; yield 0.3; yield* end(); }

    var api = { vary: 0, open: open, freeze: freeze, show: show, cut: cut, between: between, swap: swap, rise: rise, update: update, draw: draw, over: over, on: function () { return on; } };
    return api;
  }
  R.Shape7Moves = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
