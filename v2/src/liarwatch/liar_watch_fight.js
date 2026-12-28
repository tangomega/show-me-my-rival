// SHOW ME MY RIVAL 2.0 - the Liar read from his body: seven rooms, one unbroken fight. E.go('lwatch', { i: room 0..6, F: a state of R.LiarWatch or null, again: falls in this room, record: the six endings, names, of: who he once was (below), log, room(i, F), keep(F), done(res) })
// The rule is liar_watch.rule.js, his body and the red liar_watch_body.js, the screen liar_watch_ui.js. The seven rooms, the ways between them and every phrase of a blow are those of src/rooms/liar_*.js (R.Liar7). This file only says what comes after what.
// What others may replace, each a function* (S, sc, res ..) in R.LiarFlow; a file liar_watch_z_<something>.js is loaded after this one by itself:
//   .yours .his       a blow with a phrase of the room            .quick       yours in the middle of a run: short, he does not stop            .aside       turned aside on its way down
//   .shot .still      you pressed something: he shoots you. You pressed nothing: he shoots at nothing                                   .open        the first shot, whatever you press
//   .again            the blow once more, slowly: which part it was       .show(S, sc, k)   room VII: you show him a blow            .foot(sc, k)   his foot has spoken: its sound
//   .lost(S, sc, res) .won(S, sc, res)      he puts you down; a room is won, and its picture gives way to the next            .last(S, sc)     the unmasking and what you do with it
//   .lesson(S, sc, part) the red is on his foot, his sword for the first time        .rule(S, sc, i)  what is new in a room, as a small moving picture        .over(g, sc)   drawn over the stage (all three: liar_watch_z_teach.js)
//   Each calls res.health() at the moment of contact and ends with both on their feet. While sc.eyes is true his body is under the hand of B.show; off() and on() give it away and take it back.
// of: { deed: 'S'|'G'|'F', word } - when he who waits here is the one you were in an earlier run: kept in sc.of for whoever dresses him. Nothing reads it yet.
(function (R) {
  'use strict';
  var W = R.Watch, X = R.LiarWatch, M = Math, HIS = { S: 'strike', G: 'guard', F: 'feint' }, GAP = 63, LF = R.LiarFlow = {}, B, U, L, E, sc, D, k, P, V, S;
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function buzz(a) { try { if (E.buzz) E.buzz(a); } catch (e) { /* no motor */ } }
  function seen(q) { var s = R.Save.data.seen; if (s['lw_' + q]) return true; s['lw_' + q] = true; return false; }
  function* safe(gen) { try { return yield* gen; } catch (e) { if (typeof console !== 'undefined') console.error('the liar: ' + (e && e.stack || e)); place(); } }      // a scene that breaks must not stop the fight
  LF.sfx = sfx;

  // ------------------------------------------------------------------ whose hand his body is under
  function red(g, ox, fy) { if (S.o.room === 7) V.alpha = 0; if (sc.eyes) { try { B.draw(g, S, ox, fy, sc.redNow = LF.red(sc)); } catch (e) { console.error('the liar, the red: ' + (e && e.stack || e)); } } if (sc.mark) sc.mark(g, ox, fy); }
  function on() {
    S.busy = true; S.pace = null; S.st.breathe(false); P.free = V.free = true; B.drive(V.who); D.start(0); V.watch.stir = 0.06; B.still(V); S.st.anchor = S.mid; S.o.shade = 0; S.o.aim = 0; S.o.thread = true; S.st.front = red; S.st.behind = null; if (S.o.E) S.o.E.off = true; sc.eyes = true;
  }
  function off() { sc.eyes = false; sc.press = sc.shown = null; sc.open = false; B.still(V); V.lie = null; V.slip = false; P.free = V.free = false; S.st.anchor = null; S.st.front = null; if (S.o.room === 7 && S.o.E) { S.o.E.off = false; S.o.E.w = 1; S.o.E.hang = 0; } }
  function place() { k.halt(P); k.halt(V); [P, V].forEach(function (a) { a.y = 0; a.airborne = a.hidden = a.sink = a.down = false; a.trail = a.tint = 0; }); if (S.o.room !== 7) V.alpha = 1; P.alpha = 1; k.ts(1); P.x = P.px = S.mid - GAP / 2; V.x = V.px = S.mid + GAP / 2; P.flip = false; V.flip = true; k.play(P, 'idle'); k.play(V, 'idle'); if (!sc.eyes) on(); }
  LF.on = function () { if (!sc.eyes) on(); }; LF.off = function () { if (sc.eyes) off(); };

  // ------------------------------------------------------------------ where the red is, for the picture: see B.draw
  LF.red = function (sc) {
    var b = sc.b, t = sc.t, s, n, u, i; if (S.o.room === 7) return { line: true }; if (sc.redIs) return sc.redIs; if (!b || b.yours) return { part: null };
    if (b.gun) return t < 0.1 ? { part: sc.was, k: sc.was ? 1 : 0 } : { part: null, down: M.min(1, (t - 0.1) / 0.35) };
    if (b.path && t < 0) { n = b.path.length - 1; s = X.T.slide * M.sqrt(b.s); u = (t + 0.12 + n * s) / s; if (u < 0) return { part: b.path[0], k: 1 }; i = M.min(n - 1, M.floor(u)); return u >= n ? { part: b.true, k: 1 } : { from: b.path[i], part: b.path[i + 1], u: W.ease(u - i), k: 1 }; }
    if (b.red === 'gone') return { part: b.true, k: t < 0 ? 1 : M.max(0, 1 - t / 0.16) };
    if (b.jump) { u = (t - b.jump.t) / 0.2; return u <= 0 ? { part: b.jump.from, k: 1 } : { from: b.jump.from, part: b.jump.to, u: M.min(1, u), k: 1, taut: 1 }; }
    if (b.red === 'open') return { part: b.true, k: 1 }; if (b.red === 'pulled' && t >= b.at[b.true]) return { part: b.true, k: 1, taut: 1 };
    return { part: t < 0 ? sc.was : null, k: 1 };                      // hidden: only where it was the last time, until he begins again
  };

  // ------------------------------------------------------------------ one blow
  var last = 0; function dt() { var t = E.time, d = M.max(0, M.min(0.05, t - last)); last = t; return d; }      // what has passed since the picture before, in the time of the fight
  function wait(sec) { return function* () { var t = 0; sc.taps = 0; while (t < sec && !(sc.taps && t > 0.35)) { yield 1 / 60; t += 1 / 60; } sc.taps = 0; }(); }
  function* say(s, sec) { sc.line = s; yield* wait(sec || 1.2 + s.length * 0.045); sc.line = null; }
  LF.say = say;
  function* stand(t, far) { yield* D.stand(t, far); S.o.shade = 0; S.o.aim = 0; }
  function* blow() {
    var F = sc.F, b = F.now || X.begin(F, sc.draws), t, z, r, foot = false, up = false, cut = false, slow, kind, coat = false, first, lent = false, q;
    if (b.yours) return yield* yours7(b); sc.b = b; sc.t = -b.rest; sc.press = sc.pressed = null; sc.flip = 0; sc.cardsOn = false; sc.rate = 1; if (sc.o.keep) sc.o.keep(F);
    if (b.round) { yield* stand(0.2); yield* LF.rule(S, sc, 'round'); } z = E.time; yield* stand(b.first ? 0.34 : 0.2, b.first ? 10 : 0); if (b.first && !b.led && !F.over) k.go(V, P.x + GAP, 0.3, k.eIO);
    first = b.gun && !seen('gun'); if (b.gun) sc.was = sc.was || 'hip'; t = b.path || b.cards ? -b.rest : -M.max(M.min(b.rest, b.first ? 0.4 : 0.06), b.rest - (E.time - z)); dt(); V.watch.stir = 0.06;      // the way to it is part of the rest
    while (!sc.press) {
      sc.t = t; sc.open = t >= 0; if (t >= b.hit) break; if (t > 0 && !cut) B.show(V, b, t); if (b.cards) { sc.flip = t < -0.05 ? M.max(0, M.min(1, (t + 0.35) / 0.3)) : 1; sc.cardsOn = t >= -0.05; }
      q = sc.redNow; if (!b.gun && b.true !== 'hip' && q && q.part === b.true && !(q.from && q.u < 1) && !(b.path && t < -0.13) && (q.k === undefined || q.k > 0.99) && sc.eyes && !seen('part_' + b.true)) { sc.open = false; yield* LF.lesson(S, sc, b.true); lent = true; dt(); }      // the first time it is on his foot, on his sword: he stands still until you have seen what they can say
      slow = lent ? 0.5 : first ? (t > 0.3 ? 0.45 : 1) : b.turns && !sc.o.again ? 0.8 : 1; if (first && t > 0.4 && !sc.line) sc.line = 'RED DOWN: TOUCH NOTHING';
      if (!foot && t >= b.at.foot + X.T.form * 0.8 * b.s) { foot = true; LF.foot(sc, b.say.foot); } if (!up && t >= b.at.sword) { up = true; sfx('draw', 1, 0.3); }
      if (b.gun && !coat && t >= 0.45 * b.s) { coat = true; sfx('curtain', 1.5, 0.4); }
      if (!cut && !b.gun && t >= b.swing) { cut = true; k.cut(V, HIS[b.real], b.hit - b.swing); k.go(V, P.x + 40, b.hit - b.swing, k.eIn); sfx('swing', 0.8, 0.6); } yield 0; t += dt() * slow;
    }
    z = sc.press; sc.open = false; sc.line = null; k.halt(P); k.halt(V); kind = z ? z.k : null; sc.flip = 0; sc.cardsOn = false; r = X.answer(F, b, kind, z ? z.t : b.hit); r.run = b.run; r.health = function () { landed(r); }; if (sc.o.log) sc.o.log(r); if (sc.o.keep) sc.o.keep(F); return r;
  }
  function landed(r) {
    if (r.done) return; r.done = true; sc.landed = R.Engine.real; var F = sc.F, s = L.state(S.o); sc.view = clone(F); s.hp.p = F.hp / F.max; s.hp.r = 1 - (sc.i + 0.9 * (1 - F.cuts / F.all)) / 7; if (r.won) { s.hit = { who: r.won === 'p' ? 'r' : 'p', n: r.won === 'p' ? r.cut * 2 : r.dmg, t: s.t }; s.hits[s.hit.who]++; }
    if (r.k && r.real && r.won) R.Sign.hit(sc, { by: r.won, k: r.k, real: r.real, big: r.won === 'p' && r.when !== 'deep' ? 0.7 : 1 }); else if (r.real && r.won === 'r') R.Sign.hit(sc, { by: 'r', k: null, real: r.real, big: 1 }); if (sc.sign && R.Sign.fresh(sc) === 0) sc.sign.at += 0.1;      // first the bare hit, then its shape
  }
  function clone(F) { return JSON.parse(JSON.stringify(F)); }
  LF.clone = clone;
  // VII. You show him one, his hips say what he throws against it, and you throw another. The first time, and the first time he lies back, time stands still until you have seen it and thrown. Near the end he breaks the first lie, and waits for a second one
  function* yours7(b) {
    var F = sc.F, z, q, t = 0, r, first = F.turn < 1, words = F.turn < 2, two = X.two(F), k1 = null, hold, back, steal; sc.b = b; sc.press = sc.pressed = sc.shown = sc.q = null; sc.t = -1; if (sc.o.keep) sc.o.keep(F); if (!first) { yield* stand(0.24); yield b.rest; } if (LF.ask) LF.ask(S, sc, two); sc.open = true; if (words) sc.line = first ? 'NOW YOU LIE. SHOW HIM ONE BLOW' : 'HE BELIEVES EVERY LIE ONCE. SHOW HIM ANOTHER';
    if (two && !seen('two')) sc.line = 'ONE LIE IS NOT ENOUGH ANY MORE. SHOW HIM TWO'; yield function () { return !!sc.press; }; z = sc.press; sc.press = null; if (two) { k1 = z.k; yield* LF.show(S, sc, k1, true); yield function () { if (sc.press && sc.press.k === k1) sc.press = null; return !!sc.press; }; z = sc.press; sc.press = null; }
    sc.shown = z.i; sc.t = 0; sc.line = null; q = X.show(F, z.k, sc.draws); sc.q = q; yield* LF.show(S, sc, z.k); if (words) sc.line = 'LOOK AT HIS HIPS'; back = !q.faith; steal = q.true === 'sign'; hold = first || back && !F.caught;
    dt(); while (!sc.press && t < q.fall) {
      sc.t = t; if (t > q.hips) V.watch.hip = one(q.say.hip, W.ease((t - q.hips) / (0.26 * q.s)) * 1.15);
      if (t > q.hips && !q.told) { q.told = 1; sfx('step', { S: 0.45, G: 0.6, F: 0.8 }[q.say.hip], 0.6); if (first && !back) sc.line = 'HE BELIEVES YOU. ' + { S: 'BEAT HIS STRIKE', G: 'BEAT HIS GUARD', F: 'BEAT HIS FEINT' }[q.he]; }
      if (back && t > q.at && q.told < 2) { q.told = 2; sfx('candle_out', 0.8, 0.6); sfx('string', steal ? 1.6 : 1.1, 0.8); if (steal) sc.line = 'THE RED IS IN YOUR OWN LIE NOW'; else if (F.caught < 2 || !F.caught) sc.line = 'HE KNOWS THIS LIE, AND LIES BACK. ONLY THE RED IS TRUE'; }
      yield 0; t += dt() * (words ? 0.6 : back && t > q.hips && (steal || hold) ? 0.5 : 1); if (hold) t = M.min(t, q.know + 0.44 * q.s);
    }
    z = sc.press; sc.open = false; sc.line = null; k.halt(P); k.halt(V); r = X.throw(F, q, z ? z.k : null, z ? z.t : q.fall); r.run = 0; sc.shown = null; r.health = function () { landed(r); }; if (sc.o.log) sc.o.log(r); if (sc.o.keep) sc.o.keep(F); return r;
  }
  function one(k, u) { var r = { S: 0, G: 0, F: 0 }; r[k] = u; return r; }
  function has(r, q) { return r.ev.indexOf(q) >= 0; }

  // ------------------------------------------------------------------ what it looks like (the plain way; other files put their own in its place)
  LF.foot = function (s, q) { sfx('step', { S: 1.25, G: 0.5, F: 0.8 }[q], 0.6); if (q === 'G' && k.burst) { k.burst('dust', V.x - 14, -1, 3, -2.6, 1, 0.8); k.burst('dust', V.x - 6, -1, 3, -0.5, 1, 0.8); } else if (q === 'F' && k.burst) k.burst('dust', V.x - 20, -1, 4, -M.PI / 2, 1.2, 0.8); };
  function* phrase(res, w) { off(); yield* S.exchange({ p: res.k || ({ S: 'F', G: 'S', F: 'G' })[res.real], r: res.real, won: res.won, w: w, dmg: w }, { hit: function () { res.health(); } }); res.health(); on(); }
  LF.yours = function* (S, sc, res) { yield* phrase(res, res.cut > 1 ? 6 : 3); };
  LF.his = function* (S, sc, res) { yield* phrase(res, 5); };
  LF.quick = function* (S, sc, res) { res.dmg = res.cut; res.deep = false; res.when = 'foot'; yield* D.yours(res); };
  // Right, but too late: nobody is cut. The two blades meet, grey, and both are shoved off by the same way. No shape of the three, no red, nothing that flies
  LF.aside = function* (S, sc, res) {
    var g = R.Soot.GREY, a = R.Soot.DUST, lead = M.max(0.05, M.min(0.12, res.b && res.b.hit ? res.b.hit - res.t : 0.1)), x; k.cut(P, 'guard', lead); yield lead; k.halt(P); k.halt(V); x = (P.x + V.x) / 2; k.play(P, 'lock'); k.play(V, 'lock'); k.spark(x, -32, 7, -M.PI / 2, 1.6, 110, g, a); k.hold(0.05); sfx('clash_g', 0.75, 0.6); D.look(1.6, x); LF.almost(sc, res.k, x); res.health(); yield 0.13;
    sfx('shove', 0.9, 0.6); D.look(1.3, x); k.play(P, 'skid'); k.play(V, 'skid'); k.go(P, P.x - 19, 0.3, k.eOut); k.go(V, V.x + 19, 0.3, k.eOut); P.skid = V.skid = 0.3; k.burst('dust', P.x + 6, -1, 3, -0.4, 1, 0.8); k.burst('dust', V.x - 6, -1, 3, -2.7, 1, 0.8); yield 0.36;
  };
  LF.almost = function () { /* what is seen of it over the picture: liar_watch_z_teach.js */ };
  LF.shot = function* (S, sc, res) { off(); yield* L.act(S, 'shotAtYou', { fire: function () { res.health(); buzz([60]); } }); res.health(); on(); };
  LF.still = function* (S, sc, res) { k.play(V, 'lf_gun', 0.3, 0, 1); yield 0.3; sfx('shot', 1, 1); sfx('guard_break', 1.4, 0.6); k.shake(5); k.line(V.x - 14, -20, P.x - 90, -24, 1.5, 0.16, 23, 23); res.health(); yield 0.5; k.play(P, 'dash', 0.16); k.go(P, V.x - 34, 0.16, k.eIn); yield 0.16; k.cut(P, 'spincut', 0.08); yield 0.08; V.white = 40; k.hold(0.08); k.shake(4); k.blood(V.x, -28, 8, -0.35); sfx('hit', 0.8); k.play(V, 'stagger', 0.4); k.go(V, V.x + 40, 0.35, k.eOut); yield 0.45; };
  LF.open = function* () { /* his shot is in the way he comes in: src/rooms/liar_f.js */ };
  LF.again = function* (S, sc, res) {
    var b = res.b, t, end, n = { hip: 'HIS HIPS', foot: 'HIS FOOT', sword: 'HIS SWORD' }; if (!b || b.yours || b.gun) return; yield* stand(0.16); sc.b = b; sc.hush = true; sfx('silence', 1, 0.6); end = M.min(b.swing, b.at[b.true] + 0.5 * b.s); D.look(1.7, V.x + (b.say.hip === 'S' ? 3 : -4)); sc.taps = 0; sc.line = b.turns ? 'HIS HIPS LIED' : n[b.true] + ' TOLD THE TRUTH';
    sc.redIs = { part: b.true, k: 1, taut: 1 }; dt(); for (t = b.at[b.true]; t < end && !(sc.taps && t > b.at[b.true] + 0.1); t += dt() * (sc.replays > 1 ? 0.9 : 0.6)) { B.show(V, b, t); yield 0; } if (!sc.taps) yield sc.replays > 1 ? 0.1 : 0.3; sc.redIs = null; sc.line = null; sc.hush = false; B.still(V);
  };
  LF.show = function* (S, sc, q) { sfx('draw', 1.2, 0.6); k.play(P, 'tell_' + q, 0.2, 0, 3); yield 0.06; };
  LF.lost = function* (S, sc, res) { off(); yield* L.act(S, 'hand', { again: seen('hand'), taps: function () { return sc.taps; } }, true); };
  LF.won = function* (S, sc, res) { off(); yield* L.act(S, 'won', { n: sc.i + 1, size: M.min(1, sc.i / 6), blow: res.k || 'G' }); };
  LF.last = function* (S, sc) { off(); yield* L.act(S, 'unmask', { record: sc.o.record || ['F', 'F', 'F', 'F', 'F', 'F'], names: sc.o.names || [], taps: function () { return sc.taps; }, ask: function* () { sc.choice = null; sc.choosing = true; yield function () { return sc.choice !== null; }; sc.choosing = false; sfx('seal'); return sc.choice; } }, true); };

  // ------------------------------------------------------------------ the fight
  function* room() {
    var F = sc.F, r, i = sc.i; sc.was = null; sc.b = null; sc.wide = 0; sc.hud = true; sc.view = clone(F); on(); yield* stand(0.3); if (i && i < 6 && !(sc.o.again && seen('room' + i))) { seen('room' + i); yield* safe(LF.rule(S, sc, i)); }
    while (!F.over) {
      sc.redIs = null; sc.hush = false; sc.between = true; if (LF.turning) yield* safe(LF.turning(S, sc)); sc.between = false; r = yield* safe(blow()); if (!r) continue; sc.was = r.true || sc.was;
      if (has(r, 'shot')) { yield* safe(LF.shot(S, sc, r)); if (!F.over && !seen('shot')) yield* safe(LF.rule(S, sc, 'gun')); }
      else if (has(r, 'still')) yield* safe(LF.still(S, sc, r));
      else if (r.won === 'p') yield* safe(r.run > 0 && !F.over && !r.yours ? LF.quick(S, sc, r) : LF.yours(S, sc, r));
      else if (r.won === 'r') { yield* safe(LF.his(S, sc, r)); if (!F.over && !r.yours && (r.b.turns || r.b.true && !sc.told[r.b.true] && !(r.lied && sc.i < 3))) { sc.replays++; sc.told[r.b.true] = 1; sc.pressed = null; yield* safe(LF.again(S, sc, r)); } else if (!F.over && r.yours && r.when === 'early') yield* say('TOO SOON. WAIT UNTIL HE BELIEVES YOU'); }
      else yield* safe(LF.aside(S, sc, r));
      landed(r); sc.pressed = null; if (r.b && r.b.turns && r.won !== 'r') yield* safe(LF.rule(S, sc, 'turn')); if (!sc.eyes) on();
    }
    return r;
  }
  function* main() {
    var r; try { R.Audio.music('liar', 0.8); } catch (e) { /* silent */ } sc.hud = false; sc.wide = 1; if (sc.o.again) yield 0.4; else if (sc.i === 0) { yield* safe(enter()); } else if (L.rooms[sc.i + 1].enter) { L.go(S, sc.i); yield* safe(L.play(S, L.rooms[sc.i + 1].enter)); if (S.o.room !== sc.i + 1) L.go(S, sc.i + 1); }
    for (;;) {
      r = yield* room(); sc.open = false; sc.hud = false; sc.line = null; sc.wide = 1;
      if (sc.F.over.winner === 'r') { yield* safe(LF.lost(S, sc, r)); sc.o.done({ won: false, F: sc.F, i: sc.i }); return; }
      if (sc.o.room) sc.o.room(sc.i, sc.F); if (sc.i === 6) { yield* safe(LF.last(S, sc)); sc.o.done({ won: true, F: sc.F, i: 6, end: sc.choice || 'S' }); return; }
      yield* safe(LF.won(S, sc, r)); sc.i++; sc.o.again = 0; sc.F = X.start(sc.i, sc.o.gear ? sc.o.gear(sc.i) : null); sc.replays = 0; if (S.o.room !== sc.i + 1) L.go(S, sc.i + 1); if (sc.o.keep) sc.o.keep(sc.F);
    }
  }
  function* enter() { S.o.ask = function* () { sc.wide = 0; sc.hud = true; sc.view = clone(sc.F); sc.open = true; sc.press = sc.pressed = null; sc.offer = true; yield function () { return !!sc.press; }; sc.open = false; sc.offer = false; sc.wide = 1; sc.hud = false; yield 0.2; sc.press = null; }; yield* S.fort.enter(S); S.o.ask = null; sc.pressed = null; }

  var scene = {
    sides: true,
    enter: function (o) {
      E = R.Engine; B = X.body; U = X.ui; L = R.Liar7; sc = scene; sc.o = o; sc.i = o.i || 0; sc.F = o.F || X.start(sc.i, o.gear ? o.gear(sc.i) : null); sc.of = o.of || null; sc.view = clone(sc.F); sc.draws = o.draw || Math.random; sc.lag = 78; sc.wide = sc.wideK = 1; sc.slide = 0; sc.taps = 0; sc.replays = 0; sc.told = {}; sc.t = -1; sc.flip = 0;
      sc.hud = sc.eyes = sc.open = sc.hush = sc.choosing = sc.cardsOn = sc.offer = false; sc.b = sc.line = sc.press = sc.pressed = sc.shown = sc.only = sc.choice = sc.redIs = sc.mark = sc.was = sc.over = null; sc.sign = null; var y = W.ui.layout().y; sc.floors = [y - 22, M.min(E.H - 60, y + 34)];
      L.first = sc.i + 1; sc.stage = S = LF.stage(sc); k = S.kit; P = S.P; V = S.V; R.Sign.quiet(S, sc); S.o.thread = true; if (S.o.room !== sc.i + 1) L.go(S, sc.i + 1); if (sc.i === 6 && S.o.E) S.o.E.off = false;
      D = W.duel(sc, { mid: function () { return S.mid; }, span: [14, 14], gap: GAP, zoom: 1.43, get shift() { return S.o.room === 7 ? -9 : 0; }, health: function (r) { if (r.health) r.health(); else landed(r); } }); LF.D = D; sc.co = E.co(main);
    },
    update: function (dt) { var w = sc.wide, u; if (sc.eyes) { S.busy = true; D.tick(dt); follow(); } S.update(dt); sc.wideK = w > sc.wideK ? M.min(1, sc.wideK + dt * 5) : M.max(w, sc.wideK - dt * 4); u = sc.wideK; sc.slide = M.round(u * u * (3 - 2 * u) * 100); u = 78 * sc.view.cuts / sc.view.all; sc.lag = u > sc.lag ? u : M.max(u, sc.lag - dt * 30); },
    draw: function (g) {
      var y = W.ui.layout().top; R.D.rect(g, 0, 0, E.W, E.H, 1); try { S.draw(g); } catch (e) { console.error('the liar, a picture: ' + (e && e.stack || e)); } if (sc.over) sc.over(g, sc); R.Sign.draw(g, sc); if (LF.over) LF.over(g, sc);
      if (sc.hud) { U.top(g, sc); g.save(); g.translate(0, sc.slide); U.hand(g, sc); g.restore(); } if (sc.choosing) U.choice(g, sc); if (sc.line) { R.D.rect(g, 0, y + 40, 180, 40, R.Soot.INK); W.ui.line(g, sc.line, y + 46, R.Soot.BONE); }
    },
    down: function (x, y) { var i; if (sc.choosing) { sc.pressed = U.chosen(y); return; } i = sc.hud ? U.hit(x, y) : null; if (i !== null) press(i); else sc.taps++; },
    up: function (x, y) { if (!sc.choosing) return; var q = U.chosen(y), p = sc.pressed; sc.pressed = null; if (q && q === p && sc.choice === null) sc.choice = q; },
    key: function (q) { var i = { s: 0, g: 1, f: 2, S: 0, G: 1, F: 2, '1': 0, '2': 1, '3': 2 }[q]; if (sc.choosing) { if (i !== undefined && sc.choice === null) sc.choice = W.KS[i]; return; } if (i !== undefined && sc.open) press(i); else sc.taps++; }
  };
  // It is the place that you press. In room VI he may have put another blow there
  // when his hips go back the picture goes with them: his raised sword and the thread behind him stay inside its right edge
  function follow() { var b = sc.b, c = S.st.cam, x; if (!sc.open || sc.press || !b || b.yours || !b.say || b.say.hip !== 'S' || typeof c.hold !== 'number') return; x = c.hold === sc.leant ? c.hold - sc.lean : c.hold; sc.lean = 13 * M.max(0, M.min(1, X.at(b, sc.t).hip)); c.hold = sc.leant = x + sc.lean; }
  function press(i) { var q; if (sc.press || !sc.open) { sc.taps++; return; } q = U.kindAt(sc, i); if (!q) return; if (sc.only && sc.only !== q) { sfx('back'); return; } sc.press = { k: q, i: i, t: sc.t }; sc.pressed = i; sc.landed = 0; sfx('tick'); }
  R.Scenes = R.Scenes || {}; R.Scenes.lwatch = scene;
  LF.stage = function (sc) { var S = R.NightSets.make(sc, 'f_liar'); R.NightSets.place(S, 90, 30); return S; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
