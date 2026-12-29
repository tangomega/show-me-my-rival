// SHOW ME MY RIVAL 2.0 - the rooms of the night where he is read from his body: what the fight scene (night_fight.js) plays and shows when F.watch is there. The rule: night_watch.rule.js; the two bodies: src/watch/watch_duel.js.
//   R.NightWatchShow.open(sc)            a fight begins on the stage of its room       *fight(sc, blow) -> the last result       update(dt)  draw(g)  down(x, y)  key(k)       told(r, F) -> a few words, or ''
// He is never still. Out of that a blow begins, first in his hips; you answer when you dare. The room answers with its own things (its stones, its bell, its pans) through the same hooks as ever; only the blow that ends a fight is one of the room's great phrases.
(function (R) {
  'use strict';
  var A = R.NightWatchShow = {}, W = R.Watch, X = R.NightWatch, M = Math, HIS = { S: 'strike', G: 'guard', F: 'feint' }, NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, E, U, N, S, D, sc, k, P, V, GAP = 58;
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  // The music hears how the fight stands (src/audio/night_score.js)
  function sound(hit, tide, start) { var F = sc.F; try { R.Audio.fight({ p: F.p.hp / F.p.max, r: F.r.hp / F.r.max, hit: hit, tide: tide, start: start }); } catch (e) { /* silent */ } }
  function on() { S.busy = true; S.pace = null; S.st.breathe(false); P.free = V.free = false; }

  // ------------------------------------------------------------------ bodies that show it their own way
  X.bend('kiln', { body: { amp: 1.4, zoom: 1.42, shift: 6 } }); X.bend('quarry', { body: { amp: 1.2, shift: 4 } });      // broad and bent: he has to lean further to be read as clearly
  // THE RINGER hangs head down by one ankle. Away from you and towards you are what they were; for a GUARD he cannot sink, so he draws himself up
  if (R.Ringer) R.Ringer.set('rk_watch', W.poses({
    N: { h: [0, 56], n: [0.6, 37.4], r: 180, g: [-4.6, 66] }, S: { h: [-5, 57], n: [-15, 41], b: 1, r: 152, g: [-13, 68] }, G: { h: [-2, 68], n: [2, 53], b: -3, r: 196, g: [-9, 74] }, F: { h: [5, 57], n: [16, 41], b: -1, r: 214, g: [4, 67] }
  }, {
    N: { a: [5.4, -24.6], s: -74, o: [-4.6, -24], u: [-108] }, S: { a: [-15, -15], s: -160, o: [-12, -20], u: [-150] }, G: { a: [9, -16], s: 78, o: [12, -20], u: [100] }, F: { a: [-9, -24], s: -196, o: [6, -25], u: [-60] }
  }, [{}, { a: [8, -22], s: -40 }, { a: [3, -25], s: -100 }]));

  A.open = function (scene) {
    var L, q; E = R.Engine; U = R.NightUI; N = R.Night; sc = scene; S = sc.stage; k = S.kit; P = S.P; V = S.V; L = U.layout(true); sc.press = sc.pressed = sc.only = sc.ring = sc.vow = null; sc.open = sc.teach = sc.hush = sc.eyes = false; sc.t = 0; sc.sign = null; R.Sign.quiet(S, sc); sc.replays = R.Save.data.seen.nagain || 0; sc.told = null;
    q = X.BENDS[sc.F.room]; q = q && q.body || {}; D = W.duel(sc, { mid: function () { return S.mid; }, span: q.span || [12, 10], gap: GAP, zoom: q.zoom || 1.55, shift: q.shift && q.shift.call ? function () { return q.shift(S); } : q.shift, health: landed, far: q.far, walk: q.walk, idle: q.idle && function (w) { return q.idle(S, w); }, tail: S.fort && S.fort.thrown && function (res, L, d) { return S.fort.thrown(S, sc.F, res, L, d); } }); sc.floors = [S.fort && S.fort.floors ? S.fort.floors(L, E.H)[0] : L.y - 22, E.H - 52]; sc.way = q.way; sc.amp = q.amp || 1; sound(null, null, true);
  };
  function start() { on(); D.start(sc.way === undefined ? sc.F.watch.level % W.WAYS.length : sc.way); sc.eyes = true; }
  function stop() { sc.eyes = false; V.slip = false; D.still(); S.busy = false; }

  // ------------------------------------------------------------------ one blow
  var R0 = null;                                                     // its result, for the moment in which it lands
  function landed(res) { if (sc.teach) return; var F = sc.F, r = R0; sc.view = N.clone(F); if (!F.over) sound(r.graze ? null : r.won); if (S.church) S.mid = R.NightSets.at(F); if (S.fort && S.fort.hit && r.won) S.fort.hit(S, F, r); tell(A.told(r, F), r.won === 'r' ? 18 : 0); res.done = true; R.Sign.hit(sc, { by: r.graze ? 'r' : r.won, k: r.k, real: r.real, big: r.graze || !r.won ? 0.6 : 1 }); if (r.won && !r.graze && (F.over || R.NightWatch.calm(F))) sc.near = { by: r.won, k: r.won === 'p' ? r.k || 'S' : r.real || 'S', heavy: r.deep || r.when === 'hips' || r.dmg > 2 ? 1 : 0.5 }; }
  function tell(s, c) { if (s) sc.told = { s: s, c: c, at: E.real, sec: 0.9 + s.length * 0.035 }; }
  function* exchange(blow) {
    var F = sc.F, q = F.watch, b, t0, t = -1, foot = false, up = false, cut = false, r, was, z;
    if (F.oath && !F.oath.p) { yield* D.stand(0.3); yield* vow(); }
    if (!F.now) N.seal(F, R.Game.rng); R.NightGame.keep(F); sc.view = N.clone(F); b = F.now.w; yield* comes(b); sc.press = sc.pressed = null; V.watch.stir = q.m.stir + (b.tide === 'open' ? 0.35 : 0); V.watch.amp = b.amp * sc.amp; sc.open = true; t0 = E.time + b.rest; sc.b = b;
    while (!sc.press) {
      t = E.time - t0; sc.t = t; if (t >= b.hit) break; if (t > 0 && !cut) D.show(b, t);
      if (!foot && t >= b.plant) { foot = true; D.thud(0.5); } if (!up && t >= b.sword) { up = true; sfx('draw', 1, 0.3); }
      if (!cut && t >= b.swing) { cut = true; k.cut(V, HIS[b.real], b.hit - b.swing); k.go(V, P.x + 40, b.hit - b.swing, k.eIn); sfx('swing', 0.8, 0.6); } yield 0;
    }
    z = sc.press; sc.open = false; k.halt(P); k.halt(V); was = N.clone(F); r = R0 = X.answer(F, z ? z.k : null, z ? z.t : b.hit, R.Game.rng); r.was = was; if (sc.o.log) sc.o.log(r); R.NightGame.keep(F);
    if (F.over && r.won) { sc.b = null; yield* last(r); stop(); try { R.Audio.music(null, 0.4); } catch (e) { /* silent */ } r.w = M.max(5, r.dmg || 0); sc.wide = 1; yield* blow(r, was); sc.wide = 0; return r; }
    if (r.won && S.fort && S.fort.before) S.fort.before(S, F, r);
    yield* R.Brutal.weave(S, sc, S.fort && S.fort.passed && r.slid && r.slid.swap ? S.fort.passed(S, F, r, landed) : (r.won === 'p' ? D.yours : !r.won || r.graze ? D.aside : D.his)(r)); if (!r.done) landed(r); sc.pressed = null;
    if (S.fort && S.fort.turn && (r.won || r.toll)) { if (r.toll && !r.won) S.fort.hit(S, F, r); z = S.fort.turn(S, F, r); if (z && z.next) { yield* z; } sc.wide = 0; sc.hud = true; on(); }
    if (F.over) { stop(); return r; }
    if (r.when === 'first' && r.k) { sc.line = 'YOU MOVED FIRST'; yield 0.5; sc.line = null; } else if (r.won === 'r' && !r.graze && sc.replays < 4 && !q.chain) { yield* D.again(r); R.Save.data.seen.nagain = sc.replays; }
    return r;
  }
  // Where the tide stands (night_watch.rule.js) is seen before he moves: in a lull he stands off from you, at the head of a surge he plants himself close with a stamp, within it he is back at once, and out of breath he heaves
  function* comes(b) {
    var t = b.tide; if (!sc.teach) sound(null, t); if (t === 'surge' && !b.first) { yield* D.stand(0.16, 0, 1.05); return; }
    if (t === 'surge') { yield* D.stand(0.26, 0, 1.05); D.thud(1); k.shake(1.5); sfx('hunt_heart', 1, 0.7); return; }
    yield* D.stand(0.4, t === 'open' ? 6 : 16, 0.95); if (t === 'open') sfx('step', 0.4, 0.5);
  }
  // The blow that ends it says what it was too, before the room's great picture of it begins
  function* last(r) { var p = r.won === 'p', u = 0.12; if (r.k) k.cut(P, r.k === 'G' ? 'parry' : HIS[r.k], u); k.cut(V, HIS[r.real], u); k.go(p ? P : V, p ? V.x - 40 : P.x + 40, u, k.eIn); yield u; S.st.top = r.won; R.Sign.hit(sc, { by: r.won, k: r.k, real: r.real, big: 1 }); (p ? V : P).white = 40; k.hold(0.1); k.shake(5); k.play(p ? V : P, 'hit', 0.2); yield R.Sign.SEEN; }
  // The Oath Hall: he waits until you have sworn
  function* vow() { var F = sc.F; sc.view = N.clone(F); sc.vow = true; sc.press = null; sc.line = 'HOW MANY OF THE NEXT FIVE WILL YOU LAND?'; sc.open = true; yield function () { return !!sc.press; }; sc.open = false; sc.vow = null; R.NightRooms.defs.oath.swear(F, { S: 1, G: 2, F: 3 }[sc.press.k]); sc.press = sc.pressed = null; sfx('seal'); sc.view = N.clone(F); sc.line = null; if (S.fort.start) { S.o.py = F.oath.p; S.o.fingers = F.oath.r; S.o.pc = S.o.rc = S.o.paid = 0; } tell('HE SWEARS ' + F.oath.r, 18); }

  A.fight = function* (blow) {
    var F = sc.F, seen = R.Save.data.seen, r = null, l = sc.o.lesson; start(); if (l === undefined) l = !seen.watch && F.turn === 0;
    if (l) { yield* D.lesson(); seen.watch = true; sc.replays = 0; }
    while (!F.over) r = yield* exchange(blow); sc.eyes = false; return r;
  };

  // The few words the room says while you fight. What the screen shows anyway is not said
  A.told = function (r, F) {
    var e = r.ev, w = r.won, mine = w === 'p', kind = NAME[mine ? r.p : r.r], has = function (s) { return e.indexOf(s) >= 0; }, a, t;
    if (has('white')) return (mine ? 'YOUR' : 'HIS') + ' GLOWING ' + kind; if (has('heavy')) return 'THE FLOOR GIVES. EVERY BLOW PUSHES 1 MORE';
    if (r.word) { a = has('kept:p'); return 'YOU ' + (a ? 'KEPT' : 'BROKE') + ' YOUR WORD. HE ' + (has('kept:r') ? 'KEPT' : 'BROKE') + ' HIS'; }
    if (r.toll) return (r.toll.side === 'p' ? 'YOUR' : 'HIS') + ' BELL: ' + r.toll.n + ' OF 3'; if (r.hush) return (r.hush.side === 'p' ? 'YOUR' : 'HIS') + ' BLOW IS SILENCED';
    if (r.piece) return (mine ? 'YOUR' : 'HIS') + ' PIECE: ' + r.piece.n + ' OF 3'; if (has('tip')) return (mine ? 'YOUR' : 'HIS') + ' PAN TIPS OUT'; if (r.fell) return r.fell + ' STONES COME DOWN'; if (has('glow')) return (mine ? 'YOUR ' : 'HIS ') + kind + ' GLOWS'; t = r.graze ? 'YOUR ARM GIVES WAY' : ''; return t;
  };

  // ------------------------------------------------------------------ what stands on the screen
  function rects(L) { return W.KS.map(function (q, i) { return { k: q, x: 2 + i * 59, w: 58, y: L.cards, h: L.cardH }; }); }
  // One fact on a button, where the three differ in this room or one of them does something now
  A.fact = function (F, q) { var d = R.NightRooms.of(F), f; if (F.room === 'nave') return N.push(F, 'p', q) > N.push(F, 'p', 'G') ? ['2 STEPS', false] : ['1 STEP', false]; if (!d || !d.fact || F.oath) return null; f = d.fact(F, q); if (F.room === 'scales' && !f[1] && f[0] !== 'TOO MUCH') return ['WEIGHS ' + d.HEAVY[q], false]; return f[1] || /^(scales|quarry)$/.test(F.room) || f[0] === 'NEAR RIM' ? f : null; };
  A.hand = function (g) {
    var L = U.layout(), F = sc.view, s, T = U.T, K = R.Soot; g.save(); g.translate(0, sc.slide || 0); K.slab(g, L.y, E.H + 40 - L.y, true);
    rects(L).forEach(function (b, i) {
      var pr = sc.pressed === b.k, dim = !sc.open && !pr || sc.only && sc.only !== b.k, ink = pr ? K.WHITE : dim ? K.DUST : K.INK, m = M.round((b.h - 62) / 2), f = sc.teach || sc.vow ? null : A.fact(F, b.k), y = b.y + m; if (!sc.vow && R.Sign.button(g, sc, b, function (c) { K.sign(g, b.k, b.x + 16, y + (f ? 5 : 9), f ? 26 : 28, c); T(g, NAME[b.k], b.x + 29, y + (f ? 36 : 45), c, 'center'); })) return; K.paper(g, b.x, b.y, b.w, b.h, 31 + i, { kind: pr ? 2 : dim ? 3 : 0 });
      if (sc.vow) { K.big(g, String(i + 1), b.x + 29, y + 11, 24, ink, { align: 'center' }); T(g, i ? 'BLOWS' : 'BLOW', b.x + 29, y + 45, ink, 'center'); return; }
      K.sign(g, b.k, b.x + 16, y + (f ? 5 : 9), f ? 26 : 28, ink); T(g, NAME[b.k], b.x + 29, y + (f ? 36 : 45), ink, 'center'); if (f) { if (f[1]) K.stroke(g, b.x + 2, y + 46, b.w - 5, 12, 0, pr ? 5 : 0, 14 + i, false, true); T(g, f[0], b.x + 29, y + 49, f[1] ? K.WHITE : ink, 'center'); }
    });
    s = sc.teach || sc.vow ? '' : foot(F); if (s) T(g, s, 90, L.more + 4, K.GREY, 'center'); g.restore();
  };
  function foot(F) { var d = R.NightRooms.of(F), s = d && d.foot ? d.foot(F) : ''; return s.replace(/^HITS \d+\. /, ''); }
  A.draw = function (g) { var L = U.layout(), y = L.top + 50, q = sc.told; if (sc.eyes) R.Sign.draw(g, sc); if (sc.eyes && sc.ring) D.ring(g); if (sc.line) W.ui.line(g, sc.line, y, sc.hush ? 18 : R.Soot.BONE); else if (q && E.real - q.at < q.sec && !sc.wideK) W.ui.line(g, q.s, y, q.c || R.Soot.BONE); };
  A.update = function (dt) { if (sc.eyes) { S.busy = true; D.tick(dt); } };

  // You answer on the way down, not when the finger leaves again
  A.down = function (x, y) {
    var L = U.layout(), l, i, b; if (!sc.eyes) return false;
    if (y >= L.cards - 4) for (l = rects(L), i = 0; i < 3; i++) { b = l[i]; if (x < b.x + b.w + 1 || i === 2) { if (y < b.y + b.h + 4) { if (sc.open) press(b.k); return true; } } } sc.taps++; return true;
  };
  A.key = function (q) { if (!sc.eyes) return false; if (NAME[q] && sc.open) press(q); else sc.taps++; return true; };
  function press(q) { if (sc.press || !sc.open) return; sc.press = { k: q, t: sc.t }; sc.pressed = q; sfx('tick'); }
})(globalThis.RIVAL = globalThis.RIVAL || {});
