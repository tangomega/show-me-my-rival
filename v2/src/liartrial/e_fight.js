// The fight of the trial. E.go('ltrial', { lesson, at: 'great' | 'tear' | 'seen' | 'end' for films, done(r) })
(function (R) {
  'use strict';
  var T = R.Trial, W = R.Watch, Q, M = Math, U, E, sc, k, P, V, S, D, NONE = { S: 0, G: 0, F: 0 }, GAP = 56, HIS = { S: 'strike', G: 'guard', F: 'feint' }, NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, sfx = T.sfx, buzz = T.buzz, clamp = T.clamp;
  function music(n, v) { try { R.Audio.music(n, v || 0.7); } catch (e) { /* silent */ } }
  function dir() { return V.x >= P.x ? 1 : -1; }
  function ang(d, a) { return d > 0 ? a : M.PI - a; }
  function look(z, x, f) { var c = S.st.cam; c.zf = z; c.hold = x; c.fast = f || 7; sc.follow = false; }
  function face() { var d = dir(); P.flip = d < 0; V.flip = d > 0; }
  function still(a) { a = a || V; a.watch.hip = NONE; a.watch.sword = NONE; }
  function show(a, b, t) { var q = W.at(b, t); a.watch.hip = q.hip; a.watch.sword = q.sword; a.watch.amp = b.amp; }
  function health() { sc.view = { p: M.max(0, sc.F.p), r: M.max(0, sc.F.r) }; }
  function say(s, sec) { sc.line = s; sc.lineT = sec || 1.4; }
  function flat(a) { k.halt(a); a.y = 0; a.airborne = false; a.land = ''; a.trail = 0; a.skid = 0; }

  function* stand(t) {      // back to where a blow can begin; whoever lies gets up on the way
    var d = dir(), m = clamp((P.x + V.x) / 2, 128, 232), g = GAP / 2; flat(P); flat(V); face(); still(); S.mid += (m - S.mid) * 0.3;
    if (V.clip === 'slam' || V.clip === 'tumble') { k.play(V, 'rise', 0.34); yield 0.3; } if (P.clip === 'slam' || P.clip === 'tumble') { k.play(P, 'rise', 0.34); yield 0.3; }
    k.play(P, 'walk'); k.go(P, m - d * g, t, k.eIO); k.play(V, 'walk'); k.go(V, m + d * g, t, k.eIO); look(1.6, m + d * 4); yield t + 0.02; k.play(P, 'idle', 0); k.play(V, 'rk_watch');
  }

  // ------------------------------------------------------------------ a real blow. Weight goes into somebody, blood and dust come out
  function contact(L, d, v, dmg, y) {
    y = y || -28; L.white = 40; L.hurt = 0.2; k.hold(0.07 + 0.08 * v); k.shake(2.5 + 4.5 * v); k.kick(d * (4 + 5 * v), 2); k.punch(0.1 + 0.16 * v); k.spark(L.x - d * 5, y, 5 + 7 * v | 0, ang(d, -0.3), 1.3, 240, 23, 21); if (dmg) k.blood(L.x, y, 3 + dmg * 2, ang(d, -0.35));
    sfx('h_fist', 1 - 0.15 * v, 0.7 + 0.3 * v); if (v > 0.8) { sfx('deathblow', 0.85, 0.6); if (E.real - sc.flash > 0.5) { sc.flash = E.real; k.impact(1, 1, L === V ? 10 : 19, 18); } } buzz(L === V ? [16] : [45]);
  }
  function slamdown(L, d, dx, v) { return function* () { k.play(L, 'launch', 0.18); k.hop(L, L.x + d * dx, 9, 0.24); yield 0.24; flat(L); k.play(L, 'slam', 0.22); k.go(L, L.x + d * 16, 0.3, k.eOut); T.foot(S, L.x, v, true); sfx('h_slam', 1, 0.9); }; }
  function* yours(r) {
    var d = dir(), a = r.k, deep = r.dmg >= 4; sc.follow = true; S.st.top = 'p'; face();
    if (a === 'G') {      // his blow dies on your blade; then your head, and your boot
      k.play(V, 'strike'); k.cut(V, 'strike', 0.12); k.go(V, P.x + d * 30, 0.12, k.eIn); k.cut(P, 'parry', 0.02); yield 0.12; k.halt(V); sfx('clang', 0.8, 0.9); sfx('clash_g', 0.8, 0.7); k.spark((P.x + V.x) / 2, -34, 9, -M.PI / 2, 2, 220, 23, 22); k.hold(0.07); k.shake(2.5); k.kick(-d * 2, 0); yield 0.09;
      k.cut(P, 'm_butt', 0.1); k.go(P, V.x - d * 17, 0.1, k.eIn); yield 0.1; if (!deep) { health(); sc.mark(r); } contact(V, d, deep ? 0.6 : 0.75, r.dmg, -38); k.play(V, 'caught', 0.2); k.go(V, V.x + d * 9, 0.16, k.eOut); yield 0.17;
      if (deep) { k.cut(P, 'bigboot', 0.13); yield 0.13; health(); sc.mark(r); contact(V, d, 1, r.dmg, -24); T.foot(S, P.x, 0.5, true); k.play(V, 'skid'); k.go(V, V.x + d * 58, 0.42, k.eOut); V.skid = 0.4; yield 0.5; } else { k.play(V, 'stagger', 0.4); k.go(V, V.x + d * 26, 0.34, k.eOut); yield 0.4; }
    } else if (a === 'F') {      // under his guard, his leg goes; he comes down with all he weighs
      k.play(V, 'guard'); k.cut(V, 'guard', 0.12); k.cut(P, 'hw_sweep', 0.17); k.go(P, V.x - d * 26, 0.15, k.eOut); yield 0.17; health(); sc.mark(r); contact(V, d, deep ? 0.8 : 0.6, r.dmg, -8); yield* slamdown(V, d, deep ? 8 : 4, deep ? 1 : 0.6)();
      if (deep) { k.play(P, 'm_heel', 0.3); k.go(P, V.x - d * 14, 0.18, k.eIO); yield 0.2; k.cut(P, 'axe', 0.12); yield 0.12; contact(V, d, 0.7, 0, -8); T.foot(S, V.x, 0.7, true); yield 0.3; } else yield 0.3;
    } else {      // he reaches past you: your blade is already on its way down
      k.play(V, 'feint'); k.cut(V, 'feint', 0.2); k.go(V, P.x + d * 34, 0.14, k.eOut); k.cut(P, 'strike', 0.15); k.go(P, P.x + d * 4, 0.14, k.eIn); yield 0.15; k.halt(V); health(); sc.mark(r); contact(V, d, deep ? 1 : 0.6, r.dmg, -32); T.foot(S, P.x + d * 8, deep ? 0.7 : 0.4, true); sfx('cut_big', 0.9, 0.8);
      if (deep) { k.play(V, 'bentback', 0.2); yield 0.2; k.cut(P, 'hw_shove', 0.12); k.go(P, V.x - d * 18, 0.11, k.eIn); yield 0.12; contact(V, d, 0.7, 0, -28); yield* slamdown(V, d, 26, 0.8)(); yield 0.2; } else { k.play(V, 'stagger', 0.4); k.go(V, V.x + d * 30, 0.34, k.eOut); yield 0.42; }
    }
  }
  function* aside(r) { var d = dir(); k.cut(P, r.k === 'F' ? 'feint' : 'parry', 0.04); yield 0.05; k.spark((P.x + V.x) / 2, -34, 8, -M.PI / 2, 2.4, 240, 23, 22); k.hold(0.05); k.shake(2); sfx('clash_g', 1, 0.7); k.go(P, P.x - d * 12, 0.24, k.eOut); P.skid = 0.24; if (r.dmg) health(); say(r.dmg ? 'TOO LATE AGAIN: IT GRAZES YOU' : 'TOO LATE TO CUT HIM'); yield 0.34; }
  function* clash(r) { var d = dir(), m; k.cut(V, HIS[r.real], 0.12); k.cut(P, HIS[r.k], 0.12); k.go(P, V.x - d * 38, 0.12, k.eOut); yield 0.12; k.play(P, 'lock'); k.play(V, 'lock'); m = (P.x + V.x) / 2; k.spark(m, -36, 14, -M.PI / 2, 3, 240, 23, 22); k.hold(0.07); k.shake(4); sfx('clash', 0.85); look(1.9, m); yield 0.2; k.cut(V, 'm_butt', 0.1); yield 0.1; health(); contact(P, -d, 0.5, 1, -34); k.play(P, 'stagger', 0.3); k.go(P, P.x - d * 24, 0.3, k.eOut); yield 0.36; }
  function* his(r) {
    var d = dir(), a = r.real, lead = r.when === 'blow' ? clamp(r.b.hit - r.t, 0.04, 0.12) : 0.13; S.st.top = 'r'; sc.follow = true; if (r.k) k.cut(P, HIS[r.k], 0.2); if (r.when !== 'blow') k.cut(V, HIS[a], lead); k.go(V, P.x + d * 32, lead, k.eIn); yield lead; k.halt(V);
    if (a === 'S') { contact(P, -d, 0.75, r.dmg, -32); k.play(P, 'bentback', 0.18); yield 0.14; k.cut(V, 'bigboot', 0.13); yield 0.13; health(); sc.mark(r); contact(P, -d, 0.9, 1, -22); T.foot(S, V.x, 0.6, true); k.play(P, 'skid'); k.go(P, P.x - d * 48, 0.4, k.eOut); P.skid = 0.4; yield 0.5; }
    else if (a === 'G') { sfx('clang', 0.7, 0.9); k.shake(3); yield 0.07; k.cut(V, 'm_butt', 0.1); k.go(V, P.x + d * 16, 0.1, k.eIn); yield 0.1; health(); sc.mark(r); contact(P, -d, 0.85, r.dmg, -34); T.foot(S, V.x, 0.4, true); k.play(P, 'stagger', 0.4); k.go(P, P.x - d * 32, 0.36, k.eOut); yield 0.45; }
    else { k.cut(V, 'hw_sweep', 0.1); yield 0.1; health(); sc.mark(r); contact(P, -d, 0.7, r.dmg, -8); yield* slamdown(P, -d, 10, 0.6)(); T.foot(S, V.x, 0.4, true); yield 0.35; }
  }
  sc = null;

  // ------------------------------------------------------------------ he was a picture
  // The real one has been behind you since the picture's foot came down. d stays the way of the picture until you have turned
  function behindYou(d) { var c = V, f = sc.C; f.x = f.px = c.x; f.y = 0; f.flip = c.flip; f.clip = c.clip; f.map7 = null; f.hidden = false; return f; }
  function* cloth(r) {      // you hit it. It is linen, and he cuts you from behind
    var d = dir(), x = V.x; S.st.top = 'p'; k.cut(P, HIS[r.k], 0.13); k.go(P, x - d * 26, 0.13, k.eOut); yield 0.13; T.drop(S, V, 0.7); T.scraps(S, x, -26, 22, d); V.hidden = true; sc.hush = 0.5; sfx('stg_tear', 1.2, 0.8); k.kick(d * 3, 0); k.play(P, 'stagger', 0.3); k.go(P, x - d * 8, 0.24, k.eOut); T.fall(); yield 0.32;
    V.x = V.px = P.x - d * 52; V.hidden = false; V.flip = d < 0; k.play(V, 'heave'); T.foot(S, V.x + d * 8, 1, true); look(1.6, P.x - d * 20); sc.follow = true; yield 0.16; k.cut(V, 'strike', 0.12); k.go(V, P.x - d * 30, 0.12, k.eIn); yield 0.12; health(); sc.mark({ won: 'r', real: 'S', k: r.k, dmg: 3 }); contact(P, d, 0.9, 3, -30); S.st.top = 'r'; yield* slamdown(P, d, 16, 0.7)(); P.flip = d > 0; yield 0.25; if (sc.told.cloth++ < 2) say('HIS FOOT DID NOT BREAK THE FLOOR', 2.2); yield 0.25;
  }
  // you let it come. The blade goes through you like a sleeve; you turn, and there he is, already moving
  function* turn(b) {
    var d = dir(), x = V.x, r, q, X = sc.C; T.scraps(S, P.x, -28, 10, -d); sfx('cloth', 1.1, 0.8); sfx('whoosh_f', 0.8, 0.4); P.white = 0; X.x = X.px = V.x; X.flip = V.flip; k.play(X, 'feint', 0); T.drop(S, V, 0.8); T.fall(); V.hidden = true; yield 0.1;
    V.x = V.px = P.x - d * 54; V.flip = d < 0; V.hidden = false; k.play(V, 'rk_watch'); still(); P.flip = d > 0; k.play(P, 'feint', 0.22); look(1.65, (P.x + V.x) / 2); sc.follow = true; k.ts(0.75); r = Q.quick(sc.F, Q.other(sc.F, [b.real]), sc.told.turn ? 1.05 : 1.7); if (!sc.told.turn) say('BEHIND YOU', 1.4); sc.told.turn = 1;
    q = yield* eyes(r, 0.2, true); k.ts(1); k.play(P, 'idle', 0); return q;
  }

  // ------------------------------------------------------------------ one blow of his, read
  function* eyes(b, t0, sure) {
    var t = -9, planted = false, up = false, cut = false, t1 = E.time + b.rest0(t0), res, lie = null; sc.press = null; sc.pressed = null; sc.b = b; sc.sure = !!sure; sc.open = true; V.watch.amp = b.amp; V.watch.stir = 0.12;
    while (!sc.press) {
      t = E.time - t1; sc.t = t; if (t >= b.hit) break; if (t > 0 && !cut) show(V, b, t);
      if (sure && P.clip === 'feint' && t > 0.1) k.play(P, 'idle', 0); if (!planted && t >= b.plant) { planted = true; T.foot(S, V.x - dir() * 7, 0.75, !b.pic); } if (!up && t >= b.sword) { up = true; sfx('draw', 1, 0.25); }
      if (!cut && t >= b.swing) { cut = true; k.cut(V, HIS[b.real], b.hit - b.swing); k.go(V, P.x + dir() * (b.pic ? -6 : 36), b.hit - b.swing + (b.pic ? 0.12 : 0), k.eIn); sfx('swing', 0.8, b.pic ? 0.15 : 0.6); } yield 0;
    }
    sc.open = false; lie = sc.press; if (lie && lie.t < 0 && !sure) return { early: lie.k }; if (!(b.pic && !lie)) { k.halt(P); k.halt(V); } return Q.answer(sc.F, b, lie ? lie.k : null, lie ? lie.t : b.hit, sure === true ? (sc.believed ? Q.C.lied : Q.C.turn) : 0);
  }
  W.blow = (function (old) { return function (m, d, o) { var b = old(m, d, o); b.rest0 = function (r) { return r === undefined ? b.rest : r; }; return b; }; })(W.blow);

  // your false step: your foot goes down like cloth. He believes it, or he does not
  function* lie(q, then) {
    var d = dir(), ok, r, b, sh = q.early; sc.pressed = null; k.cut(P, HIS[sh], 0.16); k.go(P, P.x + d * 9, 0.14, k.eOut); yield 0.12; T.foot(S, P.x + d * 9, 0, false); k.hold(0.03); yield 0.06; k.play(P, 'idle', 0); k.go(P, P.x - d * 9, 0.2, k.eIO); ok = Q.lie(sc.F); if (then) then();
    if (!ok) { sc.F.by = 'lie'; say('HE HAS SEEN THAT BEFORE'); r = { k: sh, real: W.ANSWER[sh], won: 'r', dmg: 3, when: 'early', b: sc.b }; yield* his(r); return; }
    b = Q.quick(sc.F, W.ANSWER[sh], sc.slowLie || 1); if (sc.told.lie++ < 2) say(sc.slowLie ? 'HE BELIEVES IT. NOW BEAT WHAT HE DOES' : 'HE BELIEVES YOU', sc.slowLie ? 1.6 : 1); sc.believed = true; r = yield* eyes(b, 0.02, true); sc.believed = false; yield* settle(r);
  }
  function* settle(r) { if (r.won === 'r' || r.dmg && r.won !== 'p') sc.F.by = r.cloth ? 'cloth' : r.real; if (r.cloth) yield* cloth(r); else if (r.through) yield* settle(yield* turn(r.b)); else if (r.won === 'p') yield* yours(r); else if (r.won === 'r') yield* his(r); else if (r.aside) yield* aside(r); else yield* clash(r); sc.pressed = null; }

  function* exchange() { var b, r; yield* stand(0.32); b = Q.begin(sc.F); r = yield* eyes(b); if (r.early) yield* lie(r); else yield* settle(r); return r; }

  // ------------------------------------------------------------------ the first meeting: two feet, seen side by side in time
  function* ask(b, line, want) {      // the world stands still at the right moment until you do the right thing
    var t, foot = false, ok = !want; still(); for (t = 0; t < b.plant + 0.12; t += 1 / 60) { show(V, b, t); if (!foot && t >= b.plant) { foot = true; T.foot(S, V.x - dir() * 7, 1, !b.pic); } yield 1 / 60; }
    sc.line = line; sc.lineT = 99; sc.press = sc.pressed = null; if (!want) return; sc.only = want; sc.open = true; sc.t = b.plant - 0.01; for (;;) { yield function () { return !!sc.press; }; if (sc.press.k === want) break; sfx('back'); sc.press = null; } sc.open = false; sc.only = null; sc.line = null;
  }
  function* lesson() {
    var F = sc.F, b, r; yield* stand(0.4); yield 0.4; b = Q.begin(F, { pic: false, real: 'S', slow: 1.35 }); yield* ask(b, 'THE FLOOR BREAKS. HE IS REAL. HE LEANS BACK: GUARD', 'G'); yield* yours({ k: 'G', real: 'S', dmg: 4, won: 'p' }); sc.pressed = null;
    yield* stand(0.4); yield 0.4; b = Q.begin(F, { pic: true, real: 'G', slow: 1.35 }); yield* ask(b, 'NO CRACK, NO DUST: ONLY CLOTH. PRESS NOTHING', null); sc.hold = 1; yield 2.2; sc.line = null; k.cut(V, 'guard', 0.3); k.go(V, P.x - dir() * 6, 0.4, k.eIn); yield 0.36; b.pic = true; r = yield* turn(b); yield* settle(r); F.p = Q.C.p; F.r = Q.C.r; F.n = 0; F.over = null; health();
    yield* stand(0.4); b = Q.begin(F, { pic: false }); sc.b = b; sc.t = -1; sc.sure = false; sc.press = sc.pressed = null; sc.line = 'HE STANDS STILL. PRESS ONE NOW: A FALSE STEP'; sc.lineT = 99; sc.open = true; yield function () { return !!sc.press; }; sc.open = false; sc.line = null;
    F.doubt = 0; b = F.draw; F.draw = function () { return 0.5; }; r = { early: sc.press.k }; k.play(P, 'idle', 0); sc.slowLie = 1.5; yield* lie(r, function () { F.draw = b; }); sc.slowLie = 0; F.doubt = 0; F.p = Q.C.p; F.r = Q.C.r; F.n = 0; F.cloths = 0; F.over = null; health(); say('NOT EVERY TIME. WHEN HE SEES IT, IT COSTS YOU', 2.4); yield 2.4;
  }

  function* main() {
    var o = sc.o, F = sc.F, great; music('liar'); if (o.at) { yield* T.jump(sc, X); if (sc.gone) return; } else { yield* enter(); if (o.lesson) yield* lesson(); }
    while (!F.over) { yield* exchange(); if (F.over) break; if (!F.great && F.n >= F.reveal && F.cloths && F.r <= 22 && F.r > 6) { F.great = 1; great = yield* T.great(sc, X); F.saw = great; if (F.over) break; } if (F.r <= 6 && !F.great) { F.great = 1; F.saw = yield* T.great(sc, X); } }
    if (F.over === 'r') { yield* lost(); return; } yield* T.kneel(sc, X);
  }
  function* enter() { var i; V.hidden = true; look(1, 180, 9); P.x = P.px = 96; k.play(P, 'walk'); k.go(P, 152, 1.6, k.eLin); for (i = 0; i < 4; i++) { sfx('step', 0.7 + (i & 1) * 0.06, 0.6); yield 0.4; } k.play(P, 'idle', 0); yield 0.35; V.x = V.px = 214; V.flip = true; V.hidden = false; V.y = 0; k.play(V, 'rk_watch'); still(); T.foot(S, 212, 1.1, true); look(1.6, 184); yield 0.8; }
  function* lost() { music(null); sc.hud = false; k.play(P, 'death', 0.8); P.land = ''; T.foot(S, P.x, 0.5, true); sfx('you_died'); look(1.6, P.x); yield 1; T.lean = 1; yield 1.2; sc.o.done({ won: false, F: sc.F }); }

  var X = {};      // what the other files use
  R.Scenes = R.Scenes || {}; R.Scenes.ltrial = {
    sides: true,
    enter: function (o) {
      E = R.Engine; U = W.ui; Q = T.rule; sc = this; sc.o = o; sc.F = Q.start(o.draw); health(); sc.lag = { p: sc.F.p, r: sc.F.r }; sc.press = sc.pressed = sc.line = sc.only = sc.b = sc.sign = null; sc.open = sc.believed = sc.gone = false; sc.slowLie = 0; sc.hud = true; sc.lineT = 0; sc.flash = -9; sc.hush = 0; sc.told = { cloth: o.lesson ? 0 : 2, turn: o.lesson ? 0 : 1, lie: 0 }; sc.tear = null; sc.great = sc.follow = false; sc.choose = null; sc.taps = 0;
      var L = U.layout(); sc.floors = [L.y - 40, L.y - 40]; S = sc.stage = R.NightSets.make(sc, 'f_lie'); S.mid = 180; k = S.kit; P = S.P; V = S.V; R.NightSets.place(S, 180, GAP / 2); S.busy = true; S.st.breathe(false); S.st.wild = null; S.o.cracks.length = S.o.web.length = 0; S.o.lit = 0; T.far = 0; T.noBlades();
      [P, V].forEach(function (a) { a.hidden = a.sink = false; a.trail = a.tint = a.turn = 0; a.alpha = 1; a.map7 = null; }); V.who = 'r1'; R.Art.bareYou7 = false; V.slip = true; W.drive('r1'); W.drive('r1b'); V.watch = { hip: NONE, sword: NONE, amp: 1, stir: 0.12, t: 0, way: 0 }; k.play(V, 'rk_watch'); P.free = V.free = true;
      sc.C = k.actor('r1', 0, true); sc.C.free = true; T.lean = 0; T.six(S, 6); S.st.behind = T.behind(S); S.st.front = T.front(S); k.ts(1); S.st.cam.foc = 180;
      var x = { sc: sc, S: S, k: k, P: P, V: V, Q: Q, dir: dir, look: look, face: face, still: still, show: show, say: say, flat: flat, contact: contact, stand: stand, health: health, music: music, NONE: NONE, settle: settle, eyes: eyes, lost: lost, ang: ang }, n; for (n in x) X[n] = x[n]; E.co(main);
    },
    exit: function () { R.Art.bareYou7 = false; if (S && S.st) { S.st.wild = S.st.behind = S.st.front = null; } if (V) { V.who = 'r1'; V.map7 = null; } },
    mark: function (r) { if (R.Sign) R.Sign.hit(this, { by: r.won, k: r.k, real: r.real, big: r.dmg >= 4 ? 1 : 0.6, late: 0.13, small: 0.74 }); },
    update: function (dt) {
      S.busy = true; P.drift = V.drift = 0; V.watch.t += dt; if (sc.follow && !V.hidden) { var fx = (P.x + V.x) / 2, fc = S.st.cam; fc.hold += (fx - fc.hold) * M.min(1, dt * 16); fc.fast = 12; } S.update(dt); T.step(dt, sc.great); if (sc.lineT > 0) { sc.lineT -= dt; if (sc.lineT <= 0) sc.line = null; } if (sc.tear) sc.tear.t += dt;
      ['p', 'r'].forEach(function (q) { var l = sc.lag; l[q] = l[q] > sc.view[q] ? M.max(sc.view[q], l[q] - dt * 9) : l[q] + (sc.view[q] - l[q]) * M.min(1, dt * 6); });
    },
    draw: function (g) { var L = U.layout(); R.D.rect(g, 0, 0, E.W, E.H, 1); S.draw(g); if (R.Sign && !sc.tear) R.Sign.draw(g, sc); if (sc.hud) { U.top(g, sc); if (sc.choose) T.choices(g, sc); else hand(g); } if (sc.line) U.line(g, sc.line, L.top + 26, R.Soot.BONE); if (T.over) T.over(g, sc); },
    down: function (x, y) { var q; sc.taps++; if (sc.choose) { q = T.pick(x, y); if (q) sc.choose(q); return false; } q = U.hit(x, y); if (q && sc.open) press(q); return false; },
    up: function () { },
    key: function (q) { sc.taps++; if (sc.choose) { var z = { S: 'break', G: 'letup', F: 'betray' }[q]; if (z) sc.choose(z); return; } if ((q === 'S' || q === 'G' || q === 'F') && sc.open) press(q); }
  };
  function hand(g) {      // before he moves the three blows are not answers: they are your lie, and they look like it
    if (!(sc.open && sc.t < 0 && sc.b && !sc.sure && !sc.great && !sc.pressed)) { U.hand(g, sc); return; } var L = U.layout(), q = Object.create(sc), i; q.open = false; U.hand(g, q); for (i = 0; i < 3; i++) if (!sc.only || sc.only === W.KS[i]) U.T(g, 'LIE', 31 + i * 59, L.cards + L.cardH - 12, R.Soot.BONE, 'center');
  }
  function press(q) { if (sc.press || !sc.open) return; if (sc.only && q !== sc.only) { sfx('back'); return; } sc.press = { k: q, t: sc.t }; sc.pressed = q; sfx('tick'); }
})(globalThis.RIVAL = globalThis.RIVAL || {});
