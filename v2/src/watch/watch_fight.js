// SHOW ME MY RIVAL 2.0 - prototype "Watch him": the fight on the detailed stage. E.go('wfight', { night, lesson: bool, slow: factor, done(result) })
// He is never still. Out of that a blow begins, first in his hips; you answer when you dare. The rule and every time in it are watch.rule.js, his body watch_body.js; here they meet the clock.
(function (R) {
  'use strict';
  var W = R.Watch, U, E, D, sc, k, P, V, MID = 200, GAP = 58, HIS = { S: 'strike', G: 'guard', F: 'feint' };
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function music(n) { try { R.Audio.music(n, 0.7); } catch (e) { /* silent */ } }

  function health() { sc.view = { p: sc.F.p, r: sc.F.r }; }
  function* exchange() {
    var F = sc.F, b, t0, t = -1, planted = false, up = false, cut = false, res, rest; yield* D.stand(F.chain ? 0.2 : 0.34); b = W.begin(F); if (sc.press && E.time - sc.pressT > 0.05) sc.press = null; sc.press = null; sc.pressed = null; V.watch.stir = F.m.stir; V.watch.amp = b.amp;
    sc.open = true; t0 = E.time + b.rest; sc.b = b;
    while (!sc.press) {
      t = E.time - t0; sc.t = t; if (t >= b.hit) break; if (t > 0 && !cut) D.show(b, t);
      if (!planted && t >= b.plant) { planted = true; D.thud(0.5); } if (!up && t >= b.sword) { up = true; sfx('draw', 1, 0.3); }
      if (!cut && t >= b.swing) { cut = true; k.cut(V, HIS[b.real], b.hit - b.swing); k.go(V, P.x + 40, b.hit - b.swing, k.eIn); sfx('swing', 0.8, 0.6); } yield 0;
    }
    rest = sc.press; sc.open = false; res = W.answer(F, rest ? rest.k : null, rest ? rest.t : b.hit); k.halt(P); k.halt(V); sc.log.push([F.n, b.real, b.show || '-', b.change || '-', b.rush ? 'rush' : '-', res.k || '-', res.when, +res.t.toFixed(2), +b.plant.toFixed(2), +b.swing.toFixed(2), F.p, F.r]);
    if (F.over === 'p') { yield* last(res); return; }
    if (res.won === 'p') yield* (res.when === 'blow' ? D.aside : D.yours)(res); else if (res.won === 'r') yield* D.his(res); else yield* D.clash(res); sc.pressed = null;
    if (F.over) { yield* lost(); return; }
    if (res.when === 'first') { sc.line = 'YOU MOVED FIRST'; yield 0.5; sc.line = null; } else if (res.won === 'r' && (res.fooled || sc.replays < 2)) { F.chain = false; yield* D.again(res); }
  }

  function* last(res) { music(null); sc.hud = false; D.look(2, V.x - 10); res.deep = true; yield* D.yours(res); sfx('final_blow'); k.play(V, 'kneel', 0.5); V.land = ''; yield 0.7; D.look(1.8, V.x - 16); yield 1.7; sc.stage.over = 'p'; sc.o.done({ won: true, F: sc.F, log: sc.log }); }
  function* lost() { music(null); sc.hud = false; k.play(P, 'death', 0.8); P.land = ''; sfx('you_died'); D.look(1.7, P.x + 20); k.play(V, 'idle', 0); yield 1.7; sc.o.done({ won: false, F: sc.F, log: sc.log }); }
  function* main() { music('boss'); yield 0.1; if (sc.o.lesson) yield* D.lesson(); while (!sc.F.over) yield* exchange(); }

  var scene = sc = {
    sides: true,
    enter: function (o) {
      E = R.Engine; U = W.ui; sc = scene; sc.o = o; sc.F = W.start(o.night, o.draw, o.slow); sc.view = { p: sc.F.p, r: sc.F.r }; sc.lag = { p: sc.F.p, r: sc.F.r }; sc.press = sc.pressed = sc.line = sc.ring = sc.only = sc.b = null; sc.open = sc.teach = sc.hush = false; sc.taps = 0; sc.replays = o.lesson || o.night === 1 ? 0 : 1; sc.hud = true; sc.log = [];
      var L = U.layout(); sc.floors = [L.y - 22, L.y - 22]; sc.stage = R.NightSets.make(sc, 'n_nave'); sc.stage.mid = MID; k = sc.stage.kit; P = sc.stage.P; V = sc.stage.V; R.NightSets.place(sc.stage, MID, GAP / 2); sc.stage.busy = true; sc.stage.st.breathe(false);
      D = W.duel(sc, { mid: function () { return MID; }, span: [12, 10], gap: GAP, zoom: 1.55, health: health }); D.start(o.night - 1); E.co(main);
    },
    update: function (dt) { sc.stage.busy = true; D.tick(dt); sc.stage.update(dt); ['p', 'r'].forEach(function (q) { var l = sc.lag; l[q] = l[q] > sc.view[q] ? Math.max(sc.view[q], l[q] - dt * 9) : sc.view[q]; }); },
    draw: function (g) { var L = U.layout(); R.D.rect(g, 0, 0, E.W, E.H, 1); sc.stage.draw(g); if (sc.ring) D.ring(g); if (sc.hud) { U.top(g, sc); U.hand(g, sc); } if (sc.line) U.line(g, sc.line, L.top + 26, sc.hush ? 18 : R.Soot.BONE); },
    down: function (x, y) { var q = U.hit(x, y); if (q && sc.open) press(q); else sc.taps++; },
    up: function () { },
    key: function (q) { if ((q === 'S' || q === 'G' || q === 'F') && sc.open) press(q); else sc.taps++; }
  };
  function press(q) { if (sc.press || !sc.open) return; sc.press = { k: q, t: sc.t }; sc.pressed = q; sc.pressT = E.time; sfx('tick'); }
  R.Scenes = R.Scenes || {}; R.Scenes.wfight = scene;
})(globalThis.RIVAL = globalThis.RIVAL || {});
