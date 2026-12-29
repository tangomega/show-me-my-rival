// SHOW ME MY RIVAL - the same second again: the scene of the Late Mirror's held blow (SEVENTH_PACING.md). Rules: src/game/echo7.js. The screen round it: src/scenes/_echo7.js.
// Movement only: nothing here knows what is sealed, and nothing is decided here.
//
// One second, over and over. He is in the middle of it, always in the same place. Whatever you did in it you do again, every time, out of the glass, from the
// same side and at the same moment, with one more of you each time; and he has to answer all of them, and then you.
//   open    a blow that is good, and the second it was struck in runs back
//   link    everyone who stands there does what they did (PHRASE), and you do something new. Then his one move meets all of them, one after another, and you last
//   back    the second runs back. What he broke stays broken; the one you just were stays beside you
//   arrive  everything that was on its way, late
//
// c: { hit(k), fall(), mark(n, of), dead } what the numbers do.
(function (R) {
  'use strict';
  var PI = Math.PI, X = 90, COL = { S: 19, G: 28, F: 30 }, BEATS = { S: 'F', G: 'S', F: 'G' }, SLOT = [56, -72, 74, -30];      // where each of them stands in the first frame of it; you are at HOME
  var HOME = -52, D = { strike: [30, 42], slash2: [31, 43], kick: [34, 44], pommel: [36, 39], spincut: [32, 44], aerial: [32, 42], thrust: [38, 50] };
  function create(st) {
    var K = st.kit, P = st.p, V = st.r, cam = K.cam, on = false, all = [], tape = [], rec = 0, turn = 0, seen = {}, guests = [], fate = null;      // all: those who stand there, the oldest first: actors with m (their move), v (their way), k (their place)
    if (!K.hit) { K = Object.create(K); K.hit = {}; ['dust', 'gash', 'hot', 'hush', 'peak', 'slabs', 'speed'].forEach(function (n) { K.hit[n] = function () {}; }); }
    function sg(a, b) { return b.x < a.x ? -1 : 1; }
    function reach(a, clip) { return D[clip][a === V ? 1 : 0]; }
    function put(a, x, y) { K.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = false; a.land = ''; }
    function look(a, b) { a.flip = b.x < a.x; }
    function top(a) { st.top = a === V ? 'r' : 'p'; K.col(a === V ? 19 : 9); }
    function reset() { st.still = false; cam.zf = 0; cam.hold = null; cam.fast = 8; K.ts(1); P.free = V.free = false; P.hidden = V.hidden = false; }
    function begin() { st.scene = true; st.busy = true; reset(); on = true; cam.hold = X; if (K.wheel) K.wheel.mute = true; }
    function* end() {
      on = false; all = []; tape = []; rec = 0; if (K.wheel) K.wheel.mute = false; reset(); K.reset(); yield 0.1; st.busy = false; st.scene = false;
      if (!V.down) { K.face(V); if (V.clip !== 'idle') K.play(V, 'idle'); } if (!P.down) { K.face(P); if (P.clip !== 'idle') K.play(P, 'idle'); }
    }
    function meet(k, x, y) { K.tink({ clash: k > 1, W: P, L: V, o: {} }, 5 + k * 5, k, y); if (x !== undefined) K.ring(x, y, 12 + 8 * k, 1, 0.16, 22, 3); }
    function land(A, L, pw, how, y) {
      var s = sg(A, L); L.white = 30; L.hurt = 0.1; if (y === undefined) y = L.y - 24; K.hold(0.04 + 0.07 * pw); K.kick(s * (3 + 4 * pw), 0, s * 2 * pw); K.punch(0.06 + 0.12 * pw); K.shake(1.2 + 1.5 * pw); if (pw >= 1) K.hit.peak(how || 'cut');
      K.blood(L.x, y, 4 + Math.round(6 * pw), s > 0 ? -0.35 : PI + 0.35); if (R.Art.fx7) R.Art.fx7.hit(L.x, y, s, pw, true, false, L === V, 9, st); K.sfx(pw > 1.2 ? 'final_blow' : 'hit', 1, 1);
    }
    function glass(a, k) { K.burst('shard', a.x, a.y - 24, 9 + Math.round(9 * (k || 0)), -PI / 2, 3, 1.4); K.spark(a.x, a.y - 24, 6, -PI / 2, 5, 170, 28, 9); K.sfx('glass_storm', 1.2 + (all.length & 3) * 0.15, 0.6); K.pane(a.x, 0.3); }
    function* par(list) {                        // several of them at once
      var l = list.map(function (q) { return { g: q, t: 0 }; }), n, i, r;
      while (l.length) {
        for (n = 9, i = 0; i < l.length; i++) n = Math.min(n, l[i].t); if (n > 0.001) yield n;
        for (i = l.length - 1; i >= 0; i--) { l[i].t -= n; while (l[i].t <= 0.001) { r = l[i].g.next(); if (r.done) { l.splice(i, 1); break; } l[i].t += r.value; } }
      }
    }
    function* late(t, q) { yield t; yield* q; }

    // ================================================================ those who stand there
    function mirror(m, k, v, x) { var a = K.actor(P.who, x === undefined ? X + SLOT[k] : x, SLOT[k] > 0); a.m = m; a.k = k; a.v = v; a.free = true; K.pose(a, 'idle', 0); a.x = a.px = x === undefined ? X + SLOT[k] : x; return a; }
    // For the long scenes of this place: somebody else, out of the glass. dismiss(): and gone
    function cast(who, x, flip) { var a = K.actor(who, x, flip); a.free = true; K.pose(a, 'idle', 0); a.x = a.px = x; guests.push(a); return a; }
    function dismiss() { guests.forEach(function (a) { if (!a.hidden) glass(a, 1); }); guests = []; }
    function free() { var k, i, b; for (k = 0; k < SLOT.length; k++) { for (b = false, i = 0; i < all.length; i++) if (all[i].k === k) b = true; if (!b) return k; } return 0; }
    function sync(list) {                        // after a reload: exactly those the rules know of
      var i, h = all.map(function (a) { return a.m; }).join(''); if (h === list) return; all = []; for (i = 0; i < list.length; i++) all.push(mirror(list.charAt(i), i, i & 1));
    }
    // What becomes of it if he does what he shows: green, it hits him too; red and crossed out, it breaks; else nothing
    function mark(q, x, y, w) {
      var i; if (!w) return;
      q.fillStyle = R.Pal.hex[1]; q.fillRect(x - 8, y - 3, 17, 13); q.fillStyle = R.Pal.hex[w > 0 ? 21 : 19]; q.fillRect(x - 7, y - 2, 15, 11);
      if (w > 0) { R.Font.draw(q, '+' + R.Echo7.TUNE.ECHO, x + 1, y, 1, { align: 'center' }); return; }
      q.fillStyle = R.Pal.hex[1]; for (i = -3; i <= 3; i++) { q.fillRect(x + i, y + 3 + i, 2, 1); q.fillRect(x + i, y + 3 - i, 2, 1); }
    }
    function draw(q, ox, fy, front) {
      var i, a, x, y; for (i = 0; i < guests.length; i++) if (!guests[i].hidden) K.pale(q, guests[i], fy); if (!on) return;
      for (i = 0; i < all.length; i++) {
        a = all[i]; if (a.hidden || (a.k > 1) === !front) continue; x = a.x - ox; y = fy + a.y; K.pale(q, a, fy);
        if (st.still && fate && x > 6 && x < 174) mark(q, Math.round(x), y - 57, R.BEATS[a.m] === fate ? 1 : R.BEATS[fate] === a.m ? -1 : 0);
      }
    }
    function snap(a) { return { a: a, c: a.clip, f: K.frameOf(a), l: a.flip, x: a.x, y: a.y, h: a.hidden }; }
    function update(dt) {
      var i; if (guests.length && !st.busy) guests = []; for (i = 0; i < guests.length; i++) K.step(guests[i], dt); if (!on) return; for (i = 0; i < all.length; i++) K.step(all[i], dt);
      if (rec && (rec += dt) > 1.033) { rec = 1; tape.push([V, P].concat(all).map(snap)); if (tape.length > 260) tape.shift(); }
    }
    function* back(sec) {                        // all of it, the other way
      var n = tape.length, m = Math.round(sec / 0.034), i, j, q, u; rec = 0; if (!n) return; K.halt(P); K.halt(V); K.sfx('draw', 0.5, 1); K.sfx('whoosh_f', 0.4, 0.8); K.hit.hush(sec, 0.5);
      for (i = 1; i <= m; i++) {
        u = i / m; u = u * u * (3 - 2 * u); q = tape[Math.max(0, Math.round((n - 1) * (1 - u)))];
        for (j = 0; j < q.length; j++) { if (q[j].a.broke || q[j].a.fresh) continue; K.halt(q[j].a); K.pose(q[j].a, q[j].c, q[j].f); q[j].a.flip = q[j].l; q[j].a.x = q[j].a.px = q[j].x; q[j].a.y = q[j].y; q[j].a.hidden = q[j].h; }
        if (i & 1) { j = -8 - (i * 37) % 90; K.line(X - 100, j, X + 100, j, 1, 0.07, i & 2 ? 28 : 1); } if (i % 4 === 0) K.sfx('tick', 0.6 + u, 0.5); yield 0.034;
      }
      tape = [];
    }

    // ================================================================ the first frame of it
    function stand(who) { var i, a; put(V, X); K.pose(V, 'idle', 0); put(P, X + HOME); K.pose(P, 'idle', 0); P.hidden = V.hidden = false; for (i = 0; i < all.length; i++) { a = all[i]; a.fresh = false; a.hidden = false; put(a, X + SLOT[a.k]); K.pose(a, 'tell_' + a.m, 2); look(a, V); } look(P, V); look(V, P); if (who) top(who); }
    function freeze(k) { fate = null; begin(); sync(k.list); stand(P); cam.zf = 1.05; turn = k.n; st.still = true; if (R.Art.hit7) R.Art.hit7.choose(true); }
    function show(m) { fate = m; K.pose(V, 'tell_' + m, 2); }                // his stance, in his body
    function thaw() { st.still = false; if (R.Art.hit7) R.Art.hit7.choose(false); cam.zf = 0; tape = []; rec = 1; tape.push([V, P].concat(all).map(snap)); }

    // ================================================================ what each of them does in it, every time. a: whoever does it, he is where he always is
    var WARD = ['parry', 'deflect', 'guard', 'slash2', 'parry', 'spincut'], ward = 0;
    function answer(a, k, y) { look(V, a); K.play(V, WARD[ward++ % WARD.length], 0.13); meet(k, (a.x + V.x) / 2, y === undefined ? a.y - 26 : y); }
    function* to(a, clip, t, side, y) { K.cut(a, clip, t); K.go(a, V.x - side * reach(a, clip), t, K.eIn); if (y !== undefined) K.lift(a, y, t, K.eIn); look(a, { x: a.x + side }); yield t; }
    var PHRASE = {
      S: [function* (a, d) {                     // in low, through, and down on him from behind
        K.play(a, 'sprint'); a.trail = 0.3; K.go(a, X - d * 44, 0.2, K.eLin); K.sfx('dash', 1.1, 0.6); yield 0.17; yield* to(a, 'slash2', 0.06, d); answer(a, 0.4, -20); yield 0.07;
        K.play(a, 'slide', 0.2); a.trail = 0.2; K.go(a, X + d * 40, 0.18, K.eLin); yield 0.17; a.flip = d > 0; K.play(a, 'leap', 0.12); K.hop(a, X + d * 34, 44, 0.34, 0); yield 0.14; K.cut(a, 'aerial', 0.06); yield 0.06; answer(a, 0.7); K.arc(a, 0, 32, 1); yield 0.14; K.play(a, 'crouchland', 0.14, 1, 2); yield 0.1;
      }, function* (a, d) {                      // over the top of him, and three cuts on the way round
        K.play(a, 'leap', 0.12); a.trail = 0.5; K.hop(a, X + d * 36, 92, 0.52, 0); K.sfx('whoosh_f', 1.2, 0.6); yield 0.22; K.cut(a, 'spincut', 0.06); yield 0.06; look(V, a); answer(a, 0.6, -70); yield 0.24; a.flip = d > 0; K.cut(a, 'slash2', 0.07); yield 0.07; answer(a, 0.4, -18); K.go(a, X + d * 50, 0.12); yield 0.08; yield* to(a, 'thrust', 0.08, -d); answer(a, 0.6, -26); yield 0.08;
      }],
      G: [function* (a, d) {                     // walks up to him, and lets him
        K.play(a, 'guard', 0.3, 0, 1); K.go(a, X - d * 42, 0.34, K.eLin); yield 0.33; look(V, a); K.cut(V, 'strike', 0.08); yield 0.08; K.play(a, 'deflect', 0.12); meet(0.6, X - d * 24, -28); yield 0.08; yield* to(a, 'pommel', 0.06, d); answer(a, 0.4, -34); yield 0.07; yield* to(a, 'kick', 0.07, d); answer(a, 0.6, -24); K.go(a, X - d * 54, 0.16); K.play(a, 'guard', 0.2, 0, 1); yield 0.18;
      }, function* (a, d) {                      // takes hold of the blade, goes round with it, and is put down on the other side
        K.play(a, 'dash'); K.go(a, X - d * 21, 0.18, K.eIn); a.trail = 0.18; yield 0.18; K.play(a, 'lock', 0.08); answer(a, 0.8, -34); K.play(V, 'lock', 0.08); yield 0.2; K.play(a, 'spin', 0.2); K.hop(a, X + d * 36, 58, 0.3, 0); a.trail = 0.3; yield 0.16; look(V, { x: V.x + d }); yield 0.13; a.flip = d > 0; K.play(a, 'crouchland', 0.1, 1, 2); K.hit.dust(a.x, d, 0.6); yield 0.09; yield* to(a, 'kick', 0.07, -d); answer(a, 0.6, -22); yield 0.12;
      }],
      F: [function* (a, d) {                     // is not there; is above; is not there
        K.play(a, 'dash'); a.trail = 0.2; K.go(a, X - d * 40, 0.16, K.eIn); yield 0.13; K.vanish(a); look(V, a); K.play(V, 'slash2', 0.1); yield 0.13; a.hidden = false; put(a, X - d * 20, -74); K.play(a, 'aerial', 0.14, 0, 2); K.lift(a, -18, 0.13, K.eIn); a.trail = 0.13; yield 0.12; answer(a, 0.6, -52); yield 0.05; K.vanish(a); yield 0.15; a.hidden = false; put(a, X + d * 54); a.flip = d > 0; K.ghost(a, 27, 0.2); yield 0.04; yield* to(a, 'spincut', 0.07, -d); answer(a, 0.7); yield 0.13;
      }, function* (a, d) {                      // three of it come in and one of them is right
        var i; for (i = 0; i < 3; i++) { K.play(a, 'dash'); put(a, X - d * (70 - i * 8), 0); K.go(a, X - d * 36, 0.1, K.eIn); a.trail = 0.1; K.sfx('whoosh_f', 1.3 + i * 0.2, 0.4); yield 0.09; K.ghost(a, 30, 0.3); K.vanish(a); yield 0.04; a.hidden = false; } look(V, a); K.play(V, 'guard', 0.12, 0, 1); put(a, X + d * 58); a.flip = d > 0; yield 0.03; yield* to(a, 'thrust', 0.07, -d); answer(a, 0.8, -28); yield 0.08; K.play(a, 'kick', 0.1); K.hop(a, X + d * 56, 24, 0.22, 0); yield 0.2;
      }]
    };

    // ================================================================ his one move, and what it does to every one of them
    // He goes through them in the order they came. rm beats theirs: glass. Theirs beats his: it is in him. The same: both of them are thrown back and nothing is settled
    function* judge(a, rm, i, c) {
      var s, w = a.m === rm ? 0 : BEATS[a.m] === rm ? 1 : -1, t = Math.max(0.05, 0.085 - i * 0.01); look(V, a); s = sg(V, a); K.go(a, V.x + s * 46, 0.05); K.lift(a, 0, 0.05); yield 0.05;
      if (rm === 'F') { K.vanish(V); yield 0.05; V.hidden = false; if (w < 0) { put(V, a.x + s * 40); look(V, a); s = -s; } K.cut(V, 'spincut', t); } else { K.cut(V, rm === 'S' ? (i & 1 ? 'slash2' : 'strike') : w < 0 ? 'kick' : 'guard', t); K.go(V, a.x - s * (rm === 'G' && w >= 0 ? 36 : 43), t, K.eIn); }
      K.cut(a, w > 0 ? 'thrust' : w ? 'tell_' + a.m : 'strike', t); yield t;
      if (w < 0) { K.line(a.x - s * 60, a.y - 30, a.x + s * 50, a.y - 18, 2, 0.22, 19); K.hold(0.05); K.shake(2); K.kick(s * 4, 0); a.hidden = true; a.broke = true; glass(a, 1); yield 0.1; }
      else if (w > 0) { K.go(a, V.x - s * -36, 0.03); yield 0.03; land(a, V, 0.7); K.line(a.x + s * 30, -28, V.x - s * 60, -22, 2, 0.2, 28); if (c) c.hit(0.5); yield 0.1; K.go(a, a.x + s * 14, 0.14); }
      else { meet(1, (a.x + V.x) / 2, -30); K.go(a, a.x + s * 22, 0.2); K.play(a, 'guard', 0.2, 0, 1); yield 0.1; }
      K.go(V, X, 0.09); yield 0.05;
    }
    var BLOW = {
      S: function* (A, L) { var s = sg(A, L); K.play(A, 'leap', 0.1); A.trail = 0.3; K.hop(A, L.x - s * reach(A, 'strike'), 50, 0.24, 0); yield 0.17; K.cut(A, 'strike', 0.07); yield 0.07; K.arc(A, 0, 38, 1); land(A, L, 1.3, 'cut'); },
      G: function* (A, L) { var s = sg(A, L); K.cut(L, 'thrust', 0.12); K.go(L, A.x + s * 44, 0.12, K.eIn); yield 0.12; K.play(A, 'deflect'); meet(1.2, (A.x + L.x) / 2, -28); yield 0.12; K.cut(A, 'kick', 0.07); K.go(A, L.x - s * reach(A, 'kick'), 0.07, K.eIn); yield 0.07; land(A, L, 1.3, 'burst'); },
      F: function* (A, L) { var s = sg(A, L); K.play(L, 'guard', 0.08, 0, 1); K.play(A, 'dash'); K.go(A, L.x - s * 40, 0.1, K.eIn); yield 0.08; K.vanish(A); yield 0.14; A.hidden = false; put(A, L.x + s * 54); look(A, L); K.cut(A, 'spincut', 0.07); K.go(A, L.x + s * reach(A, 'spincut'), 0.07, K.eIn); yield 0.07; L.flip = !L.flip; land(A, L, 1.3, 'lines'); }
    };
    // o: { pm, rm, winner, before, broke }, i: the exchange it is
    function* link(i, o, c) {
      var l, v, h = [], n = all.length, A = o.winner === 'r' ? V : P, L = A === P ? V : P, j, s; thaw(); top(P); K.ring(V.x, V.y - 30, 30, 1, 0.24, COL[o.rm], 4); K.ring(P.x, P.y - 22, 30, 1, 0.24, COL[o.pm], 4); ward = i; cam.fast = 7;
      v = seen[o.pm] ? 1 - (seen[o.pm] - 1) : (api.vary + i) & 1; seen[o.pm] = v + 1;
      for (j = 0; j < n; j++) h.push(late(j * (0.36 - n * 0.03), PHRASE[all[j].m][all[j].v](all[j], SLOT[all[j].k] > 0 ? -1 : 1))); h.push(late(n * (0.36 - n * 0.03), PHRASE[o.pm][v](P, 1)));
      for (j = 0; j < n; j++) K.pane(all[j].x, 0.4); yield* par(h);
      // everyone is somewhere round him, and he has made up his mind
      l = all.slice(); s = P.x < V.x ? 1 : -1; K.go(P, X - s * 62, 0.16); K.play(P, 'tell_' + o.pm, 0.3, 0, 2); look(P, { x: P.x + s }); for (j = 0; j < n; j++) { K.play(l[j], 'tell_' + l[j].m, 0.3, 0, 2); K.go(l[j], X + (SLOT[l[j].k] > 0 ? 1 : -1) * (56 + 12 * (l[j].k >> 1)), 0.18); l[j].flip = SLOT[l[j].k] > 0; }
      K.go(V, X, 0.12); K.play(V, 'tell_' + o.rm, 0.34, 0, 3); cam.zf = 1.1; if (i !== 1) K.hit.hush(0.3, 0.8); else K.hit.speed(0.2, s, true); K.sfx('draw', 0.8 + i * 0.15, 0.8); yield [0.34, 0.2, 0.46][i]; cam.zf = 0; top(V);
      for (j = 0; j < n; j++) yield* judge(l[j], o.rm, j, c);
      all = all.filter(function (a) { return !a.broke; }); top(A); look(P, V); look(V, P); K.go(P, X - sg(P, V) * 50, 0.08); yield 0.08;
      if (o.winner) { yield* BLOW[o.winner === 'p' ? o.pm : o.rm](A, L); c.hit(1); K.play(L, 'stagger', 0.3, 0, 3); K.go(L, L.x + sg(A, L) * 20, 0.26); yield 0.3; }
      else { s = sg(P, V); K.cut(P, 'strike', 0.09); K.cut(V, 'strike', 0.09); K.go(P, X - s * 21, 0.09); K.go(V, X + s * 21, 0.09); yield 0.09; meet(1.6, X, -34); c.hit(0.4); K.play(P, 'lock', 0.08); K.play(V, 'lock', 0.08); for (j = 0; j < 4; j++) { K.spark(X, -32, 3, -PI / 2, 2, 120, 23, 19); yield 0.07; } }
      // and that is one of them, now
      if (o.winner !== 'r') { j = mirror(o.pm, free(), v, P.x); j.y = P.y; j.flip = P.flip; K.pose(j, P.clip, K.frameOf(P)); j.white = 90; j.fresh = true; all.push(j); K.pane(P.x, 0.5); K.sfx('crack', 0.7, 0.9); yield 0.12; }
    }
    function* again() { var j, a; for (j = 0; j < all.length; j++) if (all[j].fresh) { a = all[j]; K.play(a, 'tell_' + a.m, 0.4, 0, 2); K.go(a, X + SLOT[a.k], 0.4, K.eIO); a.flip = SLOT[a.k] > 0; } yield* back(0.55); stand(P); }

    // ================================================================ open
    function* open(side, m, pm, c) {
      var A = side === 'p' ? P : V, L = A === P ? V : P, a, s; begin(); K.go(V, X, 0.16); K.play(V, 'dash', 0.16); K.go(P, X + HOME, 0.16); K.play(P, 'dash', 0.16); yield 0.17; look(P, V); look(V, P); top(A); thaw(); cam.fast = 9;
      yield* PHRASE[pm][api.vary & 1](P, 1); look(P, V); look(V, P); yield* BLOW[m](A, L); K.ts(0.12); K.hit.hush(0.4, 0.9); s = sg(A, L); K.play(L, 'bentback', 0.3, 0, 2); yield 0.07; K.ts(1);
      // it was good. And it has not happened yet
      st.still = true; K.sfx('crack', 0.6, 1); K.line(X - 100, -92, X + 100, -4, 1, 0.8, 1); K.line(X + 100, -70, X - 60, -2, 1, 0.8, 28); yield 0.42; st.still = false; c.hit(1); K.sfx('glass_storm', 0.8, 0.8); all = []; seen = {}; seen[pm] = 1 + (api.vary & 1);
      a = mirror(pm, 0, api.vary & 1, P.x); a.y = P.y; a.flip = P.flip; K.pose(a, P.clip, K.frameOf(P)); a.white = 120; a.fresh = true; all.push(a); K.pane(P.x, 0.6); yield 0.2; yield* again(); K.shake(2);
    }

    // ================================================================ late: everything that was on its way
    function* arrive(side, c) {
      var l = all.slice(), n, i, j, s, t, A, d; thaw(); rec = 0; look(P, V); look(V, P); cam.hold = X; cam.fast = 6;
      if (side === 'r') {
        // all of you, once, from everywhere. He does not move. Nothing happens to him
        top(P); K.go(V, X, 0.2); K.play(V, 'idle'); l.push(P); n = l.length; for (i = 0; i < n; i++) { d = i & 1 || l[i] === P ? -1 : 1; l[i].d = d; K.play(l[i], 'dash', 0.2, 0, 1); K.go(l[i], X + d * (46 + 25 * (i >> 1)), 0.26); l[i].flip = d > 0; } K.hit.hush(0.2, 0.7); yield 0.22;
        if (api.vary & 1) {                      // over him, all at once, and down through him. They land with their backs to him
          for (i = 0; i < n; i++) { A = l[i]; K.play(A, 'leap', 0.1); A.trail = 0.6; K.hop(A, X - A.d * (44 + 25 * (i >> 1)), 88 + 12 * (i & 1), 0.46 + 0.04 * i, 0); } K.sfx('whoosh_f', 0.8, 1); yield 0.2; K.ts(0.35); yield 0.04; K.ts(1);
          for (i = 0; i < n; i++) { A = l[i]; K.cut(A, i & 1 ? 'spincut' : 'aerial', 0.08); K.line(X + A.d * (30 + i * 8), -130, X - A.d * (34 + i * 8), 0, 2, 0.5, i & 1 ? 28 : 1); K.sfx('whoosh_s', 1 + i * 0.1, 0.8); yield 0.05; } yield 0.24 + 0.02 * n; for (i = 0; i < n; i++) { l[i].flip = l[i].d > 0; K.play(l[i], 'crouchland', 0.2, 1, 3); } yield 0.1;
        } else for (i = 0; i < n; i++) { A = l[i]; d = A.d; K.play(A, 'dash', 0.1); A.trail = 0.3; K.cut(A, i & 1 ? 'slash2' : 'thrust', 0.09); K.go(A, X - d * (44 + 25 * (i >> 1)), 0.13, K.eLin); K.sfx('dash', 1 + i * 0.12, 1); yield 0.05; K.line(X + d * 110, -40 + i * 9, X - d * 110, -14 - i * 6, 2, 0.5, i & 1 ? 28 : 1); K.sfx('whoosh_s', 1 + i * 0.1, 0.8); yield 0.05; }
        yield 0.1; for (i = 0; i < n; i++) K.play(l[i], 'sheathe', 0.4); K.hit.hush(0.5, 0.9); cam.zf = 1; cam.fast = 3; K.sfx('draw', 0.9, 0.6); yield 0.3; K.play(V, 'guard', 0.14, 0, 1); yield 0.05; K.sfx('tick', 0.6, 1); yield 0.06;
        // and now they arrive, in the order they were struck in, faster and faster
        t = 0.2; cam.zf = 1; for (i = 0, j = 0; i < n + 3; i++) {
          A = l[i % n]; d = A.d; V.flip = d < 0; K.play(V, i & 1 ? 'bentback' : 'stagger', 0.2, 0, 2); V.white = 40; V.hurt = 0.1; K.lift(V, -4 - i * 3, 0.06); K.go(V, X - d * (3 + i), 0.06); K.line(X + d * 90, -34 + (i * 13) % 26, X - d * 90, -30 + (i * 17) % 24, 2 + (i >> 1), 0.2, i & 1 ? 19 : 1); K.blood(V.x, -26, 7 + i, d > 0 ? PI + 0.3 : -0.3); K.sfx('hit', 0.8 + i * 0.07, 1); K.shake(2 + i * 0.6); K.kick(-d * (4 + i), 0); if (R.Art.fx7) R.Art.fx7.hit(V.x, V.y - 24, -d, 0.7, true, false, true, 9, st); if (c.mark) c.mark(i + 1, n + 3); yield t; t = Math.max(0.07, t * 0.76);
          if (i >= 3 && j < n - 1) { l[j].broke = l[j].hidden = true; glass(l[j], 1); j++; }
        }
        for (; j < n - 1; j++) { l[j].broke = l[j].hidden = true; glass(l[j], 1); } K.play(V, 'flung', 0.3); K.lift(V, -46, 0.2); K.ts(0.35); K.hit.hush(0.2, 0.8); yield 0.12; K.ts(1); s = sg(P, V) || 1; K.lift(V, 0, 0.16, K.eIn); yield 0.15;
        c.fall(); put(V, V.x); K.play(V, 'slam', 0.6, 1, 4); land(P, V, 1.7, 'burst', -4); K.hold(0.16); K.hit.slabs(V.x, 1, 1.8); K.hit.slabs(V.x, -1, 1.8); K.shake(8); K.kick(0, 12); K.sfx('land', 0.4, 1); K.sfx('glass_storm', 0.6, 1); cam.zf = 0; yield 0.22; look(P, V);
        if (c.dead) { if (c.kneel) K.play(V, 'kneel', 0.4); yield 0.5; yield* end(); return; } K.play(V, 'getup7', 0.36, 1, 6); yield 0.26; yield* end(); return;
      }
      if (side === 'p') {
        // he steps back out of it. They have all turned round, and it is you they are looking at
        top(V); if (!l.length) { l = [mirror('S', 0, 0), mirror('F', 1, 0)]; all = l; for (i = 0; i < 2; i++) { l[i].who = V.who; K.pose(l[i], 'idle', 0); l[i].white = 90; K.pane(l[i].x, 0.6); } } n = l.length; K.play(V, 'idle'); K.play(P, 'guard', 0.3, 0, 1); K.go(P, X, 0.4, K.eIO); K.go(V, X + 34, 0.4, K.eIO); K.hit.hush(0.5, 0.8); K.sfx('draw', 0.6, 0.7); yield 0.22; K.pane(V.x, 1); K.vanish(V); K.sfx('crack', 0.7, 1);
        for (i = 0; i < n; i++) { d = i & 1 ? 1 : -1; l[i].d = d; K.go(l[i], X + d * (46 + 25 * (i >> 1)), 0.3); l[i].flip = d > 0; K.play(l[i], 'tell_S', 0.36, 0, 3); yield 0.05; } cam.zf = 1; cam.fast = 3; yield 0.1;
        for (i = 0; i < n; i++) { A = l[i]; d = A.d; A.trail = 0.3; K.cut(A, i & 1 ? 'slash2' : 'thrust', 0.09); K.go(A, X - d * (44 + 25 * (i >> 1)), 0.13, K.eLin); K.sfx('dash', 1 + i * 0.12, 1); P.flip = d < 0; yield 0.06; K.line(X + d * 110, -36 + i * 9, X - d * 110, -14 - i * 6, 2, 0.4, i & 1 ? 28 : 9); if (i < n - 1) { K.play(P, 'parry', 0.1); meet(0.5, X, -26); } yield 0.06; }
        K.hit.hush(0.4, 0.9); for (i = 0; i < n; i++) K.play(l[i], 'sheathe', 0.36); K.play(P, 'guard', 0.2, 0, 1); yield 0.28; K.sfx('tick', 0.6, 1); yield 0.05;
        t = 0.2; for (i = 0; i < 4; i++) { d = i & 1 ? 1 : -1; P.flip = d < 0; K.play(P, i & 1 ? 'bentback' : 'stagger', 0.2, 0, 2); P.white = 40; K.lift(P, -4 - i * 4, 0.06); K.go(P, X - d * (4 + i), 0.06); K.line(X + d * 80, -34 + i * 6, X - d * 80, -10 - i * 5, 2 + (i >> 1), 0.2, i & 1 ? 19 : 1); K.blood(P.x, -24, 7 + i, d > 0 ? PI + 0.3 : -0.3); K.sfx('hit', 0.9 + i * 0.07, 1); K.shake(3 + i); if (c.mark) c.mark(i + 1, 4); if (i && l[i - 1]) { l[i - 1].hidden = true; glass(l[i - 1], 0.6); } yield t; t *= 0.74; }
        for (i = 0; i < n; i++) if (!l[i].hidden) { l[i].hidden = true; glass(l[i], 0.6); } V.hidden = false; put(V, X + 40, -66); look(V, P); K.play(V, 'aerial', 0.18, 0, 2); K.lift(V, 0, 0.16, K.eIn); K.go(V, P.x + 40, 0.16); V.trail = 0.2; yield 0.15; c.fall(); put(P, P.x); K.play(P, 'slam', 0.6, 1, 4); land(V, P, 1.7, 'burst', -4); if (c.dead) P.white = 0; K.hold(0.16); K.hit.slabs(P.x, 1, 1.6); K.hit.slabs(P.x, -1, 1.6); K.shake(8); K.kick(0, 12); K.sfx('land', 0.4, 1); K.sfx('glass_storm', 0.6, 1); cam.zf = 0; yield 0.12; K.play(V, 'crouchland', 0.2, 1, 3); yield 0.26;
        if (c.dead) { yield 0.4; yield* end(); return; } K.play(P, 'getup7', 0.4, 1, 6); K.go(V, P.x + 60, 0.36, K.eIO); yield 0.38; yield* end(); return;
      }
      // it has all been given back. There was never anybody there
      top(P); K.play(P, 'idle'); K.play(V, 'idle'); K.hit.hush(0.8, 0.8); K.sfx('tick', 0.6, 1); yield 0.4; for (i = 0; i < l.length; i++) { l[i].hidden = true; glass(l[i], 1); K.shake(2); yield 0.14; } c.fall(); K.sfx('glass_storm', 0.6, 1); K.line(X - 100, -92, X + 100, -4, 1, 0.4, 1); yield 0.3; yield* end();
    }

    var api = { open: open, freeze: freeze, link: link, again: again, arrive: arrive, draw: draw, update: update, on: function () { return on; }, cast: cast, dismiss: dismiss, show: show, list: function () { return all.map(function (a) { return a.m; }).join(''); }, vary: 0 };
    return api;
  }
  R.Echo7Moves = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
