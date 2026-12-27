// SHOW ME MY RIVAL 2.0 - the fight scene: one fight under the shared rule, with whatever sentence its room adds.
// E.go('fight', { fight:'kiln', F?:saved state, sealed?:saved slot }). Contract: v2/INTERFACES.md.
(function (R) {
  'use strict';
  var E, Rule, sc;
  var WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };

  function paid(res) {             // what letting go cost, as it was paid
    var a = 0, b = 0, i; for (i = 0; i < res.ev.length; i++) if (res.ev[i].t === 'hurt' && res.ev[i].why === 'letgo') { if (res.ev[i].side === 'p') a = res.ev[i].n; else b = res.ev[i].n; }
    return a || b ? ' FOR ' + (a && b && a !== b ? a + ' AND ' + b : a || b) + ' HEALTH' : '';
  }
  function line(res) {            // one true line about the exchange that just happened, short enough for the screen
    var w = res.won, y = WORD[res.p.k], h = WORD[res.r.k], n = res.force === undefined ? res.dmg : res.force, tie = res.p.k === res.r.k;
    var lg = res.let && (res.let.p || res.let.r) ? (res.let.p && res.let.r ? 'BOTH LET GO' : res.let.p ? 'YOU LET GO' : 'HE LETS GO') + paid(res) + '. ' : '';
    if (lg) return lg + line(Object.assign({}, res, { let: null }));
    var own = typeof sc.def.line === 'function' ? sc.def.line(res, sc) : null;
    if (own) return own;                                         // a fight may word its own exchanges (the hunt)
    if (!w) return 'BOTH ' + y + ': EVEN. NEXT HIT +' + res.potNow;
    var tail = res.steps ? 'HE IS THROWN BACK' : (w === 'p' ? 'HE TAKES ' : 'YOU TAKE ') + n;
    if (tie) return 'BOTH ' + y + '. ' + (res.why === 'health' ? (w === 'p' ? 'YOU ARE NEARER FALLING' : 'HE IS NEARER FALLING') : (w === 'p' ? 'YOU HAD FEWER' : 'HE HAD FEWER')) + ': ' + tail;
    return (w === 'p' ? y + ' BEATS ' + h : h + ' BEATS ' + y) + ': ' + tail;
  }
  function leftOf(F, side) { return [Rule.left(F, side, 'S'), Rule.left(F, side, 'G'), Rule.left(F, side, 'F')]; }
  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* no sound is not a fault */ } }
  function accent() { try { return (R.Audio.accent && R.Audio.accent()) || 0; } catch (e) { return 0; } }
  function music(n) { try { R.Audio.music(n, 0.6); } catch (e) { /* same */ } }

  // A form whose state holds a secret (the liar) hands in def.see(F): what may be drawn. Everything shown goes through it.
  function see(F) { var f = sc.def.see || sc.def.view; return f ? f(F) : F; }
  function* wait(sec) { yield sec; }
  function* tap() { sc.taps = 0; yield function () { return sc.taps > 0; }; sc.taps = 0; }
  function* card(lines, o) { sc.cardLines = lines; sc.cardOpt = o || { tap: true }; sc.taps = 0; yield 0.25; yield function () { return sc.taps > 0; }; sc.taps = 0; sc.cardLines = null; sfx('select'); }   // a tap in the first quarter second is kept, not lost

  function* main() {
    var def = sc.def, F = sc.F, G = R.Game, run = G.run, seen = R.Save.data.seen, s = Rule.sentenceOf(F), fightNo = run ? run.fight + 1 : 1;
    music(def.music || 'boss');
    R.Bus.emit('fight.start', { run: run ? run.n : 0, fight: fightNo, room: def.id, form: def.form || null, stage: def.stage || null, rise: run ? run.rises : 0, F: F });
    if (def.intro && F.turn === 0) yield* def.intro(sc);
    if (F.turn === 0) {
      if (!seen.rule) {
        yield* card(['SIX BLOWS', 'STRIKE BEATS FEINT. GUARD BEATS STRIKE. FEINT BEATS GUARD.', 'A THROWN BLOW IS SPENT UNTIL ALL SIX ARE THROWN.'], { head: true, tap: true });
        seen.rule = true;
      }
      if (def.rules) yield* def.rules(sc, card);                 // a fight may show its own rule card (the hunt: the stage's name and lines)
      else {
        var words = s && s.text ? (s.textOf ? s.textOf(F) : s.text) : ''; if (words && !def.said && !(R.SevenRun && R.SevenRun.finish && R.SevenRun.told === words)) yield* card([def.name, (def.count || '') + words], { head: true, tap: true }); if (R.SevenRun) R.SevenRun.told = words;      // def.said: this sentence was shown earlier in the same fight 7
        if (def.stageLine) yield* card([def.name, (def.said || !(s && s.text) ? def.count || '' : '') + def.stageLine], { head: true, tap: true });                                       // a stage's own one line (v2/FIGHT7.md)
      }
      if (def.ready) yield* def.ready(sc);
    }
    if (R.Book && R.Book.begin) yield* R.Book.begin(sc);
    while (!F.over) {
      var mo = { depth: def.depth || 3, skill: 1 - (def.sloppy || 0), tremble: def.tremble || 0 };
      var sealed = (sc.sealed !== null && sc.sealed !== undefined) ? { slot: sc.sealed } : (def.choose ? def.choose(F, G.rng, mo) : R.Mind.choose(F, G.rng, mo));
      sc.sealed = sealed.slot; G.saveFight(F, sealed.slot);
      sc.choice = null; sc.facts = null; sc.picking = true; sc.pickT = E.real || 0; var t0 = Date.now();
      yield function () { return sc.choice !== null; };
      sc.picking = false;
      if (def.aside && !R.BEATS[sc.choice]) { yield* def.aside(sc, sc.choice); sc.view = see(F); continue; }      // something of the form's own that is no blow (the liar: the call); his sealed blow stays
      var ms = Date.now() - t0, pk = sc.choice, before = { p: { pos: F.p.thrown, left: leftOf(F, 'p') }, r: { pos: F.r.thrown, left: leftOf(F, 'r') } };
      if (def.before) { var alt = def.before(sc, pk, sealed); if (alt) { pk = alt.p; sealed.slot = alt.r; } }      // a form may act between the pick and the exchange (the duel: he lets go)
      sc.view = Rule.clone(see(F)); sc.facts = Rule.clone(sc.view);      // the numbers stay as you chose them until the blow has been played
      var res = Rule.resolve(F, pk, sealed.slot);
      sc.sealed = null; sc.pressed = null; G.saveFight(F, null);
      before.p.k = res.p.k; before.p.slot = res.p.slot; before.r.k = res.r.k; before.r.slot = res.r.slot;
      R.Bus.emit('exchange', { run: run ? run.n : 0, fight: fightNo, room: def.id, form: def.form || null, stage: def.stage || null, rise: run ? run.rises : 0,
        turn: res.turn, p: before.p, r: before.r, win: res.won, dmg: res.dmg, tie: res.p.k !== res.r.k ? 0 : (res.won ? 1 : 2), hp: { p: F.p.hp, r: F.r.hp }, ms: ms, res: res, F: F });
      var own = def.played ? def.played(sc, res) : null;                          // a form may play an exchange its own way (the liar: your shot)
      if (own) yield* own; else yield* show(res);
      sc.view = see(F); sc.lag.p = F.p.hp; sc.lag.r = F.r.hp;
      if (sc.stage.setHand) sc.stage.setHand(sc.view.r.slots);
      if (def.on) yield* def.on(sc, res);
      sc.view = see(F); sc.lag.p = F.p.hp; sc.lag.r = F.r.hp;
      if (R.Book && R.Book.after && def.bookSay !== false) yield* R.Book.after(sc, res);      // def.bookSay false: a fight that does not explain the book shows none of it (the hunt)
      yield* lessons(res);
    }
    yield* finish(F.over);
  }

  // The detailed stage (src/beats/classic.js) plays an exchange itself, with its own sounds, holds and shakes, and says when the blow lands.
  function* detailed(res, w, last) {
    var F = sc.F, v = sc.view, i, bk = R.Book && R.Book.say ? R.Book.say(res) : null;
    sc.wide = 1;
    yield* sc.stage.exchange({ p: res.p.k, r: res.r.k, won: res.won, w: w, dmg: res.dmg, last: last }, { hit: function () {
      v.p.hp = F.p.hp; v.r.hp = F.r.hp; v.pot = F.pot;
      for (i = 0; i < res.ev.length; i++) if (res.ev[i].t === 'hurt' && res.ev[i].why !== 'hit') v[res.ev[i].side].hp += res.ev[i].n;
      if (E.buzz && res.won) E.buzz(res.won === 'r' ? [20 + Math.round(Math.min(1, w / 12) * 60)] : [10]);
      sc.line = line(res);
    } });
    if (!last) sc.wide = 0;
    if (bk && !res.over && def0().bookSay !== false) { sc.line = bk[0]; sfx('type'); yield 1.1; if (bk[1]) { sc.line = bk[1]; yield 1.3; } }
    if (res.torn) { sc.line = (res.torn.side === 'p' ? 'YOUR ' : 'HIS ') + WORD[res.torn.k] + ' IS TORN: IT HITS 1 LESS'; sfx('guard_break'); yield 0.9; }
    for (i = 0; i < res.ev.length; i++) if (res.ev[i].t === 'refill' && res.ev[i].side === 'p' && !res.over) { sfx('seal', { vol: 0.5 }); break; }
  }

  function* show(res) {
    var F = sc.F, v = sc.view, last = res.over && res.won === res.over.winner;
    var q; if (res.let && res.let.p) for (q = 0; q < v.p.slots.length; q++) v.p.slots[q].spent = false;      // a hand let go is fresh
    if (res.let && res.let.r) for (q = 0; q < v.r.slots.length; q++) v.r.slots[q].spent = false;
    v.p.slots[res.p.slot].spent = true; v.r.slots[res.r.slot].spent = true;       // both blows leave the hands at once
    if (sc.stage.setHand) sc.stage.setHand(v.r.slots);
    sc.line = null;
    if (last) { music(null); yield 0.35; }
    var own = sc.def.heft ? sc.def.heft(res, sc) : null, w = own ? own.w : res.won ? res[res.won].w + res.pot : 1;      // def.heft: how heavy an exchange looks where the numbers do not say it (the hunt's goals)
    if (sc.stage.classic) { yield* detailed(res, w, last); return; }
    var p = sc.stage.play({ you: res.p.k, he: res.r.k, won: res.won === 'p' ? 'you' : res.won === 'r' ? 'he' : 'none', weight: w, last: own ? own.last : res.last[res.won || 'p'], shown: (res.waits ? res.dmg : res.force || res.dmg) || 0, hitAt: accent() });
    var tHit = p.sec * 0.5, i;
    for (i = 0; i < p.cues.length; i++) if (p.cues[i].name === 'hit') tHit = p.cues[i].t;
    sfx(res.p.k === 'S' || res.r.k === 'S' ? 'whoosh_s' : 'whoosh_f', { vol: 0.7 });
    yield tHit;
    if (res.won) {
      var heavy = Math.min(1, w / 12);
      sfx(res.dmg > 0 ? 'hit' : 'clang', { vol: 0.7 + heavy * 0.5, pitch: 1.15 - heavy * 0.5 });
      if (w >= 9) sfx('deathblow', { vol: 0.8 });
      if (res.p.k === res.r.k) sfx('clash_' + res.p.k.toLowerCase(), { vol: 0.6 });
      E.hitStop(0.04 + heavy * 0.14); E.shake(1 + Math.round(heavy * 4), 0.12 + heavy * 0.2);
      if (E.buzz) E.buzz(res.won === 'r' ? [20 + Math.round(heavy * 60)] : [10]);
    } else { sfx('clash_' + res.p.k.toLowerCase()); E.shake(1, 0.1); }
    v.p.hp = F.p.hp; v.r.hp = F.r.hp; v.pot = F.pot;          // the bars move on the hit
    for (i = 0; i < res.ev.length; i++) if (res.ev[i].t === 'hurt' && res.ev[i].why !== 'hit' && res.ev[i].why !== 'letgo') v[res.ev[i].side].hp += res.ev[i].n;   // room damage shows with the room's own scene
    sc.line = line(res);
    var bk = R.Book && R.Book.say ? R.Book.say(res) : null;
    yield Math.max(def0().lineSec || 0.2, p.sec - tHit);      // def.lineSec: the result line stands at least that long
    if (bk && !res.over && def0().bookSay !== false) { sc.line = bk[0]; sfx('type'); yield 1.1; if (bk[1]) { sc.line = bk[1]; yield 1.3; } }
    if (res.torn) { sc.line = (res.torn.side === 'p' ? 'YOUR ' : 'HIS ') + WORD[res.torn.k] + ' IS TORN: IT HITS 1 LESS'; sfx('guard_break'); yield 0.9; }
    for (i = 0; i < res.ev.length; i++) if (res.ev[i].t === 'refill' && res.ev[i].side === 'p' && !res.over) { sfx('seal', { vol: 0.5 }); break; }
  }

  function def0() { return sc.def || {}; }
  function* lessons(res) {
    var seen = R.Save.data.seen;
    if (sc.F.over || sc.def.lessons === false) return;      // a fight whose blows do no damage teaches none of this
    if (sc.F.p.thrown === 0 && sc.F.turn > 0 && !seen.refill) {
      seen.refill = true; sc.facts = null;      // the buttons under the card already show the new hand
      yield* card(['A FRESH HAND', 'ALL YOUR BLOWS ARE BACK, AND THE NUMBERS START LOW AGAIN.'], { head: true, tap: true });
    } else if (!seen.letgo && R.MOVES.some(function (k) { return Rule.lets(sc.F, 'p', k); })) {
      seen.letgo = true;
      yield* card(['LET GO', 'WITH ' + (sc.F.cfg.letAt > 1 ? 'TWO BLOWS OR ONE' : 'ONE BLOW') + ' LEFT YOU MAY DROP THEM AND THROW A KIND YOU NO LONGER HOLD, FROM A FRESH HAND. IT HITS LIKE A FIRST BLOW.'.replace('THEM', sc.F.cfg.letAt > 1 ? 'THEM' : 'IT'), (sc.F.cfg.letCost ? 'IT COSTS YOU ' + sc.F.cfg.letCost + ' HEALTH. ' : '') + 'HE MAY DO THE SAME.'], { head: true, tap: true });
    } else if (!seen.ramp) {
      seen.ramp = true;
      yield* card(['THE NUMBERS GREW', 'THE LONGER YOU KEEP A BLOW, THE HARDER IT HITS. THE LAST OF THE SIX HITS HARDEST.'], { head: true, tap: true });
    } else if (res.p.k === res.r.k && !seen.tie) {
      seen.tie = true;
      yield* card(['THE SAME BLOW FROM BOTH', 'WHOEVER HAS FEWER OF IT LEFT WINS. IF EVEN, NOBODY IS HURT AND THE NEXT HIT IS 2 HARDER.', 'EVERY BUTTON SAYS WHO TAKES ITS TIE.'], { head: true, tap: true });
    } else if (res.torn && !seen.tear) {
      seen.tear = true;
      yield* card(['TORN', 'A HIT OF ' + sc.F.cfg.tearAt + ' OR MORE TEARS THE BLOW THE LOSER THREW. BOTH BLOWS OF THAT KIND HIT 1 LESS.'], { head: true, tap: true });
    }
  }

  function* finish(over) {
    var def = sc.def, G = R.Game, run = G.run, fightNo = run ? run.fight + 1 : 1, ending = null;
    sc.picking = false;
    if (over.winner === 'p') {
      if (sc.stage.pose) sc.stage.pose('he', 'kneel');
      sfx('final_blow'); yield 0.9;
      if (def.outro) yield* def.outro(sc, over);
      if (def.ends !== false) {
        if (over.told) { ending = { blow: over.finisher, cost: null }; R.Bus.emit('karma.ending', { blow: over.finisher, room: def.id, endings: (run ? run.endings : []).concat(over.finisher), cost: null }); }      // a form's own last scene has already shown what the last blow did
        else if (R.Karma && R.Karma.ending) ending = yield* R.Karma.ending(sc, { blow: over.finisher, room: def.id, endings: run ? run.endings.slice() : [] });
        else ending = yield* plainEnding(over);
      }
    } else {
      if (sc.stage.pose) sc.stage.pose('you', 'down');
      sfx('you_died'); yield 1.2;
      if (def.lost) yield* def.lost(sc, over);
    }
    R.Bus.emit('fight.end', { run: run ? run.n : 0, fight: fightNo, room: def.id, form: def.form || null, stage: def.stage || null, winner: over.winner, finisher: over.finisher, ending: ending, turns: over.turn });
    if (def.done) def.done(over, ending, sc.F); else G.fightDone(def, over, ending, sc.F);
  }
  var END = {
    S: ['YOU KILLED HIM', 'YOUR LAST BLOW WAS A STRIKE.', 'YOUR STRIKES HIT 2 HARDER FROM NOW ON.'],
    G: ['YOU SPARED HIM', 'YOUR LAST BLOW WAS A GUARD.', 'YOUR GUARDS HIT 2 HARDER FROM NOW ON.'],
    F: ['YOU BETRAYED HIM', 'YOUR LAST BLOW WAS A FEINT.', 'YOUR FEINTS HIT 2 HARDER FROM NOW ON.']
  };
  function* plainEnding(over) {
    yield* card(['THE BLOW THAT PUTS HIM DOWN IS THE ENDING'].concat(END[over.finisher]), { head: true, tap: true });
    return { blow: over.finisher, cost: 0 };
  }

  var scene = {
    enter: function (args) {
      E = R.Engine; Rule = R.Rule; sc = scene;
      args = args || {};
      var def = R.Fights.get(args.fight) || R.Fights.get('kiln'), G = R.Game, run = G.run, row = R.Ladder[def.row || 3] || {};
      if (def.hpR === undefined) def.hpR = row.hpR; if (def.sloppy === undefined) def.sloppy = row.sloppy;
      var cfg = {}, k; for (k in (def.cfg || {})) cfg[k] = def.cfg[k]; cfg.hpR = Math.max(1, def.hpR - ((run && !args.F && run.hpRNext) || 0)) + ((run && !def.seven && run.deaths) || 0);
      sc.def = def;
      sc.F = args.F || Rule.newFight({ id: def.id, sentence: def.sentence, cfg: cfg, room: def.roomFor ? def.roomFor(run, G.rng) : def.room, p: { hp: (run && run.hpNext) || undefined, max: cfg.hpP || R.Cfg.hpP, marks: run && run.marks, tears: run && run.tears }, r: { marks: (run && run.his) || undefined } });
      if (run && !args.F) { run.hpNext = null; run.hpRNext = 0; }
      sc.sealed = (args.F && typeof args.sealed === 'number') ? args.sealed : null;
      sc.view = see(sc.F); sc.lag = { p: sc.F.p.hp, r: sc.F.r.hp };
      sc.rect = { x: 0, y: 16, w: E.W, h: E.H - 121 };
      sc.handY = E.H - 90; sc.handH = 88 - (E.safe ? Math.min(8, E.safe.bottom || 0) : 0);
      var so = { W: sc.rect.w, H: sc.rect.h, pal: R.Pal, place: def.place || {} };
      var lib = R.Beats && R.Beats.stage && !args.plain && !R.Game.plain && def.look;
      if (lib) so.place = def.look;
      sc.facts = null; sc.wide = 0; sc.wideK = 0; sc.floors = null; if (R.Grit) R.Grit.use('');
      sc.stage = lib && def.classic && !args.flat && R.Classic && R.Classic.ready(def.classic) ? R.Classic.stage(sc, def.classic) : lib ? R.Beats.stage(so) : R.Stage0.stage(so);
      if (sc.stage.setHand) sc.stage.setHand(sc.view.r.slots);
      if (R.Karma && R.Karma.dress && R.Game.run) R.Karma.dress(sc.stage, R.Game.run.endings);      // his body carries the kills and betrayals so far
      sc.hud = true; sc.cover = null; sc.cardLines = null; sc.line = null; sc.sayT = 0; sc.picking = false; sc.choice = null; sc.pressed = null; sc.taps = 0; sc.held = false;
      if (def.enter) def.enter(sc);
      sc.co = E.co(main);
    },
    say: function (text, sec) { sc.line = text; sc.sayT = sec || 0; },
    tapped: function () { if (sc.taps > 0) { sc.taps = 0; return true; } return false; },
    update: function (dt) {
      sc.stage.update(dt);
      var wide = sc.hud || sc.stage.classic ? sc.wide : 0; if (sc.wideK !== wide) sc.wideK = wide > sc.wideK ? Math.min(1, sc.wideK + dt * 5) : Math.max(0, sc.wideK - dt * 4);      // while the blows fall your hand slides away and the place has the whole height
      var l = sc.lag, v = sc.view;
      if (l.p > v.p.hp) l.p = Math.max(v.p.hp, l.p - dt * 14); else l.p = v.p.hp;
      if (l.r > v.r.hp) l.r = Math.max(v.r.hp, l.r - dt * 14); else l.r = v.r.hp;
      if (sc.def.update) sc.def.update(sc, dt);
    },
    draw: function (g) {
      var D = R.D, r = sc.rect, def = sc.def;
      D.rect(g, 0, 0, E.W, E.H, 1);
      sc.stage.draw(g, r.x, r.y);
      if (def.draw) def.draw(g, sc);
      if (sc.cover) { sc.cover(g, sc); }
      if (sc.hud) {
        var vw = def.view ? def.view(sc.view) : sc.view;
        var fa = sc.facts ? (def.view ? def.view(sc.facts) : sc.facts) : null;
        R.Hud.his(g, vw, sc.lag.r, Rule, def.hud, fa);
        var dy = sc.stage.classic ? Math.round(sc.wideK * sc.wideK * (3 - 2 * sc.wideK) * 108) : 0;
        if (sc.stage.classic) D.rect(g, 0, E.H - 105 + dy, E.W, 105, 1);
        R.Hud.yours(g, vw, sc.lag.p, Math.min(E.H - 104 + dy, E.H - 14));
        if (!(sc.F.over && sc.F.over.winner !== 'p')) R.Hud.hand(g, vw, { y: sc.handY + dy, h: sc.handH, pressed: sc.pressed, on: sc.picking, marks: markColour }, Rule, fa);
        if (sc.line && !sc.cardLines) { var ls = R.Font.wrap(sc.line, E.W - 8), li, ly; ly = r.y + r.h; if (sc.stage.classic) { ly = Math.min(E.H - 104 + dy, E.H - 14) - 1; if (R.Hud.line && R.Hud.line(g, ls, ly)) ls = []; for (li = 0; li < ls.length; li++) { var lw = R.Font.width(ls[li]) + 6; D.rect(g, (E.W - lw) >> 1, ly - 2 - (ls.length - li) * 10, lw, 11, 1); } } else D.rect(g, 0, r.y + r.h - 2 - ls.length * 10, E.W, ls.length * 10 + 2, 1); for (li = 0; li < ls.length; li++) R.Font.draw(g, ls[li], E.W >> 1, ly - ls.length * 10 + li * 10, 10, { align: 'center' }); }
      } else if (!sc.cover && !sc.stage.classic) { D.rect(g, 0, 0, E.W, 16, 1); D.rect(g, 0, E.H - 105, E.W, 105, 1); }
      if (R.Book && R.Book.drawFight && def.bookSay !== false) R.Book.drawFight(g, sc);
      if (def.over && sc.hud) def.over(g, sc);          // drawn over the bars and buttons (the liar's cloth and the hole)
      if (R.Karma && R.Karma.draw) R.Karma.draw(g, sc);      // after the bars are blacked out: karma draws its own button there
      if (sc.cardLines) R.Hud.card(g, r, sc.cardLines, sc.cardOpt);
    },
    down: function (x, y) {
      sc.held = true;
      if (sc.picking && !sc.cardLines) { var k = R.Hud.hitTest(x, y, { y: sc.handY, h: sc.handH }); sc.pressed = (k && Rule.can(sc.F, 'p', k)) ? k : null; if (sc.pressed) sfx('tick'); }
    },
    up: function (x, y) {
      sc.held = false;
      if (sc.def.tap && !sc.cardLines && sc.def.tap(sc, x, y)) { sc.pressed = null; return; }      // a fight's own button (the hunt's RULES)
      if (sc.picking && !sc.cardLines) {
        var k = R.Hud.hitTest(x, y, { y: sc.handY, h: sc.handH });
        if (sc.def.tap && sc.def.tap(sc, x, y)) { sc.pressed = null; return; }      // a form's own thing to tap while you choose (the liar: call the cloth)
        if (k && k === sc.pressed && sc.choice === null) { sc.choice = k; return; }
        sc.pressed = null; return;
      }
      if (x > -999) sc.taps++;
    },
    key: function (k) {
      var m = { s: 'S', g: 'G', f: 'F', '1': 'S', '2': 'G', '3': 'F', S: 'S', G: 'G', F: 'F' }[k];
      if (sc.picking && !sc.cardLines && m && Rule.can(sc.F, 'p', m) && sc.choice === null) { sc.choice = m; return; }
      sc.taps++;
    }
  };
  function markColour(k) {
    var F = sc.view; if (F.p.tears[k] > 0) return 7;
    if (F.p.marks[k] > 0) return (R.Karma && R.Karma.colour) ? R.Karma.colour(k, F.p.marks[k]) : (k === 'S' ? 10 : k === 'G' ? 27 : 29);
    return 0;
  }
  R.Scenes = R.Scenes || {};
  R.Scenes.fight = scene;
})(globalThis.RIVAL = globalThis.RIVAL || {});
