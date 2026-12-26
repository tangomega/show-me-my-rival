// SHOW ME MY RIVAL 2.0 - one stage of the Hunt on the detailed stage. E.go('hfight', { i: stage 0..4, F: a state of R.Hunt, again: bool, done(res) })
// The rules are R.Hunt's, the words R.HuntStages', the pictures R.Classic's exchanges (sets h_*) and R.HuntMoves'. This file only says what comes after what.
(function (R) {
  'use strict';
  var E, N, U, M, sc, NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function sfx(n, p, v) { M.sfx(n, p, v); }
  function music(n, f) { try { R.Audio.music(n, f === undefined ? 0.8 : f); } catch (e) { /* silent */ } }

  // What just happened, in one or two true sentences.
  function told(r, F) {
    var a = NAME[r.p], b = NAME[r.r], k = NAME[r.k], e = r.ev, has = function (q) { return e.indexOf(q) >= 0; };
    if (r.run) return 'HE HITS AIR' + (has('forgot') ? '. YOUR RED IS LOST' : '');
    if (F.both) {
      if (F.over && F.over.both) return 'BOTH FALL. HE GETS UP';
      if (r.won === 'x') return 'BOTH ' + a + (has('sword') && has('stab') ? '. ONE IN EACH OF YOU' : has('sword') ? '. ONE GOES INTO HIM' : has('stab') ? '. ONE GOES INTO YOU' : '. IT IS RED FOR BOTH NOW');
      if (r.won === 'p') return 'YOUR ' + a + ' BEATS ' + b + (has('sword') ? '. A SWORD GOES INTO HIM' : '') + (has('arm') && !F.over ? '. HIS ' + k + ' IS RED NOW' : '');
      return 'HIS ' + b + ' BEATS ' + a + (has('stab') ? '. A SWORD GOES INTO YOU' : '') + (has('open') && !F.over ? '. YOUR ' + k + ' IS RED NOW' : '');
    }
    if (r.won === 'p') return (r.same ? 'BOTH ' + a : 'YOUR ' + a + ' BEATS ' + b) + (has('sword') ? '. ONE SWORD LESS' : has('hold') ? '. HE IS DOWN' : r.back > 0 ? '. HE STOPS. HIS HIT TAKES 1' : r.heal ? '. YOU BREATHE. +1 HEALTH' : '. HE FEELS NOTHING' + '');
    return (r.same ? 'BOTH ' + a : 'HIS ' + b + ' BEATS ' + a) + '. YOU LOSE ' + r.dmg + (has('loose') ? '. HE IS UP. YOUR ' + NAME[r.was.held] + ' STAYS RED' : '') + (has('open') && !F.over && !(has('loose') && r.was.held === r.k) ? '. YOUR ' + k + ' IS RED' + (F.p.hand[r.k] ? ' NOW' : ', NEXT HAND') : '');
  }
  // What the two of you do in this very moment, as far as it has been seen: first what he has learnt about you, then what you have about him
  function strip() {
    var F = sc.F, s = N.sit(F), y = N.knows(F), q; if (y) return [U.YOU[F.both && s === 'miss' ? 'tie' : s] + U.DOES[y.k], 'HE HAS SEEN IT ' + (y.n === 2 ? 'TWICE' : y.n + ' TIMES')];
    q = N.known(F).filter(function (z) { return z.sit === s; })[0]; if (!q || !F.r.hand[q.k]) return null; return [U.HE[s] + U.DOES[q.k] + 'S', F.shy === s ? 'BUT HE NOTICED. MAYBE A TRAP' : q.n + ' TIMES OF ' + q.of + '. AND NOW?'];
  }
  function* card(lines) { sc.cardLines = lines; sc.taps = 0; yield 0.3; yield function () { return sc.taps > 0; }; sc.taps = 0; sc.cardLines = null; sfx('select'); }
  function* say(text, sec, c) { sc.line = text; sc.lineC = c || 0; sc.taps = 0; var t = sec; while (t > 0 && !sc.taps) { yield 0.05; t -= 0.05; } sc.taps = 0; }
  function seen(q) { var s = R.Save.data.seen; if (s['h_' + q]) return true; s['h_' + q] = true; return false; }
  // A scene that breaks must not stop the fight: the stage is set anew and the next turn begins.
  function* safe(gen) { try { return yield* gen; } catch (e) { if (typeof console !== 'undefined') console.error('the hunt: ' + (e && e.stack || e)); M.place(sc.stage); } }

  function* main() {
    var F = sc.F, S = sc.stage, D = sc.def, r, was, w, e, c;
    if (R.HuntSound) { R.HuntSound.on(); R.HuntSound.hear(F, sc.o.i); } music(D.music); sc.hud = false; sc.wide = 1; if (sc.o.again) yield 0.5; else yield* safe(M.enter[D.id](S, sc)); sc.wide = 0; sc.hud = true;
    if (!sc.o.again || !seen('card' + sc.o.i)) yield* card([D.name].concat(D.card));
    while (!F.over) {
      if (!F.now) N.seal(F, R.HuntGame.rng); R.HuntGame.keep(F);
      sc.view = N.clone(F); if (R.HuntSound) R.HuntSound.hear(F, sc.o.i); sc.strip = strip(); sc.choice = null; sc.picking = true; sc.clock = sc.o.i > 0 && !F.held ? 9 : 0; yield function () { return sc.choice !== null; }; sc.picking = false; sc.clock = 0; sc.clockLeft = undefined; c = sc.choice;
      was = N.clone(F); r = c === 'run' ? N.run(F, R.HuntGame.rng) : N.resolve(F, c, R.HuntGame.rng); r.was = was; R.HuntGame.keep(F); if (sc.o.log) sc.o.log(r);
      e = r.ev; sc.strip = null; sc.line = null; sc.last = r; if (r.p) sc.view.p.hand[r.p]--; sc.view.r.hand[r.r]--; if (sc.view.hid && sc.view.hid.indexOf(r.r) >= 0 && N.seen(sc.view)[r.r] < 0) sc.view.hid.splice(sc.view.hid.indexOf(r.r), 1);
      if (F.over) music(null, 0.4); sc.wide = 1; w = F.both ? (e.indexOf('sword') >= 0 || e.indexOf('stab') >= 0 ? 6 : 2) : r.dmg || (e.indexOf('dull') >= 0 ? 2 : 6);
      if (r.run) { hit(r); w = sc.line; sc.line = null; yield* safe(M.run(S, sc, r)); sc.line = w; }
      else {
        if (was.held) S.down = true; if (F.over && r.won === 'r') S.stay = true;      // the blow that ends you: nobody gets up from it
        yield* safe(S.exchange({ p: r.p, r: r.r, won: r.won === 'x' ? null : r.won, w: w, dmg: r.dmg, last: false }, { hit: function () { hit(r); } })); S.down = false;
        if (e.indexOf('loose') >= 0) yield* safe(M.loose(S, sc, r.r));
        if (F.both) { c = (e.indexOf('sword') >= 0 ? 1 : 0) + (e.indexOf('stab') >= 0 ? 2 : 0); if (c) yield* safe(M.stab(S, sc, [null, 'r', 'p', 'x'][c], c === 2 ? r.r : r.p)); }      // x: one goes into each, one scene
        else if (e.indexOf('sword') >= 0) yield* safe(M.pull(S, sc, r.k, F.swords));
        if (e.indexOf('hold') >= 0) yield* safe(M.down(S, sc, r.k));
        if (r.won === 'r' && !F.over && !F.both && sc.films < 1 && (sc.o.again || 0) < 3 && (r.dmg >= 5 || (r.dmg >= 3 && F.hp <= 4))) { sc.films++; yield 0.3; yield* film(); }
      }
      if (F.over) break;
      sc.wide = 0; sc.view = N.clone(F); sc.lag = F.hp; if (e.indexOf('hand') >= 0) { sfx('seal', 1, 0.5); if (!r.run && !seen('hand')) { yield 0.5; yield* card(['NEW HANDS', 'WHEN ONE OF YOU HAS ONE KIND LEFT, BOTH HOLD SIX AGAIN.' + (F.both ? '' : ' HIS HIT TAKES 2 AGAIN.')]); } }
    }
    yield* finish(r);
  }
  // You have looked at him too long: he is a step nearer, and what he does next is worse
  function late() {
    var F = sc.F, q = N.wait(F); if (!q) { sc.clockLeft = undefined; return; } sc.view = N.clone(F); R.HuntGame.keep(F); sc.clock = F.late < 3 ? 7 : 0; if (!sc.clock) sc.clockLeft = undefined;
    sc.line = F.both ? q.arms ? 'YOU WAITED. HIS ' + NAME[q.arms] + ' IS RED NOW' : 'YOU WAITED. YOUR ' + NAME[q.dulls] + ' IS RED NO MORE' : 'YOU WAITED. HE HITS HARDER'; sc.lineC = 18; sfx('hunt_step', 0.8, 1); sfx('hunt_heart', 1, 0.8); M.buzz([20, 40, 20]); if (E.shake) E.shake(2, 0.15);
  }
  function hit(r) { var F = sc.F, v = N.clone(F); if (R.HuntSound) R.HuntSound.hear(F, sc.o.i, r); if (F.t === 0 && !F.over) { v.p.hand = sc.view.p.hand; v.r.hand = sc.view.r.hand; v.hid = sc.view.hid; v.t = sc.view.t; } sc.view = v; sc.line = told(r, F); sc.lineC = r.won === 'r' ? 18 : 0; M.buzz(r.won === 'r' ? [30 + Math.min(60, r.w * 8)] : [12]); }
  // Caught: one of his beatings. Whole the first time, afterwards its last part.
  function* film() {
    var HS = R.HuntShow, l = sc.def.film, n = R.HuntGame.film(l); if (!l.length || !HS || !HS.ready()) return;
    sc.line = null; yield* safe(HS.beat(sc, n, { short: HS.seen(n), bare: !!sc.def.bare, shed: M.opts.shed })); sc.hud = true; M.place(sc.stage); if (sc.F.held) yield* safe(M.down(sc.stage, sc, 'S')); music(sc.def.music);
  }
  function* finish(r) {
    var F = sc.F, S = sc.stage, HS = R.HuntShow, D = sc.def, won = F.over.winner === 'p'; sc.picking = false; sc.strip = null;
    if (!won) { sfx('you_died'); yield D.bare ? 0.05 : 0.6; sc.line = null; sc.hud = false; yield* safe(M.lost(S, sc, r.r)); sc.o.done({ won: false, F: F }); return; }
    sc.line = null; sc.hud = false;
    if (sc.o.i < 4) { yield* safe(M.won(S, sc, sc.o.i)); if (D.pay && HS && HS.ready()) yield* safe(HS.beat(sc, R.HuntGame.film(D.pay.n), { swap: true, until: D.pay.until, bare: !!D.pay.bare, shed: M.opts.shed })); sc.o.done({ won: true, F: F }); return; }
    yield* safe(M.last(S, sc)); sc.wide = 1; sc.choice = null; sc.choosing = true; yield function () { return sc.choice !== null; }; sc.choosing = false; sfx('seal'); yield* safe(M.end[sc.choice](S, sc)); sc.o.done({ won: true, F: F, end: sc.choice });
  }

  var scene = {
    sides: true,
    enter: function (o) {
      E = R.Engine; N = R.Hunt; U = R.HuntUI; M = R.HuntMoves; sc = scene; sc.o = o; sc.F = o.F; sc.def = R.HuntStages[o.i]; sc.view = N.clone(o.F); sc.lag = o.F.hp; sc.films = 0;
      sc.wide = 1; sc.wideK = 1; sc.hud = false; sc.cover = null; sc.line = null; sc.lineC = 0; sc.strip = null; sc.cardLines = null; sc.picking = false; sc.choosing = false; sc.choice = null; sc.pressed = null; sc.taps = 0; sc.slide = 0; sc.last = null; sc.stopT = 0;
      var L = U.layout(); sc.floors = [L.y - 27, Math.min(E.H - 60, L.y + 34)];
      sc.shed(o.F); M.opts.karma.step = o.i; sc.stage = R.Classic.stage(sc, sc.def.set); M.place(sc.stage); sc.clock = 0; sc.clockLeft = undefined; if (o.F.both) N.brain(0); sc.co = E.co(main);
    },
    // how bare his back is: the whole Hunt pulls nine swords, the drawing has six. Last stage: it begins bare, and every sword you put in is one less in the ground
    shed: function (F) { F = F || sc.F; var i = sc.o.i, before = [0, 2, 5, 7, 9][i], out = F.both ? 0 : F.all - F.swords; M.opts.shed = F.both ? Math.max(0, 6 - F.all + F.swords) : Math.min(6, Math.floor((before + out) * 6 / 9)); },
    tapped: function () { if (sc.taps > 0) { sc.taps = 0; return true; } return false; },
    update: function (dt) {
      var w = sc.wide, u; sc.stage.update(dt); if (R.HuntSheets && (sc.picking || sc.cardLines)) R.HuntSheets.warm(2); if (sc.o.i > 1 && !sc.o.F.both) N.brain(3);      // he thinks the last stage through long before it comes
      if (sc.picking && !sc.cardLines && sc.clock > 0 && sc.choice === null && !sc.pressed) { sc.clock -= dt; sc.clockLeft = sc.clock / 7; if (sc.clock <= 0) late(); } sc.wideK = w > sc.wideK ? Math.min(1, sc.wideK + dt * 5) : Math.max(w, sc.wideK - dt * 4);
      u = sc.wideK; sc.slide = Math.round(u * u * (3 - 2 * u) * U.panelH); if (sc.lag > sc.view.hp) sc.lag = Math.max(sc.view.hp, sc.lag - dt * 14); else sc.lag = sc.view.hp;
    },
    draw: function (g) {
      var L = U.layout(), y; R.D.rect(g, 0, 0, E.W, E.H, 1); if (sc.cover) sc.cover(g, sc); else { sc.stage.draw(g); if (sc.over) sc.over(g, sc); }
      if (sc.hud && !sc.cover) { U.top(g, sc); U.hand(g, sc); }
      if (sc.choosing) U.ending(g, sc);
      if (sc.line && !sc.cardLines && !sc.cover) { y = sc.choosing ? E.H - U.endH - 8 : !sc.hud ? E.H - 26 : Math.min(E.H - 12, L.y + sc.slide - 1); U.line(g, sc, y, sc.lineC || 10); }
      if (sc.cardLines) U.card(g, sc.cardLines);
    },
    down: function (x, y) { sc.pressed = U.hit(sc, x, y); if (sc.pressed) sfx('tick'); },
    up: function (x, y) { var k = U.hit(sc, x, y), p = sc.pressed; sc.pressed = null; if ((sc.picking && !sc.cardLines) || sc.choosing) { if (k && k === p && sc.choice === null) sc.choice = k; return; } if (x > -999) sc.taps++; },
    key: function (k) { var m = { s: 'S', g: 'G', f: 'F', S: 'S', G: 'G', F: 'F', '1': 'S', '2': 'G', '3': 'F', r: 'run', R: 'run' }[k]; if (sc.choosing) { if (m && m !== 'run' && sc.choice === null) sc.choice = m; return; } if (sc.picking && !sc.cardLines) { if (m === 'run' ? N.mayRun(sc.view, 'p') : m && sc.view.p.hand[m] > 0) sc.choice = m; return; } sc.taps++; }
  };
  R.Scenes = R.Scenes || {}; R.Scenes.hfight = scene;
})(globalThis.RIVAL = globalThis.RIVAL || {});
