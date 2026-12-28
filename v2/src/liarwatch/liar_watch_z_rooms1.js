// SHOW ME MY RIVAL 2.0 - the Liar read from his body, rooms I to III: the phrases of the morning, the cloth and the windows, and the blow with which the whole fight turns.
//   In the middle of a run (LF.quick) you answer with what is wrong in the room; at its end (LF.yours, LF.his) the room itself does it. Every second time an older phrase of the room comes instead (src/rooms/liar_b.js, liar_c.js).
//   I    the shadows          out of the sun, his shadow nailed down, his heels cut off      yours: you do not move, your shadow does      his: your own shadow believes him, too
//   II   the painted one      he feels it first, his blade sticks in the cloth, his legs run       yours: into his own picture      his: the picture falls over you
//   III  the windows          all of you cut, the light in his eyes, only your eyes in the dark       yours: up into a window, where you are waiting      his: he is a door, and it leads to the third floor
//   LF.liar(S, sc, res)       when you believed a part that lied: it is struck out, and the red flares up where the truth was. For any room
//   LF.turning(S, sc)         room I, before the third blow: silence, his head goes over to one side, and the red slides off his hips. Once in a life; later only the slide
(function (R) {
  'use strict';
  var LF = R.LiarFlow, X = R.LiarWatch, L = R.Liar7, M = Math; if (!LF || !L || !L.b || !L.c) return;
  var B = X.body, b = L.b, c = L.c, sfx = LF.sfx, HIS = { S: 'strike', G: 'guard', F: 'feint' }, INK = R.Soot.INK, BONE = R.Soot.WHITE, k, P, V, tw = b.tw;
  var old = { quick: LF.quick, yours: LF.yours, his: LF.his, again: LF.again, red: LF.red };
  // a dash or a fall turns the place into strokes for a moment (grit7.js). Not in these scenes: the hit has to be seen, and what the room does
  var calm = false; if (R.Art && R.Art.hit7) (function (f) { R.Art.hit7.lights = function () { var r = f.apply(this, arguments); if (calm && R.Grit.rush) R.Grit.rush.k = 0; return r; }; })(R.Art.hit7.lights);
  function words(S) { k = S.kit; P = S.P; V = S.V; }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  function seen(q) { var s = R.Save.data.seen; if (s['lw_' + q]) return true; s['lw_' + q] = true; return false; }
  function set(a, x, y) { k.halt(a); a.x = a.px = x; a.y = y || 0; a.airborne = !!y; }
  function down(a, v) { k.halt(a); a.y = 0; a.airborne = false; a.land = ''; k.shake(2 + 3 * v); k.kick(0, 4 * v); k.puff(a.x - 7, -70, true); k.puff(a.x + 7, 70, true); sfx('land', 0.95 - 0.3 * v); }
  // Shadows that get up: they stand among the bodies, flat, yours in the brown of your hood, his in the blue of the ground. They lie down again when the scene is over
  function risen(S, yours, his) {
    var q = R.Pal.R7; if (yours) { b.YO.mine = { k: 0.05, y: 2 }; tw(b.YO.mine, 'k', 1, 0.2, 'out'); } if (his) { b.SH.mine = { k: 0.05, y: 2 }; tw(b.SH.mine, 'k', 1, 0.24, 'out'); }
    S.fx.back.push(function (g, ox, fy) { if (his) b.stands(b.SH, S, g, ox, fy, q.steel[2]); if (yours) b.stands(b.YO, S, g, ox, fy, q.wood[4]); });
  }
  function lieDown(g, sec) { if (g.mine) tw(g.mine, 'k', 0.02, sec, 'in'); }
  // The contact, the same wherever it happens: the sign, the stop, the blood, and a piece of the red comes off him. v: 0..1
  function cutHim(S, sc, res, v, y) {
    var m; S.st.top = 'p'; res.health(); y = y || -28; V.white = 40; V.hurt = 0.2; k.hold(0.07 + 0.05 * v); k.shake(2 + 4 * v); k.kick(4 + 4 * v, 2); k.punch(0.08 + 0.16 * v); k.spark(V.x - 5, y, 10 + 12 * v | 0, -0.3, 1.4, 280, 23, 21); k.blood(V.x, y, 4 + res.cut * 2, -0.35); sfx('hit', 1.05 - 0.4 * v); buzz([14]);
    m = B.piece(V.x, y, 1); if (sc.eyes) sc.mark = m; else S.fx.front.push(m); if (res.cut > 1) sfx('string', 1.5, 0.5);
  }
  function cutYou(S, res, v, d) { S.st.top = 'r'; res.health(); P.white = 40; P.hurt = 0.25; k.hold(0.08 + 0.06 * v); k.shake(3 + 4 * v); k.kick(d * 7, 2); k.punch(0.2); k.spark(P.x + 5, -30, 18, d < 0 ? M.PI + 0.3 : -0.3, 1.5, 280, 23, 21); k.blood(P.x, -28, 8, d < 0 ? M.PI + 0.35 : -0.35); sfx('hit', 0.7); if (v > 0.8) sfx('deathblow', 0.9, 0.7); buzz([40]); }
  // A scene of the room, and his body back under his own hand afterwards
  function* free(S, f) {
    LF.off(); words(S); calm = true; try { yield* L.play(S, f, true); } finally { calm = false; [P, V].forEach(function (a) { a.hidden = a.sink = a.down = false; a.trail = a.tint = 0; a.land = ''; if (a.y) { a.y = 0; a.airborne = false; } }); k.dark(0); k.cam.roll = 0; b.YO.mine = b.SH.mine = null; S.o.c3 = null; S.o.shade = 0; S.o.aim = 0; if (S.o.room === 2) b.calm(S); LF.on(); }
  }

  // ================================================================ in the middle of a run: 0.4 to 0.7 seconds, both stay near
  var Q = {
    // You go up into the sun, and for an instant it is black behind you
    1: { S: function* (S, sc, res) {
      var x = V.x, A = b.A(); k.cut(V, HIS[res.real], 0.32); k.play(P, 'leap', 0.06); k.hop(P, x - 33, 44, 0.32); sfx('leap', 1.1); LF.D.look(1.3, x - 24); yield 0.14; A.fl = 'sun'; k.hold(0.05); yield 0.05; k.cut(P, 'aerial', 0.13); yield 0.06; A.fl = null; yield 0.07; P.land = ''; P.y = 0; P.airborne = false; k.halt(P);
      cutHim(S, sc, res, 0.9); k.play(V, 'launch', 0.3); V.trail = 0.3; k.hop(V, x + 40, 20, 0.34); V.land = 'land'; yield 0.36;
    },
    // His blow comes. You drive your sword into his shadow, and he hangs in the middle of it like a coat on a nail
    G: function* (S, sc, res) {
      var x, i; k.cut(V, 'strike', 0.12); k.go(V, V.x - 4, 0.1, k.eIn); k.play(P, 'parry', 0.08); yield 0.06; k.cut(P, 'axe', 0.08); yield 0.08; k.pose(V, 'strike', 1); k.halt(V); x = V.x; k.line(x - 34, -30, x - 22, 2, 4, 0.22, BONE, INK); k.spark(x - 22, -2, 10, -M.PI / 2, 2, 220, 23, 21); sfx('stone', 1.2); k.shake(2); k.hold(0.05);
      for (i = 0; i < 6; i++) { V.x = x + (i & 1 ? 1.5 : -1.5); yield 0.025; } V.x = x; sfx('string', 0.7, 0.6); k.cut(P, 'pommel', 0.07); k.go(P, x - 31, 0.07, k.eIn); yield 0.07; cutHim(S, sc, res, 0.6); k.play(V, 'stagger', 0.36); k.go(V, x + 30, 0.32, k.eOut); V.skid = 0.3; yield 0.33;
    },
    // Under his guard, through his legs, and the shadow goes with you: he is pulled off his own feet
    F: function* (S, sc, res) {
      var x = V.x, A = b.A(), px = S.mid - 30; k.play(V, 'guard', 0.1, 0, 2); k.play(P, 'slide', 0.3); k.go(P, x + 30, 0.18, k.eLin); sfx('dash', 1.3); LF.D.look(1.35, x + 2); yield 0.1; k.line(x - 26, -3, x + 34, -3, 4, 0.22, INK, BONE); yield 0.03; cutHim(S, sc, res, 0.8, -8); A.dx = 26; tw(A, 'dx', 0, 0.4, 'io'); k.play(V, 'swept', 0.3); k.hop(V, x - 3, 15, 0.26); V.land = 'tumble'; yield 0.1;
      P.flip = true; k.play(P, 'flip', 0.32); k.hop(P, px, 50, 0.32); P.land = 'land'; yield 0.33; P.flip = false;
    } },
    // The painted one opens first. The grey one looks down at himself, and then he feels it
    2: { S: function* (S, sc, res) {
      var x = V.x, a = b.PG.a, m = b.B(); m.own = true; k.play(a, 'stand'); k.play(P, 'dash', 0.05); k.go(P, x - 33, 0.1, k.eOut); k.cut(P, 'slash2', 0.12); yield 0.12; k.line(x - 40, -78, x + 6, -128, 5, 0.2, INK, BONE); sfx('cut_big', 1.4, 0.6); k.play(a, 'gutted', 0.05); m.fl = ['splat', m.x, -64]; k.pose(V, 'stand', 0); yield 0.06; m.fl = null; tw(m, 'bulge', -14, 0.08); k.play(V, 'sway', 0.2, 0, 1); yield 0.11;
      cutHim(S, sc, res, 0.8); k.play(V, 'launch', 0.3); k.hop(V, x + 34, 18, 0.32); V.land = 'land'; yield 0.34; b.calm(S);
    },
    // He strikes past you into the picture, and the picture holds on to his sword
    G: function* (S, sc, res) {
      var x = V.x, m = b.B(), u = { k: 0 }, i; m.own = true; k.cut(V, 'thrust', 0.1); k.go(V, x - 7, 0.1, k.eIn); k.play(P, 'low', 0.08, 0, 1); yield 0.1; k.pose(V, 'thrust', 3); u.k = 1; m.ink.push(function (p) { var y = b.Y(p, -34), a = b.X(p, x - 34); b.stroke(p.g, INK, a - 16, y - 13, a + 14, y + 11, 3, 9 * u.k, 4); b.stroke(p.g, BONE, a - 17, y - 16, a + 12, y + 5, 2, 1, 6); }); sfx('screen_cut', 1.3, 0.7); tw(m, 'bulge', 16, 0.06); for (i = 0; i < 5; i++) { V.x = x - 7 + (i & 1 ? 2 : -2); yield 0.026; }
      sfx('string', 0.8, 0.6); k.cut(P, 'uppercut', 0.08); k.go(P, V.x - 30, 0.08, k.eIn); yield 0.08; tw(m, 'bulge', -14, 0.06); cutHim(S, sc, res, 0.65, -36); k.play(V, 'stagger', 0.34); k.go(V, x + 28, 0.32, k.eOut); V.skid = 0.3; yield 0.33; b.calm(S);
    },
    // You wipe the legs off the painted one with your sleeve. So the other has none, either
    F: function* (S, sc, res) {
      var x = V.x, m = b.B(), a = b.PG.a; m.own = true; k.play(a, 'guard', 0.1, 0, 2); k.play(V, 'guard', 0.1, 0, 2); k.cut(P, 'spincut', 0.14); k.go(P, x - 33, 0.12, k.eOut); sfx('whoosh_f', 0.8); yield 0.1; m.fl = ['run', x]; sfx('splash', 1.2, 0.7); yield 0.05; cutHim(S, sc, res, 0.8, -10); tw(m, 'wipe', 0.6, 0.05); yield 0.02; m.fl = null; k.play(V, 'swept', 0.24); k.hop(V, x + 14, 16, 0.24); V.land = 'tumble'; tw(m, 'up', 10, 0.2, 'in'); yield 0.36; b.calm(S);
    } },
    // You cut once. Three windows cut with you, a beat late
    3: { S: function* (S, sc, res) {
      var x = V.x, w, i, l, q; c.use(S); w = c.w3(S.o); k.play(P, 'dash', 0.05); k.go(P, x - 34, 0.1, k.eOut); k.cut(P, 'slash2', 0.1); yield 0.1; k.line(x - 32, -40, x + 8, -18, 4, 0.12, BONE, INK); c.tap(V, -28, 1); k.pose(V, 'hit', 1); l = [c.closest(x - 74), c.closest(x - 46, -158), c.closest(x + 34)];
      for (i = 0; i < 3; i++) { q = c.WIN[l[i]]; w.hit[l[i]] = S.o.S.t; k.line(q[0] + 10, q[1] + 14, x + (q[0] < x ? 6 : -6), -24 - i * 5, 5, 0.14, BONE, INK); sfx('swing', 1.5 - i * 0.12, 0.6); yield 0.055; if (i < 2) { k.pose(V, i ? 'hit' : 'stagger', 1); V.x = x + (i ? 2 : -2); } }
      cutHim(S, sc, res, 0.85); k.play(V, 'launch', 0.3); k.hop(V, x + 34, 18, 0.32); V.land = 'land'; yield 0.34;
    },
    // His light falls on your shield, and all of it goes back into him: the street is black and white, and the eye above it shuts
    G: function* (S, sc, res) {
      var x = V.x; c.use(S); k.cut(V, 'strike', 0.13); k.go(V, x - 5, 0.12, k.eIn); k.play(P, 'guard', 0.08, 0, 2); yield 0.13; k.cut(P, 'parry', 0); k.go(P, V.x - 38, 0.05); sfx('bell', 1.6, 0.4); c.bang({ x: V.x - 20, y: -36, s: -0.45, n: 0.1 }); cutHim(S, sc, res, 0.75, -36); k.play(V, 'stagger', 0.36, 0, 4); k.go(V, x + 32, 0.34, k.eOut); V.skid = 0.3; yield 0.36; P.tint = 0;
    },
    // The street goes out. He stands there and shines, and two eyes go round him
    F: function* (S, sc, res) {
      var x = V.x, w, u = { x: P.x + 4 }, px = S.mid - 30, on = true; c.use(S); w = c.w3(S.o); k.play(V, 'guard', 0.1, 0, 2); k.play(P, 'dash', 0.05); yield 0.04; w.night = 1; w.look = x; sfx('candle_out', 0.7); P.hidden = true; sc.redIs = { part: null }; sc.mark = function (g, ox, fy) { if (on) { R.D.rect(g, u.x - ox, fy - 21, 2, 2, BONE); R.D.rect(g, u.x - ox + 5, fy - 21, 2, 2, BONE); } }; tw(u, 'x', x + 34, 0.17, 'io'); sfx('step', 1.6, 0.4); yield 0.09; V.flip = false; yield 0.1;
      on = false; w.night = 0; P.hidden = false; set(P, x + 34); P.flip = true; k.cut(P, 'slash2', 0.02); V.flip = true; yield 0.02; k.line(x + 30, -44, x - 12, -8, 6, 0.18, BONE, INK); cutHim(S, sc, res, 0.8); k.play(V, 'twisted', 0.2); k.go(V, x + 3, 0.2); sc.redIs = null; yield 0.1; k.play(P, 'flip', 0.32); k.hop(P, px, 52, 0.32); P.land = 'land'; yield 0.33; P.flip = false;
    } }
  };
  LF.quick = function* (S, sc, res) {
    var f = sc.i < 3 && Q[sc.i + 1] && Q[sc.i + 1][res.k], t = res.true; if (!f) return yield* old.quick(S, sc, res); words(S); k.halt(P); k.halt(V); P.y = V.y = 0; if (sc.i) { sc.redIs = { part: t, k: 1, taut: 1 }; } P.trail = 0; calm = true;
    try { yield* f(S, sc, res); } finally { calm = false; res.health(); sc.redIs = sc.mark = null; P.hidden = V.hidden = false; P.flip = false; V.flip = true; P.tint = P.trail = V.trail = 0; if (S.o.room === 3) S.o.c3 = null; if (b.A()) b.A().fl = null; if (P.y) { P.y = 0; P.airborne = false; } k.play(P, 'idle', 0); }
  };

  // ================================================================ the end of a run: the room does it
  var Y = {
    // You put your sword away. Your shadow gets up and does it, to his shadow. He stands there for a moment and does not know yet
    1: function* (S, sc, res) {
      yield* free(S, function* () {
        var a = b.SH.a, y = b.YO.a, A = b.plain(S), x = V.x, i; b.wide(S); S.o.aim = 0; S.o.shade = 0; b.take(S, a); a.x = x + 26; risen(S, true, true); b.eye(S, 1.35, 100); k.play(V, HIS[res.real], 0.3, 0, 2); k.play(P, 'sheathe', 0.4); sfx('silence', 1, 0.4); b.up(S, P.x + 6, 0); k.play(y, 'tell_S', 0.26); tw(S.o, 'shade', 1, 0.24, 'out'); tw(A, 'lean', 0, 0.2); k.play(a, 'guard', 0.2, 0, 1); yield 0.36;
        k.go(y, a.x - 38, 0.2, k.eIn); sfx('dash', 0.8); yield 0.12; k.cut(y, 'strike', 0.08); yield 0.08; k.halt(y); k.play(a, 'gutted', 0.08); A.fl = 'cut'; k.line(a.x - 34, -66, a.x + 20, -6, 8, 0.24, INK, BONE); sfx('cut_big', 0.8); cutHim(S, sc, res, 1); yield 0.05; A.fl = null; k.pose(V, 'stand', 0); k.go(a, a.x + 16, 0.4, k.eOut); k.play(a, 'slam', 0.34, 0, 4); yield 0.3;      // his shadow lies down. He looks at it
        sfx('tick', 0.5); k.play(V, 'gutted', 0.1); yield 0.12; k.play(V, 'launch', 0.3); k.hop(V, x + 26, 34, 0.4); b.eye(S, 1, 94); lieDown(b.YO, 0.3); yield 0.4; down(V, 0.9); k.play(V, 'slam', 0.24, 1, 4); k.play(P, 'stand', 0.2); yield 0.34; lieDown(b.SH, 0.24); k.play(V, 'rise', 0.24); yield 0.25; b.plain(S);
      });
    },
    // You knock him into his own picture. There is one in there already, and he makes room
    2: function* (S, sc, res) {
      yield* free(S, function* () {
        var m = b.B(), a = b.PG.a, s = b.wake(S, b.SH, V), x = V.x, u = { on: 0, y: 0, a: 0 }, bx = 104; b.wide(S); m.own = true; S.o.aim = 0; k.play(a, 'stand'); tw(m, 'x', 90, 0.1); k.play(P, 'dash', 0.05); k.go(P, x - 32, 0.14, k.eOut); b.eye(S, 1.2, 100); yield 0.08; k.cut(P, res.k === 'G' ? 'pommel' : 'uppercut', 0.09); yield 0.09; cutHim(S, sc, res, 1); k.play(V, 'flung'); m.fl = ['splat', x, -30]; yield 0.05; m.fl = null; b.eye(S, 1, 90); k.hop(V, bx, 14, 0.22, -40); sfx('whoosh_f', 0.6); yield 0.2;
        V.hidden = true; u.on = 1; b.SH.dark = 1; s.flip = true; k.play(s, 'slamwall', 0.3, 1, 4); m.ink.push(function (p, sw) { if (!u.on || !b.SH.a) return; b.photo(b.SH, S.st.clock); p.g.drawImage(b.SH.cv, M.round(bx + sw - p.cx) - 152, M.round(p.fy - 252 + u.y)); }); tw(m, 'bulge', -26, 0.07); tw(m, 'x', 52, 0.2, 'out'); k.play(a, 'lb_lean', 0.3); a.flip = false; sfx('splash', 0.6); k.shake(4); yield 0.32; tw(m, 'bulge', 0, 0.3, 'back'); yield 0.2;      // the painted one bends down to look at him
        tw(u, 'y', 34, 0.3, 'in'); sfx('curtain', 0.7, 0.6); k.play(P, 'stand', 0.3); yield 0.28; u.on = b.SH.dark = 0; V.hidden = false; set(V, bx + 8); V.flip = true; tw(m, 'bulge', -12, 0.08); k.play(V, 'tumble', 0.4); k.go(V, S.mid + 34, 0.36, k.eOut); sfx('land', 0.9); k.shake(2); k.puff(V.x, 50, true); yield 0.36; k.play(V, 'rise', 0.24); a.flip = true; k.play(a, 'stand', 0.3); tw(m, 'x', 90, 0.3); yield 0.2;
      });
    },
    // Up with him, through a window of the second floor. You live there. All of you
    3: function* (S, sc, res) {
      yield* free(S, function* () {
        var x = V.x, w, i, q, cv, n = 0, u = { on: 0, s: 0, z: 1 }, wx, wy; b.wide(S); c.use(S); w = c.w3(S.o); i = c.closest(40, -200); q = c.WIN[i]; wx = q[0] + 10; wy = q[1] + 27; k.play(P, 'low', 0.1, 0, 2); k.go(P, x - 31, 0.12, k.eOut); yield 0.12; k.cut(P, 'uppercut', 0.08); yield 0.08; c.blade(x - 14, -4, x - 4, -70, 6, 0.14); cutHim(S, sc, res, 1, -38); c.bang({ x: x - 4, y: -40, s: 0.3, n: 0.09 }); k.play(V, 'flung'); yield 0.04; b.eye(S, 1, 74);
        k.hop(V, wx, 40, 0.32, wy); sfx('whoosh_s', 0.6); w.look = wx; yield 0.3; cv = c.snap(V, null, INK); V.hidden = true; k.shake(3); sfx('guard_break', 1.3); sfx('door_burst', 1.6, 0.5); k.spark(wx, wy - 14, 14, M.PI / 2, 5, 200, 23, 21); u.on = 1; tw(u, 'z', 2, 0.1);
        S.fx.front.push(function (g, ox, fy) {      // the one window everything happens in now is drawn twice as large
          if (!u.on) return; var z = u.z, X0 = wx - ox, Y0 = fy + wy + 4 * z, l = u.s, j, a, h, f = l ? BONE : INK, e = l ? INK : BONE; function box(q, x, y, w, t) { R.D.rect(g, X0 + x * z, Y0 + y * z, w * z, t * z, q); }
          box(INK, -13, -30, 26, 33); box(BONE, -12, -29, 24, 1); box(e, -11, -28, 22, 28); if (n < 6) { box(f, -4, -12, 9, 12); box(f, l ? -8 : 1, -15, 7, 6); box(e, l ? -6 : 3, -13, 1, 1); box(e, l ? -4 : 5, -13, 1, 1); }
          for (j = 0; j < 3; j++) { a = -11 + j * 8 + (l && n < 6 ? (j - 1) * -2 : 0); h = (j & 1 ? 19 : 15) + (n + j) % 2; if (j === 1 && n < 6) h = 10; box(f, a, -h + 3, 7, h - 3); box(f, a + 1, -h, 5, 3); box(e, a + 1.5, -h + 4, 1, 1.5); box(e, a + 4.5, -h + 4, 1, 1.5); if (n < 6 && j !== 1) box(f, a + (j ? -5 : 5), l ? -h - 2 : -h + 8, 7, 2); }
          box(BONE, -14, 1, 28, 1);
        });
        yield 0.2; for (n = 1; n < 6; n++) { u.s = n & 1; sfx('hit', 1.5 - n * 0.1, 0.6); sfx('step', 1.4, 0.5); k.shake(1 + n * 0.3); w.hit[(i + n * 3) % c.WIN.length] = S.o.S.t; yield 0.075; } u.s = 0; sfx('silence', 1, 0.3); yield 0.16; n = 6;
        w.out[i] = 1; u.on = 0; V.hidden = false; set(V, wx, wy); V.flip = true; k.play(V, 'flung'); k.go(V, S.mid + 36, 0.3, k.eLin); k.lift(V, 0, 0.3, k.eIn); V.trail = 0.3; sfx('whoosh_f', 0.5); k.play(P, 'stand', 0.2); yield 0.3; V.trail = 0; down(V, 1); k.play(V, 'slam', 0.24, 1, 4); yield 0.34; k.play(V, 'rise', 0.26); yield 0.22;
      });
    }
  };
  LF.yours = function* (S, sc, res) { if (sc.i < 3 && Y[sc.i + 1]) { sc.z1 = (sc.z1 || 0) + 1; if (sc.z1 % 2) { yield* Y[sc.i + 1](S, sc, res); res.health(); return; } } yield* old.yours(S, sc, res); };

  // ================================================================ his
  var Z = {
    // He lifts one finger. Your own shadow stands up before you, turns round, and has believed him, too
    1: function* (S, sc, res) {
      yield* free(S, function* () {
        var y = b.YO.a, A = b.plain(S), x = P.x; b.wide(S); S.o.shade = 0; b.eye(S, 1.4, x + 34); k.play(V, 'lb_hand', 0.24); k.go(V, V.x + 14, 0.24, k.eIO); k.play(P, 'guard', 0.2, 0, 1); sfx('tick', 0.5); b.up(S, x + 38, 0); risen(S, true, false); y.flip = true; k.play(y, 'tell_S', 0.3); sfx('gust', 0.7, 0.5); yield 0.4; k.play(P, 'stand', 0.1); sfx('silence', 1, 0.3); yield 0.14;      // face to face with yourself
        k.cut(y, 'strike', 0.08); k.go(y, x + 34, 0.08, k.eIn); yield 0.08; k.line(x + 24, -60, x - 12, -8, 7, 0.24, INK, BONE); A.fl = 'cut'; cutYou(S, res, 0.9, -1); k.play(P, 'flung'); yield 0.05; A.fl = null; b.eye(S, 1, 84); k.hop(P, x - 26, 26, 0.4); yield 0.4; down(P, 0.7); k.play(P, 'slam', 0.24, 1, 4); k.play(V, 'bow', 0.4); lieDown(b.YO, 0.3); yield 0.36; k.play(P, 'rise', 0.24); k.play(V, 'stand', 0.2); yield 0.24; b.plain(S);
      });
    },
    // He lets go of a rope. The whole picture comes down on you, and he kicks what is under it
    2: function* (S, sc, res) {
      yield* free(S, function* () {
        var m = b.B(), a = b.PG.a, x = P.x, u = { k: 0, x: 0, r: 0 }; b.wide(S); m.own = true; b.eye(S, 1.05, 88); k.play(V, 'lb_hand', 0.2); k.play(a, 'bow', 0.3); yield 0.16; sfx('string', 0.6); k.play(P, 'lb_up', 0.12, 0, 1); b.snap(238, 250, 0.24); k.play(a, 'undone'); yield 0.2; P.hidden = true; u.k = 1; k.shake(4); sfx('door_burst', 0.7, 0.7); k.puff(x - 14, -60, true); k.puff(x + 14, 60, true);
        S.fx.front.push(function (g, ox, fy) { if (!u.k) return; var i, v, h, e = M.sin(S.st.clock * 23) * 1.6; for (i = -26; i <= 26; i++) { v = 1 - i * i / 700; h = M.sqrt(M.max(0, v)) * (27 + (R.Grit.kit.big(i + 60, 1, 9) - 0.5) * 12 + (M.abs(i) < 9 ? e : -e)) * u.k; R.D.rect(g, x + u.x + i - ox, fy - h - 2, 1, h + 4, INK); R.D.rect(g, x + u.x + i - ox, fy - h, 1, h, R.Pal.R7.bone[M.abs(i) > 22 ? 2 : (i * 5 + 90) % 11 < 2 ? 1 : 4]); } for (i = 0; i < 5; i++) b.stroke(g, i & 1 ? INK : R.Pal.R7.bone[2], x + u.x - 6 + i * 3 - ox, fy - 22 * u.k, x + u.x - 22 + i * 11 - ox, fy, 1, 2, i); });
        yield 0.42; k.play(V, 'dash', 0.05); k.go(V, x + 38, 0.12, k.eIn); yield 0.06; k.cut(V, 'bigboot', 0.09); yield 0.09; k.halt(V); cutYou(S, res, 1, -1); u.k = 0.8; tw(u, 'x', -24, 0.2, 'out'); yield 0.2; u.k = 0; P.hidden = false; set(P, x - 26); k.play(P, 'tumble', 0.4); k.go(P, x - 36, 0.3, k.eOut); b.snap(4, 22, 0.34); k.play(a, 'stand', 0.3); yield 0.36; k.play(V, 'stand', 0.2); k.play(P, 'rise', 0.24); yield 0.24;
      });
    },
    // You run at the bright thing. It is a doorway. It leads out of a window on the third floor
    3: function* (S, sc, res) {
      yield* free(S, function* () {
        var x = V.x, w, i, q, wx, wy, on = 0; b.wide(S); c.use(S); w = c.w3(S.o); i = c.closest(66, -158); q = c.WIN[i]; wx = q[0] + 10; wy = q[1] + 27; k.play(V, 'lb_hand', 0.16); k.play(P, 'sprint'); k.go(P, x - 6, 0.24, k.eIn); b.eye(S, 1.15, 92); sfx('dash', 1); yield 0.17; S.st.top = 'r'; w.open = 1.4; yield 0.07; P.hidden = true; sfx('lock', 0.7); k.shake(2); w.open = 0.1; k.play(V, 'stand', 0.1); sfx('silence', 1, 0.3); b.eye(S, 1, 84); yield 0.2;
        w.look = wx; w.hit[i] = S.o.S.t; sfx('step', 1.7, 0.6); P.hidden = false; set(P, wx, wy); P.flip = false; k.play(P, 'crouchland', 0.2, 1, 2); k.halt(P); P.airborne = true; tw(w, 'open', 1, 0.2); yield 0.24;      // you look down. There he stands
        k.play(P, 'flung'); k.go(P, S.mid - 34, 0.26, k.eLin); k.lift(P, 0, 0.26, k.eIn); P.trail = 0.3; sfx('whoosh_f', 0.5); yield 0.08; k.play(V, 'tell_S', 0.12); k.go(V, S.mid + 8, 0.16, k.eIn); yield 0.08; k.cut(V, 'strike', 0.1); yield 0.1; P.trail = 0; down(P, 1); cutYou(S, res, 1, -1); c.bang({ x: P.x + 8, y: -14, s: 0.5, a: 0.5, l: 40, n: 0.1 }); k.play(P, 'slam', 0.3, 0, 4); yield 0.05; k.hop(P, S.mid - 42, 8, 0.24); yield 0.32; k.play(V, 'stand', 0.2); k.go(V, S.mid + 28, 0.3, k.eIO); k.play(P, 'rise', 0.26); yield 0.28;
      });
    }
  };
  // You believed a part, and it was not true: it is struck out, and the red shows for a moment where you should have looked
  LF.liar = function* (S, sc, res) {
    var u = { k: 0 }, part = res.lied; if (!part || !res.b || !res.b.true) return; words(S); if (!sc.eyes || V.clip !== 'rk_watch') return; k.halt(P); k.halt(V); sc.mark = function (g, ox, fy) { B.liar(g, S, ox, fy, part, u.k); }; sc.redIs = { part: res.b.true, k: 1, taut: 1 }; V.cock = -14; LF.D.look(1.7, V.x - 10); sfx('silence', 1, 0.3); sfx('back', 0.8); tw(u, 'k', 1, 0.13, 'lin'); k.shake(1.5); yield 0.08; sfx('swing', 0.7, 0.8); yield sc.told[part] ? 0.18 : 0.5; sc.told[part] = 1; sc.mark = sc.redIs = null; V.cock = 0;
  };
  LF.his = function* (S, sc, res) {
    if (sc.i > 2) { yield* old.his(S, sc, res); return; } try { yield* LF.liar(S, sc, res); } finally { sc.mark = sc.redIs = null; S.V.cock = 0; }
    sc.z2 = (sc.z2 || 0) + 1; if (sc.z2 % 2) { yield* Z[sc.i + 1](S, sc, res); res.health(); } else yield* old.his(S, sc, res); if (sc.replays >= 3) yield* LF.turning(S, sc);
  };

  // ================================================================ THE TURN. Two blows long he was who he always was. Now everything six rooms have taught is wrong
  LF.turning = function* (S, sc) {
    var F = sc.F, q, first; if (sc.i !== 0 || F.over || F.turn !== 2 || F.now || sc.turned === F) return; sc.turned = F; first = !seen('turn'); words(S); q = X.begin(F, sc.draws); if (!q.turns) return; q.first = false; q.rest = first ? 1.35 : 0.9; sc.b = q; sc.t = -q.rest; if (!first) return;
    LF.on(); sc.b = q; sc.t = -9; sc.redIs = { part: 'hip', k: 1 }; yield* LF.D.stand(0.26, 0); try { R.Audio.sfx('silence', { sec: 1.5 }); } catch (e) { /* silent */ } sc.hush = true; LF.D.look(2.5, V.x + 2); V.watch.stir = 0; k.play(P, 'guard', 0.4, 0, 1); yield 0.42;
    if (b.A()) b.A().fl = 'ring'; sfx('hunt_heart', 0.6, 0.8); tw(V, 'cock', -34, 0.3, 'io'); yield 0.3;      // the sun goes out. A ring is left, and he, and the red
    sfx('string', 0.45, 0.7); sc.redIs = { part: 'hip', k: 1, taut: 1 }; k.shake(1); yield 0.34; sc.redIs = null; sc.hush = false; V.watch.stir = 0.06;
  };
  LF.red = function (sc) {
    var q = sc.b, t = sc.t, u; if (q && q.turns && t < 0 && !sc.redIs && sc.i === 0 && sc.turned === sc.F) { u = (t + q.rest - 0.12) / (q.rest - 0.42); if (u >= 1 && V.cock) { V.cock = 0; if (b.A()) b.A().fl = null; } return u <= 0 ? { part: 'hip', k: 1 } : u >= 1 ? { part: 'sword', k: 1 } : { from: 'hip', part: 'sword', u: R.Watch.ease(u), k: 1 }; }
    return old.red(sc);
  };
  function then(name) { var f = LF[name]; LF[name] = function* (S, sc, res) { yield* f(S, sc, res); yield* LF.turning(S, sc); }; }
  then('quick'); then('yours'); then('aside'); then('again');
})(globalThis.RIVAL = globalThis.RIVAL || {});
