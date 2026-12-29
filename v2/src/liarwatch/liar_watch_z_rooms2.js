// SHOW ME MY RIVAL 2.0 - the Liar read from his body, rooms IV THE STRINGS and V THE THEATRE: how the red behaves there, and what a cut or a wound looks like in these two rooms.
//   IV  somebody above pulls. Every part that speaks is jerked by its own string and sounds its own note, true or false; down the string of the true one the red comes running
//   V   in the middle of a blow he takes the red off one part, snaps his fingers, and it is on another. The whole house turns its head
// Phrases: Q (within a run), Y (ends it), Z (he cuts you), for some of S, G, F (the older phrases have the rest); ONE: the great moment, once in a fight. The older phrases of src/rooms/liar_c.js and
// liar_d.js still come in between. All of them play with sc.eyes on: the shapes of R.Sign and the thread stay.
(function (R) {
  'use strict';
  var LF = R.LiarFlow, X = R.LiarWatch, L = R.Liar7, B = X.body, M = Math, PI = M.PI, G = R.Rig7, RED = R.Pal.R7.cloth, sin = M.sin, cos = M.cos, abs = M.abs, min = M.min, max = M.max, rnd = M.round;
  var S, sc, res, k, P, V, st, U, D, back = [], top = [], done, skip = false, card4, Q = { 4: {}, 5: {} }, Y = { 4: {}, 5: {} }, Z = { 4: {}, 5: {} }, ONE = {};
  function sfx(n, p, v) { LF.sfx(n, p, v); }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function scene() { return R.Scenes.lwatch; }
  function mine(o) { return o.thread && (o.room === 4 || o.room === 5); }
  function world(i) { var V = S.V, p = G.stateOf(V).P, d = V.flip ? -1 : 1; return [V.x + d * p[i], V.y - p[i + 1]]; }

  // ------------ IV. The strings
  var NOTE = { hip: 0.62, foot: 0.92, sword: 1.36 }, RUN = 0.11;
  function pull(q, part, v) { var o = q.o, w = L4(q); o.pull = o.pull || { at: {} }; o.pull.at[w.PULL[part]] = o.S.t; w.Z.v += { hip: 30, foot: -70, sword: 80 }[part]; sfx('string', NOTE[part], v || 0.8); sfx('stg_rope', NOTE[part] * 1.3, 0.3 * (v || 1)); }
  function L4(q) { return card4 && card4.S === q && card4.w === q.o.c4 ? card4 : (card4 = L.rooms[4].tools(q), card4.S = q, card4); }
  function blow4(q) {                                                      // while he strikes: who is pulled now
    var s = scene(), b = s.b, t = s.t, o = q.o, w; o.pull = o.pull || { at: {}, red: null }; w = o.pull;
    if (s.redIs) { w.red = s.redIs.part ? { i: L4(q).PULL[s.redIs.part], u: 1 } : null; return; }
    if (!b || !s.eyes || t < 0) { w.b = null; w.red = null; return; }
    if (w.b !== b) { w.b = b; w.at = {}; w.red = null; } if (!s.open) return;
    X.PARTS.forEach(function (p) { if (t >= b.at[p] && w.at[L4(q).PULL[p]] === undefined) pull(q, p); });
    if (!b.gun && b.red === 'pulled' && t >= b.at[b.true]) w.red = { i: L4(q).PULL[b.true], u: min(1, (t - b.at[b.true]) / RUN) };
  }
  // the jerk: what is pulled goes too far, and swings
  function jerk(t) { return t > 0 && t < 0.5 ? sin(t * 34) * M.exp(-t * 9) : 0; }
  B.show = (function (F) { return function (v, b, t) { var q = scene().stage, a = 0, m; F.call(this, v, b, t); if (!q || q.o.room !== 4 || !q.o.thread) return;
    m = jerk(t - b.at.hip); v.watch.hip[b.say.hip] += 0.34 * m; a = max(a, m); m = jerk(t - b.at.sword); v.watch.sword[b.say.sword] += 0.26 * m; a = max(a, m); m = jerk(t - b.at.foot); v.lie[b.say.foot] += 0.34 * m; a = max(a, m); v.y = -3 * a; }; })(B.show);

  // ------------ V. The trick
  var UP = 0.3, HAND = 0.17;
  function blow5(q) {
    var s = scene(), b = s.b, d = L.state(q.o).d, u, t = s.t, j = b && b.jump; if (!d) return; if (!s.eyes || !j || !s.open) { if (d.trick) { d.trick = null; d.turn = null; } if (!s.scening) V0(q).raise = 0; return; }
    u = t - j.t; V0(q).raise = u < -UP ? 0 : u < 0 ? min(1, (u + UP) / 0.16) : max(0, min(1, 2.1 - u * 5));
    if (u >= 0 && d.trick !== b) { d.trick = b; d.turn = B.at(q, j.to)[0]; sfx('crack', 1.9, 1); sfx('tick', 0.7, 1); sfx('glass_clink', 1.7, 0.35); } if (d.trick === b && u > 0.75) d.turn = null;
  }
  function V0(q) { arms(q.V); return q.V; }
  // what is not in any pose: a limb whose string is cut hangs dead (limp: { arm, foot, head }), a foot is pulled up to his own face (kick), the free hand goes up beside his head (raise). All 0..1
  function arms(a) {
    var body = G.BODY[a.who], old; if (body.strung) return; B.drive(a.who); old = body.live; body.strung = true;
    body.live = function (p, s, a) {
      var l, u; if (old) old.call(this, p, s, a); l = a.limp;
      if (a.raise > 0) { u = a.raise; p[16] += (p[2] - 12 - p[16]) * u; p[17] += (p[3] + 9 - p[17]) * u; }
      if (a.kick > 0) { u = a.kick; p[5] += (16 * (1 - u) + p[2] + 4 - p[5]) * u; p[6] += ((p[3] + 12) * u * u - p[6]) * u; }
      if (!l) return; if (l.arm) { u = l.arm; p[11] += (p[2] + 5 - p[11]) * u; p[12] += (p[1] - 3 - p[12]) * u; p[14] += (-70 - p[14]) * u; }
      if (l.off) { u = l.off; p[16] += (p[2] + 1 - p[16]) * u; p[17] += (p[1] - 4 - p[17]) * u; } if (l.head) { u = l.head; p[21] += 7 * u; p[22] -= 9 * u; p[20] += (50 - p[20]) * u; }
    };
  }
  // the thread on its way through his hand
  function trick(g, q, ox, fy, j, u) {
    var h = world(16), a = B.at(q, j.from), b = B.at(q, j.to), i, n = 24, v, p, z, x, y, t = q.st.clock, from = u < 0 ? a : h, to = u < 0 ? h : b, w = u < 0 ? (u + HAND) / HAND : min(1, u / 0.12), d = V0(q).flip ? 1 : -1;
    for (z = 0; z < 2; z++) for (i = 0; i <= n; i++) { v = u < 0 ? lerp(w, 1, i / n) : w * i / n; x = lerp(from[0], to[0], v) + d * 15 * sin(v * PI) + sin(i * 0.8 + t * 25) * 1.5; y = lerp(from[1], to[1], v) - 6 * sin(v * PI); p = z ? 3 : 5; R.D.rect(g, rnd(x - ox - p / 2), rnd(fy + y - p / 2), p, p, z ? RED[i % 6 ? 4 : 3] : U0.INK); }
    if (u >= 0 && u < 0.13) for (i = 0; i < 7; i++) { v = -2.7 + i * 0.52; for (p = 5; p < 13; p++) for (z = 1; z >= 0; z--) R.D.rect(g, rnd(h[0] - ox + cos(v) * (p + u * 40)) - z, rnd(fy + h[1] + sin(v) * (p + u * 40)) - z, 2 + z * 2, 2 + z * 2, z ? U0.INK : U0.WHITE); }      // the snap
  }
  var U0 = { INK: R.Soot.INK, WHITE: R.Soot.WHITE };
  LF.red = (function (F) { return function (s) {
    var b = s.b, t = s.t, r; if (S !== s.stage) { S = s.stage; } if (s.scening && s.stage.V.hidden) return { part: null }; if (s.redIs || !b || b.yours || b.gun) return F(s);
    if (S.o.room === 4 && b.red === 'pulled' && t >= 0 && t < b.at[b.true] + RUN) return { part: null };
    if (S.o.room === 5 && b.jump && t > b.jump.t - HAND && t < b.jump.t + 0.12) return { part: null, trick: b.jump, tu: t - b.jump.t };
    r = F(s); if (S.o.room === 5 && b.jump && t >= b.jump.t + 0.12) r = { part: b.jump.to, k: 1, taut: 1 }; return r;
  }; })(LF.red);
  B.draw = (function (F) { return function (g, q, ox, fy, r) { F.call(this, g, q, ox, fy, r); if (r && r.trick) trick(g, q, ox, fy, r.trick, r.tu); }; })(B.draw);
  (function (r) { var old = r.build; r.build = function (K) { if (R.Engine.sceneName === 'lwatch') R.Grit.color('liar4', { back: 'rose', floor: 'night/linen', sheets: { floor: 'night/linen' } }); return old.call(this, K); }; })(L.rooms[4]);      // clay is nearly red
  [4, 5].forEach(function (n) { var r = L.rooms[n], old = r.tick; r.tick = function (q, dt) { old.call(this, q, dt); var s = scene(); if (!q.o.thread || !s || s.stage !== q) return; arms(q.V); if (n === 4) blow4(q); else blow5(q); }; });

  // ------------ the frame of a phrase
  (function (h, v) { v = h.k; Object.defineProperty(h, 'k', { get: function () { var s = scene(); return s && s.scening ? 0 : v; }, set: function (x) { v = x; } }); })(R.Grit.rush);      // no page of brush strokes here: one has to see who falls
  function use(q, s, r) { S = q; sc = s; res = r; k = S.kit; P = S.P; V = S.V; st = S.st; done = false; if (S.o.room === 4) U = L4(S); else { U = L.house(S); D = U.d; } }
  function* play(gen, two) {
    var f = function (g, ox, fy) { back.forEach(function (h) { h(g, ox, fy, st.clock); }); }; back = []; top = []; S.fx = { back: back, front: top, hook: null }; k.halt(P); k.halt(V); V.y = 0; sc.scening = true; st.behind = f; sc.mark = function (g, ox, fy) { top.forEach(function (h) { h(g, ox, fy, st.clock); }); };
    if (S.o.room === 5) { D.held = true; D.turn = null; } arms(V);
    try { yield* gen(); hit(); } finally {
      back = []; top = []; sc.mark = null; sc.scening = false; sc.redIs = null; sc.over = null; st.behind = null; sc.wide = 0; V.limp = null; V.kick = V.raise = 0; k.ts(1); skip = false;
      [P, V].forEach(function (a) { a.hidden = a.sink = a.airborne = false; a.trail = a.tint = 0; a.y = 0; a.alpha = 1; a.map7 = null; }); S.o.pull = null; if (S.o.room === 4) S.o.c4 = null; else { U.clean(S); D.turn = null; D.lit = 1; D.bend = 0; D.stand = 0; D.full = null; }
    }
  }
  // the contact. a: who is hit, big 0..1
  function hit(a, big, x, y) {
    if (done) return; done = true; res.health(); if (res.won === 'p') { sc.redIs = { part: null }; scrap(); } if (!a) return;
    var d = a === V ? 1 : -1; big = big === undefined ? 1 : big; a.white = 60; a.hurt = 0.2; k.hold(0.05 + 0.07 * big); k.shake(2 + 4 * big); k.kick(d * (4 + 5 * big), 2); k.punch(0.08 + 0.16 * big); k.blood(x === undefined ? a.x : x, y === undefined ? -28 : y, 5 + 6 * big, d > 0 ? -0.35 : PI + 0.35); sfx('hit', 1 - 0.35 * big); if (big > 0.8) sfx('deathblow', 1, 0.7);
    try { if (R.Engine.buzz) R.Engine.buzz([d > 0 ? 14 : 40]); } catch (e) { /* no motor */ }
    if (big > 0.8 && S.o.room === 5) { D.hitT = S.o.S.t; D.hitX = a.x; D.hitY = -26; D.hitW = res.won; }
  }
  // a cut piece of thread falls
  function scrap() { var x = V.x, y = V.y - 24, t0 = st.clock, i, l = []; for (i = 0; i < 9; i++) l.push(sin(i * 2.4)); top.push(function (g, ox, fy, t) { var u = t - t0, i, z; if (u > 0.9) return; for (z = 0; z < 2; z++) for (i = 0; i < 18; i++) R.D.rect(g, rnd(x + 14 + u * 46 + (i - 9) * 1.4 - ox) - (z ? 0 : 1), rnd(fy + min(1, y - 30 * u + 130 * u * u + sin(i * 0.7 + u * 14) * 4)) - (z ? 0 : 1), z ? 2 : 4, z ? 2 : 4, z ? RED[i % 5 ? 4 : 3] : U0.INK); }); }
  function anew(f, x, bend) { f.off = true; V.hidden = false; set(V, x); k.play(V, 'stand', 0.1, 0, 0); D.vis = true; D.bend = bend; sfx('clank', 1); }      // the board is put up again
  function near(z, x) { R.Fort.H.near(S, z, x); }
  function to(sec, f) { return (function* () { var u = 0, t0 = R.Engine.time; if (skip) sec *= 0.25; while (u < 1) { yield 0.001; u = min(1, (R.Engine.time - t0) / sec); f(u); } })(); }
  function wait(sec) { return to(sec, function () { if (sc.long && sc.taps) skip = true; }); }
  function set(a, x, y) { a.x = a.px = x; a.y = y || 0; }
  function floor(a, v) { a.y = 0; a.airborne = false; k.puff(a.x - 8, -70, true); k.puff(a.x + 8, 70, true); k.shake(1.5 + 3 * v); k.kick(0, 4 * v); sfx('land', 1 - 0.3 * v); }
  function flung(a, x, h, t) { return (function* () { k.play(a, 'launch', 0.3); a.trail = 0.3; k.hop(a, x, h, t); yield t; a.trail = 0; floor(a, 0.7); k.play(a, 'slam', 0.24, 1, 4); })(); }
  function up(a, t) { k.play(a, 'rise', t || 0.3); }
  // you believed one of the liars: the lie shows itself before the blow comes. IV: its string was never tied to anything. V: that side of him is only painted
  function* lie() {
    var p = res.lied, x, y, u = 0; if (!p) return; near(1.62, B.at(S, p)[0] + 4); k.play(P, 'tell_' + res.k, 0.12, 0, 2); y = B.at(S, p); x = y[0]; y = y[1];
    if (S.o.room === 4) { U.w.cut[U.PULL[p]] = 1; sfx('string', NOTE[p] * 0.5, 1); V.watch.hip = p === 'hip' ? { S: 0, G: 0, F: 0 } : V.watch.hip; if (p === 'foot') V.lie = { S: 0, G: 0, F: 0 }; V.limp = p === 'sword' ? { arm: 1 } : { head: 1 }; k.spark(x, y, 6, -PI / 2, 3, 150, 23, 21); if (p === 'foot') yield* to(0.26, function (u) { V.kick = 0.4 * (1 - u * u); }); else yield 0.26; V.kick = 0; U.w.cut = {}; V.limp = null; }
    else { top.push(function (g, ox, fy) { var w = abs(cos(u * PI * 3)) * 13, i; if (u <= 0 || u >= 1) return; x = B.at(S, p); y = x[1]; x = x[0]; U.rect(g, U.INK, x - ox - w - 1, fy + y - 9, w * 2 + 2, 17); U.rect(g, u * 3 % 2 < 0.5 || u * 3 % 2 > 1.5 ? U.INK : U.B3, x - ox - w, fy + y - 8, w * 2, 15); if (w > 6) for (i = -1; i < 2; i++) U.rect(g, U.INK, x - ox - w, fy + y + i * 5, w * 2, 1); }); sfx('stg_board', 1.5, 0.8); yield* to(0.3, function (v) { u = v; }); }
  }

  // ============ IV
  // In a run. STRIKE: the string of his sword arm is cut, and the arm is dead until somebody ties it again
  Q[4].S = function* () {
    k.cut(V, 'strike', 0.24); k.play(P, 'leap', 0.05); k.lift(P, -20, 0.08); k.go(P, V.x - 36, 0.12, k.eLin); yield 0.08; k.cut(P, 'aerial', 0.06); yield 0.05; U.blade(V.x - 40, -48, V.x + 14, -72, 4, 0.16); U.w.cut[1] = 1; sfx('string', 1.9, 1); k.lift(P, 0, 0.1, k.eIn); hit(V, 0.45, V.x - 10, -36); V.limp = { arm: 1 }; k.play(V, 'sway', 0.3); k.go(V, V.x + 13, 0.25, k.eOut); yield 0.06; k.spark(V.x - 12, -1, 7, -PI / 2, 2, 170, 23, 21); sfx('clank', 0.8); yield 0.32;
    U.w.cut = {}; pull(S, 'sword'); V.limp = null; k.play(V, 'dangle', 0.1, 0, 1); V.y = -7; k.lift(V, 0, 0.14, k.eIn); yield 0.14;
  };
  // FEINT: under his sword, both strings of his legs. He sits in the air
  Q[4].F = function* () {
    var x = V.x; k.cut(V, 'guard', 0.12); P.trail = 0.3; k.play(P, 'slide', 0.16, 0, 2); k.go(P, x - 30, 0.13, k.eLin); yield 0.12; k.cut(P, 'spincut', 0.04); yield 0.04; k.line(x - 34, -10, x + 24, -20, 4, 0.14); U.w.cut[3] = U.w.cut[4] = 1; sfx('string', 0.5, 1); hit(V, 0.45, x, -12); k.play(V, 'undone', 0.3, 0, 1); k.lift(V, -9, 0.08); k.go(V, x + 14, 0.24, k.eOut); yield 0.2; k.lift(V, 0, 0.1, k.eIn); k.play(V, 'kneel', 0.14); yield 0.13; floor(V, 0.3); k.go(P, x - 56, 0.18, k.eIO); yield 0.06;
    U.w.cut = {}; pull(S, 'foot'); pull(S, 'hip', 0.6); k.play(V, 'dangle', 0.1); k.lift(V, -12, 0.07); yield 0.08; k.lift(V, 0, 0.08, k.eIn); yield 0.08;
  };
  // It ends a run. STRIKE: one cut over his head, through all of them. He is a heap of cloth. A spare man falls from the rail and goes on where he stopped
  Y[4].S = function* () {
    var x = V.x, slot = 0, i, n = 0; U.SX.forEach(function (q, j) { if (abs(q - x) < abs(U.SX[slot] - x)) slot = j; });
    back.push(function (g, ox, fy) { if (n) U.heap(g, x - ox, fy + 1); }); near(1.3, x - 24); k.cut(V, 'strike', 0.36); k.play(P, 'low', 0.14, 0, 1); yield 0.13; k.play(P, 'leap', 0.08); k.puff(P.x, 0, true); k.lift(P, -44, 0.13); k.go(P, x - 34, 0.14, k.eLin); sfx('leap', 1.1); yield 0.12; k.cut(P, 'aerial', 0.06); yield 0.06;
    U.blade(x - 46, -56, x + 40, -70, 6, 0.24); for (i = 0; i < 5; i++) U.w.cut[i] = 1; U.bang({ x: x, y: -62, s: 0, n: 0.12 }); hit(V, 1, x, -50); sfx('string', 0.4, 1); sfx('string', 2.1, 0.8); k.pose(V, 'sway', 2); yield 0.1; V.limp = { arm: 1, off: 1, head: 1 }; k.lift(P, 0, 0.2, k.eIn); k.go(P, x - 58, 0.2); P.land = 'crouchland'; yield 0.14; k.play(V, 'sink', 0.16, 0, 3); yield 0.16; floor(V, 0.6); V.limp = null; V.hidden = true; n = 1; yield 0.34;
    U.w.look = 1; sfx('stg_rope', 1.2); yield 0.12; U.w.gone = slot; set(V, U.SX[slot], U.RAIL + 58); V.airborne = true; V.hidden = false; k.play(V, 'undone', 0.3, 0, 1); U.w.none = 1; k.go(V, x + 4, 0.22, k.eIn); k.lift(V, 0, 0.22, k.eIn); sfx('whoosh_s', 0.7); yield 0.22; floor(V, 1); n = 0; k.puff(x, 0, true); k.play(V, 'crouchland', 0.2, 1, 3); U.w.none = 0; U.w.cut = {}; U.w.slack = 9; yield* to(0.16, function (u) { U.w.slack = 9 * (1 - u); }); pull(S, 'hip'); pull(S, 'sword', 0.7); k.play(V, 'dangle', 0.1); k.lift(V, -6, 0.06); yield 0.07; k.lift(V, 0, 0.08); yield 0.16; U.w.look = 0;
  };
  // FEINT: you hang yourself on the string of his foot. The foot goes up, and up, and kicks him in his own face
  Y[4].F = function* () {
    var x = V.x, on = 0; near(1.45, x - 12); k.cut(V, 'guard', 0.14); P.trail = 0.2; k.play(P, 'slide', 0.2, 0, 2); k.go(P, x - 33, 0.16, k.eLin); yield 0.17; k.play(P, 'catch', 0.14, 0, 2); on = 1; U.w.cut[3] = 1; sfx('grab', 1); top.push(function (g, ox, fy) { if (!on) return; var h = P.x + 9 - ox, y = fy + P.y - (on > 1 ? 13 : 30), j = U.Z; U.cord(g, h, y, j.x - 7 - ox, fy + j.y, 0, U.T[4], 1, on > 1 ? 0 : 2); }); back.push(function (g, ox, fy) { if (!on) return; var f = B.at(S, 'foot'); U.cord(g, U.Z.x + 7 - ox, fy + U.Z.y, f[0] - ox, fy + f[1], 0, U.LIT, 1, 1); });
    yield 0.14; on = 2; k.play(P, 'heave', 0.2, 0, 2); k.go(P, x - 40, 0.12); pull(S, 'foot'); sfx('yank', 0.9); k.play(V, 'sway', 0.5, 0, 1); yield* to(0.1, function (u) { V.kick = u * 0.45; }); yield 0.13; yield* to(0.07, function (u) { V.kick = 0.45 + 0.55 * u; }); U.bang({ x: x - 4, y: -52, n: 0.12 }); hit(V, 1, x - 4, -52); yield 0.24; V.trail = 0.2; k.play(V, 'overback', 0.24); k.go(V, x + 17, 0.26, k.eOut); on = 0; yield 0.2; V.kick = 0; k.play(V, 'slam', 0.24, 1, 4); floor(V, 0.9); near(1.3, x - 14); yield 0.3; U.w.cut = {}; k.play(P, 'idle', 0.2); X.PARTS.forEach(function (p) { pull(S, p, 0.4); }); k.play(V, 'dangle', 0.1); V.y = -4; k.lift(V, -12, 0.1); yield 0.13; k.lift(V, 0, 0.12, k.eIn); yield 0.14;
  };
  // He cuts you. STRIKE: the one above loses patience. A puppet has no joints to spare: he fights far too fast
  Z[4].S = function* () {
    var x = P.x, i, c = [['strike', 1], ['slash2', 2], ['aerial', 2], ['thrust', 3], ['spin', 1], ['uppercut', 2], ['bigboot', 2], ['slash2', 3], ['strike', 3], ['aerial', 1]]; yield* lie(); near(1.35, x + 24); k.play(P, 'guard', 0.1, 0, 1); k.play(V, 'dangle', 0.1, 0, 1); U.w.cy = -96; k.go(V, x + 46, 0.1); yield 0.14;
    for (i = 0; i < 10; i++) { k.pose(V, c[i][0], c[i][1]); V.flip = i % 5 !== 4; set(V, x + 38 + [0, 7, -4, 3, 10][i % 5], [0, -9, -16, 0, -5][i % 5]); U.w.cx = V.x + (i & 1 ? 9 : -9); pull(S, X.PARTS[i % 3], 0.5); k.pose(P, ['guard', 'parry', 'hit'][i % 3], i % 2); set(P, x - i * 1.4); k.spark(P.x + 12, -20 - i * 7 % 24, 4, PI, 2, 220, 23, 21); sfx('swing', 1.3 + i * 0.07, 0.5); if (i % 3 === 0) sfx('clang', 1.2 + i * 0.05, 0.4); k.shake(0.8); yield 0.052; }
    V.flip = true; set(V, x + 32); k.pose(V, 'axe', 1); V.y = -14; yield 0.13; k.lift(V, 0, 0.05, k.eIn); k.cut(V, 'strike', 0.04); yield 0.05; st.top = 'r'; U.bang({ x: P.x + 6, y: -26, n: 0.12 }); hit(P, 1); U.w.cx = U.w.cy = undefined; yield 0.08; near(1.2, x + 10); yield* flung(P, max(20, x - 46), 24, 0.36); k.play(V, 'dangle', 0.4); U.w.slack = 7; yield 0.22; U.w.slack = 0; up(P, 0.3); yield 0.24;
  };
  // FEINT: you cut down the one in front of you. He was hanging behind you all the time
  Z[4].F = function* () {
    var x = P.x, h = V.x, slot = 0, n = 0, j; yield* lie(); U.SX.forEach(function (q, i) { if (abs(q - (x - 26)) < abs(U.SX[slot] - (x - 26))) slot = i; }); j = U.SX[slot]; back.push(function (g, ox, fy) { if (n) U.heap(g, h - ox, fy + 1); });
    near(1.25, x + 22); k.play(V, 'dangle', 0.3, 0, 1); V.limp = { arm: 1, off: 1, head: 1 }; k.play(P, 'dash', 0.1); k.go(P, h - 36, 0.14, k.eIn); yield 0.13; k.cut(P, 'slash2', 0.06); yield 0.06; k.line(h - 26, -40, h + 20, -16, 4, 0.14); sfx('cloth', 0.7); V.hidden = true; V.limp = null; n = 1; k.puff(h, 20, true); U.w.none = 1; yield 0.16; k.play(P, 'regard', 0.2, 0, 1); x = P.x; yield 0.14;
    near(1.05, x - 10); U.w.gone = slot; set(V, j, U.RAIL + 58); V.airborne = true; V.hidden = false; V.flip = false; k.play(V, 'dangle', 0.2); U.w.none = 0; sfx('string', 0.62, 1); yield 0.16; P.flip = true; k.play(V, 'bigboot', 0.2, 0, 2); sfx('whoosh_s', 0.7); k.go(V, x - 34, 0.17, k.eIn); k.lift(V, -14, 0.17, k.eIn); yield 0.13; k.pose(P, 'guard', 0); yield 0.04; st.top = 'r'; U.bang({ x: x - 8, y: -28, n: 0.12 }); hit(P, 1); k.kick(16, 0); n = 0; k.puff(h, 0, true); yield 0.06;
    k.play(P, 'flung'); k.hop(P, x + 30, 26, 0.3); k.play(V, 'float', 0.4); k.hop(V, x - 6, 24, 0.4); yield 0.3; floor(P, 0.8); k.play(P, 'slam', 0.24, 1, 4); yield 0.12; k.play(V, 'dangle', 0.2); k.go(V, 124, 0.3, k.eIO); k.lift(V, -58, 0.15, k.eOut); yield 0.15; V.flip = true; k.lift(V, 0, 0.15, k.eIn); P.flip = false; k.go(P, 62, 0.4, k.eIO); up(P, 0.36); yield 0.32;
  };
  // ONCE. You climb what he hangs on, and cut the two ropes that hold everything. The whole rail comes down, one after the other. It is quiet. Then the strings find one of them
  ONE[4] = function* () {
    var x = V.x, i, f = [], fall = 0, r = { y: 0, a: 0, on: true }, t0 = 0, cut = 0; sc.wide = 1; near(1.15, 90); k.play(V, 'tell_S', 0.3, 0, 2); k.play(P, 'low', 0.2, 0, 1); yield* wait(0.24); k.play(P, 'sprint'); k.go(P, x - 24, 0.14, k.eLin); yield* wait(0.14); k.play(P, 'climb', 0.27); k.lift(P, -56, 0.16, k.eOut); k.go(P, x - 6, 0.14); st.top = 'p'; sfx('step', 1.3); k.pose(V, 'sway', 1); yield* wait(0.13); sfx('leap', 0.8); near(1, 90); k.play(P, 'leap', 0.2); k.lift(P, -128, 0.3, k.eOut); k.go(P, x - 30, 0.3); U.w.look = 1; yield* wait(0.28); sfx('silence', 1, 1); k.pose(P, 'aerial', 1); yield* wait(0.26);
    k.cut(P, 'aerial', 0.05); yield 0.05; U.blade(x - 62, -150, x + 60, -168, 9, 0.35); k.line(0, -152, 180, -166, 2, 0.14, 23, 23); sfx('cut_big', 0.7); sfx('string', 0.3, 1); cut = 1; S.o.norail = true; U.w.none = 1; t0 = S.o.S.t; U.bang({ x: x, y: -150, n: 0.13 }); hit(V, 1, x, -48);
    U.SX.forEach(function (q, i) { f.push({ x: q, t: 0.16 + i * 0.075, down: false, r: 0 }); }); back.push(function (g, ox, fy) {
      var t = S.o.S.t - t0, u, q, y, i, d = min(1, t * t * 3.2); U.ink(g, 0, fy + U.RAIL - 2 + d * 134, 180, 3); U.fill(g, U.T[3], 0, fy + U.RAIL - 3 + d * 134, 180, 1); for (i = 0; i < 2; i++) U.cord(g, x - 4 + i * 8 - ox, fy - 420, x - 4 + i * 8 + sin(t * 6 + i) * 10 - ox, fy - 168 - t * 60, 3, U.T[4], 2, 0);
      f.forEach(function (q, i) { u = max(0, t - q.t); y = min(0, U.RAIL + 58 + 420 * u * u); if (y >= 0 && !q.down) { q.down = true; k.puff(q.x, i & 1 ? 40 : -40, true); k.shake(2.4); k.kick(0, 3); sfx('land', 1.2 - i * 0.05, 0.9); sfx('stg_board', 1.1 - i * 0.04, 0.5); } if (q.rise) return; if (q.down) U.heap(g, q.x - ox, fy + 1 + (i & 1) * 5); else { g.save(); g.translate(rnd(q.x - ox), rnd(fy + y - 28)); g.rotate((i & 1 ? 1 : -1) * min(0.6, u * 1.6)); g.drawImage(U.q.doll[0][i % 3].get(0), -15, -28); g.restore(); } });
    }); V.limp = { arm: 1, off: 1, head: 1 }; k.play(V, 'sink', 0.3, 0, 3); yield* wait(0.3); floor(V, 0.5); V.hidden = true; V.limp = null; k.lift(P, 0, 0.42, k.eIn); k.go(P, 58, 0.42); yield* wait(0.42); floor(P, 0.6); k.play(P, 'crouchland', 0.5, 1, 4); yield* wait(0.42); sfx('silence', 1, 1); k.play(P, 'regard', 0.4, 0, 1); yield* wait(0.5);
    U.w.none = 0; U.Z.y = -230; U.Z.x = 120; U.w.slack = 12; U.w.cy = undefined; f.forEach(function (q) { if (abs(q.x - 130) < 4) q.rise = 1; }); set(V, 122); k.play(V, 'sink', 0.1, 3, 3); V.hidden = false; yield* to(0.26, function (u) { U.w.slack = 12 * (1 - u); }); pull(S, 'hip', 1); yield* wait(0.12); k.play(V, 'dangle', 0.4); k.lift(V, -10, 0.1); pull(S, 'sword', 1); yield* wait(0.14); k.lift(V, 0, 0.12, k.eIn); pull(S, 'foot', 1); yield* wait(0.16); f.forEach(function (q) { if (!q.rise) k.puff(q.x, 0, true); });
  };

  // ============ V
  function board(f) { var q = U.card(S, V), x = V.x; V.hidden = true; back.push(function (g, ox, fy) { if (f.off) return; f(g, q, x - ox, fy); }); return q; }
  function part(g, q, x, y, s, c) { g.save(); g.translate(rnd(x), rnd(y)); g.rotate(s.r || 0); g.beginPath(); c.forEach(function (p) { g.lineTo(p[0], p[1]); }); g.closePath(); g.clip(); U.show(g, q, 0, 0, 0, 1, 1); g.restore(); }
  // In a run. GUARD: it hits you like a door hits a wall, and does not stop shaking
  Q[5].G = function* () {
    var x = V.x; k.cut(V, 'strike', 0.12); k.go(V, x - 12, 0.12, k.eIn); k.cut(P, 'parry', 0.03); k.go(P, x - 50, 0.1); yield 0.12; R.Fort.H.clang(S, x - 32, -32, 0.8); hit(V, 0.45, x - 16, -32); V.white = 0; k.pose(V, 'sway', 1); D.bend = 44; D.bv = 0; sfx('stg_board', 0.6); k.go(V, x + 12, 0.2, k.eOut); U.chips(k, x - 14, -30, 7, -0.6, 1.6, 1.4); yield 0.2; sfx('stg_board', 0.9, 0.6); D.bend = -30; yield 0.16; sfx('stg_board', 1.3, 0.4); k.play(V, 'stand', 0.1, 0, 0); yield 0.1;
  };
  // FEINT: your hook takes the board at its edge, and he goes round on his stick. From behind he is laths and nails
  Q[5].F = function* () {
    var x = V.x, w = 0, f, n = 0; k.cut(V, 'guard', 0.12); P.trail = 0.3; k.go(P, x - 31, 0.13, k.eOut); k.cut(P, 'spincut', 0.13); yield 0.13; f = function (g, q, X0, fy) { var z = cos(w); U.stub(g, X0, fy, 12); if (abs(z) < 0.12) { U.rect(g, U.INK, X0 - 4, fy - 58, 7, 54); U.rect(g, U.BONE, X0 - 3, fy - 57, 5, 52); } else U.show(g, q, X0, fy - 1, 0, z, 1, z < 0); }; board(f); D.vis = false; hit(V, 0.45, x, -20); U.chips(k, x, -20, 6, -PI / 2, 2, 1.4); sfx('whoosh_f', 1);
    yield* to(0.44, function (u) { w = PI * 4 * (1 - (1 - u) * (1 - u)); if ((w / PI | 0) > n) { n = w / PI | 0; sfx('clank', 1.5 - n * 0.14, 0.6); } }); anew(f, x, -8); k.go(P, x - 54, 0.12); yield 0.1;
  };
  // the real one, on his way over the seats, in the ragged light of a follow spot. o: { x, y over the floor, s how large }
  function real(o) { back.push(function (g, ox, fy, t) { if (o.off) return; var h = V.hidden, y = V.y; V.hidden = false; V.y = 0; for (var i = -30, w; i < 31; i++) { w = M.sqrt(900 - i * i) + (R.Grit.h(i, 1, t * 12 | 0) - 0.5) * 5; U.rect(g, U.S5, o.x - ox - w, fy - o.y - 27 * o.s + i, w * 2, 1); } g.save(); g.translate(rnd(o.x - ox), rnd(fy - o.y)); g.scale(o.s, o.s); R.Art.live7(g, V, 0, 0, t, 0, 0); g.restore(); V.hidden = h; V.y = y; }); }
  // It ends a run. STRIKE: the board falls into two halves. Behind it he sits, found. He gets up, steps over the seats and puts up a new one
  Y[5].S = function* () {
    var x = V.x, u = 0, f, o = { x: x, y: U.B[1], s: 0.7, off: true }; near(1.35, x - 24); k.cut(V, 'strike', 0.4); k.play(P, 'low', 0.12, 0, 1); yield 0.12; k.play(P, 'leap', 0.1); k.lift(P, -46, 0.14); k.go(P, x - 31, 0.18, k.eLin); sfx('leap', 1); yield 0.15; k.cut(P, 'strike', 0.07); k.lift(P, 0, 0.08, k.eIn); yield 0.07; k.line(x + 1, -86, x, 4, 7, 0.24);
    f = function (g, q, X0, fy) { part(g, q, X0 - u * 22, fy, { r: -u * u * 1.45 }, [[-65, -110], [0, -110], [0, 20], [-65, 20]]); part(g, q, X0 + u * 22, fy, { r: u * u * 1.45 }, [[0, -110], [65, -110], [65, 20], [0, 20]]); U.stub(g, X0, fy, 8); }; board(f); real(o); D.vis = false; D.r = 1; D.x = x; D.duck = 0; D.look = 0; hit(V, 1, x, -34); U.chips(k, x, -40, 18, -PI / 2, 3, 2.2); sfx('stg_board', 0.6); sfx('guard_break', 0.8); yield* to(0.26, function (v) { u = v * 0.5; }); D.turn = x; near(1.05, x - 20); k.go(P, x - 54, 0.3, k.eIO); yield* to(0.2, function (v) { u = 0.5 + v * 0.5; }); k.shake(2.5); sfx('land', 1.1); sfx('silence', 1, 0.7); yield 0.24;
    D.real = true; D.empty = true; o.off = false; k.play(V, 'leap', 0.2); sfx('step', 0.8); yield* to(0.15, function (v) { o.y = lerp(U.B[1], U.B[0] + 26, v) + sin(v * PI) * 12; o.s = 0.7 + 0.14 * v; }); sfx('step', 1.1); D.arms = { r: 0, x: x }; k.play(V, 'aerial', 0.3, 0, 2); yield* to(0.22, function (v) { o.y = lerp(U.B[0] + 26, 0, v * v) + sin(v * PI) * 22; o.s = 0.84 + 0.16 * v; o.x = x + 3 * v; }); D.arms = null; f.off = true; o.off = true; V.hidden = false; set(V, x + 3); floor(V, 0.5); k.play(V, 'crouchland', 0.3, 1, 4); yield 0.24;
    D.real = false; D.empty = false; D.vis = true; D.turn = null; D.duck = 1; D.r = 1; D.x = 103; k.play(V, 'stand', 0.1, 0, 0); D.bend = -26; sfx('clank', 0.9); sfx('stg_board', 1.1); k.shake(1.5); yield 0.18;
  };
  // GUARD: he folds over your shield like the card he is, and the whole house wants a picture of it
  Y[5].G = function* () {
    var x = V.x - 8, a = 0, f; near(1.45, x - 12); k.play(P, 'guard', 0.12, 0, 1); k.cut(V, 'strike', 0.15); k.go(V, x, 0.15, k.eIn); yield 0.15; k.play(P, 'parry', 0.2, 0, 1); R.Fort.H.clang(S, x - 24, -32, 1); hit(V, 0.95, x - 14, -32); D.bend = 30; yield 0.14;
    f = function (g, q, X0, fy) { var c = cos(a), s = sin(a), y = -27; U.stub(g, X0, fy, 10); part(g, q, X0, fy, {}, [[-65, y], [65, y], [65, 20], [-65, 20]]); g.save(); g.translate(rnd(X0 + s * 5), rnd(fy + y)); g.beginPath(); if (c > 0) g.rect(-65, -90, 130, 90); else g.rect(-65, 0, 130, 70); g.clip(); g.scale(1, abs(c) < 0.06 ? 0.06 : c); U.show(g, q, 0, -y, 0, 1, 1, c < 0); g.restore(); U.rect(g, U.INK, X0 - 14, fy + y - 1, 28, 2); };
    board(f); D.vis = false; sfx('crack', 0.9); near(1.25, x - 14); yield* to(0.2, function (u) { a = 2.75 * u * u; }); sfx('stg_board', 0.7); k.shake(2); D.turn = x; D.shot = 1; yield* to(0.16, function (u) { a = 2.75 - 0.3 * sin(u * PI); }); D.shot = 0; yield 0.12; D.shot = 1; sfx('tick', 1.6); k.play(P, 'regard', 0.3, 0, 1); yield 0.1; D.shot = 0; yield 0.18; D.shot = 1; sfx('tick', 1.4); yield 0.08; D.shot = 0; yield 0.14; sfx('whoosh_f', 1.2); yield* to(0.09, function (u) { a = 2.75 * (1 - u); }); anew(f, x, 34); D.bv = 0; sfx('stg_board', 1); yield 0.3;
  };
  // FEINT: you are not in front of him any more. You go round behind the scenery and kick it over, on its face, towards the one who looks
  Y[5].F = function* () {
    var x = V.x, u = 0, f; near(1.4, x - 18); k.cut(V, 'guard', 0.16); k.play(P, 'slide', 0.24, 0, 2); st.top = 'r'; k.go(P, x + 4, 0.24, k.eLin); sfx('dash', 1); yield 0.2; P.hidden = true; yield 0.13; k.play(V, 'regard', 0.2, 0, 1); yield 0.16; P.hidden = false; set(P, x + 3); st.top = 'p';
    f = function (g, q, X0, fy) { U.stub(g, X0, fy, 7); }; board(f); D.vis = false; var q = U.card(S, V); top.push(function (g, ox, fy) { if (f.off) return; var s = cos(u * PI / 2); g.save(); g.translate(rnd(x - ox), rnd(fy + 4 + u * 5)); g.scale(1 + 0.25 * u, u < 1 ? max(0.12, s) : 0.12); U.show(g, q, 0, 0, 0, 1, 1); g.restore(); }); k.pose(P, 'bigboot', 2); hit(V, 0.95, x, -30); yield 0.1; near(1.2, x - 14); sfx('string', 0.4, 0.6); yield* to(0.36, function (v) { u = v * v * v; }); u = 1; sfx('slam', 0.6); sfx('stg_board', 0.5); k.shake(5); k.kick(0, 8); k.puff(x - 26, -110, true); k.puff(x + 26, 110, true); k.puff(x, 0, true); U.chips(k, x, -3, 12, -PI / 2, 3, 1.4); k.play(P, 'claim', 0.3, 0, 1); D.jump = true; sfx('applause', 1, 0.7); yield 0.46;
    D.jump = false; k.play(P, 'flip', 0.3, 1, 5); k.hop(P, x - 54, 20, 0.3); yield 0.2; yield* to(0.16, function (v) { u = 1 - v * v; }); anew(f, x, -30); yield 0.16;
  };
  // He cuts you. STRIKE: your sword stands in a board. The seat behind it is empty. He comes over the rows, and over you
  Z[5].S = function* () {
    var x = P.x, b = V.x, f, o = { x: b, y: U.B[1], s: 0.7, off: true }; yield* lie(); near(1.3, x + 26); D.r = 1; D.x = b + 4; D.duck = 0; k.play(P, 'dash', 0.1); k.go(P, b - 42, 0.12, k.eIn); yield 0.1; k.cut(P, 'strike', 0.07); yield 0.07; R.Fort.H.clang(S, b - 14, -30, 0.5); U.chips(k, b - 12, -30, 8, PI + 0.5, 1.5, 1.4); sfx('stg_board', 0.8); x = b - 42; f = function (g, q, X0, fy) { U.stub(g, X0, fy, 10); U.show(g, q, X0, fy, 0, 1, 1); }; board(f); real(o); yield 0.14; near(1.05, b - 26);
    D.empty = true; D.real = true; o.off = false; D.turn = b; D.arms = { r: 0, x: b }; k.play(V, 'leap', 0.2); sfx('step', 0.8); k.play(P, 'heave', 0.3, 0, 1); yield* to(0.16, function (u) { o.y = lerp(U.B[1], U.B[0] + 28, u) + sin(u * PI) * 14; o.s = 0.7 + 0.16 * u; }); sfx('leap', 0.8); k.pose(V, 'aerial', 1); yield* to(0.2, function (u) { o.y = lerp(U.B[0] + 28, 74, u) + sin(u * PI) * 20; o.x = lerp(b, x + 26, u); o.s = 0.86 + 0.14 * u; }); D.arms = null; k.play(P, 'regard', 0.1, 0, 1); yield 0.12; o.off = true; V.hidden = false; set(V, x + 26, -74); k.cut(V, 'strike', 0.08); k.lift(V, 0, 0.09, k.eIn); yield 0.09; V.y = 0;
    st.top = 'r'; k.line(x + 22, -78, x - 6, 0, 7, 0.2); hit(P, 1); yield 0.06; near(1.15, x + 20); yield* flung(P, max(22, x - 34), 18, 0.3); k.play(V, 'stand', 0.3, 0, 0); D.shot = 1; yield 0.1; D.shot = 0; yield 0.12; up(P, 0.36); k.play(V, 'kickoff', 0.2, 0, 3); k.hop(V, b, 18, 0.26); yield 0.26; D.real = D.empty = false; D.turn = null; anew(f, b, -18); D.clap = 1; yield 0.14;
  };
  // GUARD: he puts his foot down, and at the other end of the plank is your chin
  Z[5].G = function* () {
    var x = P.x, a = 0, m = x + 30, b = V.x; yield* lie(); near(1.4, x + 24); k.cut(P, 'strike', 0.4); k.play(V, 'tell_S', 0.16, 0, 2); k.go(V, x + 52, 0.14); yield 0.18; V.y = 0; k.lift(V, -20, 0.1); k.play(V, 'press', 0.2, 0, 1); yield 0.14;
    back.push(function (g, ox, fy) { if (!a) return; U.rect(g, U.INK, x - 9 - ox, fy, 66, 12); }); top.push(function (g, ox, fy) { if (!a) return; var c = cos(a), s = sin(a), i, z; for (z = 0; z < 2; z++) for (i = -33; i <= 30; i++) U.rect(g, z ? (i === -33 || i % 13 === 0 ? U.S4 : U.BONE) : U.INK, m + i * c - ox - (z ? 0 : 1), fy + 4 + i * s - (z ? 2 : 3), z ? 2 : 4, z ? 4 : 7); });
    k.lift(V, 0, 0.06, k.eIn); yield 0.06; sfx('slam', 0.8); sfx('stg_board', 0.6); k.shake(2); yield* to(0.05, function (u) { a = 0.3 + 0.75 * u; }); st.top = 'r'; hit(P, 1, x + 6, -30); U.chips(k, x + 4, -30, 14, -PI / 2, 1.6, 2.4); yield 0.05; near(1.02, x + 20); k.play(P, 'launch', 0.3); P.trail = 0.3; k.hop(P, x - 14, 66, 0.56); k.play(V, 'regard', 0.5, 0, 1); D.turn = x; yield 0.3; yield* to(0.2, function (u) { a = 1.05 * (1 - u * u); }); a = 0; sfx('stg_board', 1); P.trail = 0; yield 0.07; floor(P, 1); k.play(P, 'slam', 0.24, 1, 4); D.turn = null; D.clap = 1.2; near(1.25, x + 24); yield 0.26; up(P, 0.28); k.go(V, b, 0.2, k.eIO); yield 0.24;
  };
  // FEINT: he has walked out of his own outline. You fence with the hole
  Z[5].F = function* () {
    var x = P.x, b = V.x, f; yield* lie(); near(1.35, x + 26); k.play(V, 'thrust', 0.2, 0, 1); yield 0.1; f = function (g, q, X0, fy) { U.stub(g, X0, fy, 10); hole(g, q, X0, fy); }; f.q = null; board(f); k.play(P, 'dash', 0.1); k.go(P, b - 40, 0.12, k.eIn); sfx('cloth', 1.2); yield 0.1; k.cut(P, 'thrust', 0.07); yield 0.09; k.line(b - 30, -30, b + 34, -30, 3, 0.2); sfx('whoosh_s', 1.3); D.turn = b - 70; yield 0.24; x = P.x; k.play(P, 'regard', 0.2, 0, 1); yield 0.1; near(1.3, x);
    D.real = true; V.hidden = false; V.flip = false; set(V, x - 40, 0); st.top = 'r'; k.pose(V, 'tell_F', 2); yield 0.2; k.cut(V, 'slash2', 0.07); k.go(V, x - 33, 0.07, k.eIn); yield 0.07; hit(P, 1, x, -14); k.kick(12, 0); yield 0.06; k.play(P, 'flip', 0.36, 1, 5); k.hop(P, x + 8, 20, 0.34); yield 0.34; floor(P, 0.8); k.play(P, 'slam', 0.24, 1, 4); near(1.15, 90); k.play(V, 'leap', 0.2); k.hop(V, b, 40, 0.36); sfx('leap', 1); yield 0.36; V.flip = true; D.real = false; D.turn = null; anew(f, b, 20); D.clap = 1; k.go(P, 62, 0.36, k.eIO); up(P, 0.32); yield 0.26;
  };
  var HO = null;
  function hole(g, q, x, y) { var c, e, i; if (!HO || HO.of !== q) { c = document.createElement('canvas'); c.width = c.height = 260; e = c.getContext('2d'); for (i = 0; i < 8; i++) e.drawImage(q.b, rnd(cos(i * PI / 4) * 3), rnd(sin(i * PI / 4) * 3)); e.globalCompositeOperation = 'source-in'; e.fillStyle = R.Pal.hex[U.BONE]; e.fillRect(0, 0, 260, 260); e.globalCompositeOperation = 'source-over'; e.globalCompositeOperation = 'destination-out'; e.drawImage(q.c, 0, 0); HO = { of: q, c: c }; } g.save(); g.imageSmoothingEnabled = false; g.drawImage(HO.c, rnd(x) - 65, rnd(y) - 105, 130, 130); g.restore(); }

  // ONCE. The picture goes away from you, and it was a picture: on the phone of somebody in the seats, and on the next one, and on all of them. Up there, small, the two of you run at each other. Then it goes white in every hand
  var FILM = { c: null, g: null, hood: null };
  function hoods() { if (FILM.hood) return FILM.hood; var c = document.createElement('canvas'), g, x, y, a, s, w; c.width = 64; c.height = 60; g = c.getContext('2d'); for (y = 0; y < 60; y++) { w = y < 26 ? M.sqrt(max(0, 1 - (y - 26) * (y - 26) / 676)) * 15 : 15 + min(17, (y - 26) * 1.6); for (x = 0; x < 64; x++) { a = abs(x - 32); s = R.Grit.kit.st(x, y); if (a > w) continue; g.fillStyle = R.Pal.hex[a > w - 1.6 && s > 0.35 ? U.S4 : s > 0.93 ? U.S3 : U.INK]; g.fillRect(x, y, 1, 1); } } FILM.hood = c; return c; }
  function filmed(q) {
    return function (g) {
      var H = R.Engine.H, c = FILM.c, h = 190, y0 = rnd(lerp(sc.floors[0], sc.floors[1], sc.wideK) - 158), z = q.z, i, j, x, y, w, hh, cx, cy, hd, tp = 16; if (z > 0.995) return; if (!c) { c = FILM.c = document.createElement('canvas'); c.width = 180; FILM.g = c.getContext('2d'); } if (c.height !== h) c.height = h;
      FILM.g.setTransform(1, 0, 0, 1, 0, 0); FILM.g.imageSmoothingEnabled = false; FILM.g.fillRect(0, 0, 180, h); if (R.Engine.under) R.Engine.under(FILM.g, 0, -y0, 1); FILM.g.drawImage(g.canvas, 0, y0, 180, h, 0, 0, 180, h); if (q.white) { FILM.g.fillStyle = R.Pal.hex[U.WHITE]; FILM.g.fillRect(0, 0, 180, h); }
      U.rect(g, U.INK, 0, tp, 180, H); g.imageSmoothingEnabled = false; hd = hoods(); w = 180 * z; hh = h * z; cx = 90 + q.x * z; cy = H * 0.4 + q.y * z;
      for (j = -4; j <= 4; j++) for (i = -4; i <= 4; i++) {
        x = cx + (i + (j & 1 ? 0.5 : 0)) * 250 * z; y = cy + j * 330 * z; if (x < -w || x > 180 + w || y < -hh || y > H + hh * 0.8) continue; if (!(i === 0 && j === 0) && R.Grit.h(i, j, 5) > 0.9) continue;
        U.rect(g, U.S4, x - w / 2 - 3, y - hh / 2 - 3, w + 6, hh + 6); U.rect(g, U.INK, x - w / 2 - 2, y - hh / 2 - 2, w + 4, hh + 4); g.drawImage(c, 0, 0, 180, h, rnd(x - w / 2), rnd(y - hh / 2), rnd(w), rnd(hh)); g.drawImage(hd, 0, 0, 64, 60, rnd(x - 118 * z), rnd(y + hh / 2 - 6 * z), rnd(236 * z), rnd(220 * z)); U.rect(g, U.INK, x - w / 2 - 9 * z, y + hh / 2 - 30 * z, 14 * z, 60 * z); U.rect(g, U.INK, x + w / 2 - 5 * z, y + hh / 2 - 30 * z, 14 * z, 60 * z);
      }
    };
  }
  ONE[5] = function* () {
    var x = V.x, q = { z: 1, x: 0, y: 0, white: 0 }, u = 0, f, z0; sc.wide = 1; near(1.3, 90); k.play(V, 'tell_S', 0.4, 0, 2); k.play(P, 'tell_S', 0.3, 0, 2); k.go(P, 46, 0.3, k.eIO); k.go(V, 128, 0.3, k.eIO); D.turn = 90; sfx('silence', 1, 1); yield* wait(0.28); D.turn = null; near(1.1, 90); sc.over = filmed(q); sfx('tick', 1.6); sfx('whoosh_s', 0.5, 0.7);
    yield* to(0.55, function (v) { v = v * v * (3 - 2 * v); q.z = M.exp(lerp(0, M.log(0.42), v)); }); sfx('tick', 1.8); yield* wait(0.2); sfx('whoosh_s', 0.4, 0.8); z0 = q.z; yield* to(0.6, function (v) { v = v * v * (3 - 2 * v); q.z = M.exp(lerp(M.log(z0), M.log(0.135), v)); }); yield* wait(0.18);
    k.play(P, 'sprint'); k.go(P, 58, 0.26, k.eLin); k.play(V, 'stalk'); k.go(V, 104, 0.4, k.eIn); sfx('step', 1.3, 0.5); yield* wait(0.24); k.play(P, 'leap', 0.1); k.lift(P, -44, 0.12); k.go(P, 73, 0.16, k.eLin); yield* wait(0.1); x = 104; k.halt(V); set(V, x); k.cut(P, 'strike', 0.06); k.lift(P, 0, 0.07, k.eIn); yield 0.07; q.white = 1; f = function (g, c, X0, fy) { part(g, c, X0 - u * 24, fy, { r: -u * u * 1.45 }, [[-65, -110], [0, -110], [0, 20], [-65, 20]]); part(g, c, X0 + u * 24, fy, { r: u * u * 1.45 }, [[0, -110], [65, -110], [65, 20], [0, 20]]); U.stub(g, X0, fy, 8); }; board(f); D.vis = false; D.r = 1; D.x = x; D.duck = 0; hit(V, 1, x, -34); sfx('screen_cut', 0.8); sfx('stg_board', 0.5);
    yield 0.1; q.white = 0; U.chips(k, x, -36, 22, -PI / 2, 3, 2.4); yield* to(0.22, function (v) { u = 0.45 * v; }); near(1.2, 92); q.x = q.y = 0; sfx('whoosh_f', 0.5, 0.9); yield* to(0.26, function (v) { v = v * v; q.z = M.exp(lerp(M.log(0.135), 0, v)); u = 0.45 + 0.25 * v; }); sc.over = null; yield* to(0.16, function (v) { u = 0.7 + 0.3 * v; }); sfx('land', 0.8); k.shake(4); D.shot = 1; D.stand = 1; D.turn = x; sfx('applause', 1, 0.8); k.play(P, 'claim', 0.3, 0, 1); yield* wait(0.3); D.shot = 0; D.jump = true; yield* wait(0.26);
    D.jump = false; D.stand = 0; D.duck = 1; D.turn = null; f.off = true; V.hidden = false; V.sink = true; set(V, 120, 62); k.play(V, 'stand', 0.1, 0, 0); D.vis = true; k.lift(V, 0, 0.26, k.eOut); sfx('string', 0.6); sfx('clank', 0.7); yield* wait(0.28); V.sink = false; V.y = 0; D.bend = -14;
  };

  // ------------ which one comes. New and old ones in turn; the great moment for the cut that wins the room, or the first deep one when half his thread is gone
  function phrase(T, kind) { var f = T[S.o.room][kind], n = S.o.told2 = S.o.told2 || {}, i = S.o.room + (T === Y ? 'y' : 'z') + kind; n[i] = (n[i] || 0) + 1; return n[i] % 2 && !(S.o.norail && f && f.rail) ? f : null; }
  function* older(f) { var over = sc.over; S.o.pull = null; sc.over = function (g, s) { if (over) over(g, s); if (!s.eyes) R.Sign.draw(g, s); }; try { yield* f(S, sc, res); } finally { sc.over = over; S.o.c4 = null; } }
  function hook(name, pick) { var old = LF[name]; LF[name] = function* (q, s, r) { if (!mine(q.o) || !r.real) { yield* old(q, s, r); return; } use(q, s, r); var f = pick(r); if (f) yield* play(f); else yield* older(old); }; }
  Y[4].S.rail = Z[4].F.rail = true;      // these two take a man from the rail
  hook('quick', function (r) { return Q[S.o.room][r.k]; });
  hook('yours', function (r) {
    var g = S.o.great = S.o.great || {}, n = S.o.room, q = R.Save.data.seen, one = !g[n] && (r.over || r.cut > 1 && sc.F.cuts * 2 <= sc.F.all); 
    if (one) { g[n] = 1; return function* () { sc.long = !!q['lw_one' + n]; q['lw_one' + n] = true; sc.taps = 0; try { yield* ONE[n](); } finally { sc.long = false; } }; } return phrase(Y, r.k);
  });
  hook('his', function (r) { return phrase(Z, r.real); });
  LF.rooms2 = { Q: Q, Y: Y, Z: Z, ONE: ONE, play: function* (T, kind, q, s, r) { use(q, s, r); yield* play(T === 'ONE' ? ONE[q.o.room] : LF.rooms2[T][q.o.room][kind]); } };      // for films
})(globalThis.RIVAL = globalThis.RIVAL || {});
