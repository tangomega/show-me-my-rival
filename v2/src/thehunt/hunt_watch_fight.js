// SHOW ME MY RIVAL 2.0 - one stage of the Hunt read from his body, on the detailed stage. E.go('hfight', { i: stage 0..4, F: a state of R.HuntWatch or null, again, lesson, done(res) })
// The rule is hunt_watch.rule.js, his body and the exchange of one blow src/watch/*, the big scenes R.HuntMoves' (hunt_moves.js) and the beatings R.HuntShow's. This file only says what comes after what.
//   While a rush runs nobody stands still: you go backwards, he comes after you, and the end of one blow is already the beginning of the next.
// What others may replace (each a function* (S, sc, ...), S the stage of R.Classic):   R.HuntFlow.turned(S, sc, res)  a blow in the middle of a rush is turned: short, he does not stop     .hit(S, sc, res)   he hits you, the rush is over
//   .reach(S, sc, res)  the last blow of a rush is turned, he has reached too far; R.HuntMoves.pull follows    .mine(S, sc, res) / .his(S, sc, res)  the last stage: one of you is driven back     .dark(g, sc)  what is seen in the dark, painted over the picture     .foot(sc, k, v)  his foot lands: its sound
(function (R) {
  'use strict';
  var W = R.Watch, X = R.HuntWatch, M = Math, HIS = { S: 'strike', G: 'guard', F: 'feint' }, GAP = 58, HF = R.HuntFlow = {}, E, U, MV, sc, D, k, P, V, S;
  function sfx(n, p, v) { MV.sfx(n, p, v); }
  function music(n, f) { try { R.Audio.music(n, f === undefined ? 0.8 : f); } catch (e) { /* silent */ } }
  function seen(q) { var s = R.Save.data.seen; if (s['h_' + q]) return true; s['h_' + q] = true; return false; }
  function* safe(gen) { try { return yield* gen; } catch (e) { if (typeof console !== 'undefined') console.error('the hunt: ' + (e && e.stack || e)); MV.place(S); on(); } }      // a scene that breaks must not stop the fight
  function* card(lines) { sc.line = null; sc.cardLines = lines; sc.taps = 0; yield 0.3; yield function () { return sc.taps > 0; }; sc.taps = 0; sc.cardLines = null; sfx('select'); }
  function on() { S.busy = true; S.st.breathe(false); P.free = V.free = true; D.start(0); V.watch.stir = 0.16; S.st.anchor = S.mid; sc.eyes = true; }      // his body is under the hand of R.Watch. anchor: or the stage lets the two of them stroll about by themselves while he winds up
  function off() { sc.eyes = false; sc.press = sc.pressed = null; sc.open = false; D.still(); P.free = V.free = false; S.busy = false; S.st.anchor = null; }

  // ------------------------------------------------------------------ one blow
  // He is where he has to be for the next one while his weight already goes: nobody waits for anybody's feet
  function follow(sec) { var m = (P.x + V.x) / 2; if (V.clip !== 'rk_watch') k.play(V, 'rk_watch'); k.go(V, P.x + GAP, sec, k.eOut); D.look(1.55, P.x + GAP / 2 + 13); return m; }
  function* blow() {
    var F = sc.F, d = R.HuntGame.draw, b, t0, t, foot = false, up = false, cut = false, z, r, first;
    if (!F.now) { X.rush(F, d); if (sc.soon) F.now.rest = Math.min(0.45, F.now.rest); sc.soon = false; } b = X.blow(F, d); first = b.rest > 0; S.mid = P.x + GAP / 2; sc.n = b.n; sc.at = b.i;
    if (first) yield* D.stand(0.3); else follow(0.22 * b.s); V.watch.amp = b.amp; sc.b = b; sc.press = sc.pressed = null; t0 = E.time + b.rest;
    while (!sc.press) {
      t = E.time - t0; sc.t = t; sc.open = t >= 0; if (t >= b.hit) break; if (t > 0 && !cut) D.show(b, t);
      if (!foot && t >= b.plant) { foot = true; sc.footAt = E.time; sc.footK = b.real; HF.foot(sc, b.real, 0.6); if (k.burst) k.burst('dust', V.x - 8, -1, 3, -M.PI / 2, 1.6, 0.8); } if (!up && t >= b.sword) { up = true; sfx('draw', 1, 0.3); }
      if (!cut && t >= b.swing) { cut = true; k.cut(V, HIS[b.real], b.hit - b.swing); k.go(V, P.x + 40, b.hit - b.swing, k.eIn); sfx('swing', 0.8, 0.6); } yield 0;
    }
    z = sc.press; sc.open = false; k.halt(P); k.halt(V); r = X.answer(F, b, z ? z.k : null, z ? z.t : b.hit); if (sc.o.log) sc.o.log(r); R.HuntGame.keep(F); r.health = function () { landed(r); }; return r;
  }
  function landed(r) { if (r.done) return; r.done = true; sc.view = R.Hunt.clone(sc.F); R.Sign.hit(sc, { by: r.won, k: r.k, real: r.real, big: r.won === 'p' && r.left ? 0.6 : 1 }); if (r.won && !r.left) sc.near = { by: r.won, k: r.won === 'p' ? r.k || 'S' : r.real || 'S', heavy: r.won === 'p' || r.dmg > 2 || sc.F.over ? 1 : 0.5 }; }
  function has(r, q) { return r.ev.indexOf(q) >= 0; }

  // ------------------------------------------------------------------ what it looks like (the plain way; other files put their own in its place)
  HF.foot = function (s, q, v) { sfx('step', { S: 0.45, G: 0.6, F: 0.8 }[q], v); };
  HF.turned = function* (S, sc, res) {
    var lead = 0.12, back = { hips: 10, foot: 26, blow: 40 }[res.when]; k.cut(V, HIS[res.real], lead); k.go(V, P.x + 40, lead, k.eIn); k.cut(P, res.k === 'F' ? 'feint' : res.k === 'G' ? 'parry' : 'strike', res.k === 'G' ? 0 : lead); yield lead; S.st.top = 'p';
    k.spark((P.x + V.x) / 2, -34, 14, -M.PI / 2, 2.8, 240, 23, 22); k.hold(0.045); k.shake(2.5); k.punch(0.1); sfx('parry', 1.1 - 0.05 * res.b.i, 0.9); sfx('clang', 0.9, 0.5); MV.buzz([10]); res.health(); k.go(P, P.x - back, 0.2, k.eOut); P.skid = 0.18; yield 0.1;
  };
  HF.hit = function* (S, sc, res) { yield* D.his(res); };
  HF.reach = function* (S, sc, res) { res.deep = true; yield* D.yours(res); };
  HF.mine = function* (S, sc, res) { yield* HF.turned(S, sc, res); k.go(V, V.x + (res.when === 'hips' ? 34 : 20), 0.2, k.eOut); k.play(V, 'hit', 0.2); k.go(P, V.x - 40, 0.2, k.eOut); yield 0.16; };
  HF.his = function* (S, sc, res) { yield* D.his(res); };
  // The dark: nothing is there but where his foot lands, for as long as a spark lives, and what glints when steel meets
  HF.dark = function (g, sc) {
    var st = sc.stage.st, a = E.time - (sc.footAt === undefined ? -9 : sc.footAt), y0 = 0, y1 = U.layout().y, V = sc.stage.V, x = st.screenX(V), f = sc.stage.floor, u = M.max(0, 1 - a / 0.5), dx = { S: 20, G: 0, F: -24 }[sc.footK] || 0, i, r; R.D.rect(g, 0, y0, 180, y1 - y0, 0);
    R.D.rect(g, x - 5, f - 62, 3, 2, 22); if (u > 0) for (i = 0; i < 26; i++) { r = (0.3 + 0.7 * (1 - u)) * (sc.footK === 'G' ? 26 : 16); R.D.rect(g, M.round(x + dx + M.cos(i / 26 * 6.283) * r), M.round(f + M.sin(i / 26 * 6.283) * r * 0.22), 2, 1, u > 0.4 ? 23 : 21); }
  };

  // ------------------------------------------------------------------ the fight
  function* main() {
    var F = sc.F, Q = sc.def, r; music(Q.music); sc.hud = false; sc.wide = 1; if (sc.o.again) yield 0.5; else yield* safe(MV.enter[Q.id](S, sc)); sc.wide = 0; sc.hud = true; on(); yield* D.stand(0.3);
    r = seen('wcard' + sc.o.i); if (!sc.o.again || !r) yield* card([Q.name].concat(Q.watch));
    while (!F.over) {
      r = yield* safe(blow()); if (!r) continue; sc.dim = 0;
      if (X.STAGES[F.i].turn) { yield* safe(R.Brutal.weave(S, sc, r.won === 'p' ? HF.mine(S, sc, r) : HF.his(S, sc, r))); landed(r); if (r.won === 'r' && !F.over) F.rest = true; continue; }
      if (has(r, 'caught') && !F.over) { yield* safe(grab(r)); yield* caught(); sc.pressed = null; continue; }      // the beating is the hit: nobody pays for one mistake twice
      if (r.won === 'r') { yield* safe(R.Brutal.weave(S, sc, HF.hit(S, sc, r))); landed(r); }
      else if (r.left) yield* safe(HF.turned(S, sc, r));
      else { yield* safe(R.Brutal.weave(S, sc, HF.reach(S, sc, r))); landed(r); off(); sc.wide = 1; sc.shed(); S.st.pace = 1.4; k.ts(1); yield* safe(MV.pull(S, sc, r.k, F.swords)); S.st.pace = 0; k.ts(1); sc.wide = 0; if (!F.over) on(); }
      sc.pressed = null;
    }
    yield* finish(r);
  }
  // His blow goes through whatever you did, and he has you by the coat
  function* grab(r) { var u = 0.12; k.cut(V, HIS[r.real], u); k.go(V, P.x + 34, u, k.eIn); if (r.k) k.cut(P, HIS[r.k], u); yield u; S.st.top = 'r'; landed(r); P.hurt = 0.3; k.play(P, 'hit', 0.3, 1, 2); k.blood(P.x, -28, 8, M.PI + 0.35); k.hold(0.1); k.shake(4); sfx('hit', 0.7, 1); MV.buzz([40]); yield 0.12; }
  function* caught() {
    var HS = R.HuntShow, l = sc.def.film, n; sc.line = 'NO ROAD LEFT'; sc.soon = true; yield 0.35; sc.line = null; off(); if (l.length && HS && HS.ready()) { n = R.HuntGame.film(l); sc.wide = 1; yield* safe(HS.beat(sc, n, { short: HS.seen(n), bare: !!sc.def.bare, shed: MV.opts.shed })); sc.wide = 0; music(sc.def.music); } sc.hud = true; MV.place(S); on(); sc.view = R.Hunt.clone(sc.F);
  }
  function* finish(r) {
    var F = sc.F, HS = R.HuntShow, Q = sc.def, won = F.over.winner === 'p', pn; off(); sc.line = null; sc.hud = false; sc.wide = 1; music(null, 0.4);
    if (!won) { sfx('you_died'); yield Q.bare ? 0.05 : 0.6; yield* safe(MV.lost(S, sc, r.real)); sc.o.done({ won: false, F: F }); return; }
    if (sc.o.i < 4) { yield* safe(MV.won(S, sc, sc.o.i)); if (Q.pay && HS && HS.ready()) { pn = R.HuntGame.film(Q.pay.n); yield* safe(HS.beat(sc, pn, { swap: true, until: pn === 6 ? 0 : Q.pay.until, bare: !!Q.pay.bare, shed: MV.opts.shed })); } sc.o.done({ won: true, F: F }); return; }
    yield* safe(MV.last(S, sc)); sc.choice = null; sc.choosing = true; yield function () { return sc.choice !== null; }; sc.choosing = false; sfx('seal'); yield* safe(MV.end[sc.choice](S, sc)); sc.o.done({ won: true, F: F, end: sc.choice });
  }

  // ------------------------------------------------------------------ the screen: your health, the swords in his back, the road behind you, how far this rush has gone
  HF.top = function (g, sc) {
    var F = sc.view, y = U.layout().top, K = R.Soot, T = W.ui.T, i, w, s = X.STAGES[F.i]; K.slab(g, 0, y + 25, false);
    if (s.turn) { T(g, 'YOU', 3, y + 4, K.BONE); T(g, 'HIM', 177, y + 4, K.ASH, 'right'); w = 128; R.D.rect(g, 26, y + 7, w, 1, K.DUST); i = 26 + M.round(w * F.road / F.roadMax); R.D.rect(g, 26, y + 5, i - 26, 5, K.WHITE); R.D.rect(g, i, y + 2, 2, 11, K.HIS); return; }
    T(g, 'YOU', 3, y + 4, K.BONE); for (i = 0; i < F.max; i++) R.D.rect(g, 24 + i * 5, y + 4, 4, 7, i < F.hp ? K.WHITE : K.DEEP);
    for (i = 0; i < F.all; i++) { w = 173 - i * 9; R.D.rect(g, w, y + 2, 2, 11, i < F.swords ? K.HIS : K.DEEP); R.D.rect(g, w - 2, y + 9, 6, 1, i < F.swords ? K.HIS : K.DEEP); }
    T(g, 'ROAD', 3, y + 16, K.ASH); for (i = 0; i < F.roadMax; i++) R.D.rect(g, 30 + i * 9, y + 18, 7, 3, i < F.road ? F.road < 3 ? K.HIS : K.BONE : K.DEEP);
    if (F.now || sc.n) { for (i = 0; i < sc.n; i++) R.D.rect(g, 174 - (sc.n - 1 - i) * 7, y + 17, 5, 5, i < sc.at ? K.WHITE : i === sc.at ? K.GREY : K.DEEP); }
  };

  var scene = {
    sides: true,
    enter: function (o) {
      E = R.Engine; U = R.HuntUI; MV = R.HuntMoves; sc = scene; sc.o = o; sc.F = o.F; sc.def = R.HuntStages[o.i]; sc.view = R.Hunt.clone(o.F); sc.lag = 0; sc.wide = 1; sc.wideK = 1; sc.hud = sc.eyes = sc.open = sc.hush = sc.teach = false; sc.taps = 0; sc.n = sc.at = 0; sc.replays = 9;
      sc.cover = sc.line = sc.cardLines = sc.press = sc.pressed = sc.only = sc.ring = sc.choice = sc.b = null; sc.choosing = false; sc.films = 0; sc.stopT = 0; sc.slide = 0; sc.footAt = undefined; sc.sign = null;
      var L = W.ui.layout(); sc.floors = [L.y - 22, Math.min(E.H - 60, L.y + 34)]; MV.opts.karma.step = o.i; sc.stage = S = R.Classic.stage(sc, sc.def.set); k = S.kit; P = S.P; V = S.V; R.Sign.quiet(S, sc); sc.shed(o.F); MV.place(S);
      D = W.duel(sc, { mid: function () { return S.mid; }, span: [400, 400], gap: GAP, zoom: 1.55, health: landed }); sc.co = E.co(main);
    },
    shed: function (F) { F = F || sc.F; var i = sc.o.i, before = [0, 2, 5, 7, 9][i]; MV.opts.shed = i === 4 ? 6 : Math.min(6, Math.floor((before + F.all - F.swords) * 6 / 9)); },
    tapped: function () { if (sc.taps > 0) { sc.taps = 0; return true; } return false; },
    update: function (dt) { var w = sc.wide, u; if (sc.eyes) { S.busy = true; D.tick(dt); } S.update(dt); if (R.HuntSheets && (sc.cardLines || sc.b && sc.b.rest)) R.HuntSheets.warm(1); sc.wideK = w > sc.wideK ? Math.min(1, sc.wideK + dt * 5) : Math.max(w, sc.wideK - dt * 4); u = sc.wideK; sc.slide = Math.round(u * u * (3 - 2 * u) * 100); },
    draw: function (g) {
      var L = W.ui.layout(); R.D.rect(g, 0, 0, E.W, E.H, 1); if (sc.cover) sc.cover(g, sc); else { try { S.draw(g); } catch (e) { console.error('the hunt, a picture: ' + (e && e.stack || e)); S.st.wild = null; } if (sc.over) sc.over(g, sc); if (sc.def.id === 'dark' && sc.eyes && !sc.cardLines) HF.dark(g, sc); if (sc.eyes) R.Sign.draw(g, sc); if (sc.ring) D.ring(g); }
      if (sc.hud && !sc.cover) { HF.top(g, sc); g.save(); g.translate(0, sc.slide); W.ui.hand(g, sc); g.restore(); }
      if (sc.choosing) U.ending(g, sc); if (sc.line && !sc.cardLines && !sc.cover) { if (sc.eyes) W.ui.line(g, sc.line, L.top + 34, R.Soot.BONE); else U.line(g, sc, E.H - 26, 10); } if (sc.cardLines) U.card(g, sc.cardLines);
    },
    down: function (x, y) { var q; if (sc.choosing) { sc.pressed = U.hit(sc, x, y); return; } q = sc.eyes && !sc.cardLines ? W.ui.hit(x, y) : null; if (q) { if (sc.open) press(q); } else sc.taps++; },
    up: function (x, y) { if (!sc.choosing) return; var q = U.hit(sc, x, y), p = sc.pressed; sc.pressed = null; if (q && q === p && sc.choice === null) sc.choice = q; },
    key: function (q) { q = { s: 'S', g: 'G', f: 'F', S: 'S', G: 'G', F: 'F', '1': 'S', '2': 'G', '3': 'F' }[q]; if (sc.choosing) { if (q && sc.choice === null) sc.choice = q; return; } if (q && sc.eyes && sc.open) press(q); else sc.taps++; }
  };
  function press(q) { if (sc.press || !sc.open) return; sc.press = { k: q, t: sc.t }; sc.pressed = q; sfx('tick'); }
  R.Scenes = R.Scenes || {}; R.Scenes.hwatch = scene;
  X.use = function () { X.on = true; R.Scenes.hfight = scene; };      // the switch, thrown by the build (--watch): from then on this scene is the Hunt's fight
})(globalThis.RIVAL = globalThis.RIVAL || {});
