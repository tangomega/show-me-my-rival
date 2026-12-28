// SHOW ME MY RIVAL 2.0 - the Hunt, stage 3, BARE HANDS: what the exchanges stand on. He throws his sword away, and yours after it; from then on nobody holds anything.
// Here: the means every phrase uses, the way in (R.HuntMoves.enter.hands), and all that happens while he is on the ground: your three throws (down), how you hold him while you
// choose (set.ground), the blows on the ground, the sword that comes out (pull) and how he gets up again (loose). The standing exchanges are in hunt_hands2.js.
//   R.HuntHands.add(cell, id, who, flags, fn)     fn* (c, A, L, d, S, T): as in R.Classic.add; T: the means below. A blow of yours ends with T.land (he shrugs, or is open to a throw),
//                                                 a blow of his with T.hurt. On the ground every cell goes to the list G.
//   a.turn, a.thin, a.wide                        a body turned about its middle (radians, clockwise on the screen), and drawn narrower: thin sideways, wide along its own height
(function (R) {
  'use strict';
  var PI = Math.PI, M = R.HuntMoves, H = R.HuntHands = { force: null }, sfx = M.sfx, SET = R.Classic.sets.h_hands, RED = 19, WHITE = 23;
  function sgn(v) { return v < 0 ? -1 : 1; }
  function mix(a, b, u) { return a + (b - a) * u; }
  function ev(q) { var l = R.Scenes.hfight && R.Scenes.hfight.last; return !!(l && l.ev && l.ev.indexOf(q) >= 0); }
  H.ev = ev;

  // a body turned about its middle: the drawing itself does not know of it
  var L7 = R.Art.live7;
  // a.rim: a line of paper round whoever is drawn, also where the other body is behind him: two bodies are two shapes, whatever they do to each other
  function rim(g, a, x, y, clock, mode, col) { if (a.rim && !mode) for (var i = 0; i < 4; i++) L7(g, a, x + (i === 0) - (i === 1), y + (i === 2) - (i === 3), clock, i ? 3 : 1, R.Pal.R7.bone[5]); L7(g, a, x, y, clock, mode, col); }
  R.Art.live7 = function (g, a, x, y, clock, mode, col) {
    if (!a.turn && !a.wide && !a.thin) return rim(g, a, x, y, clock, mode, col);
    var p = a.who === 'ash7' ? 15 : 24; g.save(); g.imageSmoothingEnabled = false; g.translate(x, y - p); g.rotate(a.turn || 0); if (a.wide || a.thin) g.scale(a.thin || 1, a.wide || 1); g.translate(-x, p - y); rim(g, a, x, y, clock, mode, col); g.restore();
  };
  function plain(a) { a.turn = 0; a.wide = a.thin = 0; a.sink = false; a.tv = 0; a.land = ''; }

  // The eye keeps the sun in the picture (134 over the floor), so with little room under it the floor would sink out of sight: how near it may go. wide: while an exchange plays
  H.zoom = function (S, z, wide) { var f = R.Scenes.hfight.floors, m = ((f && wide ? f[1] : S.floor) + (wide ? 16 : -6)) / 134; return z >= 1.75 && m >= 2 ? 2 : z >= 1.4 && m >= 1.5 ? 1.5 : z >= 1.15 && m >= 1.25 ? 1.25 : 1; };

  // ---------------------------------------------------------------- the means
  function means(S) {
    var k = S.kit, P = S.P, V = S.V, T = { k: k, hook: null };
    // near: how close the eye is (1 to 2), x: where it looks. Nothing: as the stage likes it
    T.cam = function (z, x, fast) { var c = k.cam; c.zf = z ? H.zoom(S, z, 1) : 0; c.hold = x === undefined ? null : x; c.fast = fast || 9; P.free = V.free = !!z; };
    // a hit that is not yet the blow. v 0 .. 1.4, y: how high
    T.tap = function (L, d, v, y) {
      L.white = 34; L.hurt = 0.05 + 0.07 * v; k.hold(0.03 + 0.045 * v); k.kick(d * (2 + 4 * v), v > 0.8 ? 2 : 0); k.shake(1 + 2.4 * v); k.punch(0.05 * v); y = L.y - (y || 24);
      k.spark(L.x - d * 5, y, 5 + v * 9 | 0, d > 0 ? -0.3 : PI + 0.3, 1.6, 240 + 60 * v, WHITE, L === P ? RED : 21); if (v > 0.5) { k.ring(L.x - d * 4, y, 10 + 14 * v, 1, 0.16, WHITE, 3); if (L === P) k.blood(L.x, y, 2 + v * 5 | 0, d > 0 ? -0.4 : PI + 0.4); }
      k.sfx('hit', 1.05 - 0.3 * v + (T.n = (T.n || 0) + 1) % 3 * 0.05, 0.65 + 0.3 * v, undefined, L === P ? 'p' : 'r'); if (v > 0.7) k.sfx('land', 0.9 - 0.25 * v, 0.7);
    };
    // the floor under somebody who comes down on it
    T.floor = function (x, v) {
      k.ring(x, 0, 24 + 40 * v, 0.22, 0.36, WHITE, 4); k.scar(x - 14 - 8 * v, 28 + 16 * v, 1); k.puff(x - 10, -70 - 60 * v, true); k.puff(x + 10, 70 + 60 * v, true); k.hit.dust(x, 0, v); if (v > 0.6) k.hit.slabs(x, 1, v);
      k.shake(2 + 5 * v); k.kick(0, 3 + 5 * v); k.sfx('slam', 0.95 - 0.35 * v, 0.6 + 0.4 * v); if (v > 0.8) k.sfx('stone', 0.6, 0.8); if (v > 1) k.sfx('door_burst', 0.5, 0.7); M.buzz([20 + 30 * v | 0]);
    };
    T.back = function (a, d, dist, sec) { k.halt(a); a.y = 0; a.airborne = false; a.turn = 0; k.play(a, 'skid', sec); a.flip = d < 0; k.go(a, a.x - d * dist, sec, k.eOut); a.skid = sec; };      // away from him, on your soles
    T.step = function (a, v) { k.puff(a.x, a.flip ? 40 : -40, false); k.shake(v || 1); k.sfx(a === V ? 'hunt_step' : 'step', a === V ? 1 : 1.2, a === V ? 0.7 : 0.5); };
    T.dash = function (a, x, t, clip) { k.play(a, clip || 'dash'); a.flip = x < a.x; a.trail = t + 0.05; k.go(a, x, t, k.eIn); k.puff(a.x, a.flip ? 60 : -60, true); k.sfx('dash', a === V ? 0.7 : 1.2, 0.8); };
    // run fn(u, dt) for sec seconds of the world
    T.over = function* (sec, fn) { var E = R.Engine, t = 0, l = E.time, dt; fn(0, 0); while (t < sec) { yield 0; dt = Math.min(0.05, E.time - l); l = E.time; t += dt; fn(Math.min(1, t / sec), dt); } };
    T.top = function (a) { S.st.top = a === P ? 'p' : 'r'; };
    T.still = function (a) { k.halt(a); a.drift = 0; a.airborne = false; };
    // his blow has you. how: launch, skid, slam (as the stage's blow), dist, h
    T.hurt = function (c, how, dist, h, d, v) { c.pow = Math.min(1.25, Math.max(0.7, c.pow)) * (v || 1); P.turn = 0; k.blow(c, how, dist, h, d); k.sfx('land', 0.6, 0.8); if (c.w >= 4 || v > 1) { k.sfx('final_blow', 0.8, 0.5); k.ring(P.x, P.y - 20, 34, 1, 0.22, RED, 4); } };
    // your blow has him. A kind that does not count for him yet: he shrugs. One that does: he is open to a throw, and M.down goes on from there
    T.land = function* (c, d, y, soft) {
      var n; c.pow = Math.min(1.1, Math.max(0.6, c.pow));
      if (S.down) { k.hold(0.05); T.tap(V, d, soft ? 0.7 : 1.2, y); c.fire(); return; }
      if (ev('hold')) {
        k.blow(c, 'skid', 12, 0, d); k.halt(V); k.sfx('guard_break', 0.8, 0.7); k.sfx('land', 0.6, 0.9); if (V.y < 0) k.lift(V, 0, 0.14, k.eIn); k.play(V, 'stagger', 0.5, 0, 2); V.flip = d > 0; k.go(V, V.x + d * 16, 0.3, k.eOut); V.getup = false; k.halt(P); if (P.y < 0) { k.hop(P, P.x - d * 10, 5, 0.2); P.land = 'land'; } k.ring(V.x, V.y - (y || 30), 34, 1, 0.24, WHITE, 4); yield 0.24; S.stay = true; return;
      }
      // It lands: he goes back a step, or on one knee, and you stand. And then he shows you what it was worth (hunt_hands3.js, H.shrug), and is nearer than before
      c.fire(); T.tap(V, d, 1, y); k.halt(V); if (V.y < 0) { k.lift(V, 0, 0.12, k.eIn); k.puff(V.x, 40, true); } V.flip = d > 0; k.halt(P); P.turn = 0; P.flip = d < 0;
      if (P.y < 0) { k.hop(P, V.x - d * 34, 8, 0.2); P.land = 'land'; } else { k.go(P, V.x - d * 32, 0.16, k.eOut); k.play(P, 'land', 0.16, 0, 1); }
      n = R.Scenes.hfight.last; n = n && n.back > 0 ? n.back : 0; if (n) { H.lose(S, n, V.x - d * 6, -56, d); yield* H.next(H.stop).fn(T, S, d, k, P, V); T.top(V); return; }
      n = H.next(H.shrug); k.play(V, n.knee ? 'crouchland' : 'stagger', 0.24, n.knee ? 1 : 0, n.knee ? 3 : 2); k.go(V, V.x + d * (n.knee ? 6 : 14), 0.22, k.eOut); T.step(V, n.knee ? 3 : 2); yield 0.24; T.still(P); P.y = 0; k.play(P, 'stand', 0.1); T.still(V); V.y = 0; H.shid = n.id;
      yield* n.fn(T, S, d, k, P, V); T.top(V);
    };
    // what a blow looks like from nearer than you want to be: one drawing without a blade in it (hunt_hands3.js, H.plate) for a tenth of a second
    T.big = function* (kind, d) { var u = H.plates = H.plates || {}; u[kind] = (u[kind] || 0) + 1; if (u[kind] % 3 !== 1) { k.hold(0.1); k.punch(0.12); yield 0.02; return; } var st = S.st, w = function (g, h) { return H.plate(g, h, kind, d); }; st.wild = w; k.hold(0.12); try { yield 0.02; } finally { if (st.wild === w) st.wild = null; } };
    return T;
  }

  // The one that has been on the screen least in this hunt, over falls and reloads too (R.HuntGame's counter); between equals by chance. H.want: this one, for looking at it
  H.next = function (l) { var a = l.slice(), k = [], i, j, t, id; for (i = a.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = a[i]; a[i] = a[j]; a[j] = t; } for (i = 0; i < a.length; i++) { if (H.want === a[i].id) return a[i]; k.push('h:' + a[i].id); } id = R.HuntGame.film(k); return a[k.indexOf(id)]; };
  function films() { var s = R.HuntGame && R.HuntGame.state(); return s ? s.films || (s.films = {}) : {}; }

  // one phrase: both hands empty, the turned bodies, and everything given back whatever happens
  function* play(S, c, fn, a) {
    var T = means(S), st = S.st, k = S.kit, P = S.P, V = S.V; S.empty = true; plain(P); plain(V); k.col(WHITE);
    st.each = function (dt) { P.drift = V.drift = 0; if (P.tv) P.turn = (P.turn || 0) + P.tv * dt; if (V.tv) V.turn = (V.turn || 0) + V.tv * dt; if (T.hook) T.hook(dt); };
    try { return yield* fn(T, a); }
    finally { T.hook = null; st.each = null; if (!S.stay) { plain(P); plain(V); } P.trail = V.trail = 0; P.free = V.free = false; k.ts(1); SET.near = Math.max(58, Math.min(90, Math.abs(V.x - P.x))); SET.far = SET.near + 12; if (st.front === H.front) st.front = null; }
  }
  H.play = play;
  // his last blow: you stay where it has thrown you, he stays where he stands, and the count begins
  function fallen(S) { var k = S.kit, P = S.P; S.stay = true; S.over = 'r'; S.held = false; plain(P); k.halt(P); P.y = 0; P.airborne = false; P.land = ''; if (P.clip !== 'slam') k.play(P, 'slam', 0.12, 3, 4); P.down = true; }
  H.add = function (cell, id, who, flags, fn) {
    R.Classic.add('h_hands', cell, id, who, flags, function* (c, A, L, d, S) {
      var f = films(), q = 'h:' + cell + ':' + id; f[q] = (f[q] || 0) + 1; c.W = A; c.L = L; c.d = d;                  // from the same card on both sides the stage does not know who is hit
      yield* play(S, c, function* (T) { if (S.down) { yield* ground(c, S, T); return; } yield* fn(c, A, L, d, S, T); });
      var F = R.Scenes.hfight && R.Scenes.hfight.F; if (F && F.over && c.won === 'r') fallen(S);
    });
  };

  // ---------------------------------------------------------------- the ground: he on his back, his head to the right, you across him
  // your empty hands (S.empty) hold only while this stage is drawn: no other place, and no film, inherits them
  function lend(S) { if (S.lent) return; S.lent = true; var draw = S.draw; S.draw = function () { var was = R.Art.bareYou7, q = R.Art.hit7 && R.Art.hit7._q; R.Art.bareYou7 = !!S.empty; S.P.rim = S.V.rim = S.set.name === 'h_hands'; if (q && S.empty) { q.want = null; q.on = false; } try { return draw.apply(S, arguments); } finally { R.Art.bareYou7 = was; } }; }
  var place0 = M.place; M.place = function (S) { var r = place0.apply(this, arguments); plain(S.P); plain(S.V); S.stay = S.lay = S.up = false; S.hk = S.hx = undefined; SET.near = 84; SET.far = 100; S.st.wild = null; S.st.each = null; S.st.front = null; S.empty = S.set.name === 'h_hands'; lend(S); if (S.empty && !S.used) { S.used = {}; SET.moves.forEach(function (m) { var q = m.cell + ':' + m.id, n = films()['h:' + q]; if (n) S.used[q] = n; }); } if (/^k8b?$/.test(S.V.who)) R.Hands7.bare(S.st, S.empty); return r; };      // nobody in this stage holds a sword; in the others both do
  // The three holds, by the kind that threw him. S: you sit on him with a fist up. G: his arm, straight, and your foot in his ribs. F: you stand on his back and hold one of the six.
  // dx, dy: where you are from him; ex: how far you have slid when he is nearly out (drawings: hunt_hands3.js)
  var HOLD = { S: { v: 'm_astrideV', p: 'm_astride', dx: -7, dy: 0, flip: false, ex: -5, eye: 3 }, G: { v: 'm_barV', p: 'm_bar', dx: 26, dy: 0, flip: true, ex: 5, eye: 8 }, F: { v: 'm_standV', p: 'm_stand', dx: 14, dy: -20, flip: true, ex: 5, eye: 2 } };
  // two ways for you to sit in each of them (hunt_hands3.js, hunt_hands4.js)
  var SEAT = { S: [{ id: 'fist', p: 'm_astride' }, { id: 'choke', p: 'm_choke' }], G: [{ id: 'bar', p: 'm_bar' }, { id: 'row', p: 'm_row' }], F: [{ id: 'hilt', p: 'm_stand' }, { id: 'neck', p: 'm_heel' }] };
  function lie(S, sec, kind) {
    var k = S.kit, P = S.P, V = S.V, h; S.hk = kind || S.hk || 'S'; h = HOLD[S.hk]; if (kind && sec || !S.seat || S.seatk !== S.hk) { S.seat = H.next(SEAT[S.hk]).p; S.seatk = S.hk; } plain(P); plain(V); k.halt(P); k.halt(V); V.y = 0; P.airborne = V.airborne = false; P.hidden = V.hidden = false; P.white = V.white = 0; V.getup = P.getup = false; V.flip = true; P.flip = h.flip; S.hx = V.x = V.px = Math.max(S.mid - 60, Math.min(S.mid + 60, V.x)); P.x = P.px = V.x + h.dx; P.y = h.dy;
    k.play(V, h.v, sec || 0.6, 0, 1); k.play(P, S.seat, sec || 0.6, 0, 1); V.down = P.down = true; S.st.top = 'p'; S.held = true; S.busy = true; S.gt = 0.8; S.gn = 0; S.gu = false; S.slip = 0; var c = k.cam; c.zf = 2; c.hold = V.x + h.eye; c.fast = 7; P.free = V.free = true;
  }
  H.lie = lie;
  // while you choose: he bucks, and every time a little more of the hold is gone. After ten seconds you only just have him
  SET.ground = function (S, dt) {
    var k = S.kit, P = S.P, V = S.V, h, u, n, a; if (!S.hk || S.hx === undefined || P.clip !== S.seat) lie(S); h = HOLD[S.hk]; P.drift = V.drift = 0; S.empty = true; k.cam.zf = 2; k.cam.up = 0; S.slip = Math.min(1, S.slip + dt / 10); u = S.slip; if (S.gu) { V.x = V.px = S.hx + Math.round(Math.sin(S.gt * 44)) * (1 + u); if (S.hk === 'F') P.y = h.dy - 5 * Math.sin(Math.min(1, S.gt / 0.4) * PI) * (1 + u); }
    if ((S.gt -= dt) > 0) return; S.gn++; a = u > 0.72 ? 2 : 0;
    if (S.gu) { S.gu = false; V.x = V.px = S.hx; P.y = h.dy; k.play(V, h.v, 0.4, a, a + 1); k.play(P, S.seat, 0.4, a, a + 1); k.go(P, S.hx + h.dx + h.ex * u, 0.12); S.gt = (0.85 + (S.gn * 7 % 5) * 0.12) * (1 - 0.62 * u); k.puff(V.x - 14, -40, false); k.puff(V.x + 14, 40, false); k.shake(1.2 + u); k.sfx('land', 0.9, 0.5); return; }
    n = u > 0.4 ? 4 : 2; S.gu = true; S.gt = 0.3 + 0.12 * u; k.play(V, h.v, 0.32, n, n + 1); k.play(P, S.seat, 0.32, n, n + 1); k.go(P, S.hx + h.dx + h.ex * (u + 0.5), 0.1); k.shake(1 + 1.6 * u); k.sfx('stone', 1.4 - 0.5 * u, 0.4 + 0.3 * u); if (S.gn % 3 === 0 || u > 0.7) k.sfx('hunt_breath', 0.7 + 0.2 * u, 0.8, { left: 0.3 });
  };

  // how the two come apart from the hold, for a phrase: you kneel over him
  function* over(S, T) {
    var k = S.kit, P = S.P, V = S.V, q = S.hk || 'S'; k.halt(P); k.halt(V); V.x = V.px = S.hx === undefined ? V.x : S.hx; V.y = 0; V.down = P.down = false; V.flip = true; S.st.top = 'p'; if (q === 'S') { P.y = 0; P.flip = false; return; }
    // out of the arm bar, or off his back: he turns over under you, and you come down astride
    k.play(P, 'leap', 0.1, 1, 2); k.hop(P, V.x - 5, q === 'F' ? 22 : 26, 0.2); k.play(V, 'slam', 0.18, 2, 4); k.hop(V, V.x, 7, 0.18); T.cam(1.5, V.x); k.sfx('whoosh_f', 1.2, 0.6); yield 0.17; k.play(V, 'm_astrideV', 0.1, 0, 1); T.floor(V.x + 6, 0.4); P.flip = false; k.play(P, 'm_astride', 0.1, 0, 1); yield 0.05; T.still(P); T.still(V); P.y = V.y = 0;
  }
  var G = []; H.G = G;
  function gadd(cell, id, who, fn) { G.push({ cell: cell, id: id, who: who, fn: fn }); }
  H.gadd = gadd;
  function* ground(c, S, T) {
    S.held = false; S.lay = true;      // from here on the phrase moves them: SET.ground would put both back into the hold in every picture
    var k = S.kit, P = S.P, V = S.V, side = c.won, l = R.Scenes.hfight.last || {}, kind = side === 'p' ? l.p : l.r, same = l.p === l.r, L = G.filter(function (g) { return g.cell === kind && g.who === side; }), m = null, i;
    if (H.force) for (i = 0; i < G.length; i++) if (G[i].id === H.force) m = G[i]; m = m || H.next(L);
    H.gid = m.id; yield* over(S, T); S.stay = true; T.cam(1.5, V.x + 2); k.play(V, 'm_astrideV', 0.5, 0, 1); k.play(P, 'm_astride', 0.2, 0, 1);
    if (same) {                                  // the same from both: they meet over his chest first
      k.play(P, kind === 'S' ? 'axe' : kind === 'G' ? 'catch' : 'land', 0.2, 0, 1); P.x = V.x - 12; k.play(V, 'm_astrideV', 0.16, 2, 3); yield 0.15; k.ring(V.x - 2, -20, 26, 1, 0.2, WHITE, 3); k.spark(V.x - 2, -20, 12, -PI / 2, 5, 220, 23, 21); k.hold(0.07); k.shake(3); k.sfx(kind === 'G' ? 'clash_g' : 'hit', 0.8, 0.9); k.play(P, 'hit', 0.2, 0, 1); k.go(P, P.x - 6, 0.14); yield 0.16;
    }
    yield* m.fn(c, S, T, k, P, V);
  }

  // ---- yours. They end with you at his left and him still on his back
  gadd('S', 'pound', 'p', function* (c, S, T, k, P, V) {                        // you sit up and hit him in the face, faster and faster, and once with both hands
    var i, t = 0.14; P.x = V.x - 4; k.play(P, 'axe', 0.12, 0, 1); T.cam(1.8, V.x + 6); yield 0.12;
    for (i = 0; i < 6; i++) { k.play(P, i & 1 ? 'straight' : 'pommel', t, 1, 3); k.go(P, V.x - 3 + (i & 1) * 3, t * 0.5, k.eIn); yield t * 0.5; k.pose(V, 'm_astrideV', i & 1 ? 1 : 3); V.x += i & 1 ? 1 : -1; T.tap(V, 1, 0.35 + i * 0.08, 7); yield t * 0.6; t *= 0.86; }
    k.play(P, 'axe', 0.2, 0, 1); k.hop(P, P.x, 12, 0.24); yield 0.22; k.play(P, 'axe', 0.3, 2, 3); yield 0.03; yield* T.land(c, 1, 8); k.play(V, 'slam', 0.36, 2, 4); T.floor(V.x + 8, 0.9); yield 0.3;
  });
  gadd('S', 'elbow', 'p', function* (c, S, T, k, P, V) {                        // up; higher than anybody needs to; and the elbow
    k.play(P, 'leap', 0.1); T.cam(1.0, V.x); k.sfx('leap'); k.go(P, V.x + 2, 0.3); k.lift(P, -96, 0.34); P.trail = 0.7; k.puff(P.x, 0, true); yield 0.12; k.play(V, 'm_astrideV', 0.4, 2, 3); yield 0.2; k.play(P, 'w2_elbow', 0.24, 0, 1); yield 0.17; T.cam(1.5, V.x);
    k.play(P, 'w2_elbow', 0.12, 2, 2); k.lift(P, 0, 0.13, k.eIn); k.sfx('whoosh_f', 0.6, 1); yield 0.11; k.line(P.x, -90, P.x, -10, 7, 0.16, WHITE); yield 0.02; T.still(P); P.y = 0; k.play(P, 'w2_elbow', 0.4, 3, 3); k.play(V, 'slam', 0.4, 1, 4); yield* T.land(c, 1, 8); T.floor(V.x, 1.1); yield 0.36;
  });
  gadd('G', 'armbar', 'p', function* (c, S, T, k, P, V) {                       // the fist from below: you have it, and the arm goes a way arms do not go
    P.x = V.x - 8; k.play(P, 'land', 0.1); k.play(V, 'm_astrideV', 0.12, 2, 3); k.sfx('whoosh_s', 0.9, 0.7); yield 0.13; k.play(P, 'catch', 0.16, 0, 2); k.hold(0.06); k.ring(V.x, -22, 18, 1, 0.16, WHITE, 3); k.sfx('clash_g', 1, 0.8); T.cam(1.9, V.x + 2); yield 0.16;
    k.play(P, 'w2_hold', 0.4, 0, 2); k.go(P, V.x + 8, 0.2, k.eIO); yield 0.2; P.flip = true; for (var i = 0; i < 3; i++) { P.str = 0.1; k.pose(V, 'm_astrideV', 3); k.go(P, P.x + 3, 0.07, k.eIO); k.shake(1 + i); k.sfx('stone', 1.4 - i * 0.2, 0.6); yield 0.09; k.pose(V, 'm_astrideV', i); yield 0.05; }
    k.play(P, 'undone', 0.24, 0, 1); k.go(P, P.x + 12, 0.14, k.eIn); yield 0.1; yield* T.land(c, 1, 12); k.sfx('guard_break', 0.6, 1); k.play(V, 'slam', 0.4, 2, 4); T.floor(V.x + 10, 0.6); yield 0.34;
  });
  gadd('G', 'legs', 'p', function* (c, S, T, k, P, V) {                         // both his feet, at your chest: you take them along, and fold him
    k.play(P, 'crouchland', 0.14, 2, 4); k.go(P, V.x - 22, 0.12); yield 0.1; k.play(V, 'w2_kick', 0.16, 0, 1); k.sfx('whoosh_s', 0.7, 0.9); yield 0.13; k.play(P, 'catch', 0.2, 1, 3); k.hold(0.07); k.shake(3); k.sfx('clash_g', 0.8, 0.9); k.go(P, P.x - 6, 0.1, k.eOut); k.puff(P.x - 8, -60, true); yield 0.2;
    T.cam(1.6, V.x + 4); k.play(P, 'leap', 0.14, 1, 2); k.hop(P, V.x + 12, 26, 0.26);  yield* T.over(0.24, function (u) { V.turn = 1.0 * u * u; V.y = -8 * u; }); V.turn = 0; V.y = 0;  T.still(P); P.y = 0; P.flip = true; k.play(P, 'crouchland', 0.4, 1, 3); k.play(V, 'slam', 0.4, 1, 4); yield* T.land(c, 1, 10); T.floor(V.x + 14, 1); yield 0.34;
  });
  gadd('F', 'gone', 'p', function* (c, S, T, k, P, V) {                         // he hits where you were. You are at his head, and it lies there like a ball
    k.play(P, 'flip'); k.hop(P, V.x + 52, 30, 0.34); P.trail = 0.3; T.cam(1.5, V.x + 16); k.sfx('whoosh_f', 1.2, 0.8); yield 0.1; k.play(V, 'w2_kick', 0.2, 0, 1); k.sfx('whoosh_s', 0.7, 0.8); yield 0.26; P.flip = true; k.play(V, 'm_astrideV', 0.5, 0, 1); k.play(P, 'punt', 0.16, 0, 1); yield 0.12;
    k.go(P, V.x + 30, 0.1, k.eIn); k.play(P, 'punt', 0.4, 2, 3); yield 0.09; k.slash(V.x + 20, -10, 26, PI + 0.6, 1, 7, 1, 1);  yield* T.land(c, -1, 10); k.sfx('hit', 0.6, 1); k.play(V, 'slam', 0.44, 0, 4); k.hop(V, V.x - 22, 18, 0.3); yield 0.3;  T.floor(V.x, 0.7); yield 0.16;
  });
  gadd('F', 'stamp', 'p', function* (c, S, T, k, P, V) {                        // you show him a fist. He covers his face. It is not going to be his face
    P.x = V.x - 4; k.play(P, 'axe', 0.2, 0, 1); k.play(V, 'm_astrideV', 0.2, 2, 3); yield 0.3; k.sfx('whoosh_s', 1.4, 0.4); k.play(P, 'leap', 0.1, 1, 2); k.hop(P, V.x - 24, 34, 0.3); yield 0.22; k.play(P, 'knee', 0.1, 0, 1); yield 0.07; T.still(P); P.y = 0; k.play(P, 'crouchland', 0.4, 1, 3);
    yield* T.land(c, -1, 8); k.sfx('guard_break', 0.7, 0.8);  k.play(V, 'w2_kick', 0.14, 0, 1); T.floor(V.x - 18, 0.9); yield 0.16;  k.play(V, 'slam', 0.3, 2, 4); yield 0.24;
  });

  // ---- his. They end with him on his back still and you somewhere in the air or on the floor; loose() brings him up
  function away(S, T, c, x, h, t, d) { var k = S.kit, P = S.P; T.top(P); P.sink = false; k.hop(P, x, h, t); P.land = 'tumble'; }
  gadd('S', 'butt', 'r', function* (c, S, T, k, P, V) {                         // a hand in your collar, and his forehead; three times
    var i; P.x = V.x - 2; T.cam(1.9, V.x + 6); k.play(V, 'm_astrideV', 0.12, 2, 3); k.play(P, 'caught', 0.14, 0, 1); k.sfx('clash_g', 0.7, 0.8); k.hold(0.05); yield 0.18;
    for (i = 0; i < 3; i++) { k.play(P, 'hit', 0.1, 0, 1); k.go(P, V.x - 10, 0.12, k.eOut); k.pose(V, 'm_astrideV', 0); yield 0.12; k.pose(V, 'w2_kick', 0); k.go(P, V.x + 4, 0.07, k.eIn); yield 0.06; k.play(P, 'hit', 0.2, 1, 2); if (i < 2) { T.tap(P, -1, 0.5 + i * 0.3, 16); yield 0.05; } }
    T.cam(1.2, V.x - 24); T.hurt(c, 'launch', 64, 40, -1); T.floor(V.x, 0.5); yield 0.34;
  });
  gadd('S', 'feet', 'r', function* (c, S, T, k, P, V) {                         // his two feet, and you are over him; and when you come down there is a fist
    k.play(V, 'w2_kick', 0.1, 0, 0); k.sfx('whoosh_s', 0.6, 1); yield 0.09; k.pose(V, 'w2_kick', 1); T.tap(P, 1, 0.9, 14); T.cam(1.0, V.x); P.tv = 15; k.play(P, 'star'); k.lift(P, -92, 0.34); k.go(P, V.x + 10, 0.6, k.eLin); P.trail = 0.6; yield 0.38; k.play(V, 'm_astrideV', 0.5, 0, 1); k.lift(P, -26, 0.24, k.eIn); yield 0.16; k.play(V, 'uppercut', 0.16, 0, 2);  V.flip = false; yield 0.08;
    P.tv = 0; T.hurt(c, 'launch', 70, 34, 1); k.play(V, 'uppercut', 0.3, 2, 3); yield 0.36; S.up = true;
  });
  gadd('G', 'roll', 'r', function* (c, S, T, k, P, V) {                         // arms round you, and over; and now you are under him
    P.x = V.x; k.play(P, 'caught', 0.14, 1, 2); k.play(V, 'm_astrideV', 0.12, 2, 3); k.sfx('clash_g', 0.6, 0.9); k.hold(0.06); T.cam(1.8, V.x); yield 0.16; for (var i = 0; i < 2; i++) { k.shake(2); P.hurt = 0.1; k.sfx('stone', 1.2 - i * 0.3, 0.6); yield 0.1; }
     T.top(V); k.play(V, 'w2_pin', 0.4, 0, 0); k.play(P, 'w2_held'); k.sfx('whoosh_f', 0.6, 0.9); var x = V.x; yield* T.over(0.26, function (u) { V.turn = -PI * (1 - u); V.x = V.px = x - 34 * u; V.y = -26 * Math.sin(u * PI); P.x = P.px = V.x + 4; P.y = -30 * Math.sin(u * PI) - 8 * (1 - u); P.turn = -PI * u; });
    P.turn = V.turn = 0; V.y = P.y = 0; V.flip = true; P.flip = false; P.sink = true; k.play(P, 'w2_pinned'); k.play(V, 'w2_pin', 0.4, 1, 3); c.fire(); T.tap(P, 1, 1.2, 8); T.floor(P.x, 1); yield 0.26; k.play(V, 'axe', 0.16, 0, 1); yield 0.16; k.play(V, 'axe', 0.3, 2, 3); yield 0.03; T.tap(P, 1, 1, 8); T.floor(P.x, 0.6); P.sink = false; k.play(P, 'slam', 0.4, 1, 4); yield 0.24; S.up = true;
  });
  gadd('G', 'wrist', 'r', function* (c, S, T, k, P, V) {                        // your fist stops in his hand. He bends it down, and you with it, and throws the whole of you away
    P.x = V.x - 8; k.play(P, 'axe', 0.12, 0, 1); yield 0.13; k.play(P, 'straight', 0.12, 1, 2); k.play(V, 'm_astrideV', 0.1, 2, 3); yield 0.09; k.hold(0.08); k.ring(V.x + 2, -20, 20, 1, 0.18, RED, 3); k.sfx('clash_g', 0.7, 1); T.cam(1.9, V.x); k.play(P, 'wristheld', 0.2, 1, 2); yield 0.24;
    for (var i = 0; i < 2; i++) { k.pose(P, 'stagger', 3 + i); P.hurt = 0.12; k.sfx('stone', 1.5 - i * 0.4, 0.8); k.shake(2); yield 0.13; } T.cam(1.1, V.x); k.play(P, 'flung'); T.top(P); var x = P.x; k.sfx('whoosh_s', 0.6, 1);
    yield* T.over(0.22, function (u) { var a = PI * (1 - u); P.x = P.px = V.x + 8 + Math.cos(a) * 30; P.y = -10 - Math.sin(a) * 34; P.turn = PI * u; }); P.turn = 0; P.y = 0; T.hurt(c, 'slam', 30, 0, 1); k.play(P, 'slam', 0.4, 1, 4); T.floor(P.x, 1.1); yield 0.3;
  });
  gadd('F', 'dead', 'r', function* (c, S, T, k, P, V) {                         // he does not move any more. You look. That is what he wanted
    k.play(V, 'slam', 0.1, 4, 4); S.kit.sfx('hunt_silence', 1, 1); yield 0.14; P.x = V.x - 6; k.play(P, 'land', 0.4, 0, 2); T.cam(2, V.x + 8, 4); yield 0.32; k.go(P, V.x + 2, 0.24, k.eIO); yield 0.26; k.play(V, 'm_astrideV', 0.06, 2, 3); k.play(P, 'caught', 0.1, 0, 1); k.hold(0.1); k.sfx('clash_g', 0.6, 1); k.shake(4); yield 0.13;
    T.cam(1.4, V.x + 14); k.play(P, 'flung', 0.3); T.top(V); var x = P.x; k.sfx('whoosh_f', 0.6, 1); yield* T.over(0.15, function (u) { P.x = P.px = x + 34 * u; P.y = -20 * Math.sin(u * PI); P.turn = 2.4 * u; }); P.turn = 0; P.y = 0; P.flip = true; T.hurt(c, 'slam', 10, 0, 1); k.play(P, 'slam', 0.4, 1, 4); T.floor(P.x, 1); yield 0.3;
  });
  gadd('F', 'ankle', 'r', function* (c, S, T, k, P, V) {                        // you hit the ground. He is beside it, and has your foot
    P.x = V.x - 6; k.play(P, 'axe', 0.14, 0, 1); yield 0.15; k.play(P, 'axe', 0.2, 2, 3);  k.play(V, 'flung', 0.2); k.hop(V, V.x + 40, 12, 0.18); k.sfx('whoosh_f', 1, 0.8); yield 0.06; T.floor(P.x + 8, 0.5); yield 0.14; V.flip = true; k.play(V, 'crouchland', 0.3, 1, 3); T.cam(1.6, V.x - 26); yield 0.08;
    k.play(V, 'slide', 0.2, 1, 3); k.go(V, P.x + 22, 0.1, k.eIn); yield 0.1; k.hold(0.05); k.sfx('clash_g', 0.8, 0.9); T.tap(P, 1, 0.5, 6); k.play(P, 'undone', 0.12, 0, 1); yield 0.12; T.cam(1.0, V.x - 10); T.top(P); k.play(V, 'heave', 0.3, 0, 2); k.play(P, 'dangle'); k.sfx('whoosh_s', 0.5, 1);
    yield* T.over(0.26, function (u) { var a = PI + PI * u; P.x = P.px = V.x + Math.cos(a) * 36; P.y = -8 + Math.sin(a) * 50; P.turn = -PI * 0.5 + PI * u; }); P.turn = 0; P.y = 0; T.hurt(c, 'slam', 36, 0, 1); k.play(P, 'slam', 0.4, 1, 4); T.floor(P.x, 1.1); yield 0.3; S.up = true;
  });

  // ---------------------------------------------------------------- down: your blow k has opened him. S up, and down again; G over your own back; F by the feet, round and round
  function* scene(S, fn) { S.stay = true; M.free(S); try { yield* play(S, null, fn); } finally { S.stay = false; } }
  H.scene = scene;
  function ends(S) { var sc = S.st.cam; S.P.free = S.V.free = false; sc.zf = 0; sc.hold = null; }
  var DOWN = {
    S: function* (S, T, k, P, V, d) {
      T.dash(P, V.x - d * 24, 0.16); T.cam(1.5, V.x - d * 6); yield 0.14; k.play(P, 'uppercut', 0.1, 0, 1); yield 0.1; k.play(P, 'uppercut', 0.24, 2, 3); T.tap(V, d, 1.2, 40); T.floor(V.x, 0.5); T.cam(1, V.x, 12); k.play(V, 'launch', 0.4); k.lift(V, -92, 0.42); V.trail = 0.5; V.flip = d > 0; k.sfx('whoosh_s', 0.7, 1); yield 0.12;
      k.play(P, 'leap', 0.1); k.sfx('leap'); P.trail = 0.6; k.lift(P, -122, 0.36); k.go(P, V.x - d * 4, 0.34); k.puff(P.x, 0, true); yield 0.3; k.ts(0.4); k.play(P, 'axe', 0.16, 0, 1); k.play(V, 'undone', 0.3, 0, 1); yield 0.09; k.ts(1);
      k.play(P, 'axe', 0.3, 2, 3); yield 0.03; T.tap(V, d, 1.4, 28); k.hold(0.08); k.sfx('final_blow', 0.9, 0.7); k.lift(V, 0, 0.12, k.eIn); V.turn = 0; k.play(V, 'slam', 0.12, 0, 0); T.cam(1.25, V.x); k.line(V.x - 8, -120, V.x - 8, 0, 4, 0.2, WHITE); k.line(V.x + 7, -100, V.x + 7, 0, 3, 0.2, RED); yield 0.12;
      T.still(V); V.y = 0; V.flip = true;  k.play(V, 'slam', 0.6, 1, 4); T.floor(V.x, 1.4); yield* T.big('floor', d); k.hop(V, V.x, 12, 0.3); yield 0.14; k.play(P, 'm_astride', 0.2, 2, 2); P.flip = false; k.go(P, V.x - 7, 0.2); k.lift(P, 0, 0.24, k.eIn); yield 0.24; T.still(P); P.y = 0; T.tap(V, 1, 0.8, 8); T.floor(V.x, 0.6);
    },
    G: function* (S, T, k, P, V, d) {
      var x, i, f = -d; T.dash(P, V.x + d * 17, 0.2, 'slide'); T.cam(1.7, V.x + d * 6); k.sfx('whoosh_f', 1, 0.8); yield 0.2; P.flip = V.flip = d > 0; k.play(P, 'w2_hold', 0.3, 0, 1); k.play(V, 'w2_held'); T.top(P); k.hold(0.06); k.sfx('clash_g', 0.8, 0.9); k.shake(2);
      for (i = 0; i < 2; i++) { yield 0.12; k.lift(V, -6 - i * 5, 0.08); k.pose(P, 'w2_hold', 2); P.str = 0.1; k.sfx('stone', 1.2, 0.4); yield 0.1; k.lift(V, 0, 0.07, k.eIn); k.play(P, 'w2_hold', 0.1, 1, 1); yield 0.07; T.step(V, 2.4 + i); k.puff(V.x, 40, true); }      // he is twice of you. Once. Twice
      yield 0.08; x = P.x; k.play(P, 'w2_bridge', 0.3, 0, 1); k.sfx('whoosh_s', 0.5, 1); T.cam(1.35, x + d * 10); k.play(V, 'w2_held');
      yield* T.over(0.34, function (u) { var a, r; u = u < 0.6 ? u * 0.95 : 0.57 + 0.43 * Math.pow((u - 0.6) / 0.4, 1.6); a = u * PI * 1.04; r = mix(17, 30, Math.min(1, u * 1.6)); V.x = V.px = x + f * Math.cos(a) * r; V.y = 24 - mix(24, 22, u) - Math.sin(a) * 40 + 8 * u * u; V.turn = -f * a; if (u > 0.55 && P.clip === 'w2_bridge' && P.f0 !== 2) { k.play(P, 'w2_bridge', 0.5, 2, 3); k.play(V, 'w2_spike', 0.1); } });
      V.turn = 0; V.y = 0; T.still(V); V.flip = true;  k.play(V, 'slam', 0.7, 1, 4); T.tap(V, d, 1.4, 6); T.floor(V.x, 1.4); yield* T.big('floor', d); k.sfx('final_blow', 0.8, 0.6); yield 0.3;
      yield* H.arm(S, T, k, P, V);      // he comes up on his knees, and there you are, and have his arm
    },
    F: function* (S, T, k, P, V, d) {
      var th = d > 0 ? 0 : PI, x, n = 0, q, r0; T.dash(P, V.x - d * 16, 0.16, 'slide'); T.cam(1.6, V.x); yield 0.14; T.tap(V, d, 0.6, 4); k.slash(V.x - d * 8, -6, 24, d > 0 ? 0 : PI, -d, 6, 0.6, 1); k.play(V, 'slam', 0.3, 0, 2); V.flip = d > 0; k.hop(V, V.x + d * 12, 16, 0.24); k.sfx('whoosh_f', 0.8, 1); yield 0.24; V.y = 0; T.floor(V.x, 0.7); k.play(V, 'slam', 0.2, 3, 4);
      P.flip = d < 0; k.play(P, 'catch', 0.16, 0, 1); yield 0.16; k.sfx('clash_g', 0.9, 0.8); k.hold(0.05); x = V.x; k.go(P, x - d * 6, 0.14, k.eIO); T.cam(1.25, x - d * 6, 8); yield 0.1; k.halt(P); k.pose(V, 'slam', 3); r0 = 26;
      yield* T.over(1.02, function (u, dt) {      // the grip is his ankles. He is a flag; and then he is a wheel
        var v = 7 + 17 * u, c, s, w; th += v * dt * d; c = Math.cos(th); s = Math.sin(th); r0 = mix(26, 46, Math.min(1, u * 2)); k.pose(P, 'whirl', ((Math.round(th / (PI / 4)) % 8) + 8) % 8); P.flip = false; S.st.top = s > 0 ? 'r' : 'p';
        w = Math.max(0.45, Math.abs(c)); V.x = V.px = P.x + c * r0; V.y = -8 - 14 * Math.min(1, u * 1.6) + s * 8; V.flip = c > 0; V.thin = w; q = Math.floor(th / PI); if (q !== n) { n = q; k.sfx(n & 1 ? 'whoosh_s' : 'whoosh_f', 0.6 + u * 0.5, 0.9); k.shake(1 + 2 * u); k.puff(P.x + c * 20, c * 60, true); k.ring(P.x, -20, 50, 0.24, 0.2, n & 1 ? RED : WHITE, 3); }
      });
      V.thin = 0; V.flip = true; V.turn = 0; T.top(V); V.y = -22; V.x = V.px = P.x + 30; k.play(P, 'hurl', 0.3, 3, 4); P.flip = false; k.sfx('dash', 0.6, 1); k.sfx('whoosh_s', 0.4, 1); k.play(V, 'flung', 0.24); V.trail = 0.6; T.cam(1.1, P.x + 60, 10); k.hop(V, P.x + 92, 26, 0.34); yield 0.34; V.y = 0; k.play(V, 'slam', 0.24, 1, 2); T.tap(V, 1, 0.8, 8); T.floor(V.x, 1); k.hop(V, V.x + 24, 12, 0.24); yield 0.12;
      k.play(P, 'sprint'); P.trail = 0.4; k.go(P, V.x - 14, 0.24, k.eLin); yield 0.12; T.still(V); V.y = 0;  k.play(V, 'slam', 0.3, 3, 4); k.puff(V.x - 14, -60, true); k.go(V, V.x + 10, 0.24, k.eOut); T.floor(V.x, 0.5); yield 0.08; k.play(P, 'w2_elbow', 0.3, 1, 2); k.hop(P, V.x + 8, 40, 0.3); yield 0.3; T.still(P); P.y = 0; k.play(P, 'w2_elbow', 0.2, 3, 3); T.tap(V, 1, 1.1, 8); T.floor(V.x, 1.1); yield* T.big('elbow', 1); yield 0.18;
      k.play(V, 'm_standV', 0.2, 4, 0); V.flip = true; k.play(P, 'flip', 0.26); k.hop(P, V.x + 14, 24, 0.26, -20); P.flip = true; yield 0.27; T.still(P); P.y = -20; T.step(V, 3); k.sfx('clang', 0.7, 0.6);      // he pushes himself up, and has you on his back
    }
  };
  H.arm = function* (S, T, k, P, V) {
    var x = V.x; V.flip = true; k.play(P, 'dash', 0.12); P.flip = x + 26 < P.x; k.hop(P, x + 26, 12, 0.22); k.play(V, 'm_barV', 0.24, 5, 4); T.cam(1.5, x + 8); yield 0.23; T.still(P); P.y = 0; P.flip = true; k.play(P, 'm_bar', 0.12, 4, 5); k.hold(0.05); k.sfx('clash_g', 0.8, 0.9); k.shake(2); yield 0.12;
    k.play(V, 'm_barV', 0.14, 3, 3); k.play(P, 'm_bar', 0.14, 3, 3); T.tap(V, -1, 0.6, 26); k.sfx('guard_break', 0.7, 0.8); T.step(V, 3); yield 0.14;
  };
  H.down = { S: [{ id: 'sky', fn: DOWN.S }], G: [{ id: 'suplex', fn: DOWN.G }], F: [{ id: 'wheel', fn: DOWN.F }] };      // and a second one for each in hunt_hands3.js
  M.down = function* (S, sc, b) {
    yield* scene(S, function* (T) { var k = S.kit, P = S.P, V = S.V, d = V.x >= P.x ? 1 : -1; P.drift = V.drift = 0; k.ts(1); V.getup = P.getup = false; b = b in DOWN ? b : 'S'; yield* H.next(H.down[b]).fn(S, T, k, P, V, d); lie(S, 0.24, b); S.empty = true; yield 0.3; });
    lie(S, 0, b);
  };

  // ---------------------------------------------------------------- pull: it comes out. Three ways
  var PULL = [
    function* (S, T, k, P, V, out) {              // he turns over to get up. You are on his back, with both feet
       k.play(V, 'crouchland', 0.4, 2, 3); V.flip = true; k.play(P, 'leap', 0.1); k.hop(P, V.x + 5, 34, 0.24); T.cam(1.8, V.x); yield 0.22; T.still(P); P.y = -17; P.flip = true; k.play(P, 'lock', 0.2); T.top(P); T.step(V, 3); k.sfx('clang', 0.5, 0.7); yield 0.18;
      for (var i = 0; i < 3; i++) { k.lift(P, -20 - i * 3, 0.1, k.eOut); P.str = 0.14; k.pose(V, 'crouchland', 2 + (i & 1)); V.hurt = 0.14; k.shake(2 + i); k.spark(V.x + 4, -30, 7, -PI / 2, 1.2, 150, 23, 18); k.sfx('guard_break', 0.6 + i * 0.12, 0.6); yield 0.17 - i * 0.03; }
      out(V.x + 4, -34, 0.3, 1); k.play(P, 'flip'); k.hop(P, V.x - 44, 44, 0.42); P.flip = false; yield 0.1; k.play(V, 'slam', 0.3, 2, 4);  yield 0.34; T.floor(V.x, 0.5);
    },
    function* (S, T, k, P, V, out) {              // a foot on his throat, both hands on the hilt that stands out beside his neck, and your whole weight
      k.go(P, V.x + 26, 0.16, k.eIO); k.play(P, 'leap', 0.1, 1, 2); k.hop(P, V.x + 30, 20, 0.2); T.cam(1.9, V.x + 18); yield 0.2; P.flip = true; k.play(P, 'thrust', 0.2, 0, 0); T.top(P); k.sfx('clang', 0.5, 0.7); yield 0.16;
      for (var i = 0; i < 3; i++) { k.go(P, P.x + 3, 0.1, k.eIO); P.str = 0.12; k.pose(P, 'w2_hold', i & 1); k.pose(V, 'w2_pinned', i); V.hurt = 0.12; k.shake(2 + i); k.spark(V.x + 16, -8, 7, -0.6, 1.2, 150, 23, 18); k.sfx('guard_break', 0.6 + i * 0.12, 0.6); yield 0.18 - i * 0.03; }
      out(V.x + 16, -10, 1.1, 1); k.play(P, 'flung', 0.34); k.hop(P, P.x + 26, 22, 0.32); yield 0.32; P.y = 0; k.play(P, 'crouchland', 0.4, 1, 3); k.puff(P.x, 40, true); yield 0.1;
    },
    function* (S, T, k, P, V, out) {              // he is getting up. You go through under his arm, and it stays in your hands
       k.play(P, 'flip'); k.hop(P, V.x - 62, 24, 0.34); k.play(V, 'getup7', 0.7, 0, 3); T.cam(1.4, V.x - 20); yield 0.38; P.flip = false; k.play(P, 'land', 0.2, 0, 1); k.sfx('hunt_silence', 1, 1); yield 0.22; k.play(P, 'sprint'); P.trail = 0.4; k.go(P, V.x + 8, 0.2, k.eIn); k.sfx('dash', 1.2, 1); T.cam(1.8, V.x); yield 0.2;
      k.play(P, 'leap', 0.1, 1, 2); T.top(P); k.lift(P, -20, 0.05); V.hurt = 0.2; k.hold(0.1); k.sfx('clang', 0.5, 0.9); k.shake(3); yield 0.06; out(V.x + 6, -36, -0.35, 1); T.cam(1.2, V.x); k.hop(P, V.x + 58, 26, 0.32); k.play(P, 'spin', 0.3); V.flip = false; k.play(V, 'stagger', 0.5, 0, 3); k.go(V, V.x - 14, 0.4, k.eOut); yield 0.34; P.y = 0; P.flip = true; k.play(P, 'crouchland', 0.4, 1, 3); yield 0.1;
    }
  ];
  var PULLS = [{ id: 'pull0', n: 0 }, { id: 'pull1', n: 1 }, { id: 'pull2', n: 2 }];
  function* pull(S, sc, b, left) {
    var on = !S.down && !S.held && !S.lay, blade = { t: -1, x: 0, y: 0, a: 0 }, pn; pn = H.next(PULLS).n;
    yield* scene(S, function* (T) {
      var k = S.kit, P = S.P, V = S.V, st = S.st, pen = R.HuntEnd7.pen; S.held = S.lay = false; if (on) { T.dash(P, V.x - 20, 0.2); yield 0.2; k.play(V, 'slam', 0.2, 1, 4); V.flip = true; }
       P.flip = false;
      // the sword itself, thrown up out of him, over and over, and gone
      H.front = st.front = function (g, ox, fy) { var u = blade.t, i, c, s, x, y, Q = R.Pal.R7; if (u < 0 || u > 1.1) return; x = blade.x + blade.vx * u - ox; y = fy + blade.y - 250 * u + 120 * u * u; for (i = 0; i < 2; i++) { c = Math.cos(blade.a + u * 19) * 17; s = Math.sin(blade.a + u * 19) * 17; pen.bar(g, i ? Q.bone[5] : Q.night[0], x - c, y - s, x + c, y + s, i ? 2 : 4); pen.bar(g, i ? Q.cloth[4] : Q.night[0], x - c, y - s, x - c * 0.55, y - s * 0.55, i ? 2.5 : 4.5); pen.bar(g, i ? Q.bone[5] : Q.night[0], x - c * 0.5 - s * 0.2, y - s * 0.5 + c * 0.2, x - c * 0.5 + s * 0.2, y - s * 0.5 - c * 0.2, i ? 2 : 4); } };
      T.hook = function (dt) { if (blade.t >= 0) blade.t += dt; };
      function out(x, y, a, big) {
        blade.t = 0; blade.x = x; blade.y = y; blade.vx = Math.sin(a) * 90; blade.a = a - PI / 2; sc.shed(); k.sfx('yank'); k.sfx('draw', 0.6); k.sfx('deathblow', 0.8, 0.9); M.buzz([40, 20, 60]); V.white = 50; V.hurt = 0.2; if (big) 0; k.hold(left ? 0.18 : 0.3); k.blood(x, y, 20, -PI / 2); k.blood(x, y, 12, -PI / 2 + a); k.line(x, y, x + Math.sin(a) * 90, y - 100, 5, 0.5, WHITE, 18); k.shake(7); k.ring(x, y, 44, 1, 0.26, WHITE, 4);
      }
      yield* PULL[pn](S, T, k, P, V, out); yield left ? 0.16 : 0.7;
      if (!left) return;  if (ev('hold')) return;
      if (V.clip !== 'stagger') { T.cam(1.2, (P.x + V.x) / 2); k.play(V, 'rise'); yield 0.42; } k.play(P, 'rise'); yield 0.1;
    });
    plain(S.P); plain(S.V); ends(S); if (!left || ev('hold')) { if (!left) S.V.sink = S.V.clip === 'slam'; return; } yield* M.done(S);
  }
  // Another file has the sword's own way of this moment, and may be read before or after this one: both are kept
  (function () { var other = M.pull; Object.defineProperty(M, 'pull', { configurable: true, enumerable: true, get: function () { return mine; }, set: function (f) { other = f; } }); function mine(S, sc, b, left) { return sc && sc.def && sc.def.id === 'hands' ? pull(S, sc, b, left) : other.apply(M, arguments); } })();

  // ---------------------------------------------------------------- loose: he is up again. k: the kind he has landed
  M.loose = function* (S, sc, b) {
    S.held = S.lay = false; if (sc.F && sc.F.over) return;      // he has won from down there: nobody gets up any more
    yield* scene(S, function* (T) {
      // Both at once: he gets up, and while he does it you come away from him to the side you started from. So nobody waits, and nobody walks back afterwards
      var k = S.kit, P = S.P, V = S.V, x, t = 0, on = false; k.halt(V); V.y = 0; x = Math.max(S.mid - 72, Math.min(S.mid + 2, V.x - 64)); T.cam(1.25, x + 32);
      T.hook = function (dt) {
        t += dt; if (on || t < 0.1 || P.yt < P.yd) return; on = true; k.halt(P); P.y = 0; T.top(P); P.airborne = false;
        if (P.x > V.x - 20) { k.play(P, 'flip', 0.4); P.trail = 0.3; k.hop(P, x, P.x > V.x + 20 ? 62 : 26, 0.4); k.sfx('whoosh_f', 1.2, 0.7); } else { k.play(P, 'crouchland', 0.2, 2, 3); if (Math.abs(P.x - x) > 6) { k.play(P, 'tumble', 0.3, 1, 4); k.go(P, x, 0.3, k.eOut); } }
        P.flip = false; P.land = 'crouchland';
      };
      if (S.up) { S.up = false; V.flip = true; k.play(V, 'stand', 0.2); yield 0.16; k.sfx('hunt_breath', 0.9, 0.8, { left: 0.2 }); k.play(V, 'stalk'); k.go(V, Math.max(V.x - 6, x + 58), 0.34, k.eLin); T.step(V, 3); yield 0.36; return; } V.flip = true;
      if (b === 'S') {                            // off his shoulders, with a jerk of the legs
        k.play(V, 'w2_kick', 0.14, 0, 1); yield 0.13; k.sfx('whoosh_s', 0.6, 0.9); k.play(V, 'w2_kick', 0.24, 2, 3); k.hop(V, V.x - 10, 22, 0.24); yield 0.24; V.y = 0; T.step(V, 4); T.floor(V.x, 0.4); k.play(V, 'rise', 0.2, 2, 3); yield 0.16;
      } else if (b === 'G') {                     // on his heels and the crown of his head; and from there upright, the wrong way
        k.play(V, 'w2_bridge', 0.12, 3, 2); V.flip = false; k.sfx('stone', 0.8, 0.7); k.shake(3); yield 0.16; k.pose(V, 'w2_bridge', 1); yield 0.08; k.pose(V, 'w2_bridge', 0); yield 0.08; k.play(V, 'turnaway', 0.12, 0, 1); yield 0.1; V.flip = true; k.play(V, 'stand', 0.1); T.step(V, 3); yield 0.1;
      } else {                                    // like a board, from the heels, without a hand
        k.play(V, 'stand'); x = V.x; k.sfx('hunt_silence', 1, 1); k.sfx('string', 0.5, 0.6); yield* T.over(0.36, function (u) { u = u * u * (3 - 2 * u); var a = PI / 2 * (1 - u); V.turn = a; V.x = V.px = x - 20 + 24 * Math.sin(a); V.y = 24 - 24 * Math.cos(a) - 15 * Math.sin(a); }); V.turn = 0; V.y = 0; T.step(V, 4); k.hold(0.05); k.play(V, 'crack', 0.4, 0, 2); yield 0.14;
      }
      if (!on || P.mt < P.md) yield 0.1;
    });
    plain(S.P); plain(S.V); ends(S); yield* M.done(S);
  };

  // ---------------------------------------------------------------- the way in. His sword; then yours; then he makes two fists
  M.enter.hands = function* (S, sc) {
    var fly = [{ t: -1 }, { t: -1 }], held = false, k = S.kit, P = S.P, V = S.V, st = S.st;
    R.Hands7.bare(st, false); V.who = 'k8'; k.play(V, 'idle');
    yield* scene(S, function* (T) {
      var pen = R.HuntEnd7.pen, Q = R.Pal.R7, m = S.mid, i;
      function steel(g, x, y, a, z, broad) { var c = Math.cos(a) * z, s = Math.sin(a) * z, j; for (j = 0; j < 2; j++) { pen.bar(g, j ? Q.bone[5] : Q.night[0], x - c * 6, y - s * 6, x + c * 36, y + s * 36, (j ? broad : broad + 2) * Math.max(0.4, z)); pen.bar(g, j ? Q.cloth[4] : Q.night[0], x - c * 14, y - s * 14, x - c * 6, y - s * 6, (j ? 2.4 : 4.4) * Math.max(0.4, z)); pen.bar(g, j ? Q.bone[5] : Q.night[0], x - c * 6 - s * 5, y - s * 6 + c * 5, x - c * 6 + s * 5, y - s * 6 - c * 5, (j ? 2 : 4) * Math.max(0.4, z)); } }
      // f: { t, T, x, y } on its way over his shoulder, up past the sun, away from us, and down behind the edge of the world
      function flight(g, f, ox, fy, broad) { var u = f.t, z; if (u < 0 || u >= 1) return; z = mix(1, 0.16, Math.pow(u, 0.7)); steel(g, mix(f.x, f.x1, u) - ox, fy + f.y - 150 * Math.sin(Math.min(1, u * 1.08) * PI * 0.8) + 70 * u * u, f.a + f.v * u, z, broad); }
      H.behind = st.behind = function (g, ox, fy) { if (fly[0].t > 0.12) flight(g, fly[0], ox, fy, 2); if (fly[1].t > 0.12) flight(g, fly[1], ox, fy, 3); };
      H.front = st.front = function (g, ox, fy) { if (fly[0].t <= 0.12) flight(g, fly[0], ox, fy, 2); if (fly[1].t <= 0.12) flight(g, fly[1], ox, fy, 3); if (held) steel(g, V.x - ox + (V.flip ? -held.x : held.x), fy + V.y - held.y, V.flip ? PI - held.a : held.a, 0.72, 3); };
      T.hook = function (dt) { for (var i = 0; i < 2; i++) if (fly[i].t >= 0) fly[i].t += dt / 0.95; };
      S.empty = false; P.x = P.px = m - 46; P.flip = false; V.x = V.px = m + 92; V.flip = true; k.play(P, 'idle'); k.play(V, 'stalk'); T.cam(1.3, m + 34); k.cam.foc = m + 40; k.go(V, m + 40, 1.0, k.eLin); for (i = 0; i < 2; i++) { yield 0.5; T.step(V, 2 + i); }
      // he looks at it. He has had it for a long time
      k.play(V, 'regard', 0.4); T.cam(1.9, V.x, 5); sfx('hunt_silence', 1, 1); yield 0.72; k.cut(V, 'overback', 0.13); yield 0.13; fly[0] = { t: 0, x: V.x + 8, y: -44, x1: V.x + 78, a: -1.2, v: 17 }; R.Hands7.bare(st, true); k.play(V, 'overback', 0.5, 1, 2); sfx('whoosh_s', 0.6, 1); T.cam(1, m + 20, 5); yield 0.34;
      // you do not wait to be told
      k.play(P, 'sprint'); P.trail = 0.5; k.go(P, V.x - 60, 0.24, k.eIn); sfx('dash', 1.2, 1); yield 0.22; k.play(P, 'leap', 0.1); k.hop(P, V.x - 34, 30, 0.3); yield 0.12; k.cut(P, 'strike', 0.14); T.cam(1.7, V.x - 12, 10); k.cut(V, 'catch', 0.14); yield 0.14;
      T.top(V); T.still(P); k.halt(V); P.y = -14; k.hold(0.18); k.shake(5); sfx('clash_g', 0.6, 1); sfx('clang', 0.7, 0.8); k.ring(V.x - 24, -44, 34, 1, 0.24, WHITE, 4); k.spark(V.x - 24, -44, 16, -PI / 2, 5, 260, 23, 21); yield 0.1; k.lift(P, 0, 0.12, k.eIn); k.play(P, 'lock', 0.2); yield 0.16;
      for (i = 0; i < 2; i++) { k.go(P, P.x - 3, 0.08, k.eIO); P.str = 0.1; k.shake(1.4); sfx('clang', 1.3, 0.3); yield 0.13; }       // it does not come
      k.play(V, 'pushaside', 0.12, 0, 1); S.empty = true; held = { x: 16, y: 34, a: -1.9 }; sfx('yank', 0.9, 1); k.play(P, 'stagger', 0.2, 0, 1); yield 0.1; k.cut(V, 'bigboot', 0.08); yield 0.08; T.tap(P, -1, 1, 20); T.cam(1.3, V.x - 40, 10); k.play(P, 'flung'); k.hop(P, m - 58, 22, 0.42); P.land = 'crouchland'; held = { x: 6, y: 34, a: 2.2 }; yield 0.34;
      // yours goes the same way. That one he does not even look at
      k.play(V, 'regard', 0.2); held = { x: 12, y: 32, a: -1.45 }; yield 0.36; k.cut(V, 'overback', 0.1); yield 0.1; held = false; fly[1] = { t: 0, x: V.x + 8, y: -44, x1: V.x + 60, a: -1.2, v: 21 }; k.play(V, 'overback', 0.4, 1, 2); sfx('whoosh_f', 0.8, 1); yield 0.26;
      T.cam(1.8, V.x, 6); k.play(V, 'crack', 0.7, 0, 4); yield 0.3; k.sfx('clank', 0.5, 0.5); k.shake(1.5); yield 0.22; k.sfx('clank', 0.65, 0.5); k.play(V, 'squeeze', 0.34, 0, 3); for (i = 0; i < 2; i++) { yield 0.17; sfx('land', 0.8 - i * 0.2, 0.9); sfx('stone', 1.2 - i * 0.2, 0.7); k.shake(2.5 + i); T.cam(1.9, V.x); } yield 0.24; T.cam(1, m, 9); yield 0.16;
      st.behind = null;
    });
    st.behind = null; R.Hands7.bare(st, true); V.who = 'k8b'; S.empty = true; plain(P); plain(V); ends(S); yield* M.done(S);
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
