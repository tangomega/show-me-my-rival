// SHOW ME MY RIVAL 2.0 - one fight of the fortress on the detailed stage. E.go('nfight', o), o from R.NightGame.fight():
//   { room:'nave'|'gate'|'kiln'|'road', set:'n_nave'.., F: a state of R.Night, music, cards:[[lines, pic]], intro:'long'|'short', mine:bool (the habits are the player's own), known:[...], say:{...}, kneel:{...}|null, done(res) }
(function (R) {
  'use strict';
  var E, N, U, sc, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  function sfx(n, p, v) { try { R.Audio.sfx(n, { pitch: p || 1, vol: v === undefined ? 1 : v }); } catch (e) { /* silent */ } }
  function music(n, f) { try { R.Audio.music(n, f === undefined ? 0.8 : f); } catch (e) { /* silent */ } }
  function buzz(a) { try { if (E.buzz) E.buzz(a); } catch (e) { /* no motor */ } }
  function RM(F) { return R.NightRooms.of(F); }
  function many(n) { return n === 1 ? '1 STEP' : n + ' STEPS'; }

  // Why a tie fell as it did, in a room with a rule of its own for it
  var TIED = { penance: ['. HE HAS BORNE LESS: IT HITS HIM', '. YOU HAVE BORNE LESS: IT HITS YOU'], moon: ['. YOU HAVE LESS OF THE MOON: YOURS', '. HE HAS LESS OF THE MOON: HIS'], ice: ['. HE HIT LAST: YOURS', '. YOU HIT LAST: HIS'], fever: ['. YOU HAVE LESS HEALTH: YOURS', '. HE HAS LESS HEALTH: HIS'] };
  // Both hold as many coins: none of them turns a tie
  function even(F) { function n(s) { return F[s].has.filter(function (t) { return t === 'coin'; }).length; } return n('p') > 0 && n('p') === n('r'); }
  // One true line about the blow that just fell.
  function told(r, F) {
    if (F.watch) return R.NightWatchShow.told(r, F);
    var a = WORD[r.p], b = WORD[r.r], w = r.won, head = F.read ? R.NightReadShow.told(r) : r.p === r.r ? 'BOTH ' + a : w === 'p' ? a + ' BEATS ' + b : b + ' BEATS ' + a, k;
    if (!F.read && w && r.p === r.r && even(F) && !(r.used || []).some(function (u) { return u[1] === 'coin'; })) head += '. THE COINS CANCEL';
    if (!F.read && w && r.p === r.r) head += F.room === 'hunt' ? '' : (r.used || []).some(function (u) { return u[1] === 'coin'; }) ? (w === 'p' ? '. YOUR COIN WINS IT' : '. HIS COIN WINS IT') : r.even ? (w === 'p' ? '. EVEN, AND HE HIT LAST: YOURS' : '. EVEN, AND YOU HIT LAST: HIS') : TIED[F.room] ? TIED[F.room][w === 'p' ? 0 : 1] : w === 'p' ? '. YOU HAVE LOST MORE: YOURS' : '. HE HAS LOST MORE: HIS';
    if (F.room === 'nave') return head + '. ' + (w === 'p' ? 'HE GOES BACK ' : 'YOU GO BACK ') + r.push;
    k = RM(F); if (k && k.told) return k.told(r, F, head); k = WORD[w === 'p' ? r.p : r.r];
    if (r.ev.indexOf('white') >= 0) return (w === 'p' ? 'YOUR GLOWING ' : 'HIS GLOWING ') + k + ' LANDS';
    if (F.room === 'hunt') return w === 'p' ? (r.ev.indexOf('sword') >= 0 ? head + '. YOU PAY IT BACK' : head + '. HE SHRUGS' + (r.back ? '. YOU GET 1 HEALTH BACK' : '')) : head + '. YOU LOSE ' + r.dmg + (r.ev.indexOf('open') >= 0 ? '. NOW YOUR ' + k + ' CAN HURT HIM' : '');
    return head + '. ' + (w === 'p' ? 'HE LOSES ' : 'YOU LOSE ') + r.dmg + (r.ev.indexOf('glow') >= 0 ? '. ' + (w === 'p' ? 'YOUR ' : 'HIS ') + k + ' GLOWS' : '');
  }
  // What your file on him says about this very moment.
  function strip() {
    var F = sc.F, h = N.habitNow(F), i, q, t, kn, x, two, o; if (F.read) return F.over ? null : R.NightReadShow.strip(F); if (!h || F.over || h[0] === 'row') return null;
    if (h[0] === 'trap') return { s: U.HE[F.trap[0]] + ' HE USED TO ' + WORD[N.ANS[h[1]]], t: 'NOW BAIT: ' + WORD[h[1]] + ' 2 IN 3', c: 22, d: 19 };
    kn = N.known(F, F.mind ? 2 : 3).some(function (q) { return q.sit === h[0] && q.k === h[2]; });
    if (F.mind) {
      if (!kn) return null; q = U.HE[h[0]] + (sc.o.mine ? ', LIKE YOU: ' : ' HE WILL ') + WORD[h[2]]; t = R.Profile.times(F);
      x = N.ANS[N.ANS[h[2]]]; two = F.r.hand[x] > 0 && F.r.hand[h[2]] > 0;      // both blows he may throw, with the odds of each
      if (F.turned && two) return { s: U.HE[h[0]] + ', HE MAY LIE', t: WORD[x] + ' 2 IN 3, ' + WORD[h[2]] + ' 1 IN 3', c: 22, d: 19 };
      if (R.Profile.doubt(F, h) && two) { o = R.Profile.bluff(F)[1]; return { s: U.HE[h[0]] + ', HE MAY BLUFF', t: WORD[x] + ' ' + o + ', ' + WORD[h[2]] + ' ' + { '2 IN 3': '1 IN 3', '1 IN 4': '3 IN 4', '1 IN 2': '1 IN 2' }[o], c: 22, d: 19 }; }
      if (F.turned && F.r.hand[x] > 0) q = U.HE[h[0]] + ' HE WILL ' + WORD[x];
      return { s: q, t: t < 0 ? 'HE NO LONGER NOTICES' : t > 1 ? 'BEAT IT AND HE MAY BLUFF' : 'BEAT IT AND HE DROPS IT', c: 22, d: 19 };
    }
    t = F.turned ? 'HE BEATS YOUR ANSWER TO IT' : F.shy === h[0] + h[2] ? 'YOU JUST BEAT IT. IT MAY BE A TRAP' : null;
    if (sc.o.mine) { for (i = 0; i < sc.o.known.length; i++) { q = sc.o.known[i]; if (q.sit === h[0] && q.k === h[2]) return { s: 'YOU, ' + U.NOW[q.sit] + ': ' + WORD[q.k] + ' ' + q.n + ' OF ' + q.of, t: t || U.COPY[q.sit], c: 22, d: t ? 19 : 10 }; } return null; }
    q = N.known(F, 3); for (i = 0; i < q.length; i++) if (q[i].sit === h[0] && q[i].k === h[2]) return { s: 'HE, ' + U.HE[h[0]] + ': ' + WORD[h[2]] + ' ' + q[i].n + ' OF ' + q[i].of, t: t || U.SO[h[0]], c: 22, d: t ? 19 : 10 };
    return null;
  }
  function options() {
    var F = sc.F, m = [], d = RM(F);
    if (d && d.options) m = d.options(F, sc) || [];
    if (F.read && F.now && R.NightRead.canLook(F) && (!d || !d.options || !F.oath || F.oath.p)) m.push({ id: 'look', s: F.read.looks > 1 ? 'LOOK CLOSER (' + F.read.looks + ' THIS ROUND)' : 'LOOK CLOSER, ONCE THIS ROUND', on: false, off: false, hot: true });
    if (F.now && F.now.bet) { if (N.mayYield(F, 'p')) m.push({ id: 'yield', s: 'GIVE WAY: 1 STEP, NO BLOW', on: true }); }
    else if (N.mayBet(F, 'p')) m.push({ id: 'bet', s: sc.bet ? 'YOU BET. NOW THROW A BLOW' : 'BET 1 STEP MORE ON THIS BLOW', on: sc.bet });
    if (F.bread && F.p.hp < F.p.max) m.push({ id: 'eat', s: 'EAT THE BREAD: +5' });
    if (F.coal) m.push({ id: 'burn', s: F.room === 'nave' ? 'THE COAL: PUSH 1 MORE' : F.room === 'hunt' ? 'THE COAL: ANY BLOW WOUNDS' : 'THE COAL: +4' });
    if (m.length > 1 && m[0].id === 'bet') m[0].s = sc.bet ? 'YOU BET' : 'BET 1 STEP';
    if (m.length > 1) for (var i = 0; i < m.length; i++) m[i].s = { look: F.read && F.read.looks > 1 ? 'LOOK (' + F.read.looks + ')' : 'LOOK CLOSER', eat: 'BREAD: +5', yield: 'GIVE WAY: 1', burn: F.room === 'nave' ? 'COAL: PUSH +1' : F.room === 'hunt' ? 'COAL: WOUND' : 'COAL: +4' }[m[i].id] || m[i].s;
    return m;
  }
  function moreNow() { sc.more = options(); }

  function* card(lines, pic) { sc.cardLines = lines; sc.cardAt = E.real; sc.cardPic = pic || null; sc.taps = 0; yield 0.3; yield function () { return sc.taps > 0; }; sc.taps = 0; sc.cardLines = null; sfx('select'); }
  function* say(text, sec, c) { sc.line = text; sc.lineC = c || 0; sc.taps = 0; var t = sec; while (t > 0 && !sc.taps) { yield 0.05; t -= 0.05; } sc.taps = 0; }
  function church(q) { return !!q.stage.church; }
  function mid() { if (sc.stage.church) { sc.stage.mid = R.NightSets.at(sc.F); } }

  function* main() {
    var o = sc.o, F = sc.F, S = sc.stage, i, c, r;
    music(o.music); sc.hud = false;
    if (S.church) mid();
    if (o.intro !== 'none') { sc.wide = 1; if (S.fort) { if (S.fort.enter) { S.busy = true; S.st.breathe(false); yield* S.fort.enter(S); S.busy = false; S.st.breathe(true); } } else if (R.NightSets.enter[S.name]) yield* R.NightSets.enter[S.name](S); sc.wide = 0; }
    sc.hud = true; if (S.church) { yield* S.settle(); }
    if (o.say && o.say.first) yield* say(o.say.first, 2.4, 18);
    sc.line = null; for (i = 0; i < (o.cards || []).length; i++) yield* card(o.cards[i][0], o.cards[i][1]);
    if (F.watch) { r = yield* R.NightWatchShow.fight(blow); yield* finish(r); return; }      // he is read from his body (night_watch.js)
    while (!F.over) {
      if (!F.now) N.seal(F, R.Game.rng); R.NightGame.keep(F); if (F.read) yield* R.NightReadShow.first(sc, card);
      sc.bet = false; sc.view = N.clone(F); sc.strip = strip(); moreNow(); if (church(sc) && !F.now.bet) sc.line = null;           // the last blow has been told; now it is about the next
      if (!R.Save.data.seen.nbet && (F.now.bet || N.mayBet(F, 'p'))) { R.Save.data.seen.nbet = true; yield* card(['THE BET', 'ONCE A ' + (F.free ? 'ROUND' : 'HAND') + ' EACH OF YOU MAY BET. WHOEVER LANDS THAT BLOW PUSHES 1 STEP MORE.', 'THE OTHER MAY GIVE WAY INSTEAD: 1 STEP, AND NO BLOW FALLS.']); }
      if (F.now.bet) { sc.line = 'HE BETS 1 STEP MORE'; sc.lineC = 18; sfx('bet'); buzz([14]); }
      c = RM(F) && RM(F).prompt ? RM(F).prompt(F) : null; if (c && sc.line) yield* say(sc.line, 1.5, sc.lineC); if (c) sc.line = null; sc.ask = c;
      if (F.read && !(F.oath && !F.oath.p)) { if (sc.stage.settle) yield* sc.stage.settle(); R.NightReadShow.stance(sc); } sc.choice = null; sc.picking = true; for (;;) { yield function () { return sc.choice !== null; }; if (sc.choice !== 'look' && !(F.oath && !F.oath.p && 'SGF'.indexOf(sc.choice) >= 0)) break; if (sc.choice !== 'look') { sc.line = 'FIRST SWEAR A NUMBER'; sc.lineC = 18; sfx('back'); sc.choice = null; continue; } R.NightReadShow.look(sc); sc.view = N.clone(F); sc.strip = strip(); moreNow(); sc.choice = null; } if (F.read) R.NightReadShow.release(sc); sc.picking = false; sc.ask = null; c = sc.choice;
      if (c === 'yield') { N.yieldStep(F, 'p'); yield* yielded('p'); continue; }
      if (c === 'eat') { N.eat(F); sfx('heal'); sc.line = 'YOU EAT HIS BREAD. 5 HEALTH'; sc.lineC = 0; continue; }
      if (c === 'burn') { N.burn(F); sfx('ember'); sc.line = 'THE COAL IS IN YOUR HAND'; sc.lineC = 0; continue; }
      if (sc.bet) { sfx('bet'); sc.line = 'YOU BET.'; yield 0.35; if (N.heYields(F, R.Game.rng)) { N.yieldStep(F, 'r'); yield* yielded('r'); continue; } sc.line = 'YOU BET. HE STANDS'; yield 0.4; }
      var was = N.clone(F), stands = sc.bet || F.now.bet, kill;
      r = N.resolve(F, c, stands, R.Game.rng); r.was = was; o.log && o.log(r); sc.bet = false; sc.strip = null;
      if (!F.free) { sc.view.p.hand[r.p]--; sc.view.r.hand[r.r]--; } sc.view.now = null; sc.line = null; sc.more = []; R.NightGame.keep(F);
      kill = F.over && F.room !== 'nave';
      if (F.over) music(null, 0.4);
      sc.wide = 1; yield* blow(r, was); if (r.ev.indexOf('sword') >= 0) yield* pull(); if (!F.over) sc.wide = 0;
      if (F.room === 'hunt' && r.won === 'r' && !F.over && (r.dmg >= 5 || F.p.hp <= 5) && sc.beaten < 2) { yield 0.5; yield* beaten(); }
      sc.view = N.clone(F); sc.lag.p = F.p.hp; sc.lag.r = F.r.hp;
      if (F.over) break; if (S.fort && S.fort.turn) { c = S.fort.turn(S, F, r); if (c && c.next) yield* c; }      // what the place does as the fight goes on
      if (F.read) yield* R.NightReadShow.mind(sc, r);
      if (r.read && !F.read) { yield 0.4; sfx('mind', 0.55); sc.stage.kit.shake(3); yield* say(r.read === 'row' ? 'HE KNEW HOW YOU OPEN.' : r.read === 'bluff' ? 'HE BLUFFED.' : r.read === 'trap' ? 'THAT HABIT WAS BAIT.' : 'HE EXPECTED YOU TO READ HIM.', 1.9, 18); }
      if (r.drop && !F.read) { yield 0.5; sfx('mind', 0.7); sc.stage.kit.shake(2); yield* say(r.drop[0] === 'row' ? 'HE NOTICED. HE WILL NOT TRUST HOW YOU OPEN.' : r.drop[0] === 'lie' ? 'HE STOPS LYING. HIS HABITS ARE TRUE AGAIN.' : 'HE NOTICED. ' + U.HE[r.drop[0]] + ', NO MORE ' + WORD[r.drop[1]] + '.', 2, 18); }
      if (r.ev.indexOf('hand') >= 0) { sfx('seal', 1, 0.5); if (!R.Save.data.seen.nhand && !(RM(F) && RM(F).quiet)) { R.Save.data.seen.nhand = true; yield 0.5; yield* card(F.free ? ['A NEW ROUND', 'EVERY FIVE BLOWS YOU BOTH STEP BACK.' + (F.room === 'nave' ? '' : ' HITS START LOW AGAIN.')] : ['NEW HANDS', 'AS SOON AS ONE OF YOU HAS ONLY ONE KIND LEFT, BOTH HOLD EVERYTHING AGAIN.' + (F.room === 'nave' ? '' : ' HITS START LOW AGAIN.')]); } }
      if (r.ev.indexOf('heavy') >= 0) { sfx('guard_break', 0.5); sc.stage.kit.shake(4); if (!R.Save.data.seen.nheavy) { R.Save.data.seen.nheavy = true; yield 0.4; yield* card(['THE FLOOR GIVES', 'FROM NOW ON EVERY BLOW PUSHES 1 STEP MORE. HIS TOO.']); } else yield* say('THE FLOOR GIVES. EVERY BLOW PUSHES 1 MORE', 1.6); }
      if (F.room === 'kiln' && r.ev.indexOf('glow') >= 0 && !R.Save.data.seen.nglow) { R.Save.data.seen.nglow = true; yield 0.7; yield* card(r.won === 'p' ? ['YOUR ' + WORD[r.p] + ' GLOWS', 'LAND ANOTHER ' + WORD[r.p] + ' AND HE FALLS.'] : ['HIS ' + WORD[r.r] + ' GLOWS', 'IF HE LANDS ANOTHER ' + WORD[r.r] + ', YOU FALL.']); }
      if (!R.Save.data.seen.nfile && !(RM(F) && RM(F).quiet) && !o.mine && N.known(F, F.mind ? 2 : 3).length) { R.Save.data.seen.nfile = true; c = N.known(F, F.mind ? 2 : 3)[0]; yield 0.5; yield* card(['YOUR FILE ON HIM', U.HE[c.sit] + ', HE THROWS ' + WORD[c.k] + ': ' + c.n + ' OF ' + c.of + '.', 'HE DOES IT EVERY TIME, UNTIL HE NOTICES THAT YOU KNOW.', 'SO CHOOSE WHEN TO USE IT. HITS GROW THROUGH A HAND.']); }
    }
    yield* finish(r);
  }

  function* blow(r, was) {
    var F = sc.F, S = sc.stage, church = S.church, d, w, x;
    if (church) { S.st.anchor = R.NightSets.at(was); d = (R.NightSets.at(F) - S.st.anchor) / R.NightSets.PACE; w = r.won ? r.push * 2.2 : 1; if (F.over) d *= 0.8; }
    else { d = undefined; w = r.dmg || (r.ev.indexOf('sword') >= 0 ? 7 : 2); }
    S.finish = !!((church || S.fort) && F.over && F.over.winner === 'p' && r.won === 'p');            // the blow that puts him out of his gate may have moves of its own (flag 'z')
    if (S.fort && S.fort.before) S.fort.before(S, F, r);
    yield* (R.Brutal ? R.Brutal.weave : function (s, c, it) { return it; })(S, sc, (S.fort && S.fort.plunge && F.over && F.over.by === 'water' ? S.fort.plunge.bind(null, S, r) : S.exchange)({ p: r.p, r: r.r, won: r.won, w: w, dmg: r.dmg || r.push, last: !!(F.over && (F.room === 'kiln' || S.fort && F.over.winner === 'r' && r.won === 'r')) }, { push: d, hit: function () {
      sc.view = N.clone(F); if (!F.over && F.fresh) { sc.view.p.hand = N.clone(was.p.hand); sc.view.r.hand = N.clone(was.r.hand); if (!F.free) { sc.view.p.hand[r.p]--; sc.view.r.hand[r.r]--; } }
      sc.view.now = null; sc.line = told(r, F) + (r.used || []).filter(function (u) { return u[1] === 'coal'; }).map(function (u) { return '. ' + (u[0] === 'p' ? 'YOUR ' : 'HIS ') + u[1].toUpperCase() + ': ONE USED'; }).join('') + (r.mind ? '. ' + r.mind : ''); sc.lineC = r.won === 'r' ? 18 : 0; if (r.won) buzz(r.won === 'r' ? [30 + Math.min(60, w * 7)] : [12]);
      if (church) { S.mid = R.NightSets.at(F); } if (S.fort && S.fort.hit) S.fort.hit(S, F, r);
      if (r.ev.indexOf('glow') >= 0 && S.flare) { S.flare(1, 0.9); sfx('clang', 0.8, 0.7); } if (r.ev.indexOf('white') >= 0 && S.flare) { S.flare(2, 1.6); S.jolt(1); sfx('deathblow'); }
      if (r.won && !sc.teach) sc.near = { by: r.won, k: r.won === 'p' ? r.p : r.r, heavy: F.over || w > 3 ? 1 : 0.5 };      // seen close (hunt_ways.js)
    } }));
  }
  var PI2 = Math.PI / 2;
  // The point of the hunt, so it gets its own moment: you are on his back, and a sword comes out.
  function* pull() {
    var S = sc.stage, k = S.kit, P = S.P, V = S.V, c = S.st.cam, d = V.x > P.x ? 1 : -1, n = sc.F.swords, i;
    S.busy = true; S.pace = null; k.halt(P); k.halt(V); k.reset(); sc.line = null; P.free = V.free = true; V.flip = d < 0 ? true : false; k.play(V, 'kneel', 0.3); k.play(P, 'dash', 0.2); P.flip = d < 0; k.go(P, V.x - d * 15, 0.22, k.eIn); c.zf = 1.7; c.hold = V.x - d * 6; sfx('dash'); yield 0.26;
    k.lift(P, -15, 0.14); k.play(P, 'lock', 0.12); V.hurt = 0.4; sfx('clang', 0.5, 0.7); k.shake(2); yield 0.3;
    for (i = 0; i < 2; i++) { k.go(P, P.x - d * 3, 0.12, k.eIO); V.hurt = 0.2; k.shake(2); k.spark(V.x - d * 6, -34, 6, -PI2, 1.2, 140, 23, 18); sfx('guard_break', 0.6 + i * 0.1, 0.6); yield 0.26; }
    R.NightSets.ROAD.shed = 6 - n; sfx('yank'); sfx('draw', 0.6); sfx('deathblow', 0.8, 0.8); buzz([40]); V.white = 50; k.impact(1, 1, 10, 18); k.hold(0.18); k.line(V.x - d * 6, -34, V.x - d * 70, -92, 4, 0.6, 23, 18); k.blood(V.x - d * 6, -34, 18, -PI2); k.shake(6); k.play(V, 'stagger', 0.4); k.go(P, V.x - d * 58, 0.4, k.eOut); k.lift(P, 0, 0.3); k.play(P, 'stagger', 0.4); sc.view = N.clone(sc.F);
    sc.line = n ? 'A SWORD IS OUT. ' + n + ' MORE' : 'THE LAST ONE IS OUT. IT IS YOURS NOW'; sc.lineC = 0; yield n ? 1.1 : 1.7; P.y = 0; P.free = V.free = false; c.zf = 0; c.hold = null; S.busy = false; if (n) yield* S.settle();
  }
  function* yielded(who) {
    var S = sc.stage, k = S.kit; S.busy = true; S.pace = null; sc.view = N.clone(sc.F); mid(); sc.line = who === 'p' ? 'YOU GIVE HIM THE STEP' : 'HE GIVES YOU THE STEP'; sc.lineC = who === 'p' ? 18 : 0; sc.strip = null; sc.more = []; sfx('step', 0.6); sfx('shove', 1.2, 0.5); sc.wide = 1; k.play(who === 'p' ? S.P : S.V, 'skid', 0.3); yield* S.settle(); sc.wide = 0; S.busy = false; yield 0.7;
    if (sc.F.p.steps <= 0 || sc.F.r.steps <= 0) sc.F.over = { winner: who === 'p' ? 'r' : 'p', by: 'gate' };
  }
  // Caught: the first game's real beatings, in full once, then only their last part.
  function* beaten() {
    if (!R.HuntShow || !R.HuntShow.ready()) return; var n = sc.beatN % 4, u = sc.wide; sc.beatN++; sc.beaten++; sc.o.beats = sc.beatN;
    try { yield* R.HuntShow.beat(sc, n, { short: R.HuntShow.seen(n) || sc.beaten > 1 }); } catch (e) { if (typeof console !== 'undefined') console.error('beating ' + (e && e.stack || e)); }
    sc.wide = u; sc.hud = true; R.NightSets.place(sc.stage, 90, 46); sc.line = 'HE LETS YOU GET UP. ' + sc.F.p.hp + ' HEALTH LEFT'; sc.lineC = 18; music(sc.o.music); yield 0.9;
  }

  // Out of steps: the altar's wall is behind you. He walks up, and the candles go out one after the other.
  function* thrown() {
    var S = sc.stage, k = S.kit, P = S.P, V = S.V, i; S.busy = true; k.halt(P); k.halt(V); P.free = V.free = true; k.face(P, V.x); k.face(V, P.x); k.play(P, 'launch', 0.4); P.airborne = true; k.go(P, P.x - (V.x > P.x ? 46 : -46), 0.45, k.eOut); k.lift(P, -12, 0.25); sfx('shove', 0.6); yield 0.45; P.airborne = false; P.y = 0; k.play(P, 'death', 0.7); sfx('hit', 0.5); k.shake(5); S.st.cam.zf = 1.35; S.st.cam.hold = (P.x + V.x) / 2; yield 0.8;
    k.play(V, 'walk'); k.go(V, P.x + (V.x > P.x ? 24 : -24), 1.6, k.eLin); for (i = 5; i >= 0; i--) { S.o.passed = i - 2; sfx('step', 0.55, 0.7); sfx('gust', 1.3, 0.25); yield 0.32; } k.play(V, 'idle', 0.3); S.o.snuffed = true; k.dark(0.6); sfx('big_bell', 0.5, 0.8); yield 1.1;
  }

  function* finish(r) {
    var o = sc.o, F = sc.F, S = sc.stage, won = F.over.winner === 'p';
    sc.strip = null; sc.more = []; sc.picking = false;
    if (!won) {
      sfx('you_died'); yield 0.8; if (F.room === 'hunt' && R.HuntShow && R.HuntShow.ready()) yield* R.HuntShow.fall(sc, r.r, {}); else if (S.church) yield* R.Again.play(sc, thrown()); else if (S.fort && S.fort.lost) { sc.line = null; sc.hud = false; yield* R.Again.play(sc, S.fort.lost(S)); } else yield 1.6;
      o.done({ won: false, F: F }); return;
    }
    if (F.room === 'hunt') { sc.line = null; yield* R.NightSets.kneel(S); yield* choice(o.kneel); o.done({ won: true, F: F, deed: sc.deed }); return; }
    yield 0.5; sfx('final_blow', 0.8, 0.7); sc.line = null; yield* R.NightSets.kneel(S); music('bonfire', 1.5);
    yield* choice(o.kneel); o.done({ won: true, F: F, deed: sc.deed });
  }
  // After you have given it all back: he lies there, and there is nobody left to hit.
  function* spent() {
    var S = sc.stage, k = S.kit, V = S.V; R.NightSets.place(S, 90, 26); S.busy = true; S.P.free = V.free = true; k.pose(V, 'tumble', 1); V.y = 8; k.play(S.P, 'stagger', 0.6); S.st.cam.zf = 1.3; S.st.cam.hold = 94; sc.hud = false; music('bonfire', 1.5); yield 1;
    k.play(S.P, 'idle', 0.4); yield* say('HE DOES NOT GET UP.', 2.4); yield* say('THERE IS NOTHING LEFT TO GIVE BACK.', 2.8); sc.line = null;
  }
  // Somebody on his knees, and the things you can do. k: { look, says, break, letup, betray? }
  function* choice(kn) {
    var S = sc.stage, d, i, b; sc.kneel = kn; sc.hudOff = true; yield 0.3;
    if (kn.look) yield* say(kn.look, 2.6); if (kn.says) yield* say(kn.says, 3, 18);
    sc.line = kn.says || kn.look; sc.lineC = kn.says ? 18 : 0; sc.choosing = true; sc.choice = null; yield function () { return sc.choice !== null; }; sc.choosing = false; d = sc.deed = sc.choice; sfx('seal'); buzz([20]); sc.line = null; sc.kneelDown = true; yield 0.3;
    if (sc.F.room === 'hunt' && d === 'break') { sc.hudOff = false; sc.hud = false; if (R.HuntShow && R.HuntShow.ready()) yield* R.HuntShow.beat(sc, 0, { swap: true }); yield* spent(); return; }
    if (R.Brutal) { yield* R.Brutal.deed(S, d, sc.tapped); yield* R.Brutal.act(S, d); } else yield* R.NightSets.act(S, d); b = kn[d]; sc.lineC = 0; for (i = 0; i < b.after.length; i++) yield* say(b.after[i], 3); sc.line = null;
  }

  var scene = {
    sides: true,
    enter: function (o) {
      E = R.Engine; N = R.Night; U = R.NightUI; sc = scene; sc.o = o; sc.F = o.F; sc.view = N.clone(o.F); sc.lag = { p: o.F.p.hp, r: o.F.r.hp };
      sc.wide = 0; sc.wideK = 0; sc.hud = false; sc.hudOff = false; sc.cover = null; sc.ask = null; sc.line = null; sc.lineC = 0; sc.strip = null; sc.more = []; sc.cardLines = null; sc.cardPic = null; sc.picking = false; sc.choosing = false; sc.kneel = null; sc.kneelDown = false; sc.choice = null; sc.pressed = null; sc.taps = 0; sc.bet = false; sc.beaten = 0; sc.beatN = o.beats || 0; sc.slide = 0; sc.kk = 0;
      var L = U.layout(); sc.floors = [L.y - 27, Math.min(E.H - 52, L.y + 42)];
      if (o.F.room === 'hunt') R.NightSets.ROAD.shed = 6 - o.F.swords; sc.stage = R.NightSets.make(sc, o.set); if (sc.stage.church) sc.stage.mid = R.NightSets.at(o.F); R.NightSets.place(sc.stage, sc.stage.mid, sc.stage.church ? 33 : 38); if (sc.stage.fort && sc.stage.fort.floors) sc.floors = sc.stage.fort.floors(L, E.H); if (sc.stage.fort && sc.stage.fort.start) sc.stage.fort.start(sc.stage, o.F);
      if (o.F.watch) R.NightWatchShow.open(sc);
      sc.co = E.co(main);
    },
    tapped: function () { if (sc.taps > 0) { sc.taps = 0; return true; } return false; },
    update: function (dt) {
      var l = sc.lag, v = sc.view, w = sc.wide, u; if (sc.F.watch) R.NightWatchShow.update(dt); sc.stage.update(dt); R.NightSets.wait(sc.stage, dt);
      if (sc.wideK !== w) sc.wideK = w > sc.wideK ? Math.min(1, sc.wideK + dt * 5) : Math.max(0, sc.wideK - dt * 4);
      u = sc.wideK; sc.slide = Math.round(u * u * (3 - 2 * u) * U.panelH) * 1; if (sc.hudOff) sc.floors[0] = sc.floors[1] = Math.round(sc.floors[0] + ((sc.kneel && !sc.kneelDown ? E.H - U.kneelH - 16 - 11 * (sc.line ? U.rows(sc.line).length : 1) : E.H - 70) - sc.floors[0]) * Math.min(1, dt * 6));
      l.p = l.p > v.p.hp ? Math.max(v.p.hp, l.p - dt * 14) : v.p.hp; l.r = l.r > v.r.hp ? Math.max(v.r.hp, l.r - dt * 14) : v.r.hp;
    },
    draw: function (g) {
      var L = U.layout(), y; R.D.rect(g, 0, 0, E.W, E.H, 1); if (sc.cover) sc.cover(g, sc); else sc.stage.draw(g); if (sc.F && sc.F.read && !sc.cover) R.NightReadShow.glint(g, sc); if (sc.stage.arm) arm(g); if (sc.hud && !sc.hudOff && !sc.cover && !sc.stage.P.hidden && sc.wideK < 0.3 && !sc.F.watch) you(g);               // whose body is whose is said while you think, not over the blow
      if (sc.hud && !sc.hudOff && !sc.cover) { U.top(g, sc); if (sc.F.watch) R.NightWatchShow.hand(g); else U.hand(g, sc); }
      if (sc.choosing) U.choices(g, sc);
      if (sc.ask && sc.picking && !sc.cardLines && !sc.cover) RM(sc.F).ask(g, sc, U);
      if (sc.F.watch && sc.hud && !sc.hudOff && !sc.cardLines && !sc.cover) R.NightWatchShow.draw(g); else if (sc.line && !sc.cardLines && !sc.cover) { y = sc.choosing ? (sc.stage.fort && sc.stage.fort.lineTop || E.H - U.kneelH - 8) : sc.hudOff || !sc.hud ? E.H - 26 : Math.min(E.H - 12, L.y + sc.slide - 1); U.line(g, sc, y, sc.lineC || 10); }
      if (sc.cardLines) U.card(g, sc.cardLines, { pic: sc.cardPic });
    },
    down: function (x, y) { if (sc.F.watch && !sc.cardLines && R.NightWatchShow.down(x, y)) return; sc.pressed = U.hit(sc, x, y); if (sc.pressed) sfx('tick'); thumb(); },
    up: function (x, y) {
      if (sc.F.watch && sc.eyes && !sc.cardLines) return;
      var k = U.hit(sc, x, y), p = sc.pressed; sc.pressed = null; thumb();
      if ((sc.picking && !sc.cardLines) || sc.choosing) { if (k && k === p && sc.choice === null) act(k); return; }
      if (x > -999) sc.taps++;
    },
    key: function (k) {
      if (sc.F.watch && !sc.cardLines && R.NightWatchShow.key({ s: 'S', g: 'G', f: 'F', '1': 'S', '2': 'G', '3': 'F' }[k] || k)) return;
      var m = { s: 'S', g: 'G', f: 'F', S: 'S', G: 'G', F: 'F', '1': 'S', '2': 'G', '3': 'F' }[k];
      if (sc.choosing) { m = { '1': 'break', '2': 'letup', '3': 'betray' }[k]; if (m && sc.kneel[m] && sc.choice === null) act(m); return; }
      if (sc.picking && !sc.cardLines) { if (m && sc.view.p.hand[m] > 0) act(m); else if (k === 'b' && sc.more.length) act(sc.more[0].id); return; }
      sc.taps++;
    }
  };
  // The one behind the gate: only his arm is still inside.
  function arm(g) { var a = sc.stage.arm, st = sc.stage.st, P = sc.stage.P, V = sc.stage.V, z = Math.abs(P.x - V.x) > 4 ? Math.abs(st.screenX(P) - st.screenX(V)) / Math.abs(P.x - V.x) : 1.4, x = Math.round(st.screenX(V)), y = Math.round(sc.stage.floor - (7 + a.lift) * z), w = Math.round(15 * z), h = Math.max(3, Math.round(3.4 * z)), q = a.dead ? Math.round(5 * z) : 0;
    R.D.rect(g, x - w - 1, y - 1, w + 2, h + 2 + q, 1); R.D.rect(g, x - w + 5, y, w - 5, h, a.dark ? 4 : 18); R.D.rect(g, x - w + 5, y, w - 5, 1, a.dark ? 7 : 19); R.D.rect(g, x - w, y + q, 6, h, a.dark ? 22 : 10); R.D.rect(g, x - w - 2, y + q, 2, 1, a.dark ? 22 : 10); R.D.rect(g, x - w - 2, y + q + h - 1, 2, 1, a.dark ? 22 : 10); }
  function you(g) { var st = sc.stage.st, P = sc.stage.P, V = sc.stage.V, f = st.face(P), z, x, y; if (!f) return; z = Math.abs(P.x - V.x) > 4 ? Math.abs(st.screenX(P) - st.screenX(V)) / Math.abs(P.x - V.x) : 1.4; if (z > 2.4) return; x = Math.max(12, Math.min(168, f.x)); y = Math.max(U.layout().top + 34, f.y - Math.round(9 * z) - 11); R.D.rect(g, x - 9, y - 2, 19, 11, 1); U.T(g, 'YOU', x + 1, y, 23, 'center'); }
  function thumb() { var o = sc.stage && sc.stage.o, p = sc.pressed; if (o && o.S) o.S.pick = sc.picking && (p === 'S' || p === 'G' || p === 'F') ? p : null; }      // a room may react to the button under the thumb
  function act(k) { var d = RM(sc.F); if (sc.picking && d && d.act && d.act(sc.F, k, sc)) { sc.view = N.clone(sc.F); moreNow(); return; } if (k === 'bet') { sc.bet = !sc.bet; sfx('bet', sc.bet ? 1 : 0.8, 0.6); moreNow(); return; } sc.choice = k; }
  R.Scenes = R.Scenes || {}; R.Scenes.nfight = scene;
})(globalThis.RIVAL = globalThis.RIVAL || {});
