// SHOW ME MY RIVAL 2.0 - prototype "Watch him": the fight on the detailed stage. E.go('wfight', { night, lesson: bool, slow: factor, done(result) })
// He is never still. Out of that a blow begins, first in his hips; you answer when you dare. The rule and every time in it are watch.rule.js, his body watch_body.js; here they meet the clock.
(function (R) {
  'use strict';
  var W = R.Watch, U, E, sc, k, P, V, PI = Math.PI, MID = 200, GAP = 58, HIS = { S: 'strike', G: 'guard', F: 'feint' }, NONE = { S: 0, G: 0, F: 0 };
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function music(n) { try { R.Audio.music(n, 0.7); } catch (e) { /* silent */ } }
  function buzz(a) { try { if (E.buzz) E.buzz(a); } catch (e) { /* no motor */ } }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function centre() { var c = (P.x + V.x) / 2; return clamp(c + clamp(MID - c, -30, 30), MID - 12, MID + 10); }
  function look(z, x) { var c = sc.stage.st.cam; c.zf = z; c.hold = x; c.fast = 7; }
  function still() { var q = V.watch; q.hip = NONE; q.sword = NONE; }

  // they come back to where a blow can begin, his body under his own hand again
  function* stand(t) {
    var m = centre(), g = GAP / 2; k.halt(P); k.halt(V); P.y = V.y = 0; P.airborne = V.airborne = false; P.land = V.land = ''; P.flip = false; V.flip = true; still();
    if (Math.abs(P.x - (m - g)) > 3) { k.play(P, 'walk'); k.go(P, m - g, t, k.eIO); } else if (P.clip !== 'idle') k.play(P, 'idle', 0);
    if (Math.abs(V.x - (m + g)) > 3) { k.play(V, 'walk'); k.go(V, m + g, t, k.eIO); } else if (V.clip !== 'rk_watch') k.play(V, 'rk_watch'); look(1.55, m + 13); yield t + 0.02;
    if (P.clip !== 'idle') k.play(P, 'idle', 0); if (V.clip !== 'rk_watch') k.play(V, 'rk_watch');
  }
  // his body at the time t of the blow b
  function show(b, t) { var a = W.at(b, t), q = V.watch; q.hip = a.hip; q.sword = a.sword; q.amp = b.amp; }
  // the foot lands: the one sound he cannot help, the same for every blow
  function thud(v) { sfx('step', 0.55, v); if (k.burst) k.burst('dust', V.x - 8, -1, 3, -PI / 2, 1.6, 0.8); }

  // ------------------------------------------------------------------ what a blow looks like
  function contact(L, d, v, dmg) {
    L.white = 50; L.hurt = 0.2; k.hold(0.06 + 0.05 * v); k.shake(2 + 4 * v); k.kick(d * (4 + 4 * v), 2); k.punch(0.1 + 0.2 * v); k.spark(L.x - d * 5, -30, 10 + 12 * v | 0, d > 0 ? -0.3 : PI + 0.3, 1.4, 280, 23, 21); if (dmg) k.blood(L.x, -28, 4 + dmg * 2, d > 0 ? -0.35 : PI + 0.35);
    if (v > 0.9) k.impact(1, 1, d > 0 ? 10 : 19, 18); sfx('hit', 1.05 - 0.4 * v, 0.8 + 0.2 * v); if (v > 0.9) sfx('deathblow', 0.9, 0.7); buzz(d > 0 ? [14] : [40]);
  }
  function health() { sc.view = { p: sc.F.p, r: sc.F.r }; }
  function* yours(res) {
    var deep = res.dmg > 3, a = res.k, lead = 0.13; k.cut(V, HIS[res.real], lead + 0.12);
    if (a === 'G') { k.cut(P, 'parry', 0); k.go(P, V.x - 40, lead, k.eOut); yield lead; k.spark(V.x - 22, -38, 14, -PI / 2, 2.6, 240, 23, 22); k.hold(0.05); k.shake(2); sfx('parry'); sfx('clang', 0.9, 0.7); V.hurt = 0.05; k.cut(P, 'pommel', 0.1); k.go(P, V.x - 33, 0.1, k.eIn); yield 0.1; }
    else if (a === 'F') { k.cut(P, 'spincut', lead + 0.05); k.go(P, V.x - 32, lead, k.eOut); sfx('whoosh_f'); yield lead + 0.05; }
    else { k.cut(P, 'strike', lead); k.go(P, V.x - 32, lead, k.eIn); sfx('whoosh_s'); yield lead; }
    sc.stage.st.top = 'p'; health(); contact(V, 1, deep ? 1 : 0.55, res.dmg); k.halt(V);
    if (deep) { V.trail = 0.4; k.play(V, 'launch', 0.3); k.hop(V, V.x + 54, 20, 0.4); V.land = 'land'; sfx('cut_big', 1, 0.8); } else { k.play(V, 'hit', 0.3, 1, 2); k.go(V, V.x + 30, 0.34, k.eOut); V.skid = 0.4; }
    look(1.3, (P.x + V.x) / 2 + 14); yield deep ? 0.6 : 0.4; k.play(P, 'idle', 0);
  }
  function* aside(res) {
    var lead = Math.max(0.05, Math.min(0.12, res.b.hit - res.t)); k.cut(P, res.k === 'F' ? 'feint' : 'parry', res.k === 'F' ? lead : 0); yield lead; sc.stage.st.top = 'p';
    k.spark((P.x + V.x) / 2, -34, 16, -PI / 2, 3, 240, 23, 22); k.hold(0.05); k.shake(2); k.go(P, P.x - 14, 0.22, k.eOut); P.skid = 0.22; sfx('parry', 1.1); sfx('clash_g', 1, 0.6); if (res.graze) { health(); P.hurt = 0.12; k.blood(P.x, -30, 5, PI + 0.35); sfx('hit', 1.2, 0.6); } yield 0.3;
  }
  function* clash(res) {
    var lead = 0.13, m; k.cut(V, HIS[res.real], lead); k.cut(P, HIS[res.k], lead); k.go(P, V.x - 40, lead, k.eOut); yield lead;
    k.play(P, 'lock'); k.play(V, 'lock'); m = (P.x + V.x) / 2; k.spark(m, -36, 20, -PI / 2, 3, 260, 23, 22); k.hold(0.06); k.shake(4); sfx('clash', 0.9); look(1.9, m); yield 0.26; health(); P.hurt = 0.1; sfx('shove', 1, 0.8); k.play(P, 'skid'); k.go(P, P.x - 24, 0.28, k.eOut); P.skid = 0.3; k.shake(3); yield 0.32;
  }
  function* his(res) {
    var lead = res.k ? (res.when === 'blow' ? Math.max(0.04, Math.min(0.12, res.b.hit - res.t)) : 0.15) : 0;
    if (res.k) { k.cut(P, HIS[res.k], 0.22); if (res.when !== 'blow') k.cut(V, HIS[res.real], lead); }
    k.go(V, P.x + 34, Math.max(0.07, lead), k.eIn); sfx(res.real === 'F' ? 'whoosh_f' : 'whoosh_s', 0.8); yield Math.max(0.07, lead); sc.stage.st.top = 'r'; health(); contact(P, -1, res.dmg / 4, res.dmg); k.halt(P);
    if (res.dmg > 2) { k.play(P, 'launch', 0.3); P.trail = 0.3; k.hop(P, P.x - 48, 18, 0.38); P.land = 'tumble'; } else { k.play(P, 'hit', 0.3, 1, 2); k.go(P, P.x - 30, 0.34, k.eOut); P.skid = 0.4; }
    look(1.3, (P.x + V.x) / 2 - 10); yield 0.6;
  }

  // What you could have seen: the same blow once more, slowly, with a ring where the truth was. A touch ends it
  function* again(res) {
    var b = res.b, t, end = b.show ? b.turn + 0.2 : b.swing; yield* stand(0.3); sc.taps = 0; sc.hush = true; sfx('silence', 1, 0.6); look(1.95, V.x - 8);
    sc.line = sc.replays++ < 3 ? (b.show || b.change ? 'HIS ' + (res.fooled === 'hips' ? 'FOOT HAD NOT LANDED' : 'HIPS SAID ' + U.NAME[b.real]) : 'HE LEANT INTO A ' + U.NAME[b.real]) : null;
    for (t = 0; t < end && !(sc.taps && t > 0.1); t += 1 / 60 * 0.42) { show(b, t); sc.ring = t > (b.change && res.fooled === 'hips' ? b.plant - 0.1 : b.start + 0.08) ? { foot: b.change && res.fooled === 'hips' } : null; yield 1 / 60; } if (!sc.taps) yield 0.5; sc.ring = null; sc.line = null; sc.hush = false; still();
  }

  function* exchange() {
    var F = sc.F, b, t0, t = -1, planted = false, up = false, cut = false, res, rest; yield* stand(F.chain ? 0.2 : 0.34); b = W.begin(F); if (sc.press && E.time - sc.pressT > 0.05) sc.press = null; sc.press = null; sc.pressed = null; V.watch.stir = F.m.stir; V.watch.amp = b.amp;
    sc.open = true; t0 = E.time + b.rest; sc.b = b;
    while (!sc.press) {
      t = E.time - t0; sc.t = t; if (t >= b.hit) break; if (t > 0 && !cut) show(b, t);
      if (!planted && t >= b.plant) { planted = true; thud(0.5); } if (!up && t >= b.sword) { up = true; sfx('draw', 1, 0.3); }
      if (!cut && t >= b.swing) { cut = true; k.cut(V, HIS[b.real], b.hit - b.swing); k.go(V, P.x + 40, b.hit - b.swing, k.eIn); sfx('swing', 0.8, 0.6); } yield 0;
    }
    rest = sc.press; sc.open = false; res = W.answer(F, rest ? rest.k : null, rest ? rest.t : b.hit); k.halt(P); k.halt(V); sc.log.push([F.n, b.real, b.show || '-', b.change || '-', b.rush ? 'rush' : '-', res.k || '-', res.when, +res.t.toFixed(2), +b.plant.toFixed(2), +b.swing.toFixed(2), F.p, F.r]);
    if (F.over === 'p') { yield* last(res); return; }
    if (res.won === 'p') yield* (res.when === 'blow' ? aside : yours)(res); else if (res.won === 'r') yield* his(res); else yield* clash(res); sc.pressed = null;
    if (F.over) { yield* lost(); return; }
    if (res.when === 'first') { sc.line = 'YOU MOVED FIRST'; yield 0.5; sc.line = null; } else if (res.won === 'r' && (res.fooled || sc.replays < 2)) { F.chain = false; yield* again(res); }
  }

  // ------------------------------------------------------------------ the first meeting. The world stands still where there is something to see
  function* lesson() {
    var m = { pace: 1.7, amp: 1.25 }, l = [['S', null, 'HE LEANS BACK. A STRIKE IS COMING. PRESS GUARD'], ['G', null, 'HE SINKS LOW. HE WILL GUARD. PRESS FEINT'], ['F', null, 'HE LEANS IN. A FEINT. PRESS STRIKE'], ['G', 'S', 'HIS SWORD SAYS STRIKE. HIS HIPS SAY GUARD. BELIEVE HIS HIPS']], i, b, t, stop, tries, want;
    V.watch.stir = 0.1; sc.teach = true;
    for (i = 0; i < l.length; i++) {
      yield* stand(0.4); yield 0.5; b = W.blow(m, Math.random, { real: l[i][0], show: l[i][1] }); stop = l[i][1] ? b.sword + 0.32 * b.s : b.plant; for (t = 0; t < stop; t += 1 / 60) { show(b, t); yield 1 / 60; } thud(0.5);
      want = W.ANSWER[b.real]; sc.line = l[i][2]; sc.ring = l[i][1] ? { foot: false } : null; sc.press = sc.pressed = null; sc.open = true; tries = 0;
      for (;;) { yield function () { return !!sc.press; }; if (sc.press.k === want) break; sfx('back'); sc.press = null; if (++tries > 0) sc.only = want; }
      sc.open = false; sc.only = null; sc.line = null; sc.ring = null; yield* yours({ k: want, real: b.real, dmg: 3, b: b, t: t, when: 'foot' }); sc.pressed = null;
    }
    sc.teach = false; yield* stand(0.4); sc.line = 'THE SOONER YOU ANSWER, THE DEEPER YOU CUT. BUT NEVER BEFORE HE BEGINS'; sc.taps = 0; for (t = 0; t < 3.4 && !(sc.taps && t > 0.3); t += 1 / 60) yield 1 / 60; sc.line = null;
  }

  function* last(res) { music(null); sc.hud = false; look(2, V.x - 10); res.dmg = 5; yield* yours(res); sfx('final_blow'); k.play(V, 'kneel', 0.5); V.land = ''; yield 0.7; look(1.8, V.x - 16); yield 1.7; sc.stage.over = 'p'; sc.o.done({ won: true, F: sc.F, log: sc.log }); }
  function* lost() { music(null); sc.hud = false; k.play(P, 'death', 0.8); P.land = ''; sfx('you_died'); look(1.7, P.x + 20); k.play(V, 'idle', 0); yield 1.7; sc.o.done({ won: false, F: sc.F, log: sc.log }); }
  function* main() { music('boss'); yield 0.1; if (sc.o.lesson) yield* lesson(); while (!sc.F.over) yield* exchange(); }

  var scene = sc = {
    sides: true,
    enter: function (o) {
      E = R.Engine; U = W.ui; sc = scene; sc.o = o; sc.F = W.start(o.night, o.draw, o.slow); sc.view = { p: sc.F.p, r: sc.F.r }; sc.lag = { p: sc.F.p, r: sc.F.r }; sc.press = sc.pressed = sc.line = sc.ring = sc.only = sc.b = null; sc.open = sc.teach = sc.hush = false; sc.taps = 0; sc.replays = o.lesson || o.night === 1 ? 0 : 1; sc.hud = true; sc.log = [];
      var L = U.layout(); sc.floors = [L.y - 22, L.y - 22]; sc.stage = R.NightSets.make(sc, 'n_nave'); sc.stage.mid = MID; k = sc.stage.kit; P = sc.stage.P; V = sc.stage.V; R.NightSets.place(sc.stage, MID, GAP / 2); sc.stage.busy = true; sc.stage.st.breathe(false);
      W.drive(V.who); V.watch = { hip: NONE, sword: NONE, amp: 1, stir: 0.1, t: 0, way: o.night - 1 }; k.play(V, 'rk_watch'); E.co(main);
    },
    update: function (dt) { sc.stage.busy = true; P.drift = V.drift = 0; V.watch.t += dt; sc.stage.update(dt); ['p', 'r'].forEach(function (q) { var l = sc.lag; l[q] = l[q] > sc.view[q] ? Math.max(sc.view[q], l[q] - dt * 9) : sc.view[q]; }); },
    draw: function (g) { var L = U.layout(); R.D.rect(g, 0, 0, E.W, E.H, 1); sc.stage.draw(g); if (sc.ring) ring(g); if (sc.hud) { U.top(g, sc); U.hand(g, sc); } if (sc.line) U.line(g, sc.line, L.top + 26, sc.hush ? 18 : R.Soot.BONE); },
    down: function (x, y) { var q = U.hit(x, y); if (q && sc.open) press(q); else sc.taps++; },
    up: function () { },
    key: function (q) { if ((q === 'S' || q === 'G' || q === 'F') && sc.open) press(q); else sc.taps++; }
  };
  function press(q) { if (sc.press || !sc.open) return; sc.press = { k: q, t: sc.t }; sc.pressed = q; sc.pressT = E.time; sfx('tick'); }
  function ring(g) {
    var q = sc.ring, st = sc.stage.st, z = Math.abs(st.screenX(P) - st.screenX(V)) / Math.max(4, Math.abs(P.x - V.x)), x = st.screenX(V) + (V.watch.hip.S - V.watch.hip.F) * 8.7 * z, y = sc.stage.floor, r = (q.foot ? 9 : 13) * z, X = q.foot ? x - 14 * z : x, Y = q.foot ? y - 4 * z : y - 20 * z, i, a;
    for (i = 0; i < 74; i++) { a = -2 + i / 74 * 6.6; R.D.rect(g, Math.round(X + Math.cos(a) * r * 1.2), Math.round(Y + Math.sin(a) * r * 0.8), i < 50 ? 2 : 1, i < 50 ? 2 : 1, R.Soot.HIS); }
  }
  R.Scenes = R.Scenes || {}; R.Scenes.wfight = scene;
})(globalThis.RIVAL = globalThis.RIVAL || {});
