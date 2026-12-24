// SHOW ME MY RIVAL — duels 1 to 6 on screen (ROOMS.md). Not a scene: duel.js hands a duel with a trial over to this file,
// which owns its turns, its arena and its ends. Rules live in R.Trials, movement in R.Stage, art in R.Art.ROOMS.
// Fairness: the seal is a local of turn(). Input can only fill S.choice or S.order.
(function (R) {
  'use strict';

  var MOVES = ['S', 'G', 'F'], MCOL = { S: 19, G: 28, F: 30 }, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  var ORD = ['1', '2', '3'];
  // style: which phrases of the stage it may use (1 swords, 2 leaps and wind, 3 blinks and dark). bounds: the world it stands in.
  var LOOK = {
    nave: { style: 1, bounds: [-20, 440] },
    vespers: { style: 1, bounds: [-60, 240] },
    leak: { style: 1, bounds: [-60, 240], mirror: true, glow: 0.8, wet: true },
    draught: { style: 2, bounds: [-60, 240] },
    wake: { style: 3, bounds: [-60, 240] },
    moon: { style: 2, bounds: [-60, 240] }
  };
  var DOOR = 360, NAVE0 = 78, NAVE1 = 306;     // the doors; where the pair stands at the first pace and at the last
  var C = { align: 'center', shadow: 1 }, RT = { align: 'right' }, C2 = { align: 'center' };

  function hex(i) { return R.Pal.hex[i]; }
  function has(evs, t) { for (var i = 0; i < evs.length; i++) if (evs[i].t === t) return evs[i]; return null; }
  function toward(v, to, by) { return v < to ? Math.min(to, v + by) : Math.max(to, v - by); }

  // K: what duel.js lends (its S, layout and helpers)
  function create(K) {
    var E = R.Engine, G = R.Game, TR = R.Trials, S = K.S, L = K.L, run = G.run;
    var id = S.duel.trial.id, look = LOOK[id], art = (R.Art.ROOMS && R.Art.ROOMS[id]) || {}, name = TR.byId[id].name.toUpperCase();
    var o = { turn: 0, flash: 0, end: 0, doors: 0, doorX: DOOR, passed: 0, ring: 0, count: 0, water: 0, wind: 0, gust: 0, laid: 0, habit: 0, eyes: 0, look: 0 };
    var want = { water: 0, wind: 0, gust: 0, habit: 0, eyes: 0, look: 0 };
    var st = R.Stage.create({ sfx: function (n, p) { if (R.Audio) R.Audio.sfx(n, p); }, getArena: function () { AR.y = L.arenaY; AR.h = L.arenaH; return AR; }, getFloorY: function () { return st.flipY ? L.bandY - 92 : L.floorY; } });
    var AR = { y: 0, h: 0 }, k = st.kit, P = st.p, V = st.r;
    var room = { st: st, id: id }, view = TR.view(S.duel), hold = false, card = null, shown = null, told = null, strip = '', stripCol = 10, t0 = 0, ended = false, turnedNow = false;
    var tab = [['WON ', 'S'], ['LOST ', 'G'], ['TIED ', 'F']], seen = (G.meta.rooms && G.meta.rooms[id]) || 0, plates = { a: '', b: '' };

    st.setArena({ back: art.bg, front: art.fg, o: o, style: look.style, bounds: look.bounds, mirror: look.mirror, glow: look.glow, wet: look.wet });
    P.x = P.px = 58; V.x = V.px = 128;
    dress();
    var gh = R.Forge.ghostOf(run) ? R.SceneGhost.create({ S: S, L: L, st: st, run: run, id: id, sfx: sfx }) : null;      // the Rival that came back (_ghost.js)
    snap();

    function sfx(n, q) { if (R.Audio) R.Audio.sfx(n, q); }
    function say(when, wait) { return K.taunt('room_' + id + '_' + when) || (wait ? '...' : null); }
    function dress() {                         // whose body it wears
      if (id === 'wake') { V.who = 'mirror'; V.tcol = 16; V.alpha = 1; } else { V.who = 'rival'; V.tcol = 17; V.mask = S.rvOpts[0].mask; }
    }
    function anchorOf(d) { return NAVE1 - (NAVE1 - NAVE0) * d / S.duel.trial.d0; }
    // Read the room again after the rules moved.
    function look2() {
      view = TR.view(S.duel);
      if (id === 'nave') { st.anchor = anchorOf(view.d); o.passed = 0; for (var i = 0; i < 4; i++) if (102 + i * 72 < anchorOf(view.max) + 20) o.passed = i + 1; }
      if (id === 'vespers') o.count = Math.min(2, view.count + (view.turned ? 1 : 0));
      if (id === 'leak') want.water = S.duel.tension;
      if (id === 'draught') { want.wind = view.wind === 'p' ? 1 : view.wind === 'r' ? -1 : 0; o.count = Math.min(2, view.count + (view.turned ? 1 : 0)); }
      if (id === 'wake') { o.laid = view.ghost; }
      if (id === 'moon') want.eyes = view.eyes;
      label();
    }
    function snap() {                          // no easing: a scene that opens in the middle of a fight
      look2();
      o.turn = view.turned ? 1 : 0; o.doors = o.turn; o.water = want.water; o.wind = want.wind; o.eyes = want.eyes; st.flipY = id === 'leak' && view.turned;
      if (id === 'nave') { P.x = P.px = st.anchor - 36; V.x = V.px = st.anchor + 36; st.cam.foc = st.anchor; }
    }
    // The line under the health bars: the state of the rule, in words.
    function label() {
      var n, w = view;
      stripCol = 10;
      if (id === 'nave') strip = view.stone ? 'STONE BEHIND YOU' : '';
      if (id === 'vespers') { n = w.every - 1 - w.count; strip = w.flurry ? 'THE BELL! ORDER ALL THREE' : (n === 1 ? 'BELL NEXT TURN' : 'BELL IN ' + n) + (w.ear ? '. YOU WILL HEAR' : '. WIN TO HEAR'); if (w.flurry) stripCol = 21; }
      if (id === 'leak') strip = w.stirred ? 'WATER UP. BOTH MAY LIE' : w.last === null ? 'ONE OF THEM IS TRUE' : (w.last === 'b' ? 'BODY' : 'WATER') + ' WAS TRUE' + (w.turned ? '. NOW IT TURNS' : '. IT CLINGS');
      if (id === 'draught') {
        n = w.every - 1 - w.count;
        if (w.gust) { strip = w.wind === 'p' ? 'GUST! YOUR HIT DOUBLES' : w.wind === 'r' ? 'GUST! ITS HIT DOUBLES' : 'GUST! ANY HIT DOUBLES'; stripCol = w.wind === 'r' ? 19 : 21; }
        else strip = 'WIND: ' + (w.wind === 'p' ? 'YOURS' : w.wind === 'r' ? 'ITS' : 'NOBODY') + '  GUST ' + (n === 1 ? 'NEXT' : 'IN ' + n);
      }
      if (id === 'wake') {
        strip = w.sore ? ['IT FLINCHED', 'IT DID NOT FEEL IT', 'IT IS SHAKING'][w.ghost] : w.ghost === 0 ? '' : w.ghost === 1 ? 'IT DOES WHAT YOU WOULD DO' : 'IT DOES WHAT YOU JUST DID';
        if (w.sore) stripCol = 19;
        tab[0][1] = w.after.W; tab[1][1] = w.after.L; tab[2][1] = w.after.C;
      }
      if (id === 'moon') { strip = !w.bet ? 'IT HAS NOT SEEN YOU YET' : w.eyes === 0 ? 'EYES SHUT. REPEAT ' + WORD[w.bet] + ' TO OPEN' : (w.eyes >= 2 && w.wary ? 'IT EXPECTS YOU TO BREAK ' + WORD[w.bet] + ' ' : 'IT BETS ON ' + WORD[w.bet] + '. BREAK IT ') + '+' + w.pay; if (w.eyes >= 2) stripCol = 21; if (w.eyes === 3) stripCol = 19; }
    }
    function heat() {
      var d = S.duel, x = 0.25 + (view.turned ? 0.25 : 0) + d.tension * 0.08 + (d.p.hp * 3 <= d.p.maxHp ? 0.15 : 0) + (view.flurry || view.gust ? 0.15 : 0) + (id === 'moon' ? view.eyes * 0.08 : 0);
      if (R.Audio && R.Audio.intensity) R.Audio.intensity(Math.min(1, x));
    }

    // ---------------------------------------------------------------- small pieces of time
    function putCard(a, b, sec) {
      card = { name: a, lines: R.Font.wrap(b, 144), until: sec ? S.clock + sec : 0, tap: !sec }; if (card.lines.length > 5) card.lines.length = 5;
      S.banner = null;
      sfx('boon');
    }
    function* showCard(a, b, sec) {
      putCard(a, b, 0); S.tapped = false;
      var until = S.clock + sec;
      yield function () { return S.clock >= until || S.tapped; };
      card = null; S.tapped = false;
    }
    function at(a) { return st.screenX(a); }
    function num(side, text, col, big, up) { var a = side === 'p' ? P : V; var f = K.floatText(text, at(a), st.headY(a) - (up || 0), col, big); f.a = a; }
    function dirOf() { return V.x < P.x ? -1 : 1; }

    // ---------------------------------------------------------------- entrances: about a second, each its own
    var ENTER = {
      nave: function* () {                     // it is standing down the aisle with its back to you
        P.x = P.px = 8; V.x = V.px = 118; V.flip = false; k.go(P, 42, 0.8, k.eIO); k.play(P, 'dash', 0.2, 0, 1);
        for (var i = 0; i < 3; i++) { yield 0.22; sfx('step', { pitch: 0.9 + i * 0.06 }); }
        k.play(P, 'idle'); yield 0.1; V.flip = true; k.play(V, 'bow', 0.4); yield 0.4;
      },
      vespers: function* () {                  // down from the bell
        V.y = -170; V.airborne = true; k.play(V, 'fall'); yield 0.3; sfx('big_bell', { pitch: 1 }); E.tween(o, 'ring', 1, 0.2); o.flash = 1;
        V.trail = 0.5; k.lift(V, 0, 0.26, k.eIn); V.land = 'land'; yield 0.27; o.flash = 0; k.ring(V.x, 0, 90, 0.22, 0.5, 23, 5); k.shake(4); k.kick(0, 6); E.tween(o, 'ring', 0, 1.6); yield 0.4;
      },
      leak: function* () {                     // the reflection is there before the body is
        V.tint = 1; V.mclip = 'idle'; k.ring(V.x, 3, 40, 0.2, 0.9, 28, 2); sfx('plash'); yield 0.45;
        V.tint = 2; k.ring(V.x, 3, 26, 0.2, 0.7, 28, 2); sfx('plash', { pitch: 0.8 }); yield 0.35; V.tint = 0; V.mclip = null; yield 0.15;
      },
      draught: function* () {                  // the wind brings it in
        want.gust = 1; sfx('gust'); V.free = true; V.x = V.px = 232; V.y = -30; k.play(V, 'air'); V.trail = 0.8; k.go(V, 124, 0.5, k.eOut); k.lift(V, 0, 0.5, k.eIn); V.land = 'land';
        yield 0.2; k.skidBack(P, -1, 16, 0.4); yield 0.32; V.free = false; k.shake(2); yield 0.25; want.gust = 0; k.play(P, 'idle');
      },
      wake: function* () {                     // the first one stands up
        k.play(V, 'kneel', 0.01); V.t = 9999; k.dark(0.6); yield 0.5; sfx('step', { pitch: 0.6 }); k.dark(0); k.play(V, 'rise', 0.5); k.burst('ash', V.x, -20, 10, -Math.PI / 2, 2); yield 0.55;
      },
      moon: function* () {                     // against the moon, and down
        V.x = V.px = 150; V.y = -86; k.play(V, 'air'); want.eyes = 3; k.silhouette(36); sfx('eye_open'); yield 0.34; sfx('eye_open', { pitch: 0.9 }); yield 0.2;
        V.trail = 0.4; k.go(V, 126, 0.24, k.eLin); k.lift(V, 0, 0.24, k.eIn); V.land = 'land'; yield 0.26; k.ring(V.x, 0, 70, 0.22, 0.4, 19, 4); k.shake(3); yield 0.2; want.eyes = view.eyes; sfx('eye_shut');
      }
    };
    room.intro = function* () {
      S.banner = { t: 0, a: 'DUEL ' + S.duelN, b: name };
      if (id === 'nave') { st.cam.foc = 60; }
      if (gh) yield* gh.enter(); else yield* ENTER[id]();
      k.play(P, 'idle'); if (V.clip !== 'idle') k.play(V, 'idle'); k.face(P); k.face(V);
      yield* showCard(name, TR.byId[id].line + (id === 'wake' ? ' ' + TR.byId[id].goal : ''), seen > 2 ? 1.6 : 6);      // read once, then only a reminder. A tap goes on
      if (!G.meta.rooms || typeof G.meta.rooms !== 'object') G.meta.rooms = {};
      G.meta.rooms[id] = seen + 1;
      // Its scar, or the one who came back, goes first. Otherwise mostly the room's own line.
      if (gh) return;                          // its name was enough
      var line = S.tutorial ? K.introLine() : R.SceneForge.introLine(run, K.taunt, G.crng);
      if (!line && !S.tutorial) line = (S.duelN > 1 && G.crng.chance(0.85) ? say('intro') : K.introLine(true)) || say('intro');
      if (line) yield* K.sayWait(line, seen > 2 ? 0.2 : 0.5);
    };

    // ---------------------------------------------------------------- one turn
    room.turn = function* () {
      var duel = S.duel, brain = G.brain, pend = run.pending;
      var resume = !!(pend && pend.turn === duel.turn && pend.n === duel.n && pend.phase === duel.phase), evs, i;
      S.resolving = false; S.noSkip = true;

      if (!resume) {
        evs = R.Combat.beginTurn(duel);
        if (evs && evs.length) yield* wounds(evs);
        K.syncHp();
        if (has(evs || [], 'turned')) yield* turning(has(evs, 'rally'));
        if (duel.over) { ended = true; return; }
      }
      look2(); K.mood(); heat();
      if (!duel.intel) duel.intel = {};
      var tut = S.tutorial ? K.tutorialBeat(duel.turn) : null;
      var ctx = R.Combat.ctx(duel), legalP = K.setLegal(), legalR = R.Combat.legal(duel, 'r'), cfg = K.cfgOf(duel), sealed, called = null, flur;

      // The Rival commits. Nothing below this line can change it.
      if (resume) { sealed = pend.sealed; called = pend.called || null; duel.intel.called = called; }
      else {
        if (R.Save.stale || R.Save.check()) { G.reboot(); yield function () { return false; }; }
        flur = TR.flurryDue(duel);
        if (R.Combat.callsOf(duel) && duel.turn % 3 === 2 && !tut && !flur) called = K.argmaxMove(brain.predict(ctx, legalP), legalP);
        duel.intel.called = called;
        var q = { ctx: ctx, payoff: R.Combat.payoff(duel), legalR: legalR, legalP: legalP, exploit: cfg.exploit, honestyBase: cfg.honesty, rng: G.rng };
        if (tut && tut.force) q.force = tut.force;
        sealed = TR.seal(duel, brain, q);
        run.pending = { sealed: sealed, turn: duel.turn, n: duel.n, phase: duel.phase, called: called };
        if (!G.save() && R.Save.stale) { G.reboot(); yield function () { return false; }; }
      }
      flur = !!sealed.flurry;
      S.called = called; S.calledText = called ? WORD[called] + '?' : '';
      S.rSigil = 'sealed'; S.rSigilT = 0; S.pSigil = 'gone'; S.glass = null; S.stamp = null; S.order = null;
      sfx('seal');

      // What it shows
      V.mclip = null; want.habit = 0;
      if (flur) { sfx('big_bell'); o.ring = 0; E.tween(o, 'ring', 1, 0.25); o.flash = 1; k.shake(2); k.kick(0, 4); }
      if (view.gust) { want.gust = 0.4; sfx('gust', { vol: 0.5 }); }
      shown = null;
      yield* st.tell(sealed.tell, {});
      o.flash = 0;
      if (sealed.mirror) V.mclip = 'tell_' + sealed.mirror;
      if (id === 'wake') want.habit = 1;
      shown = { tell: sealed.tell, mirror: sealed.mirror || null, habit: sealed.habit || null, tells: sealed.tells || null };
      plates.a = shown.mirror ? 'BODY: ' + WORD[shown.tell] : shown.habit ? (view.ghost === 1 ? 'YOU WOULD: ' : view.ghost === 2 ? 'YOU DID: ' : 'HABIT: ') + WORD[shown.habit] : shown.tell ? 'STANCE: ' + WORD[shown.tell] : '';
      plates.b = shown.mirror ? 'WATER: ' + WORD[shown.mirror] : '';
      S.tell = sealed.tell; S.noStance = !sealed.tell;

      var info = TR.info(duel, R.Combat.info(duel));
      S.infoLine = null;
      if (info) {
        if (info.coinTurn1 && duel.turn === 1 && sealed.tell) S.stamp = sealed.honest;
        if (info.ledger) S.infoLine = 'IT EXPECTS ' + WORD[sealed.top] + (sealed.confidence > 0.66 ? ' !!!' : sealed.confidence > 0.33 ? ' !!' : ' !');
        else if (info.tally) S.infoLine = 'HONESTY ~' + (Math.round(brain.honesty(cfg.honesty) * 10) * 10) + '%';
      }
      if (tut && tut.line) yield* K.sayWait(tut.line, 0);       // said in full before the button lights
      else if (called) { K.say(K.taunt('called_shot_call', { move: K.mname(called), moveLower: K.mname(called).toLowerCase() }), true); sfx('bell', { pitch: 0.7 }); }

      // The player's window
      S.only = tut ? tut.only : null; S.glow = S.only;
      S.reveal = function (kind) {
        if (kind === 'glimpse') S.glass = sealed.move; else if (kind === 'honesty') S.stamp = sealed.honest;
        if (run.pending) run.pending['seen_' + kind] = true;
      };
      if (resume && pend.seen_glimpse) S.glass = sealed.move;
      if (resume && pend.seen_honesty) S.stamp = sealed.honest;
      S.choice = null; S.coin = false; S.idleT = 0; S.fast = false; E.timeScale = 1;
      S.order = flur ? [] : null;
      S.hint = flur ? 'PICK FIRST' : K.hintFor(duel);
      for (i = 0; i < S.floats.length; i++) S.floats[i].life = Math.min(S.floats[i].life, S.floats[i].a ? 0.05 : 0.25);
      hold = true; st.breathe(true);
      S.input = true;
      yield function () { return S.choice !== null || (S.order && S.order.length === 3); };
      S.input = false; S.reveal = null; S.glow = null; S.hint = null;
      hold = false; st.breathe(false); card = null; told = shown;
      if (S.bub && !S.bub.sticky) S.bub = null;
      var order = S.order, pm = flur ? order[0] : S.choice;
      S.pSigil = 'sealed'; S.pSigilT = 0; S.shownP = pm; S.shownR = sealed.move;
      sfx('select'); E.buzz(8);

      // The rules, all at once. Everything after this is presentation.
      duel.intel.honest = sealed.honest; duel.intel.pred = sealed.pred; duel.intel.coin = S.coin;
      TR.open(duel, sealed);
      var was = view, rs = flur ? TR.flurry(duel, order, sealed) : [R.Combat.resolve(duel, pm, sealed.move)];
      if (!tut || tut.observe) brain.observe(ctx, sealed.tell, pm, sealed.move);
      for (i = 0; i < rs.length; i++) R.Run.record(run, G.meta, rs[i], i ? null : sealed);
      run.pending = null;
      if (tut && tut.last) G.meta.seenTutorial = true;
      if (!G.save() && R.Save.stale) { G.reboot(); yield function () { return false; }; }

      S.resolving = true;
      yield* present(rs, was, sealed);

      S.called = null; S.infoLine = null; S.stamp = null; S.glass = null; S.tell = null; S.order = null;
      if (S.cool > 0) S.cool--;
      var res = rs[rs.length - 1], line = tut ? K.tutorialResult(res.turn, pm) : null;
      if (!line && !tut && !res.over && !turnedNow) line = comment(rs, was) || K.reaction(res, sealed, pm, called);
      if (line) {
        if (tut || S.forceLine) { S.forceLine = false; if (tut && !res.over) yield* K.sayWait(line, 1.2); else K.say(line, true); }
        else K.say(line);
      } else S.silent++;
      turnedNow = false; S.rSigil = 'gone'; S.pSigil = 'gone';
      K.mood();
    };

    // The room's own rule just hurt you: sometimes it says so.
    function comment(rs, was) {
      var r = rs[rs.length - 1], lost = 0, i, hit;
      if (S.cool > 0) return null;
      for (i = 0; i < rs.length; i++) if (rs[i].winner === 'r') lost++;
      hit = id === 'nave' ? r.push < 0 : id === 'vespers' ? r.beat !== undefined && lost >= 2 : id === 'draught' ? !!r.gust && r.winner === 'r' && was.wind === 'r'
        : id === 'moon' ? r.winner === 'r' && was.eyes >= 2 && r.pm === was.bet : id === 'wake' ? r.winner === 'r' && told && told.habit && r.rm !== told.habit : r.winner === 'r' && !!told && !!told.mirror;
      if (!hit || !G.crng.chance(id === 'vespers' || id === 'moon' ? 0.9 : 0.35)) return null;
      S.cool = 2;
      return say('beat');
    }

    // Bleed and heals at the start of a turn
    function* wounds(evs) {
      for (var i = 0; i < evs.length; i++) {
        var e = evs[i], a = e.side === 'p' ? P : V;
        if (e.t === 'bleed') { K.hurt(e.side, e.n || 1); num(e.side, '-' + (e.n || 1), 19); k.blood(a.x, -24, 5, -Math.PI / 2); a.white = 40; sfx('hit', { pitch: 0.6 }); yield 0.16; }
        else if (e.t === 'rise') yield* nextGhost(e.n);
        else side(e, i);
      }
    }
    var named = 0;
    function side(e, i) {                      // words over a head for things the boons did
      if (e.t === 'heal') { num(e.side, '+' + (e.n || 1), 28, false, 8); k.burst('heal', (e.side === 'p' ? P : V).x, -20, 6, -Math.PI / 2, 2); sfx('heal'); }
      else if (e.t === 'boon' && e.id) { num(e.side, K.boonName(e.id).toUpperCase(), 21, false, 30 + (named % 4) * 10); named++; }
      else if (e.t === 'hold') { num('r', 'NOT YET', 19, false, 16); E.flash(19, 0.15); sfx('bell', { pitch: 0.6 }); }
      else if (e.t === 'heard') { K.floatText('YOU HEAR THE NEXT BELL', 90, L.arenaY + 30, 21); sfx('big_bell', { pitch: 1.6, vol: 0.3 }); }
      else if (e.t === 'dmg' && e.by === 'breath') { K.hurt('p', e.n); num('p', '-' + e.n + ' BREATH', 28); sfx('plash', { pitch: 0.7 }); }
      else if (e.t === 'saved') { num(e.side, 'NOT YET', 23, false, 16); E.flash(23, 0.2); sfx('bell'); }
    }

    // ---------------------------------------------------------------- the exchange, or the flurry
    function* present(rs, was, sealed) {
      var i, r, n = rs.length, fin = rs[n - 1].over === 'p', out = has(rs[n - 1].events, 'ringout');
      S.rSigil = 'crack'; S.pSigil = 'crack'; S.rSigilT = 0; S.pSigilT = 0; sfx('crack');
      if (rs[0].tensionBefore >= 3 || fin) { sfx('deathblow'); E.buzz(12); yield 0.22; } else yield 0.1;
      if (view.gust) { want.gust = 1; sfx('gust'); k.shake(1.5); }
      if (id === 'leak') { if (sealed.truth !== 'm') V.mclip = null; }          // the liar gives itself away as the blades start to move
      shown = null; want.habit = 0; named = 0;
      for (i = 0; i < n; i++) {
        r = rs[i]; S.rSigil = 'open'; S.pSigil = 'open'; S.shownP = r.pm; S.shownR = r.rm; S.beat = n > 1 || r.beat !== undefined ? i : -1;
        if (r.beat !== undefined) { sfx('big_bell', { pitch: 1 + i * 0.12, vol: 0.6 }); E.tween(o, 'ring', i & 1 ? 0.4 : 1, 0.2); }
        var rose = has(r.events, 'rise'), last = i === n - 1;
        yield* st.exchange(out && last ? noEnd(r) : r, {
          pm: r.pm, rm: r.rm, beat: r.beat !== undefined ? i : null, last: last, next: last ? null : rs[i + 1].pm,
          heavy: r.tensionBefore >= 2 || (r.beat === 2) || !!(r.gust && r.winner && (was.wind === r.winner || !was.wind)) || r.paid > 1, fatal: !!rose,
          hit: hitter(r, was)
        });
        if (id === 'leak') V.mclip = null;
        for (var j = 0; j < r.events.length; j++) side(r.events[j], j);
        if (rose) yield* nextGhost(rose.n);
      }
      S.beat = -1; want.gust = 0; if (o.ring) E.tween(o, 'ring', 0, 1.4);
      var e = null, up = null;
      for (i = 0; i < n; i++) if (has(rs[i].events, 'turned')) { e = true; up = has(rs[i].events, 'rally'); }
      if (!S.duel.over) { K.syncHp(); K.setLegal(); eyes(rs[n - 1], was); look2(); if (rs[n - 1].winner && id === 'draught' && was.wind !== rs[n - 1].winner) sfx('wind_turn'); }
      if (e && !S.duel.over && id !== 'wake') yield* turning(up);
      ended = !!S.duel.over;
      yield S.duel.over ? 0.05 : 0.1;
    }
    function noEnd(r) { var c = {}, q; for (q in r) c[q] = r[q]; c.over = null; return c; }
    function hitter(r, was) {
      return function () {
        var w = r.winner, ls = w === 'p' ? 'r' : 'p', dmg = ls === 'p' ? r.dmgP : r.dmgR;
        if (!w) {
          if (has(r.events, 'rupture')) { K.hurt('p', r.dmgP); K.hurt('r', r.dmgR); if (r.dmgP) num('p', '-' + r.dmgP, 19); if (r.dmgR) num('r', '-' + r.dmgR, 19); K.floatText('RUPTURE', 90, L.arenaY + 34, 23, true); E.buzz([20, 40, 20]); }
          else if (r.tensionAfter > r.tensionBefore) { S.pipPop = 0.3; sfx('bell', { pitch: 1 + 0.18 * r.tensionAfter }); if (r.tensionAfter >= 3 && r.tensionBefore < 3) K.floatText('DEATHBLOW', 90, L.arenaY + 34, 21, true); if (id === 'leak') { want.water = r.tensionAfter; sfx('water_rise'); } }
          return;
        }
        K.hurt(ls, dmg);
        num(ls, dmg > 0 ? '-' + dmg : '0', dmg > 0 ? 19 : 8, dmg >= 4);
        if (ls === 'p') E.buzz(r.guardBreak ? [20, 40, 20] : 30);
        if (r.guardBreak) num(ls, 'GUARD BROKEN', 28, false, 12);
        if (has(r.events, 'overkill')) K.floatText('OVERKILL', 90, L.arenaY + 34, 23, true);
        if (r.paid) { K.floatText('PATTERN BROKEN +' + r.paid, 90, L.arenaY + 48, 21); sfx('eye_shut'); }
        if (r.gust && (was.wind === w || !was.wind)) K.floatText(w === 'p' ? 'YOUR WIND' : 'ITS WIND', 90, L.arenaY + 26, w === 'p' ? 21 : 19);
        if (id === 'wake' && w === 'p' && r.rm && told && told.habit === r.rm) num('r', 'HABIT READ', 21, false, 20);
        if (id === 'nave' && w === 'r' && was.stone) num('p', 'AGAINST STONE', 19, false, 12);
        if (id === 'nave' && r.push) { sfx('shove'); if (w === 'p') K.floatText(r.push > 1 ? r.push + ' PACES' : '1 PACE', 90, L.arenaY + 26, 21); }
        if (id === 'moon' && w === 'r' && r.pm === was.bet && was.eyes >= 2) K.floatText('IT KNEW', 90, L.arenaY + 48, 19);
        if (S.duel.tension === 0 && r.tensionBefore > 0) S.pipPop = 0.3;
      };
    }
    function eyes(r, was) { var e = has(r.events, 'eyes'); if (id !== 'moon' || !e) return; if (e.n > e.from) { sfx('eye_open', { pitch: 1 - e.n * 0.08 }); k.shake(e.n * 0.7); } }

    // One ghost lies down, the next stands up.
    function* nextGhost(n) {
      sfx('ghost_rest'); k.play(V, 'bow', 0.3); yield 0.2;
      for (var i = 0; i < 4; i++) { V.alpha = 1 - (i + 1) * 0.25; k.burst('ash', V.x, -20, 5, -Math.PI / 2, 2); yield 0.07; }
      V.hidden = true; o.laid = n; V.free = true;
      if (n === 2) { k.dark(0.6); if (R.Audio) R.Audio.sfx('big_bell', { pitch: 0.7, vol: 0.6 }); E.tween(o, 'turn', 1, 0.8); }
      yield 0.12;
      var d = P.x > 90 ? -1 : 1; V.x = V.px = P.x + d * 74; V.y = 0; V.alpha = 1; V.hidden = false; V.free = false; k.play(V, 'rise', 0.3); k.face(V); k.face(P);
      if (n === 2) { V.flip = P.flip; yield 0.3; k.face(V); k.dark(0); }
      S.lag.r = 0; S.hp.r = 0; var full = S.duel.r.maxHp;
      for (i = 1; i <= full; i++) { S.hp.r = i; S.lag.r = i; K.hpText(); sfx('tick', { pitch: 0.8 + i * 0.05 }); yield 0.03; }
      look2(); k.play(V, 'idle');
      if (n === 2) K.say(say('turn'), true);
    }

    // Half its health, or half the ground: the room itself changes.
    function* turning(up) {
      if (up) { S.hp.r = Math.max(0, S.duel.r.hp - up.n); K.hpText(); }
      var line = TR.byId[id].turn, i;
      if (id === 'wake') return;
      S.rSigil = 'gone'; S.pSigil = 'gone'; view = TR.view(S.duel);
      E.flash(23, 0.12); k.shake(4); k.punch(0.14); E.buzz([30, 40, 80]);
      if (id === 'nave') { sfx('door_burst'); st.cam.hold = DOOR - 70; st.cam.fast = 7; E.tween(o, 'turn', 1, 0.7); E.tween(o, 'doors', 1, 0.7); yield 0.9; st.cam.hold = null; st.cam.fast = 6; }
      if (id === 'vespers') { E.tween(o, 'turn', 1, 0.8); for (i = 0; i < 3; i++) { sfx('big_bell', { pitch: 1 + i * 0.1 }); o.ring = 0; E.tween(o, 'ring', 1, 0.2); o.flash = 1; k.shake(3); yield 0.12; o.flash = 0; yield 0.12; } E.tween(o, 'ring', 0, 1.5); }
      if (id === 'leak') { sfx('water_rise'); k.black(1); o.turn = 1; yield 0.16; st.flipY = true; k.black(0); k.kick(0, 12); sfx('plash', { pitch: 0.5 }); E.flash(28, 0.15); k.ring(90, 3, 120, 0.2, 1, 28, 3); yield 0.5; }
      if (id === 'draught') { want.gust = 1; sfx('gust', { pitch: 0.8 }); sfx('door_burst', { pitch: 0.7 }); E.tween(o, 'turn', 1, 0.6); k.skidBack(P, -1, 16, 0.5); k.skidBack(V, 1, 16, 0.5); k.burst('shard', 90, -80, 20, 0, 2, 1.6); yield 0.7; want.gust = 0; }
      if (id === 'moon') { sfx('eclipse'); k.silhouette(50); E.tween(o, 'turn', 1, 0.8); want.eyes = Math.max(1, view.eyes); yield 0.85; }
      k.play(P, 'idle'); k.play(V, 'idle'); k.face(P); k.face(V); look2(); heat();
      for (i = S.hp.r + 1; i <= S.duel.r.hp; i++) { S.hp.r = i; S.lag.r = i; K.hpText(); sfx('tick', { pitch: 0.8 + i * 0.05 }); yield 0.05; }     // it gets back up
      K.syncHp();
      K.say(say('turn'), true); turnedNow = true;
      putCard(name, line + ' ' + TR.byId[id].goal, 6);                 // it stays up until you pick
    }

    // ---------------------------------------------------------------- the ends
    var FIN = {
      nave: function* (d) {                    // thrown out through the doors
        k.go(P, V.x - 26, 0.16, k.eIn); k.play(P, 'dash', 0.1); k.play(V, 'stagger', 0.2); yield 0.17; k.cut(P, 'thrust', 0.07); yield 0.07; sfx('shove'); sfx('hit', { pitch: 0.7 }); E.hitStop(0.16); k.impact(1, 1, 10, 19); k.ring(V.x, -22, 40, 1, 0.3, 23, 5);
        V.free = true; V.airborne = true; k.play(V, 'launch', 0.4); V.trail = 1; st.cam.hold = DOOR - 76; st.cam.fast = 9; E.tween(V, 'y', -34, 0.24, 'out'); E.tween(V, 'x', DOOR + 6, 0.36, 'lin'); yield 0.36;
        sfx('door_burst'); sfx('ring_out'); E.flash(23, 0.2); k.shake(6); k.burst('shard', DOOR, -30, 20, 0, 2.4, 1.6); E.tween(o, 'end', 1, 0.9); E.tween(V, 'y', -6, 0.5, 'in'); E.tween(V, 'x', DOOR + 70, 0.5, 'out'); yield* k.slowmo(0.4, 0.5); yield 0.1; V.hidden = true;
        P.free = false; k.play(P, 'dash', 0.2); k.go(P, DOOR - 60, 0.5, k.eIO); yield 0.5;
      },
      vespers: function* (d) {                 // up into the bell
        k.cut(P, 'slash2', 0.08); yield 0.08; k.arc(P, 1, 32, 1); k.play(V, 'launch', 0.3); V.trail = 0.8; k.lift(V, -96, 0.2); st.cam.zf = 1; sfx('hit', { pitch: 1.2 }); yield 0.2;
        sfx('big_bell', { pitch: 0.8 }); sfx('final_blow'); o.ring = 0; E.tween(o, 'ring', 1, 0.12); o.flash = 1; E.tween(o, 'end', 1, 0.6); k.impact(1, 23, 1, 1); E.hitStop(0.26); k.shake(6); k.ring(V.x, -110, 150, 1, 0.9, 23, 6); k.ring(V.x, -110, 80, 1, 0.6, 21, 4); yield 0.05; o.flash = 0;
        yield* k.slowmo(0.25, 0.5); k.play(V, 'fall'); k.lift(V, 0, 0.26, k.eIn); V.land = 'tumble'; yield 0.28; k.shake(3); sfx('big_bell', { pitch: 1.1, vol: 0.5 }); k.scar(V.x - 16, 32, d); yield 0.35;
      },
      leak: function* (d) {                    // the reflection falls first. Then the rest of it understands
        k.dashTo(P, V.x + d * 40, 0.16); k.play(V, 'idle'); V.white = 0; yield 0.18; k.play(P, 'land', 0.2); sfx('whoosh_s', { pitch: 0.6 }); k.line(V.x - d * 50, -24, V.x + d * 50, -24, 3, 0.4, 28); E.hitStop(0.12); yield 0.3;
        V.mclip = 'death'; V.t = 0; sfx('plash', { pitch: 0.6 }); k.ring(V.x, 3, 60, 0.2, 1, 28, 2); E.tween(o, 'end', 1, 0.8); yield 0.75; sfx('step', { pitch: 0.5 }); yield 0.2;
        sfx('final_blow'); V.white = 40; k.shake(3); k.play(V, 'death'); V.mclip = null; k.ring(V.x, 3, 110, 0.2, 1.1, 10, 3); yield 0.45;
      },
      draught: function* (d) {                 // the third gust has hands
        want.gust = 1; sfx('gust', { pitch: 0.8 }); k.cut(P, 'strike', 0.08); yield 0.08; k.arc(P, 0, 36, 1); sfx('final_blow'); E.hitStop(0.2); k.impact(1, 1, 10, 19);
        V.free = true; k.play(V, 'launch', 0.4); V.trail = 1.2; E.tween(V, 'x', V.x + d * 60, 0.3, 'out'); E.tween(V, 'y', -40, 0.3, 'out'); yield 0.26; k.play(V, 'air'); yield* k.slowmo(0.2, 0.5);
        E.tween(V, 'x', V.x + d * 260, 0.6, 'in'); E.tween(V, 'y', -120, 0.6, 'in'); k.burst('ash', V.x, -40, 20, d > 0 ? 0 : Math.PI, 0.8, 2.4); E.tween(o, 'end', 1, 0.6); yield 0.6; V.hidden = true; want.gust = 0; want.wind = 0; yield 0.2;
      },
      wake: function* (d) {                    // it does its habit one last time, slowly, and you let it
        var m = S.shownR || 'S'; k.go(P, V.x - d * 46, 0.2); k.dark(0.6); k.play(V, 'tell_' + m, 0.5); yield 0.5; k.play(P, 'bow', 0.5); sfx('ghost_rest'); yield 0.45; k.play(V, 'bow', 0.4); yield 0.35; k.play(V, 'kneel', 0.3); o.laid = 3; E.tween(o, 'end', 1, 0.6);
        for (var i = 0; i < 5; i++) { V.alpha = 1 - (i + 1) * 0.2; k.burst('ash', V.x, -18, 5, -Math.PI / 2, 1.6); yield 0.09; } V.hidden = true; k.dark(0); yield 0.15;
      },
      moon: function* (d) {                    // one cut, through it and through what is watching
        k.play(P, 'land', 0.12); yield 0.12; k.play(P, 'leap', 0.12); P.trail = 0.6; k.go(P, V.x - d * 30, 0.26); k.lift(P, -64, 0.26); st.cam.zf = 1; yield 0.24; k.silhouette(70); want.eyes = 3; o.eyes = 3; E.timeScale = 0.25; yield 0.12; E.timeScale = 1;
        k.cut(P, 'strike', 0.06); k.go(P, V.x + d * 40, 0.12, k.eIn); k.lift(P, 0, 0.12, k.eIn); yield 0.06; k.line(V.x - d * 90, -150, V.x + d * 50, 6, 8, 0.6, 19); sfx('final_blow'); E.hitStop(0.26); k.shake(6); V.white = 40; V.hurt = 0.3; yield 0.05;
        sfx('eye_shut'); sfx('eclipse', { pitch: 1.3 }); E.flash(19, 0.2); want.eyes = 0; E.tween(o, 'end', 1, 0.5); k.blood(V.x, -26, 18, -Math.PI / 2); yield* k.slowmo(0.3, 0.5); k.play(P, 'land', 0.2); yield 0.2;
      }
    };
    room.outro = function* (winner) {
      var duel = S.duel, t = duel.trial, sig = t.way === R.Trials.byId[id].ways[0], m = duel.p.moves[duel.p.moves.length - 1] || 'S', d;
      S.resolving = false; S.input = false; S.rSigil = 'gone'; S.pSigil = 'gone'; shown = null; ended = true; E.timeScale = 1;
      card = null;
      if (R.Audio) R.Audio.heartbeat(0);
      if (winner === 'p') {
        k.reset(); st.top = 'p'; k.face(P); k.face(V); d = dirOf();
        if (gh) yield* gh.fall(d); else if (sig) yield* FIN[id](d); else yield* st.finisher(m, look.style, false);
        E.timeScale = 1; k.reset(); if (gh) sig = false; else if (!sig || (!V.hidden && V.clip !== 'death' && id !== 'nave')) k.play(V, 'death');
        if (id === 'nave' && sig) V.hidden = true;
        if (sig && (id === 'nave' || id === 'draught' || id === 'wake')) { V.hidden = true; st.cam.hold = P.x; }
        yield 0.2; k.play(P, 'victory');
        K.floatText(t.way === 'calm' && view.gust ? 'AGAINST THE WIND' : WAY[t.way] || '', 90, L.arenaY + 30, sig ? 21 : 9, false);
        if (!gh) yield* K.sayWait(say(sig ? 'sig' : 'plain'), 0.5);
        yield* R.SceneForge.learned(S);          // the blow that ended it is the blow it learns
        G.duelOver('p');
      } else {
        if (R.Audio) R.Audio.music(null, 1.2);
        E.buzz(200);
        yield* st.defeat();
        S.dying = 0.001; yield 0.9;
        G.duelOver('r');
      }
    };
    var WAY = { doors: 'THROWN OUT', blood: 'CUT DOWN', bell: 'ON THE BELL', silence: 'IN THE SILENCE', drowned: 'DROWNED', shallow: 'IN THE SHALLOWS', gust: 'BLOWN AWAY', calm: 'IN THE CALM', habit: 'KNOWN BY HEART', force: 'BY FORCE', betrayal: 'BETRAYED', blind: 'UNSEEN' };

    // ---------------------------------------------------------------- input
    // The bell: two taps place the first two, the third is what is left. Tapping a placed move takes it back.
    room.pick = function (m) {
      var a = S.order, i;
      if (!a) return false;
      if (!S.input || a.length >= 3) return true;
      i = a.indexOf(m);
      if (i >= 0) { a.length = i; sfx('back'); }
      else { a.push(m); sfx('select', { pitch: 1 + a.length * 0.12 }); E.buzz(8); if (a.length === 2) for (i = 0; i < 3; i++) if (a.indexOf(MOVES[i]) < 0) { a.push(MOVES[i]); break; } }
      S.hint = a.length === 0 ? 'PICK FIRST' : a.length === 1 ? 'PICK SECOND. TAP ' + WORD[a[0]] + ' TO UNDO' : null;
      return true;
    };
    room.deny = function (boon) {              // actives that say nothing here
      var kind = (R.Boons.byId[boon].active || {}).kind;
      return (kind === 'coin' && !!S.order) || (kind === 'honesty' && !S.tell);
    };
    // Where the tail of its speech points: at it, wherever it stands.
    room.tail = function () { return Math.max(14, Math.min(166, Math.round(at(V)))); };
    // Which place a move has in the order (0 none): the button shows it.
    room.place = function (m) { return S.order ? S.order.indexOf(m) + 1 : 0; };

    // ---------------------------------------------------------------- frame
    room.update = function (dt) {
      t0 += dt;
      if (card && !card.tap && S.tapped && S.input) card = null;            // a tap puts the card away
      for (var i = 0; i < S.floats.length; i++) if (S.floats[i].life > 0 && S.floats[i].a) S.floats[i].x = at(S.floats[i].a);
      if (card && card.until && S.clock > card.until) card = null;
      o.water = toward(o.water, want.water, dt * 1.6);
      o.wind = toward(o.wind, want.wind, dt * 2.2);
      o.gust = toward(o.gust, want.gust, dt * 4);
      o.habit = toward(o.habit, want.habit, dt * 3);
      o.eyes = toward(o.eyes, want.eyes, dt * 5);
      o.look = toward(o.look, P.x < 60 ? -1 : P.x > 120 ? 1 : 0, dt * 1.5);
      st.update(hold ? dt * st.BREATH : dt);
      if (gh) gh.update(dt);
    };
    function plate(g, text, x, y, col) {
      var w = (R.Font.width(text) >> 1) + 3;
      x = Math.max(w, Math.min(180 - w, x)); y = Math.max(L.arenaY + 14, y);      // clear of the strip in small arenas
      g.fillStyle = hex(1); g.fillRect(x - w, y - 2, w * 2, 10);
      R.Font.draw(g, text, x, y, col, C2);
    }
    function pip(g, x, y, on, col) { g.fillStyle = hex(1); g.fillRect(x - 1, y - 1, 6, 6); g.fillStyle = hex(on ? col : 5); g.fillRect(x, y, 4, 4); }
    function drawStrip(g) {
      var y = L.arenaY, i, n, w, x, c, on = Math.floor(S.clock * 3) & 1;
      if (ended) return;
      g.fillStyle = hex(1); g.fillRect(0, y, 180, 11); g.fillStyle = hex(4); g.fillRect(0, y + 11, 180, 1);
      if (id === 'nave') {                     // the aisle: ground won, pillars kept, and the doors at the end
        n = view.d0 + TR.TUNE.nave.behind; w = Math.floor(118 / n); x = 6;
        for (i = 0; i < n; i++) {
          c = i < n - view.d ? (i < n - view.max ? 21 : 25) : i === n - view.max ? 13 : view.d <= 2 && on ? 19 : 5;
          g.fillStyle = hex(c); g.fillRect(x + i * w, y + 4, w - 1, 4);
        }
        x += n * w + 2; g.fillStyle = hex(view.turned ? 23 : 25); g.fillRect(x, y + 1, 7, 9); g.fillStyle = hex(view.turned ? 21 : 1); g.fillRect(x + 1, y + 2, 5, 8);
        R.Font.draw(g, NPACE[view.d] || (NPACE[view.d] = view.d + (view.d === 1 ? ' PACE' : ' PACES')), 176, y + 2, view.turned ? 21 : 10, RT);
        return;
      }
      if (id === 'wake') for (i = 0; i < 3; i++) pip(g, 5 + i * 7, y + 4, i >= view.ghost || view.laid[i], i < view.ghost ? 21 : i === view.ghost && on ? 10 : 9);
      if (id === 'wake' && view.ghost === 0 && !view.sore) {
        x = 32; R.Font.draw(g, 'IF IT ', x, y + 2, 8); x += R.Font.width('IF IT ');
        for (i = 0; i < 3; i++) { R.Font.draw(g, tab[i][0], x, y + 2, 8); x += R.Font.width(tab[i][0]); R.Font.draw(g, tab[i][1], x, y + 2, MCOL[tab[i][1]]); x += 11; }
        return;
      }
      if (S.beat >= 0) { R.Font.draw(g, BLOW[S.beat], 90, y + 2, 21, C2); return; }
      if (id === 'vespers' || id === 'draught') for (i = 0; i < view.every; i++) pip(g, 5 + i * 7, y + 4, i <= view.count, i === view.every - 1 ? 19 : 21);
      R.Font.draw(g, strip, id === 'leak' || id === 'moon' ? 90 : 101, y + 2, stripCol === 21 && on ? 22 : stripCol, C2);
    }
    var NPACE = [], BLOW = ['FIRST BLOW', 'SECOND BLOW', 'THIRD BLOW'];
    room.draw = function (g) {
      var i, x, y, bob = Math.floor(S.clock * 1.7) & 1, q, drop;
      st.draw(g);
      if (gh) gh.draw(g);
      drawStrip(g);
      x = at(V); y = Math.max(L.arenaY + 20, st.headY(V) - 14);
      if (S.input && shown) {
        if (shown.tells) {                     // the bell: what it lets you see of its three
          for (i = 0; i < 3; i++) {
            q = Math.max(4, Math.min(124, x - 28)) + i * 19;
            if (i === 1 && shown.tells[1]) { g.fillStyle = hex(21); g.fillRect(q - 1, y - 7, 18, 18); g.fillStyle = hex(1); g.fillRect(q, y - 6, 16, 16); }
            if (shown.tells[i]) R.Art.sigil(g, q, y - 6, 'open', shown.tells[i], 'r'); else R.Art.sigil(g, q, y - 6, 'sealed', null, 'r');
          }
          plate(g, shown.tells[1] ? 'THE SECOND IS TRUE' : 'IT SHOWS', Math.max(4, Math.min(124, x - 28)) + 27, y + 13, shown.tells[1] ? 21 : 10);
        } else if (shown.mirror) {
          plate(g, plates.a, x, st.flipY ? (card ? L.bandY - card.lines.length * 9 - 40 : Math.min(L.bandY - 12, y + 18)) : y - 4, MCOL[shown.tell]);
          plate(g, plates.b, x, st.flipY ? L.arenaY + 22 : L.bandY - 12, MCOL[shown.mirror]);
        } else if (plates.a) plate(g, plates.a, x, y - 6, view.sore ? 19 : MCOL[shown.habit || shown.tell]);
        if (S.glass) R.Art.sigil(g, Math.min(162, x + 14), y + 6, 'open', S.glass, 'r');
        if (S.stamp !== null) plate(g, S.stamp ? 'TRUE' : 'FALSE', x, y - 18, S.stamp ? 28 : 19);
        if (S.called) plate(g, S.calledText, at(P), st.headY(P) - 18, 31);
      }
      if (S.order && S.input) {                // your three
        for (i = 0; i < 3; i++) {
          q = Math.max(4, Math.min(124, at(P) - 28)) + i * 19;
          if (S.order[i]) R.Art.sigil(g, q, L.arenaY + 15, 'open', S.order[i], 'p');
          else { g.fillStyle = hex(i === S.order.length && bob ? 21 : 6); g.fillRect(q + 1, L.arenaY + 16, 14, 14); g.fillStyle = hex(1); g.fillRect(q + 2, L.arenaY + 17, 12, 12); R.Font.draw(g, ORD[i], q + 8, L.arenaY + 19, 8, C2); }
        }
      } else if (S.pSigil !== 'gone' && !ended) {
        if (S.rSigil !== 'gone' && !V.hidden) { drop = 0; R.Art.sigil(g, x - 8, y - 4 + bob, S.rSigil, S.shownR, 'r'); }
        if (!P.hidden) R.Art.sigil(g, at(P) - 8, st.headY(P) - 18 + bob, S.pSigil, S.shownP, 'p');
      }
      if (card) {
        q = card.lines.length * 9 + 24; y = st.flipY ? L.bandY - q - 4 : S.order ? L.bandY - q - 4 : L.arenaY + 16;   // clear of the stances
        R.UI.panel(g, 12, y, 156, q, 'card');
        R.Font.draw(g, card.name, 90, y + 6, 31, C2);
        if (card.tap && Math.floor(S.clock * 2) & 1) R.Font.draw(g, 'TAP', 160, y + 6, 8, RT);
        for (i = 0; i < card.lines.length; i++) R.Font.draw(g, card.lines[i], 90, y + 18 + i * 9, 10, C2);
      }
    };
    if (art.prime) art.prime();
    return room;
  }

  R.RoomScene = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
