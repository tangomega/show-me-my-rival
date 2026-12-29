// SHOW ME MY RIVAL 2.0 - "Watch him": how two bodies fight a blow that is read from his body, on any detailed stage. The prototype's scene (watch_fight.js) and the rooms of the night (src/night/night_watch.js) play the same one.
//   var D = R.Watch.duel(sc, { mid: () -> x of the room they stand around, span: how far they may leave it, shift: how far the picture stands to his side, gap, zoom, health(res): a blow has landed, show it })
//        and where the ground is no floor to stand on (ice_slip.js): idle(who) -> how he stands there, walk: { p, r } how they move, far: 0 for no standing off, tail(res, L, d) -> *: how the one who was hit goes, or nothing
//   sc: a scene with stage; read and written here: line, ring, hush, only, press, pressed, open, teach, taps, replays
//   *D.stand(t)  *D.yours(res)  *D.aside(res)  *D.his(res)  *D.clash(res)  *D.again(res)  *D.lesson()      D.show(b, t)  D.thud(v)  D.look(zoom, x)  D.still()  D.tick(dt)  D.ring(g)  D.start(way)
//   res: { k: your blow or null, real, when, t, b: the blow (watch.rule.js), dmg, graze, fooled, deep }
(function (R) {
  'use strict';
  var W = R.Watch, M = Math, HIS = { S: 'strike', G: 'guard', F: 'feint' }, NONE = { S: 0, G: 0, F: 0 }, NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function buzz(a) { try { if (R.Engine.buzz) R.Engine.buzz(a); } catch (e) { /* no motor */ } }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  W.duel = function (sc, o) {
    var k = sc.stage.kit, P = sc.stage.P, V = sc.stage.V;
    function centre() { var c = (P.x + V.x) / 2, m = o.mid(); return clamp(c + clamp(m - c, -30, 30), m - o.span[0], m + o.span[1]); }
    function look(z, x) { var c = sc.stage.st.cam; c.zf = z; c.hold = x + (typeof o.shift === 'function' ? o.shift() : o.shift || 0); c.fast = 7; }
    function still() { var q = V.watch; q.hip = NONE; q.sword = NONE; }
    function start(way) { V.slip = true; W.drive(V.who); V.watch = { hip: NONE, sword: NONE, amp: 1, stir: 0.1, t: 0, way: way }; k.play(V, 'rk_watch'); }      // slip: his feet follow the pose, no step he did not mean
    function tick(dt) { P.drift = V.drift = 0; V.watch.t += dt; }

    // they come back to where a blow can begin, his body under his own hand again
    function* stand(t, far, near) {      // far: so much further off than where a blow begins. near: the picture closer than usual
      if (o.far === 0) far = 0; var idle = o.idle && o.idle('p') || 'idle', w = o.walk || {}, m = centre() + (far || 0) / 2, g = (o.gap + (far || 0)) / 2; k.halt(P); k.halt(V); P.y = V.y = 0; P.airborne = V.airborne = false; P.land = V.land = ''; P.flip = false; V.flip = true; still();
      if (Math.abs(P.x - (m - g)) > 3) { k.play(P, w.p || 'walk'); k.go(P, m - g, t, k.eIO); } else if (P.clip !== idle) k.play(P, idle, 0);
      if (Math.abs(V.x - (m + g)) > 3) { k.play(V, w.r || 'walk'); k.go(V, m + g, t, k.eIO); } else if (V.clip !== 'rk_watch') k.play(V, 'rk_watch'); look(o.zoom * (near || 1), m + 13); yield t + 0.02;
      if (P.clip !== idle) k.play(P, idle, 0); if (V.clip !== 'rk_watch') k.play(V, 'rk_watch');
    }
    // his body at the time t of the blow b
    function show(b, t) { var a = W.at(b, t), q = V.watch; q.hip = a.hip; q.sword = a.sword; q.amp = b.amp; }
    // the foot lands: the one sound he cannot help, the same for every blow
    function thud(v) { sfx('step', 0.55, v); if (k.burst) k.burst('dust', V.x - 8, -1, 3, -M.PI / 2, 1.6, 0.8); }

    // ------------------------------------------------------------------ what a blow looks like
    function contact(L, d, v, dmg) {
      L.white = 50; L.hurt = 0.2; k.hold(0.06 + 0.05 * v); k.shake(2 + 4 * v); k.kick(d * (4 + 4 * v), 2); k.punch(0.1 + 0.2 * v); k.spark(L.x - d * 5, -30, 10 + 12 * v | 0, d > 0 ? -0.3 : M.PI + 0.3, 1.4, 280, 23, 21); if (dmg) k.blood(L.x, -28, 4 + dmg * 2, d > 0 ? -0.35 : M.PI + 0.35);
      if (v > 0.9) k.impact(1, 1, d > 0 ? 10 : 19, 18); sfx('hit', 1.05 - 0.4 * v, 0.8 + 0.2 * v); if (v > 0.9) sfx('deathblow', 0.9, 0.7); buzz(d > 0 ? [14] : [40]);
    }
    // Each blow has one way to land, the same for both: a STRIKE comes down from above, a GUARD stands wide and he bounces off it, a FEINT goes in low and round. Whoever wins stands in it, still, while the other is thrown clear: the eye stays where they met, so that you see who had to go
    function* yours(res) {
      var deep = res.deep || res.when === 'hips', a = res.k, lead = 0.13, x; k.cut(V, HIS[res.real], lead + 0.08); x = (P.x + V.x) / 2;
      if (a === 'G') { k.cut(P, 'parry', 0); k.go(P, V.x - 42, lead, k.eOut); k.go(V, V.x - 6, lead, k.eIn); yield lead; k.spark(V.x - 22, -38, 14, -M.PI / 2, 2.6, 240, 23, 22); }
      else if (a === 'F') { P.trail = 0.4; k.cut(P, 'spincut', lead + 0.05); k.go(P, V.x - 30, lead, k.eOut); yield lead + 0.05; }
      else { k.play(P, 'leap', 0.06); k.lift(P, -20, 0.07, k.eOut); k.go(P, V.x - 32, lead + 0.05, k.eLin); yield 0.08; k.cut(P, 'aerial', 0.09); k.lift(P, 0, 0.09, k.eIn); yield 0.09; }
      sc.stage.st.top = 'p'; o.health(res); contact(V, 1, deep ? 1 : 0.55, res.dmg); k.halt(V); k.halt(P); P.y = 0; P.trail = 0; look(1.24, x + 22);
      if (o.tail) { yield* o.tail(res, V, 1); return; }
      if (deep) { V.trail = 0.4; k.play(V, 'launch', 0.3); k.hop(V, V.x + 72, 26, 0.42); V.land = 'land'; } else { k.play(V, 'stagger', 0.42); k.go(V, V.x + 46, 0.36, k.eOut); V.skid = 0.4; }
      yield deep ? 0.62 : 0.48; k.play(P, 'idle', 0);
    }
    function* aside(res) {
      var lead = Math.max(0.05, Math.min(0.12, res.b.hit - res.t)); k.cut(P, res.k === 'F' ? 'feint' : 'parry', res.k === 'F' ? lead : 0); yield lead; sc.stage.st.top = 'p';
      k.spark((P.x + V.x) / 2, -34, 16, -M.PI / 2, 3, 240, 23, 22); k.hold(0.05); k.shake(2); k.go(P, P.x - 14, 0.22, k.eOut); P.skid = 0.22; sfx('parry', 1.1); sfx('clash_g', 1, 0.6); if (res.graze) { o.health(res); P.hurt = 0.12; k.blood(P.x, -30, 5, M.PI + 0.35); sfx('hit', 1.2, 0.6); } yield 0.3;
    }
    function* clash(res) {
      var lead = 0.13, m; k.cut(V, HIS[res.real], lead); k.cut(P, HIS[res.k], lead); k.go(P, V.x - 40, lead, k.eOut); yield lead;
      k.play(P, 'lock'); k.play(V, 'lock'); m = (P.x + V.x) / 2; k.spark(m, -36, 20, -M.PI / 2, 3, 260, 23, 22); k.hold(0.06); k.shake(4); sfx('clash', 0.9); look(1.9, m); yield 0.26; o.health(res); P.hurt = 0.1; sfx('shove', 1, 0.8); k.play(P, 'skid'); k.go(P, P.x - 24, 0.28, k.eOut); P.skid = 0.3; k.shake(3); yield 0.32;
    }
    function* his(res) {
      var lead = res.k ? (res.when === 'blow' ? Math.max(0.04, Math.min(0.12, res.b.hit - res.t)) : 0.15) : 0, x = (P.x + V.x) / 2;
      if (res.k) { k.cut(P, HIS[res.k], 0.22); if (res.when !== 'blow') k.cut(V, HIS[res.real], lead); }
      k.go(V, P.x + 34, Math.max(0.07, lead), k.eIn); yield Math.max(0.07, lead); sc.stage.st.top = 'r'; o.health(res); contact(P, -1, Math.max(0.6, res.dmg / 4), res.dmg); k.halt(P); k.halt(V); look(1.18, x - 20);
      if (o.tail) { yield* o.tail(res, P, -1); return; }
      k.play(P, 'launch', 0.3); P.trail = 0.3; k.hop(P, P.x - (res.dmg > 2 ? 60 : 46), res.dmg > 2 ? 22 : 13, 0.38); P.land = 'tumble'; yield 0.64;
    }

    // What you could have seen: the same blow once more, slowly, with a ring where the truth was. A touch ends it
    function* again(res) {
      var b = res.b, t, end = b.show ? b.turn + 0.2 : b.swing; yield* stand(0.3); sc.taps = 0; sc.hush = true; sfx('silence', 1, 0.6); look(1.95, V.x - 8);
      sc.line = sc.replays++ < 3 ? (b.show || b.change ? 'HIS ' + (res.fooled === 'hips' ? 'FOOT HAD NOT LANDED' : 'HIPS SAID ' + NAME[b.real]) : 'HE LEANT INTO A ' + NAME[b.real]) : null;
      for (t = 0; t < end && !(sc.taps && t > 0.1); t += 1 / 60 * 0.42) { show(b, t); sc.ring = t > (b.change && res.fooled === 'hips' ? b.plant - 0.1 : b.start + 0.08) ? { foot: b.change && res.fooled === 'hips' } : null; yield 1 / 60; } if (!sc.taps) yield 0.5; sc.ring = null; sc.line = null; sc.hush = false; still();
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
    function ring(g) {
      var q = sc.ring, st = sc.stage.st, z = M.abs(st.screenX(P) - st.screenX(V)) / M.max(4, M.abs(P.x - V.x)), x = st.screenX(V) + (V.watch.hip.S - V.watch.hip.F) * 8.7 * z, y = sc.stage.floor, r = (q.foot ? 9 : 13) * z, X = q.foot ? x - 14 * z : x, Y = q.foot ? y - 4 * z : y - 20 * z, i, a;
      for (i = 0; i < 74; i++) { a = -2 + i / 74 * 6.6; R.D.rect(g, M.round(X + M.cos(a) * r * 1.2), M.round(Y + M.sin(a) * r * 0.8), i < 50 ? 2 : 1, i < 50 ? 2 : 1, R.Soot.HIS); }
    }
    return { stand: stand, show: show, thud: thud, look: look, still: still, start: start, tick: tick, yours: yours, aside: aside, his: his, clash: clash, again: again, lesson: lesson, ring: ring };
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
