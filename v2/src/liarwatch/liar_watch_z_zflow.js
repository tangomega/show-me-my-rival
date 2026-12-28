// SHOW ME MY RIVAL 2.0 - the Liar read from his body: what lies between the blows. Loaded after all the others: it wraps their hooks and tells no phrase of its own but for LF.more below.
//   A RUN is one movement (link): nobody goes back to his place between its blows. Your cut throws him, and out of the stagger, the roll, the spin he is already striking, from another height, another distance or the other side of you.
//      Where the two change sides the picture turns with them: S.flow.m, the whole stage is drawn the other way round. In the world he always stands to the right of you, so every phrase of every room holds as it was written.
//   A CONTACT is held (struck): he who is hit is one bright shape bent round the blow, the longer the deeper the cut; then he is thrown, and the ground keeps a mark.
//   SCARS stay (torn): with every third of a room's thread he loses something, and it is gone to the end of the fight.
//   HE IS SOMEBODY (mood): believe him, and he shows you what he thinks of it. Cold in the beginning, at the end of a room out of breath.
//   THE EYE goes in slowly while you hunt for the red, tilts, and lets go when the run is over.
//   THE WAYS from room to room: the winning phrase ends where he lies (until), and from there the next room begins. A tap makes it run.
(function (R) {
  'use strict';
  var LF = R.LiarFlow, X = R.LiarWatch, L = R.Liar7, B = X && X.body, W = R.Watch, M = Math, PI = M.PI; if (!LF || !L) return;
  var sfx = LF.sfx, P7 = R.Pal.R7, INK = P7.night[0], BONE = P7.bone[5], DUN = P7.bone[3], E, S, sc, k, P, V, st, fl, HIS = { S: 'strike', G: 'guard', F: 'feint' };
  function cl(v, a, b) { return v < a ? a : v > b ? b : v; } function lerp(a, b, u) { return a + (b - a) * u; } function rnd() { return M.random(); }
  function use() { sc = R.Scenes.lwatch; S = sc.stage; k = S.kit; P = S.P; V = S.V; st = S.st; fl = S.flow; E = R.Engine; }

  // ------------------------------------------------------------------ the picture turned round. fl.m: it is; fl.u: 0..1 on its way, it turns like a card
  function mirror(q) { return q.flow && (q.flow.m || q.flow.u) ? q.flow : null; }
  function dress(q) {
    var d = q.draw, x = q.st.screenX, ex = q.exchange; if (q.flow) return; q.flow = { m: false, u: 0, n: 0, last: '' };
    q.draw = function (g) { var f = mirror(q), z; if (!f) return d.call(q, g); z = (f.m ? -1 : 1) * (f.u ? M.max(0.02, M.abs(M.cos(f.u * PI))) : 1); g.save(); g.translate(90, 0); g.scale(z, 1); g.translate(-90, 0); try { d.call(q, g); } finally { g.restore(); } if (f.u) { z = 90 * M.abs(z); R.D.rect(g, M.round(90 - z) - 1, 0, 2, R.Engine.H, BONE); R.D.rect(g, M.round(90 + z) - 1, 0, 2, R.Engine.H, BONE); } };
    q.st.screenX = function (a) { var v = x.call(q.st, a); return q.flow.m ? 180 - v : v; };
    q.exchange = function* () { q.flow.plain = true; yield* ex.apply(q, arguments); };      // an old phrase of the stage: it must be told to its end
  }
  // both change sides in the world, and the picture is turned: nobody has moved on the screen
  function over() {
    var c = k.cam, z = 2 * S.mid; [P, V].forEach(function (a) { k.halt(a); a.x = a.px = z - a.x; a.flip = !a.flip; }); c.foc = z - c.foc; if (c.hold !== null) c.hold = z - c.hold; c.kx = -c.kx; c.look = -c.look; c.roll = -c.roll; fl.m = !fl.m;
  }
  function* card(sec) { var t0 = E.time, u = 0; sfx('curtain', 1.5, 0.6); while (u < 1) { yield 0.001; u = M.min(1, (E.time - t0) / sec); if (u >= 0.5 && !fl.h) { fl.h = true; fl.m = !fl.m; } fl.u = u < 1 ? u : 0; } fl.h = false; }
  function straight() { if (fl) { fl.m = fl.h = false; fl.u = 0; } }

  // ------------------------------------------------------------------ from one blow of a run to the next. g: how far apart they end, x: around which place, t: how long. Whoever is on his way when it ends is still on his way when he strikes
  function end(x, g, late) { P.y = 0; k.play(V, 'rk_watch'); k.go(V, x + g / 2, late || 0.2, k.eOut); if (P.clip !== 'idle') k.play(P, 'idle', 0); k.go(P, x - g / 2, late || 0.2, k.eOut); LF.D.look(1.5, x + 13); }
  function scrape(x, d, n) { k.spark(x, -1, n || 9, d > 0 ? -0.5 : PI + 0.5, 0.7, 210, 23, 21); k.puff(x, d * 50, true); mark(x, 26, d); }
  var LINK = {
    // he goes over backwards, over his shoulder, and is on his knee with the sword already up. You are after him
    roll: function* (x, t) { k.halt(V); V.y = 0; k.play(V, 'tumble', t); k.go(V, x + 34, t, k.eOut); k.play(P, 'dash', 0.06); k.go(P, x - 28, t, k.eIO); P.trail = 0.2; sfx('land', 1.1, 0.6); k.puff(V.x, 50, true); yield t * 0.8; end(x, 64); },
    // his hand on the ground, sparks, and out of it he flies at you: the first thing he says he says in the air
    spring: function* (x, t) { k.halt(V); V.y = 0; k.play(V, 'skid'); k.go(V, x + 62, t * 0.55, k.eOut); k.play(P, 'stalk'); k.go(P, x - 26, t, k.eLin); scrape(V.x + 8, -1); sfx('stone', 1.5, 0.5); yield t * 0.5; k.play(V, 'leap', 0.08); sfx('leap', 0.8, 0.8); yield 0.06; k.play(V, 'rk_watch'); k.hop(V, x + 30, 26, t * 0.5 + 0.16); LF.D.look(1.35, x + 14); yield t * 0.3; P.x > x - 26 || k.play(P, 'idle', 0); },
    // your cut turns him, and he lets it: once round himself and in under your arm. You give way
    spin: function* (x, t) { x -= 10; k.halt(V); V.y = 0; k.play(V, 'spin', t); V.trail = 0.3; k.go(V, x + 28, t, k.eIn); k.play(P, 'skid'); k.go(P, x - 32, t, k.eOut); P.skid = t; sfx('whoosh_f', 0.9, 0.8); yield t * 0.9; V.trail = 0; end(x, 61); },
    // blade on blade, his mask at your ear, and he shoves you off
    lock: function* (x, t) { var m = (P.x + V.x) / 2; k.halt(V); V.y = 0; k.play(V, 'dash', 0.05); k.go(V, m + 17, t * 0.3, k.eIn); k.go(P, m - 17, t * 0.3, k.eIn); LF.D.look(1.75, m + 9); yield t * 0.3; k.play(P, 'lock'); k.play(V, 'lock'); k.spark(m, -36, 14, -PI / 2, 2.6, 240, 23, 22); k.shake(2.5); k.hold(0.04); sfx('clash', 1.1); yield t * 0.35; sfx('shove', 1, 0.8); k.play(P, 'skid'); k.go(P, x - 40, t * 0.5, k.eOut); P.skid = 0.2; k.go(V, x + 30, t * 0.5, k.eOut); scrape(P.x, 1, 5); yield t * 0.3; end(x, 72); },
    // over your head. You turn under him, and the room turns with you
    vault: function* (x, t) { var p = P.x, y = V.y; k.halt(V); V.y = y; k.play(V, 'flip', t); k.hop(V, p - 34, 62, t); V.trail = 0.2; k.play(P, 'low', 0.1, 0, 1); k.cam.zf = 1.2; k.cam.hold = p - 4; sfx('leap', 1.1, 0.9); yield t * 0.55; P.flip = true; k.play(P, 'guard', 0.1, 0, 1); yield t * 0.42; V.trail = 0; V.y = 0; over(); k.puff(V.x, 30, true); sfx('land', 1.2, 0.6); end(2 * S.mid - x, 64, 0.12); },
    // on his back, between your feet, and up behind you
    under: function* (x, t) { var p = P.x; k.halt(V); V.y = 0; k.play(V, 'slide', t, 0, 2); k.go(V, p - 36, t, k.eIO); k.play(P, 'flip', t); k.hop(P, p + 4, 34, t); k.cam.zf = 1.3; k.cam.hold = p; sfx('dash', 0.8, 0.8); scrape(V.x, -1, 6); yield t * 0.6; P.flip = true; k.puff(p, -60, true); yield t * 0.38; P.y = 0; over(); end(2 * S.mid - x, 63, 0.14); },
    // the whole picture is turned over like a card, and he comes from there
    card: function* (x, t) { k.halt(V); V.y = 0; k.play(V, 'spincut', t); k.go(V, x + 34, t, k.eIO); k.play(P, 'parry', 0.1); k.go(P, x - 30, t, k.eIO); yield* card(t * 0.9); end(x, 64, 0.1); }
  };
  var FREE = ['roll', 'spring', 'spin', 'lock'], CROSS = ['vault', 'under', 'card'];
  function crossing(b) { var i = sc.i; return i < 5 && !b.gun && sc.F.turn > 2; }      // VI: his fingers and your buttons are where they are
  function* link(b) {
    var n = fl.n, t = [0.32, 0.27, 0.23][M.min(2, n - 1)], can = crossing(b), l, w, x, c = (P.x + V.x) / 2; B.still(V); P.land = V.land = ''; P.hidden = V.hidden = false; P.trail = 0; S.o.shade = 0; S.o.aim = 0;
    if (P.x > V.x) {      // the phrase has left you behind him: that is a side as good as the other
      if (can) { over(); x = (P.x + V.x) / 2; k.play(V, 'spin', 0.16); if (V.y) k.lift(V, 0, 0.12, k.eIn); V.flip = true; P.flip = false; yield 0.13; end(cl(x, S.mid - 16, S.mid + 16), 64); fl.last = 'turned'; return; }
      k.play(P, 'flip', 0.24); k.hop(P, V.x - 56, 44, 0.24); yield 0.25; P.flip = false;
    }
    l = can && (n > 1 || fl.free > 1) && fl.free > 0 ? CROSS : FREE; l = l.filter(function (q) { return q !== fl.last && q !== fl.cross; }); w = l[M.floor(rnd() * l.length)]; if (V.y < -8 && l !== CROSS) w = fl.last === 'roll' ? 'spin' : 'roll';
    if (l === CROSS) { fl.cross = w; fl.free = 0; } else fl.free = (fl.free || 0) + 1; fl.last = w;
    x = S.mid + cl(c - S.mid, -9, 9) + { roll: 1, spring: 1, lock: -0.6, spin: -1, vault: 0, under: 0, card: 0 }[w] * (6 + 5 * n); P.flip = false; V.flip = true; yield* LINK[w](x, t);
  }
  // LF.D.stand: the way to where a blow begins
  function stands(D) {
    var old = D.stand; D.stand = function* (t, far, near) {
      var b = sc && sc.b; use(); sc.way = false; if (sc.fast) { sc.fast = 0; st.pace = 0; k.ts(1); }
      if (b && !b.yours && fl.b !== b && F0(b)) { fl.b = b; if (!b.gun && (!b.first || sc.F.turn && !b.round && !fl.m)) { fl.n = b.flow || 1; if (P.down || /slam|tumble|flung|rise|death/.test(P.clip)) { k.halt(P); P.y = 0; P.down = false; k.play(P, 'flip', 0.2); k.hop(P, cl(P.x, S.mid - 50, S.mid + 10), 14, 0.2); yield 0.2; k.halt(P); P.y = 0; } b.led = b.first; yield* link(b); if (fl.last !== 'spring' && V.y < -2) { k.halt(V); V.y = 0; V.airborne = false; } return; } if (fl.m) { k.halt(P); k.halt(V); V.y = P.y = 0; yield* card(0.2); } if (P.x > V.x) { P.x = P.px = V.x - 60; } }
      yield* old.call(D, b && b.first && !sc.F.turn && M.abs(V.x - P.x - 63) < 14 ? 0.08 : t, far, near);
    };
  }
  function F0(b) { return sc.F && sc.F.now === b; }      // the blow that is about to come, not the one that is shown again
  // the later in a run the quicker, and the first of a room does not keep you waiting
  var begin = X.begin; X.begin = function (F, d) {
    if (F.now || !fl || X.STAGES[F.i].red === 'yours') return begin(F, d); var s = F.slow, n = F.run ? (F.nth || 0) + 1 : 0, b; if (F.guns === undefined) F.guns = sc.guns || 0; F.slow = s * [1.04, 0.99, 0.94, 0.9][M.min(3, n)]; try { b = begin(F, d); } finally { F.slow = s; } F.nth = b.flow = n; sc.guns = F.guns;
    if (F.i && !F.turn) b.rest = M.min(b.rest, 0.4); else if (b.first && !b.path && !b.cards && F.cuts * 3 <= F.all) b.rest *= 0.7; return b;
  };

  // ------------------------------------------------------------------ the contact. bent: { at, k, u, d }: round which blow, how deep
  function curl(a, body) {
    var D = R.Rig7.BODY[body], old; if (D.bent) return; D.bent = true; old = D.live; D.live = function (p, s, a) {
      var q = a.bent, u, x, y; if (old) old.call(this, p, s, a); if (!q) return; u = E.time - q.at; if (u < 0 || u > 0.24) { a.bent = null; return; } u = q.u * (u < 0.05 ? 1 : 1 - (u - 0.05) / 0.19); x = u * (D.scale ? D.scale[0] : 1); y = u * (D.scale ? D.scale[1] : 1);
      if (q.k === 'S') { p[0] -= 7 * x; p[1] -= 3 * y; p[2] += 6 * x; p[3] -= 9 * y; p[20] -= 42 * u; p[11] += 10 * x; p[12] -= 6 * y; p[16] += 11 * x; p[17] -= 4 * y; p[6] += 3 * y; }
      else if (q.k === 'G') { p[0] += 4 * x; p[2] -= 10 * x; p[3] -= 2 * y; p[20] += 46 * u; p[11] -= 12 * x; p[12] += 14 * y; p[16] -= 6 * x; p[17] += 12 * y; p[5] += 5 * x; p[6] += 6 * y; }
      else { p[1] -= 4 * y; p[2] -= 8 * x; p[3] -= 5 * y; p[20] += 22 * u; p[5] += 11 * x; p[6] += 12 * y; p[7] += 8 * x; p[8] += 6 * y; p[12] += 9 * y; p[17] += 11 * y; p[16] -= 5 * x; }
    };
  }
  var LIGHT = { 1: 1, 2: 1, 7: 1 };
  function struck(res) {
    var a = res.won === 'p' ? V : res.won === 'r' ? P : null, big, z; if (S.o.jam) { z = S.o.jam; S.o.jam = null; z(); } if (!a || sc.i === 6) return; big = res.won === 'r' ? 0.8 : res.over ? 1.3 : res.run > 0 ? res.cut > 1 ? 0.75 : 0.5 : res.cut > 1 ? 1.1 : 0.85;
    curl(a, a.who); a.bent = { at: E.time, k: res.won === 'p' ? res.k || 'S' : res.real || 'S', u: 0.6 + 0.5 * big }; a.flash = E.time; a.tint = a === V ? LIGHT[S.o.room] ? INK : BONE : BONE; k.hold(0.035 + 0.055 * big); k.cam.roll += (a === V ? 1 : -1) * 3 * big; z = a.x; mark(z + (a === V ? 8 : -8), 18 + 26 * big, a === V ? 1 : -1);
    if (a === V) torn(); if (res.run === 0 && a === V) fl.wide = E.time;
  }
  // a gash in the ground, for as long as the room stands
  function mark(x, w, d) { var l = S.o.marks = S.o.marks || []; l.push({ x: x, w: w, d: d, s: M.floor(rnd() * 99) }); if (l.length > 16) l.shift(); }
  Object.keys(L.rooms).forEach(function (n) {
    var r = L.rooms[n], f = r.floor; if (!f || +n === 6 || +n === 7) return; r.floor = function (p) { f.call(this, p); if (p.o.thread && p.o.holes) p.o.holes.forEach(function (h) { if (h.n === +n) h.f(p); }); if (!p.o.thread || !p.o.marks || p.o.room !== +n) return; var c = LIGHT[n] && +n !== 1 ? p.m[1] : p.m[4]; p.o.marks.forEach(function (q) { var i, h, y; for (i = 0; i < q.w; i += 2) { h = R.Grit.h(i, q.s, 71); if (h < 0.22) continue; y = p.fy + 5 + (i * 0.22 + h * 3) * (q.s & 1 ? 1 : 0.5); R.D.rect(p.g, M.round(q.x - p.cx + q.d * (i - q.w * 0.3)), M.round(y), 3, h > 0.7 && i > 3 && i < q.w * 0.7 ? 2 : 1, c); } }); };
  });

  // ------------------------------------------------------------------ what he has lost. n: how many of these; it is drawn into his body, so every picture of him has it
  function level() { var F = sc.view, u = 1 - F.cuts / F.all; return M.min(12, sc.i * 2 + (u >= 0.66 ? 2 : u >= 0.33 ? 1 : 0)); }
  function torn() { if (sc.i > 5) return; var n = level(); if (n <= fl.scars) return; fl.scars = n; fl.new = E.time; sfx('cloth', 0.7, 1); if (n === 2 || n === 6 || n === 10) { sfx('guard_break', 1.6, 0.9); k.burst('shard', V.x - 4, -46, 7, -0.6, 2, 0.9); } else k.burst('dust', V.x, -30, 8, -0.6, 2, 1.2); }
  function scars(C, K, n) {
    var D = C.d(), I = C.ix, w = C.W, h = K.head, t = E.time, f = E.time - fl.new < 0.5 && (E.time * 16 & 1), a, s, x, y, i;
    function dot(x, y, c, z, only) { var X = M.round(C.X0 + x * D), Y = M.round(C.Y0 - y * D), r = M.max(1, M.round(z * D)), i, j, o; for (j = 0; j < r; j++) for (i = 0; i < r; i++) { o = (Y + j - (r >> 1)) * w + X + i - (r >> 1); if (o < 0 || o >= I.length || only && !I[o]) continue; I[o] = c; } if (!only) C.grow(M.max(1, X - r), M.max(1, Y - r), M.min(w - 2, X + r), M.min(C.H - 2, Y + r)); }
    function ln(x0, y0, x1, y1, c, z, only) { var i, m = M.ceil(M.max(M.abs(x1 - x0), M.abs(y1 - y0)) * D); for (i = 0; i <= m; i++) dot(lerp(x0, x1, i / m), lerp(y0, y1, i / m), c, z, only); }
    function on(u, v) { return [K.hip[0] + (K.neck[0] - K.hip[0]) * v + K.F[0] * u, K.hip[1] + (K.neck[1] - K.hip[1]) * v + K.F[1] * u]; }      // u to his front, v up along his back
    function slit(u0, v0, u1, v1, z) { var p = on(u0, v0), q = on(u1, v1); ln(p[0], p[1], q[0], q[1], BONE, z + 0.8, true); ln(p[0], p[1], q[0], q[1], INK, z * 0.45, true); }
    function thread(p, l, d, s) { var i, x, y, z; for (z = 0; z < 2; z++) for (i = 0; i <= l; i += 0.4) { x = p[0] - i * (0.45 + d); y = M.max(0.8, p[1] - i * i * 0.05 * (1 - d) - i * 0.4 + M.sin(i * 0.6 - t * 7 + s) * M.min(1.8, i * 0.2)); dot(x, y, z ? i % 4 < 0.6 ? DUN : BONE : INK, z ? 1 : 2.3); } }
    function sleeve(e, m) { var i; ln(e[0], e[1], m[0], m[1], INK, 4.2); ln(e[0], e[1], m[0], m[1], BONE, 2.4); for (i = 0.25; i < 0.9; i += 0.26) dot(lerp(e[0], m[0], i), lerp(e[1], m[1], i), DUN, 1.1); for (i = -1; i < 2; i++) ln(e[0], e[1], lerp(e[0], m[0], 0.18) + i * 2.4, lerp(e[1], m[1], 0.18) - 2.4, INK, 1.3); }
    function face(u, v) { var a = K.r * PI / 180, s = M.sin(a), c = M.cos(a); return [h[0] + u * c - v * s, h[1] + u * s + v * c]; }
    function crack(l) { for (var i = 1; i < l.length; i++) { x = face(l[i - 1][0], l[i - 1][1]); y = face(l[i][0], l[i][1]); ln(x[0], x[1], y[0], y[1], INK, 0.9, true); } }
    if (n > 0) slit(-3, 0.95, 6, 0.42, 1.3); if (n > 2) sleeve(K.el, K.hand); if (n > 3) thread(on(-5, 0.35), 15, 0.1, 0); if (n > 4) for (i = 0; i < 3; i++) slit(-5 + i, 0.24 - i * 0.2, 1 + i * 2, 0.12 - i * 0.2, 0.9); if (n > 6) thread(on(-4, 0.9), 22, 0.1, 2); if (n > 7) for (i = 0; i < 3; i++) dot(lerp(K.knF[0], K.ftF[0], 0.1 + i * 0.16), lerp(K.knF[1], K.ftF[1], 0.1 + i * 0.16), i & 1 ? DUN : BONE, 3.4); if (n > 8) sleeve(K.elF, K.handF); if (n > 10) thread(on(0, 0.2), 20, 0.4, 4); if (n > 11) { slit(-5, 0.5, 6, 0.9, 1.2); thread(on(4, 0.85), 14, 0.5, 5); }
    if (n > 1) crack([[1, 6], [2.4, 3.4], [1, 1.2], [3, -1.4]]); if (n > 5) { crack([[-3, 5], [-0.6, 2], [-2.4, -2], [-1, -5]]); x = face(4, 4.6); dot(x[0], x[1], INK, 2.6, true); }
    if (n > 9) for (i = 0; i < 9; i++) for (s = 0; s < 9; s++) if (s - i > 1.4 && s + i < 13) { x = face(0.6 + s * 0.6, -0.6 + (8 - i) * 0.8); a = i === 4 && s > 5; dot(x[0], x[1], a ? BONE : INK, 0.9, true); }      // a quarter of the mask is gone. There is an eye behind it, and nothing round it
    if (f) for (i = 0; i < 4; i++) { x = on(-3 + i * 3, 0.95 - i * 0.18); dot(x[0], x[1], BONE, 2.6, true); }
  }
  function skinned() {      // always the last to touch him: the stage of room V saws him out of a board after the others
    var s = R.Rig7.skin, me; if (!s || s.torn) return; me = R.Rig7.skin = function (C, body, K) { s.call(this, C, body, K); if (R.Rig7.skin === me && E && E.sceneName === 'lwatch' && fl && fl.scars && sc.i < 6 && body === R.Rig7.BODY[V.who]) scars(C, K, fl.scars); }; me.torn = true; me.saw = s.saw;
  }

  // ------------------------------------------------------------------ what he thinks of you. Only while he stands off, and never when there is something to watch
  function mood(res) { fl.mood = res.won === 'r' && res.k ? 'lied' : res.won === 'p' && (rnd() < 0.4 || E.time - fl.new < 3) ? 'hurt' : ''; fl.moods = (fl.moods || 0) + 1; }
  function acts(b) {
    var u = 1 - sc.F.cuts / sc.F.all, wild = u > 0.66, t = sc.t, n = fl.moods; V.watch.stir = wild ? 0.2 : u > 0.33 ? 0.1 : 0.06;
    if (!b.first || b.path || b.cards || b.gun || sc.i > 5 || !fl.mood) { if (t >= 0 && fl.cocked) { V.cock = 0; fl.cocked = 0; } return; }
    if (t < -0.36 && fl.did !== b) { fl.did = b; fl.cocked = 1; if (fl.mood === 'hurt') { k.play(V, 'lf_look', 0.5, 0, 1); return; } if (wild) { k.play(V, n & 1 ? 'claim' : 'lf_clap'); sfx('tick', 1.6, 0.6); return; } k.play(V, ['lf_me', 'lb_hand', 'lf_bow', 'lf_up'][n % 4], 0.45, 0, n % 4 === 2 ? 1 : 1); sfx('tick', 0.7, 0.5); }
    else if (t >= -0.3 && fl.did === b && V.clip !== 'rk_watch') { k.play(V, 'rk_watch'); fl.mood = ''; } if (wild && t < 0) V.cock = 9 * M.sin(E.time * 31);
  }
  function eye(b) {
    var c = k.cam, t = sc.t, u; if (fl.wide && E.time - fl.wide < 0.42) { c.zf = 1.02; c.hold = null; } else fl.wide = 0; if (!sc.open || b.yours || sc.press) return;
    u = cl(t / b.swing, 0, 1); c.zf = lerp(1.44, 1.66, u * u * (3 - 2 * u)); c.hold = lerp((P.x + V.x) / 2 + 2, V.x - 14, 0.5 * u); if (t < b.swing) c.roll = (b.n & 1 ? 1 : -1) * 2.6 * u; else c.zf = 1.34;      // it leans in, and leans over, and is thrown back when he strikes
  }

  // ------------------------------------------------------------------ a phrase told as far as it is needed. stop(): now is enough. What the bodies are doing they go on doing
  function* until(gen, stop) {
    var r = gen.next(), a, i; while (!r.done) {
      if (stop()) { a = [P, V].map(function (a) { return Object.assign({}, a); }); r = gen.return(); while (!r.done) { yield r.value; r = gen.next(); } for (i = 0; i < 2; i++) { var q = a[i], z = i ? V : P, w = z.watch, l = z.lie; Object.assign(z, q); z.watch = w; z.lie = l; z.hidden = z.sink = false; z.tint = 0; } return true; }
      yield r.value; r = gen.next();
    }
    return false;
  }
  function heard(res) { var h = res.health; if (res.flow) return; res.flow = true; res.health = function () { if (res.done) return; h(); try { use(); fl.hit = E.time; struck(res); mood(res); } catch (e) { console.error('the liar, a contact: ' + (e && e.stack || e)); } }; }
  function wrap(name, f) { var old = LF[name]; LF[name] = function* (S, sc_, res) { use(); if (res && res.health) heard(res); fl.hit = 0; fl.plain = false; yield* f(old, S, sc_, res); }; }
  function* inRun(f, res) { k.halt(P); k.halt(V); P.y = V.y = 0; P.trail = 0; try { yield* f(res); } finally { res.health(); sc.mark = null; V.trail = 0; } }
  // where a phrase is over: whoever was thrown is getting up, and that is already the beginning of the next blow
  var LIES = /slam|tumble|death|launch|flung|sink|gutted|stagger|skid/, UP = /rise|stand|getup|idle/;
  function rising(a) { var lay = false; return function () { if (!fl.hit || a.hidden || a.sink || E.time - fl.hit < 0.25) return false; if (LIES.test(a.clip) && a.y > -2) lay = true; return lay && UP.test(a.clip) && a.y > -2; }; }
  function* paced(v, gen) { st.pace = v; k.ts(1); try { yield* gen; } finally { st.pace = sc.fast ? 4 : 0; k.ts(1); } }
  wrap('quick', function* (old, S, sc, res) { if (sc.i === 5) return yield* old(S, sc, res); var g = res.k === 'G' && sc.i < 5 ? guards('gq') : 0, f = g & 1 ? inRun(GUARDS[(g >> 1) % 3], res) : old(S, sc, res); yield* until(f, function () { return fl.hit && !fl.plain && E.time - fl.hit > (V.hidden ? 9 : 0.19); }); });
  wrap('yours', function* (old0, S, sc, res) {
    var g = res.k === 'G' && sc.i < 5 ? guards('gy') : 0, old = g & 1 ? function (S, sc, res) { return toss(res); } : old0; if (sc.i > 5) return yield* res.over ? old(S, sc, res) : paced(1.2, old(S, sc, res)); if (!res.over) return yield* paced(1.15, until(old(S, sc, res), rising(V))); sc.way = true; sc.taps = 0; sc.z1 = 0; var down = false, lie = /slam|tumble|death|launch|flung|sink|gutted/; fl.fell = false;
    yield* until(old(S, sc, res), function () {
      var t = E.time - fl.hit; if (!fl.hit) return false; if (sc.i > 2 && sc.i < 5 && t > 0.75 && (V.hidden || V.sink) && P.y > -1 && !P.hidden && t > 0.75 + (S.fx && S.fx.hook ? 0.25 : 0)) { fl.fell = 'gone'; return true; } if (V.hidden || P.hidden) return false;      // IV, V: there is always another one of him. Nobody waits for him here: he comes in the way
      if (lie.test(V.clip) && V.y > -2 && t > 0.3) down = true; if (down && !fl.plain && /rise|stand|getup|stagger|idle|dangle/.test(V.clip)) { fl.fell = true; return true; } return false;
    }); if (down && fl.plain && fl.fell !== 'gone') fl.fell = false;
  });
  wrap('his', function* (old, S, sc, res) { if (sc.i > 5 || res.over) return yield* old(S, sc, res); yield* paced(1.25, until(old(S, sc, res), rising(P))); });
  ['aside', 'shot', 'still'].forEach(function (n) { wrap(n, function* (old, S, sc, res) { yield* old(S, sc, res); }); });

  // ------------------------------------------------------------------ his strike on your Guard, wherever it is: beside the one that each room has of its own, so that no two of them in a row look the same
  function cutIn(res, y, v) { S.st.top = 'p'; res.health(); k.kick(5 * v, 2); k.shake(2 + 4 * v); k.spark(V.x - 5, y, 12 + 8 * v | 0, -0.3, 1.5, 280, 23, 21); k.blood(V.x, y, 5 + res.cut * 2, -0.35); sfx('hit', 1.05 - 0.4 * v); var m = B.piece(V.x, y, 1); if (sc.eyes) sc.mark = m; else S.fx.front.push(m); }
  function* caught(his, lead) { k.cut(V, his, lead); k.go(V, P.x + 32, lead, k.eIn); k.play(P, 'guard', 0.06, 0, 1); yield lead; k.halt(V); k.cut(P, 'parry', 0); k.spark(P.x + 15, -34, 12, -PI / 2, 2.6, 240, 23, 22); sfx('clash', 1.2); k.shake(2); k.hold(0.03); LF.D.look(1.5, (P.x + V.x) / 2); }
  var GUARDS = [
    // under his arm, and over your shoulder: he lands behind you
    function* (res) { var x = P.x; yield* caught('strike', 0.12); k.play(P, 'graspwrist', 0.1, 1, 2); k.go(P, V.x - 14, 0.08); yield 0.08; cutIn(res, -30, 0.6); k.play(P, 'heave', 0.2, 0, 2); k.play(V, 'flung', 0.2); V.trail = 0.3; k.hop(V, x - 28, 44, 0.3); k.cam.hold = x; k.cam.zf = 1.15; sfx('whoosh_f', 0.7); yield 0.2; P.flip = true; yield 0.1; V.trail = 0; k.play(V, 'slam', 0.2, 1, 3); k.puff(V.x, 50, true); sfx('land', 0.8); mark(V.x, 20, -1); yield 0.06; },
    // the knob of your sword under his chin: he goes straight up
    function* (res) { yield* caught('axe', 0.12); k.cut(P, 'pommel', 0.08); k.go(P, V.x - 24, 0.07, k.eIn); yield 0.08; cutIn(res, -46, 0.7); k.play(V, 'bentback', 0.2); k.hop(V, V.x + 16, 34, 0.32); k.kick(0, -7); yield 0.24; },
    // blade against blade, and your boot
    function* (res) { yield* caught('slash2', 0.11); k.play(P, 'lock'); k.play(V, 'lock'); yield 0.07; k.cut(P, 'knee', 0.06); k.go(P, V.x - 20, 0.06); yield 0.06; cutIn(res, -22, 0.5); k.play(V, 'gutted', 0.1, 0, 2); yield 0.05; k.cut(P, 'bigboot', 0.05); yield 0.06; sfx('kick', 0.8); k.shake(4); k.play(V, 'skid'); k.go(V, V.x + 44, 0.26, k.eOut); V.skid = 0.26; mark(V.x + 26, 34, 1); yield 0.14; }
  ];
  // the end of a run: three blows, each nearer and from another height, and the third you do not give back. Up he goes, out of the picture; you look up; and he comes down where you did not look
  function* toss(res) {
    LF.off(); try { yield* L.play(S, function* () {
      var x, i, l = ['strike', 'spincut', 'axe']; P.flip = false; V.flip = true; for (i = 0; i < 3; i++) { k.cut(V, l[i], 0.12 - i * 0.015); k.go(V, P.x + 34 - i * 4, 0.1, k.eIn); if (i === 1) k.hop(V, P.x + 30, 16, 0.12); yield 0.1; k.cut(P, ['parry', 'guard', 'parry'][i], 0); k.spark(P.x + 15, -24 - i * 9, 9 + 3 * i, -PI / 2, 2.6, 240, 23, 22); sfx('clash', 0.9 + i * 0.2); k.shake(1.5 + i); k.go(P, P.x - 5, 0.07); LF.D.look(1.3 + i * 0.12, P.x + 14); if (i < 2) { k.go(V, V.x + 9, 0.07, k.eOut); yield 0.09; } }
      k.halt(V); k.play(P, 'lock'); k.play(V, 'lock'); k.hold(0.06); LF.D.look(1.6, P.x + 14); yield 0.16; k.play(P, 'uppercut', 0.12); yield 0.09; x = V.x; cutIn(res, -36, 1); k.play(V, 'launch', 0.3); V.trail = 0.4; k.cam.zf = 1; k.cam.hold = S.mid; V.airborne = true; k.go(V, x + 14, 0.3); k.lift(V, -330, 0.3, k.eLin); sfx('whoosh_f', 1.2); yield 0.34;
      V.trail = 0; k.play(P, 'lf_up' in R.Rig7.EXTRA ? 'lf_up' : 'regard', 0.2, 0, 1); sfx('silence', 1, 0.6); yield 0.3; P.flip = false; V.x = V.px = P.x + 62; k.play(V, 'flung'); V.y = -260; k.lift(V, 0, 0.2, k.eIn); yield 0.2; V.airborne = false; V.y = 0; k.play(V, 'slam', 0.3, 1, 3); k.shake(6); k.kick(0, 9); k.puff(V.x - 8, -80, true); k.puff(V.x + 8, 80, true); sfx('land', 0.5); sfx('stone', 0.8, 0.7); mark(V.x - 12, 44, 1); mark(V.x + 8, 40, -1); yield 0.34;
      if (!res.over) { k.play(V, 'rise', 0.3); yield 0.26; }
    }, true); } finally { res.health(); [P, V].forEach(function (a) { k.halt(a); a.y = 0; a.airborne = a.hidden = a.sink = false; a.trail = 0; }); k.ts(1); LF.on(); }
  }
  function guards(n) { fl[n] = (fl[n] === undefined ? rnd() * 2 | 0 : fl[n] + 1); return fl[n]; }

  // ------------------------------------------------------------------ from room to room. What each of the ways is made of, for their own files (L.rooms[n].enter, src/rooms/liar_b to _e.js): he never stops fighting while the set is changed
  // he is on his feet again, from wherever he lay: over his own shoulder
  function* up(x, sec) { use(); sec = sec || 0.24; k.halt(V); if (V.gone) { V.gone = false; V.y = 0; V.x = V.px = 196; V.hidden = V.sink = false; V.flip = true; P.flip = false; k.play(P, 'stalk'); k.go(P, x - 34, sec, k.eOut); k.play(V, 'sprint'); k.go(V, x + 34, sec, k.eLin); sfx('dash', 1, 0.7); yield sec; return; }
    V.hidden = V.sink = false; P.flip = false; V.flip = true; k.play(P, 'stalk'); k.go(P, x - 34, sec, k.eOut); k.play(V, 'flip', sec); k.hop(V, x + 34, 24, sec); sfx('leap', 1, 0.6); yield sec; V.y = 0; k.puff(V.x, 30, true); }
  // he strikes, and your blade is there. No shape, no thread: this one is not read. at(): the moment they meet
  function* meet(his, lead, mine, push, at) {
    use(); k.halt(P); k.halt(V); P.flip = false; V.flip = true; k.cut(V, his, lead); k.go(V, P.x + 30, lead, k.eIn); if (V.y) k.lift(V, 0, lead, k.eIn); k.cut(P, mine, lead * 0.9); sfx('swing', 0.8, 0.7); yield lead; var x = (P.x + V.x) / 2; k.spark(x, -34, 16, -PI / 2, 2.8, 250, 23, 22); k.hold(0.05); k.shake(3); sfx('clash', 0.8 + rnd() * 0.4); if (at) at(x);
    if (!push) return; yield 0.05; k.play(P, 'skid'); P.skid = 0.2; k.go(P, P.x - push * 0.5, 0.2, k.eOut); k.go(V, V.x + push * 0.5, 0.2, k.eOut); yield 0.12;
  }
  var won = LF.won; LF.won = function* (S, sc, res) {
    use(); var n = sc.i + 2, r = L.rooms[n]; if (sc.i > 5 || !r || !r.enter) return yield* won(S, sc, res); LF.off(); sc.way = true; if (fl.m) yield* card(0.2);
    yield* L.play(S, function* () {
      V.gone = fl.fell === 'gone'; if (V.gone) { V.hidden = true; V.sink = false; V.y = 0; V.x = V.px = 150; k.halt(P); P.y = 0; } if (P.x > V.x) { k.go(P, V.x - 60, 0.2); P.flip = false; } if (!fl.fell) { k.play(V, 'death', 0.4); sfx('land', 0.6); k.go(V, cl(V.x, 100, 130), 0.3, k.eOut); yield 0.4; } k.play(P, 'stand', 0.2); yield 0.15; fl.fell = false; yield* r.enter(S);
    }, true);
    if (S.o.room !== n) L.go(S, n); S.o.marks = null; [P, V].forEach(function (a) { a.free = a.hidden = a.sink = a.airborne = a.gone = false; a.trail = a.tint = 0; if (a.y > 0) a.y = 0; }); k.ts(1); k.dark(0); k.black(0); k.cam.hold = null; k.cam.fast = 6; fl.last = fl.mood = ''; fl.free = 0;
  };

  // ------------------------------------------------------------------ the scene
  var scene = R.Scenes.lwatch, enter = scene.enter, update = scene.update;
  scene.enter = function (o) { var r = enter.call(scene, o); use(); dress(S); use(); straight(); fl.n = 0; fl.last = fl.cross = fl.mood = ''; fl.b = fl.did = null; fl.new = -9; fl.wide = 0; scene.way = false; scene.fast = 0; scene.guns = sc.i > 1 && R.Save.data.seen.lw_gun ? 1 : 0; st.pace = 0; S.o.marks = null; fl.scars = sc.i < 6 ? level() : 0; stands(LF.D); skinned(); return r; };
  scene.update = function (dt) {
    use(); skinned(); if (sc.way && sc.taps && !sc.fast && !sc.open) sc.fast = 1; if (sc.fast) { st.pace = 4; E.timeScale = 4; } [P, V].forEach(function (a) { if (a.flash !== undefined && E.time - a.flash > 0.035) { a.tint = 0; a.flash = undefined; } });
    if (sc.eyes && sc.b) try { if (!sc.b.yours) acts(sc.b); eye(sc.b); } catch (e) { console.error('the liar, between two blows: ' + (e && e.stack || e)); } return update.call(scene, dt);
  };
  LF.flow = { straight: function () { use(); straight(); }, card: card, over: over, LINK: LINK, link: link, mark: mark, use: use, up: up, meet: meet };
})(globalThis.RIVAL = globalThis.RIVAL || {});
