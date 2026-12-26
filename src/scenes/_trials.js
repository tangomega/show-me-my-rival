// SHOW ME MY RIVAL — duels 1 to 6 on screen (ROOMS.md). Not a scene: duel.js hands a duel with a trial over to this file,
// which owns its turns, its arena and its ends. Rules live in R.Trials, movement in R.Stage, art in R.Art.ROOMS.
// Fairness: the seal is a local of turn(). Input can only fill S.choice or S.order.
(function (R) {
  'use strict';

  var MOVES = ['S', 'G', 'F'], MCOL = { S: 19, G: 28, F: 30 }, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  var ORD = ['1', '2', '3'], MAY = ['MAY ', 'LIKES TO ', 'LOVES TO '];       // how greedy the wind makes it (view.urge)
  // style: which phrases of the stage it may use (1 swords, 2 leaps and wind, 3 blinks and dark). bounds: the world it stands in.
  var LOOK = {
    nave: { style: 1, tag: 'n', bounds: [-20, 440] },
    vespers: { style: 1, tag: 'v', bounds: [-60, 240] },
    leak: { style: 1, tag: 'l', bounds: [-60, 240], mirror: true, glow: 0.8, wet: true },
    draught: { style: 2, tag: 'd', bounds: [-60, 240] },
    wake: { style: 3, tag: 'w', bounds: [-60, 240] },
    moon: { style: 2, tag: 'm', bounds: [-60, 240] },
    kiln: { style: 1, tag: 'k', bounds: [-60, 240] },
    feast: { style: 1, tag: 'f', bounds: [-60, 240] },
    stage: { style: 2, tag: 's', bounds: [-60, 240] }
  };
  var PUSH = [0, 1, 2, 3, 4, 5].map(function (n) { return 'PUSH ' + n; }), PLUS = [0, 1, 2, 3, 4].map(function (n) { return 'HITS +' + n; }), PACES = ['', '1 PACE'];
  var ANSWER = [['TRUST +1', 28], ['BETRAY', 21], ['CATCH A LIE', 30]];      // the wake: what each answer to its word is good for
  var SAFE = '\u2665-0';                       // a move that can cost you nothing
  var DOOR = 360, NAVE0 = 78, NAVE1 = 306;     // the doors; where the pair stands at the first pace and at the last
  var C = { align: 'center', shadow: 1 }, RT = { align: 'right' }, C2 = { align: 'center' };

  function hex(i) { return R.Pal.hex[i]; }
  function has(evs, t) { for (var i = 0; i < evs.length; i++) if (evs[i].t === t) return evs[i]; return null; }
  function toward(v, to, by) { return v < to ? Math.min(to, v + by) : Math.max(to, v - by); }

  // K: what duel.js lends (its S, layout and helpers)
  function create(K) {
    var E = R.Engine, G = R.Game, TR = R.Trials, S = K.S, L = K.L, run = G.run, lastAt = 0;
    var id = S.duel.trial.id, look = LOOK[id], art = (R.Art.ROOMS && R.Art.ROOMS[id]) || {}, name = TR.byId[id].name.toUpperCase();
    var o = { turn: 0, flash: 0, end: 0, doors: 0, doorX: DOOR, passed: 0, ring: 0, count: 0, water: 0, wind: 0, gust: 0, laid: 0, habit: 0, eyes: 0, look: 0, charge: 0, tide: 0, pot: 0, trust: 0,
      heatP: { S: 0, G: 0, F: 0 }, heatR: { S: 0, G: 0, F: 0 }, cupP: 0, cupR: 0, toast: 0, lamp: { S: 0, G: 0, F: 0 }, act: 0, drop: 0 };
    var want = { water: 0, wind: 0, gust: 0, habit: 0, eyes: 0, look: 0, pot: 0, trust: 0, cupP: 0, cupR: 0, toast: 0 };
    var st = R.Stage.create({ sfx: function (n, p) { if (R.Audio) R.Audio.sfx(n, p); }, getArena: function () { AR.y = L.arenaY; AR.h = L.arenaH; return AR; }, getFloorY: function () { return st.flipY ? L.bandY - 92 : L.floorY - (id === 'leak' ? 22 : 0); } });
    var AR = { y: 0, h: 0 }, k = st.kit, P = st.p, V = st.r;
    var room = { st: st, id: id }, view = TR.view(S.duel), hold = false, card = null, shown = null, told = null, strip = '', stripCol = 10, t0 = 0, ended = false, turnedNow = false, row = 0, open = 0;
    var seen = (G.meta.rooms && G.meta.rooms[id]) || 0, plates = { a: '', b: '' }, pg = R.ScenePages.label(S, L);      // pg: what it wrote about this turn (_pages.js)

    st.setArena({ id: id, back: art.bg, front: art.fg, o: o, style: look.style, tag: look.tag, bounds: look.bounds, mirror: look.mirror, glow: look.glow, wet: look.wet, light: R.Lens7 && R.Art.LIGHT6 && R.Art.LIGHT6[id] || null });
    // How this room moves: its entrance, turn, ends and its own swordplay (src/scenes/_moves_*.js)
    var lent = { st: st, k: k, P: P, V: V, o: o, want: want, S: S, L: L, E: E, K: K, sfx: sfx, DOOR: DOOR, view: function () { return view; } }, M = R.RoomMoves[id](lent);
    if (M.phrases) M.phrases(st.add);
    var blow = R.RoomFalls(id, { st: st, k: k, P: P, V: V, o: o, want: want, E: E, sfx: sfx, heat: function () { for (var i = 0; i < 3; i++) o.heatR[MOVES[i]] = 3; } });      // the heavy blow it gathers (_falls.js)
    P.x = P.px = 58; V.x = V.px = 128;
    dress();
    var gh = R.Forge.ghostOf(run) ? R.SceneGhost.create({ S: S, L: L, st: st, run: run, id: id, sfx: sfx }) : null;      // the Rival that came back (_ghost.js)
    snap();

    function sfx(n, q) { if (R.Audio) R.Audio.sfx(n, q); }
    function say(when, wait) { return K.taunt('room_' + id + '_' + when) || (wait ? '...' : null); }
    function dress() {                         // whose body it wears
      P.who = R.Art.body7 ? R.Art.body7('ash7', 'player') : 'player';
      if (id === 'wake') { V.who = R.Art.body7 ? R.Art.body7('w_mirror', 'mirror') : 'mirror'; V.tcol = 16; V.alpha = 1; } else { V.who = R.Art.body7 ? R.Art.body7('r1', 'rival') : 'rival'; V.tcol = 17; V.mask = S.rvOpts[0].mask; }
      if (M.dress) M.dress();
    }
    function anchorOf(d) { return NAVE1 - (NAVE1 - NAVE0) * d / S.duel.trial.d0; }
    // Read the room again after the rules moved.
    function look2() {
      view = TR.view(S.duel);
      if (id === 'nave') { st.anchor = anchorOf(view.d); o.charge = view.run; o.passed = view.pillars; }
      if (id === 'vespers') o.count = Math.min(2, view.count + (view.turned ? 1 : 0));
      if (id === 'leak') want.water = o.tide = view.tide;
      if (id === 'draught') { want.wind = view.wind === 'p' ? 1 : view.wind === 'r' ? -1 : 0; want.pot = view.pot; o.count = Math.min(2, view.pot >> 1); }
      if (id === 'wake') { o.laid = view.ghost; want.trust = view.trust; }
      if (id === 'moon') { want.eyes = view.eyes; open = view.eyes; }
      if (id === 'feast') { want.cupP = view.cup.p; want.cupR = view.cup.r; if (view.toast && !want.toast) sfx('toast'); want.toast = view.toast ? 1 : 0; }
      if (id === 'stage') o.act = view.turned ? 1 : 0;
      label();
    }
    function snap() {                          // no easing: a scene that opens in the middle of a fight
      look2();
      o.turn = view.turned ? 1 : 0; o.doors = o.turn; o.water = want.water; o.wind = want.wind; o.eyes = want.eyes; o.pot = want.pot; o.trust = want.trust; o.cupP = want.cupP; o.cupR = want.cupR; o.toast = want.toast; ease(9); st.flipY = id === 'leak' && view.turned;
      if (id === 'nave') { P.x = P.px = st.anchor - 36; V.x = V.px = st.anchor + 36; st.cam.foc = st.anchor; }
    }
    // Heat and lamps follow the rules, one value for each move.
    function ease(by) {
      for (var i = 0; i < 3; i++) {
        var m = MOVES[i];
        if (id === 'kiln') { o.heatP[m] = toward(o.heatP[m], view.mine[m], by); o.heatR[m] = toward(o.heatR[m], view.its[m], by); }
        if (id === 'stage') o.lamp[m] = toward(o.lamp[m], view.lamps.indexOf(m) >= 0 ? 1 : 0, by);
      }
    }
    // The line under the health bars: the state of the rule, in words.
    function label() {
      var n, w = view;
      stripCol = 10;
      if (id === 'nave') { strip = PLUS[w.pillars]; if (w.pillars) stripCol = 21; }
      if (id === 'vespers') {
        n = w.every - 1 - w.count;
        if (w.flurry) { strip = 'THE BELL! ORDER ALL THREE'; stripCol = 21; }
        else strip = w.held ? 'IT STANDS UNTIL THE BELL' : (n === 1 ? 'BELL NEXT' : 'BELL IN ' + n) + (w.ear === 0 ? '. WIN TO HEAR' : w.ear > 1 ? '. YOU HEARD TWO' : n > 0 && !w.turned ? '. WIN: HEAR MORE' : '. YOU HEARD ONE');
      }
      if (id === 'leak') {
        if (w.tide) { strip = (w.stirred ? 'EITHER MAY BE TRUE. +' : 'NEXT HIT +') + w.tide * (1 + TR.TUNE.leak.tide); stripCol = w.tide > 1 ? 21 : 10; }
        else strip = w.last === null ? 'ONE OF THEM IS TRUE' : (w.turned ? 'LIKELY NOT THE ' : 'LIKELY THE ') + (w.last === 'b' ? 'BODY' : 'WATER') + (w.turned ? ' NOW' : ' AGAIN');
      }
      if (id === 'draught') { strip = !w.wind ? 'WIN TO TAKE THE WIND' : (w.wind === 'p' ? 'YOUR WIND: STRIKE +' : 'ITS WIND: STRIKE +') + w.pot; if (w.gust) stripCol = w.wind === 'p' ? 21 : 19; }
      if (id === 'wake') {
        strip = w.wary ? 'IT MAY EXPECT BETRAYAL' : w.trust ? 'IT TRUSTS YOU: BETRAY +' + w.trust * TR.TUNE.wake.trust : w.told === null ? 'COPY IT, AND IT TRUSTS YOU' : 'NO TRUST YET';
        if (w.wary) stripCol = 19; else if (w.trust) stripCol = 21;
      }
      if (id === 'moon') {
        strip = !w.last ? 'IT HAS NOT SEEN YOU YET' : !w.bet ? 'NO BET: YOU CANNOT ' + WORD[w.last] : w.waits ? 'OPEN AN EYE FIRST: REPEAT ' + WORD[w.bet] : w.eyes === 0 ? 'REPEAT ' + WORD[w.bet] + ' TO OPEN AN EYE'
          : (w.wary && w.eyes >= 2 ? 'MAYBE IT BETS: ' + WORD[w.bet] : 'IT OFTEN BETS: ' + WORD[w.bet] + ' AGAIN');
        if (w.eyes >= 2) stripCol = 21; if (w.eyes === 3) stripCol = 19;
      }
      if (id === 'feast') { strip = w.toast ? 'A TOAST!' : ''; if (w.toast) stripCol = 21; }
      if (id === 'stage') strip = w.lamps.length === 2 ? (w.turned ? 'LAST LAMP KILLS. HITS +2' : 'ONE MORE ENDS THE ACT') : (w.turned ? 'ACT TWO' : 'ACT ONE') + '. LIGHT ALL THREE';
      if (id === 'stage' && w.lamps.length === 2) stripCol = 21;
    }
    function heat() {
      var d = S.duel, x = 0.4 + (view.turned ? 0.2 : 0) + d.tension * 0.08 + (d.p.hp * 3 <= d.p.maxHp ? 0.15 : 0) + (view.flurry || view.gust || view.run > 1 || view.toast || (view.lamps && view.lamps.length > 1) ? 0.15 : 0) + (id === 'moon' ? view.eyes * 0.08 : 0);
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
    function* once(key, a, b) {                // a rule of every room, told in full the first time it comes up
      var told = G.meta.told;
      if (!told || typeof told !== 'object') told = G.meta.told = {};
      if ((told[key] | 0) > 0) return;
      told[key] = 1; G.save();
      yield* showCard(a, b, 5);
    }
    function at(a) { return st.screenX(a); }
    function num(side, text, col, big, up) { var a = side === 'p' ? P : V; var f = K.floatText(text, at(a), st.headY(a) - (up || 0), col, big); f.a = a; }
    // Words of the room itself: their own lane under the strip, one row each, never over a stance or a head.
    function word(text, col, big) { K.floatText(text, 90, L.arenaY + 28 + (row % 3) * 11, col, big); row++; }
    function hush() { for (var i = 0; i < S.floats.length; i++) S.floats[i].life = 0; row = 0; }
    function dirOf() { return V.x < P.x ? -1 : 1; }

    // ---------------------------------------------------------------- entrances: about a second, each its own
    room.intro = function* () {
      S.banner = { t: 0, a: 'DUEL ' + S.duelN, b: name };
      if (id === 'nave') { st.cam.foc = 60; }
      if (gh) yield* gh.enter(); else yield* M.enter();
      k.play(P, 'idle'); if (V.clip !== 'idle') k.play(V, 'idle'); k.face(P); k.face(V);
      if (!S.tutorial) yield* showCard(name, TR.byId[id].line, seen > 1 ? 1.2 : seen ? 2.4 : 5.5);
      if (!S.tutorial) yield* showCard(R.Text.forge.challenge, TR.byId[id].goal + ' ' + R.Text.things.stake(R.SceneThings.ON ? (R.Things7.byRoom[id] || {}).id : null), seen > 1 ? 1.2 : 3);      // read once, then only a reminder. A tap goes on
      if (!G.meta.rooms || typeof G.meta.rooms !== 'object') G.meta.rooms = {};
      G.meta.rooms[id] = seen + 1;
      yield* room.manner();
      if (gh) { yield* K.sayWait(R.SceneForge.introLine(run, K.taunt, G.crng), 0.5); return; }
      // Its scar, or the one who came back, goes first. Otherwise mostly the room's own line.
      var line = S.tutorial ? K.introLine() : R.SceneForge.introLine(run, K.taunt, G.crng);
      if (!line && !S.tutorial) line = (S.duelN > 1 && G.crng.chance(0.85) ? say('intro') : K.introLine(true)) || say('intro');
      if (!S.tutorial) yield* R.SceneForge.deed(S, run);
      if (line) yield* K.sayWait(line, seen > 2 ? 0.2 : 0.5);
    };

    // How it has decided to fight you: said whenever that changes, and by the one that came back.
    room.manner = function* () {
      var mn = R.Forge.manner(run), sign = (gh ? 'ghost.' : '') + R.Forge.mannerSign(run), T = R.Text.forge, met = G.meta.manners;
      if (!mn || sign === run.mannerWas) return;
      if (!met || typeof met !== 'object') met = G.meta.manners = {};
      sfx('mind', { pitch: 0.7 }); k.shake(2);
      yield* showCard(gh ? T.name(run.ghost.key).toUpperCase() : T.mannerHead(mn), (gh ? (run.ghost.won === false ? T.ghostWon : T.ghostLost) + ' ' : '') + T.manner(mn, R.Forge.habitOf(run)), met[mn] > 1 ? 2 : 4);
      met[mn] = (met[mn] | 0) + 1; run.mannerWas = sign; G.save();
    };

    // ---------------------------------------------------------------- what each button would do now
    // The whole price, everything counted: what a move deals if it wins and what it costs if it loses. Played on copies by the
    // real rules, from what is on the screen: nothing of the seal goes in.
    var price = {};
    function sim(m, r) {
      var c = R.Combat.clone(S.duel), e, q = { p: 0, r: 0, over: null }, i, bled;
      c.intel = { called: null, honest: shown.tell ? r === shown.tell : null, tell: shown.tell || null, pred: null, coin: false }; c.pendingEvents = [];
      TR.open(c, { habit: shown.habit });
      e = R.Combat.resolve(c, m, r);
      for (i = 0; i < e.events.length; i++) if (e.events[i].t === 'dmg') q[e.events[i].side] += e.events[i].n;
      if (!c.over) { bled = c.tally.lostP; R.Combat.beginTurn(c); q.p += c.tally.lostP - bled; }      // an open wound takes its share before the next choice
      q.saved = c.r.hp === S.duel.r.hp;                             // a copy that wins never kills: at 1 health it takes nothing
      q.yielded = !!e.yielded; q.over = c.over; q.up = !c.over && !!(has(e.events, 'hold') || has(e.events, 'saved'));
      return q;
    }
    function reckon(legalR) {
      var i, m, w, l, c, x;
      price = {};
      if (shown.mirror) legalR = [shown.tell, shown.mirror];                    // one of the two is true: the third move is not coming
      for (i = 0; i < 3; i++) {
        m = MOVES[i]; if (!S.legal[m]) continue;
        w = legalR.indexOf(R.BEATS[m]) >= 0 ? sim(m, R.BEATS[m]) : null; l = legalR.indexOf(R.LOSES_TO[m]) >= 0 ? sim(m, R.LOSES_TO[m]) : null; c = legalR.indexOf(m) >= 0 ? sim(m, m) : null;
        x = Math.max(l ? l.p : 0, c ? c.p : 0, w ? w.p : 0);                    // the worst that can happen, a clash included: some clashes cost health
        price[m] = { hit: !w ? (c ? 'CLASH' : 'HIT 0') : w.yielded ? 'IT YIELDS' : w.over === 'p' ? 'KILLS' : 'HIT ' + (id === 'wake' && m === shown.habit && w.saved ? 0 : w.r), col: !w ? 9 : w.over === 'p' ? 23 : 21, risk: x ? '\u2665-' + x : SAFE, note: note(m, w && w.up), dead: !!l && l.over === 'r' || !!c && c.over === 'r' };
      }
    }
    // A word over a button: what this move is in this room. A blow that ought to kill and will not says so before you spend it.
    function note(m, up) {
      if (up && id !== 'wake') return ['LEAVES 1', 19];
      if (S.duel.page && m === S.duel.page.b) return [R.Text.pages.lie(S.duel.page.ink), 21];
      if (id === 'nave' && m === 'S') return [PUSH[view.next], 21];
      if (id === 'wake' && shown.habit) {
        if (m === R.LOSES_TO[shown.habit] && view.trust) return ['BETRAY +' + view.trust * TR.TUNE.wake.trust, 21];
        if (m === shown.habit && view.trust >= TR.TUNE.wake.most) return ['COPY', 28];                    // it cannot trust you more
        return ANSWER[m === shown.habit ? 0 : m === R.LOSES_TO[shown.habit] ? 1 : 2];
      }
      return null;
    }
    room.foot = function (g, x, y, m) {
      var o = price[m], by = y + L.btnH - 12;
      if (o && o.note) plate(g, o.note[0], x + 28, y - (breaks(m) ? 19 : 9), o.note[1]);
      if (o && breaks(m)) plate(g, 'BREAKS IT', x + 28, y - 9, Math.floor(S.clock * 2) & 1 ? 22 : 21);
      if (!o) { if (S.tutorial && !S.order) R.Learn.beats(g, x, y, L.btnH, m); return; }
      g.fillStyle = hex(1); g.fillRect(x + 4, by, 48, 9);
      R.Font.draw(g, o.hit, x + 6, by + 1, o.col);
      if (o.dead) R.UI.skull(g, x + 43, by + 1, Math.floor(S.clock * 4) & 1 ? 23 : 19); else R.Font.draw(g, o.risk, x + 51, by + 1, o.risk === SAFE ? 28 : 19, RT);
    };

    // ---------------------------------------------------------------- the heavy blow
    // It begins to gather. The rule is told the first time, the second lock the first time there is one, and once in each room what falls with it.
    function* gathers() {
      var x = TR.byId[id], T = TR.ART, told = G.meta.told || {}, n;
      look2(); n = view.art.locks.length; hush();
      yield* blow.gather(!!told.art);
      if (!told.art) yield* once('art', 'IT GATHERS', 'A heavy blow is coming. Win with the marked move before the count ends and it breaks: your next hit deals ' + T.stagger + ' more.');
      else if (n > 1 && !told.art2) yield* once('art2', 'TWO LOCKS', 'Now two moves are marked. Win with both and it breaks. Win with one and it hits half as hard.');
      else yield* once('art_' + id, x.art.toUpperCase(), 'If it falls: ' + x.fall);
    }
    // It falls. The exchange is over by then, whoever won it.
    function* falls(r) {
      hush(); S.rSigil = 'gone'; S.pSigil = 'gone'; word(TR.byId[id].art.toUpperCase(), 19, true);
      yield* blow.fall(function () { K.hurt('p', r.fell); num('p', '-' + r.fell, 19, true); E.buzz([30, 40, 60]); });
      hush();
    }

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
        if (has(evs || [], 'gather')) yield* gathers();
      }
      look2(); K.mood(); heat();
      if (!resume) R.Pages.turn(run, duel);
      if (!duel.intel) duel.intel = {};
      var tut = S.tutorial ? K.tutorialBeat(duel.turn) : null;
      TR.lesson(duel, !!tut && !tut.last);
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
      shown = null; hush();
      yield* st.tell(sealed.tell, {});
      o.flash = 0;
      if (id === 'wake' && !sealed.habit) strip = 'IT SAYS NOTHING';
      if (sealed.mirror) V.mclip = 'tell_' + sealed.mirror;
      if (id === 'wake') { want.habit = 1; o.shown = sealed.habit || ''; }      // the habit that is announced: its shadow shows it
      shown = { tell: sealed.tell, mirror: sealed.mirror || null, habit: sealed.habit || null, tells: sealed.tells || null };
      plates.a = shown.mirror ? 'BODY: ' + WORD[shown.tell] : shown.habit ? 'IT SAYS ' + WORD[shown.habit] : shown.tell ? 'STANCE: ' + WORD[shown.tell] : view.want ? 'IT ' + MAY[view.urge] + WORD[view.want] : '';
      if (tut) { /* one lesson at a time: these rules cannot come into play while the first fight is scripted */ }
      else if (view.cornered) {
        if (view.hides) { sfx('mind', { pitch: 0.55 }); k.shake(2); k.kick(-2, 0); k.play(V, 'stagger', 0.2); k.burst('ember', V.x, -18, 10, -Math.PI / 2, 2.4);       // bent, bleeding, and about to try anything
          if (!plates.a) plates.a = 'IT OFTEN BEATS YOUR ' + WORD[duel.p.moves[duel.p.moves.length - 1]]; word('CORNERED: NO STANCE', 19); }
        if (view.hides) yield* once('corner', 'CORNERED', 'Beat it twice in a row and it hides its stance for a turn. It often plays what beats your last move. Until it lands a hit or you clash: its hit +' + TR.CORNER.hit + ', yours +' + TR.CORNER.take + '.');
      } else if (view.lunge) {
        word(id === 'wake' ? 'STRIKE ON STRIKE: YOU LOSE ' + TR.LUNGE : 'FEINT BEATS ITS GUARD: +' + TR.CRACK, 28);
        yield* once(id === 'wake' ? 'lunge_w' : 'lunge', 'NOTHING TO LOSE', (id === 'wake' ? 'Its guard is broken: it can only Strike or Feint.' : 'Its guard is broken, but it can still risk one: beat that with a Feint for ' + TR.CRACK + ' more.') + ' If you both Strike, you lose ' + TR.LUNGE + '. When yours is broken, it loses ' + TR.LUNGE + '.');
      }
      if (id === 'leak' && !tut && Math.abs(view.meek) > 1) word(view.meek > 0 ? 'IT EXPECTS THE SAFE ANSWER' : 'IT EXPECTS YOU TO DARE', 19);      // what the water has learned
      if (id === 'wake' && view.wary && !tut) yield* once('wary', 'IT MAY EXPECT IT', 'The dead talk. You betrayed one at this much trust, so this one is likely to expect it, and less likely to lie. Copying beats that.');
      plates.b = shown.mirror ? 'WATER: ' + WORD[shown.mirror] : '';
      S.tell = sealed.tell; S.noStance = !sealed.tell;

      if (duel.page) { pg.open(duel.page); sfx('tick', { pitch: 0.6 }); yield* once('page', R.Text.pages.first[0], R.ScenePages.first(duel.page)); } else pg.shut();

      var info = TR.info(duel, R.Combat.info(duel));
      S.infoLine = null;
      if (info) {
        if (info.coinTurn1 && duel.turn === 1 && sealed.tell) S.stamp = sealed.honest;
        if (info.ledger) S.infoLine = (sealed.confidence > 0.66 ? 'IT IS SURE OF YOUR ' : sealed.confidence > 0.33 ? 'IT EXPECTS YOUR ' : 'IT GUESSES YOUR ') + WORD[sealed.top];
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
      if (flur || tut) price = {}; else reckon(legalR);
      hold = true; st.breathe(true);
      S.input = true;
      yield function () { return S.choice !== null || (S.order && S.order.length === 3); };
      S.input = false; S.reveal = null; S.glow = null; S.hint = null;
      hold = false; st.breathe(false); card = null; told = shown;
      if (!tut || (S.bub && !S.bub.sticky)) S.bub = null;                     // nothing it said before belongs to this exchange
      var order = S.order, pm = flur ? order[0] : S.choice;
      S.pSigil = 'sealed'; S.pSigilT = 0; S.shownP = pm; S.shownR = sealed.move;
      sfx('select'); E.buzz(8);

      // The rules, all at once. Everything after this is presentation.
      duel.intel.honest = sealed.honest; duel.intel.tell = TR.believed(duel, sealed); duel.intel.pred = sealed.pred; duel.intel.coin = S.coin;
      TR.open(duel, sealed);
      var was = view, rs = flur ? TR.flurry(duel, order, sealed) : [R.Combat.resolve(duel, pm, sealed.move)];
      if (!tut || tut.observe) brain.observe(ctx, sealed.habit || sealed.mirror ? null : sealed.tell, pm, sealed.move);          // a word or one of two images is not a stance: it says nothing about how you take those
      var wrote = null, sig;
      for (i = 0; i < rs.length; i++) { sig = R.Run.record(run, G.meta, rs[i], i ? null : sealed); if (sig && sig.page) wrote = sig.page; }
      run.pending = null;
      if (tut && tut.last) G.meta.seenTutorial = true;
      if (!G.save() && R.Save.stale) { G.reboot(); yield function () { return false; }; }

      S.resolving = true;
      yield* present(rs, was, sealed);
      if (wrote) pg.close(wrote);

      S.called = null; S.infoLine = null; S.stamp = null; S.glass = null; S.tell = null; S.order = null;
      if (S.cool > 0) S.cool--;
      var res = rs[rs.length - 1], line = tut ? K.tutorialResult(res.turn, pm) : null;
      var now = !line && !tut && !turnedNow ? R.Learn.after(run, res, S.slip) : null;         // a rule of the whole game, the first time it happens
      if (now && now.say) yield* K.sayWait(now.say, 1.2);
      else if (now) yield* showCard(now.card[0], now.card[1], 7);
      if (!line && !now && !tut && !res.over && !turnedNow) line = (wrote && wrote.how === 'lie' && G.crng.pick(R.Text.pages.said.lie)) || comment(rs, was) || K.reaction(res, sealed, pm, called);
      if (line) {
        if (tut || S.forceLine) { S.forceLine = false; if (tut && !res.over) yield* K.sayWait(line, 1.2); else K.say(line, true); }
        else K.say(line);
      } else S.silent++;
      turnedNow = false; S.rSigil = 'gone'; S.pSigil = 'gone';
      if (tut && tut.last && !res.over) yield* showCard(name, TR.byId[id].line, 7);          // the lesson is over: now the room's own rule
      K.mood();
    };

    // The room's own rule just hurt you: sometimes it says so.
    function comment(rs, was) {
      var r = rs[rs.length - 1], lost = 0, i, hit;
      if (S.cool > 0) return null;
      for (i = 0; i < rs.length; i++) if (rs[i].winner === 'r') lost++;
      hit = id === 'nave' ? r.undone > 0 || (r.push < 0 && !was.run) : id === 'vespers' ? r.beat !== undefined && lost >= 2 : id === 'draught' ? r.winner === 'r' && r.pot > 1 : id === 'kiln' ? r.winner === 'r' && r.heat > 1 : id === 'feast' ? r.drank > 1 && r.winner === 'r' : id === 'stage' ? r.dark > 0
        : id === 'moon' ? r.winner === 'r' && was.eyes >= 2 && r.pm === was.bet : id === 'wake' ? r.winner === 'r' && told && told.habit && r.rm !== told.habit : r.winner === 'r' && !!told && !!told.mirror;
      if (!hit || !G.crng.chance(id === 'vespers' || id === 'moon' || id === 'feast' ? 0.9 : 0.35)) return null;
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
      else if (e.t === 'boon' && /^(scar|manner)_/.test(e.id)) K.lane(e.id, e.side, e.n);
      else if (e.t === 'boon' && e.id) { num(e.side, K.boonName(e.id).toUpperCase(), 21, false, 30 + (named % 4) * 10); named++; }
      else if (e.t === 'hold') { num('r', 'NOT YET', 19, false, 28); E.flash(19, 0.15); sfx('bell', { pitch: 0.6 }); }
      else if (e.t === 'heard') { word(e.n > 1 ? 'YOU HEAR HOW IT STARTS' : 'YOU HEAR ITS SECOND BLOW', 21); sfx('big_bell', { pitch: 1.6, vol: 0.3 }); }
      else if (e.t === 'dmg' && (e.by === 'breath' || e.by === 'clash')) { K.hurt('p', e.n); num('p', '-' + e.n + ' HP', 28); sfx('plash', { pitch: 0.7 }); }
      else if (e.t === 'dmg' && e.by === 'burn') { K.hurt(e.side, 1); num(e.side, '-1', 19); if (e.side === 'p') sfx('ember'); }
      else if (e.t === 'dmg' && e.by === 'lunge') { K.hurt(e.side, e.n); num(e.side, '-' + e.n, 19); k.shake(2); sfx('hit', { pitch: 0.8 }); }
      else if (e.t === 'held') { word('CORNERED: +' + TR.CORNER.take, 21, true); sfx('bell', { pitch: 1.2 }); }
      else if (e.t === 'trust') { num('r', e.n > 1 ? 'FULL TRUST' : 'IT TRUSTS YOU', 21, e.n > 1, 14); sfx('bell', { pitch: 1.2 + e.n * 0.2, vol: 0.5 }); }
      else if (e.t === 'pillar') { word(e.n > e.from ? 'A PILLAR PASSED: HITS +' + e.n : 'A PILLAR LOST: HITS +' + e.n, e.n > e.from ? 21 : 19, e.n > e.from); sfx(e.n > e.from ? 'lamp_on' : 'lamp_off', { pitch: 1 + e.n * 0.12 }); if (e.n > e.from) E.flash(21, 0.08); }
      else if (e.t === 'yield') { if (e.n) { num('r', R.Text.karma.yieldIn(e.n), 28, false, 14); if (e.early) word('NOT BEFORE THE ROOM TURNS', 28); } sfx('bell', { pitch: 1.5, vol: 0.4 }); }
      else if (e.t === 'artbreak') word('BROKEN. YOUR NEXT HIT +' + e.n, 21, true);
      else if (e.t === 'lock') word('ONE BROKEN. ' + e.n + ' TO GO', 21);
      else if (e.t === 'pour') sfx('cup_pour');
      else if (e.t === 'swap') { word('THE CUPS CHANGE HANDS', 21); sfx('glass_clink'); }
      else if (e.t === 'drink') { if (e.n) word((e.side === 'p' ? 'YOU DRINK ' : 'IT DRINKS ') + e.n, e.side === 'p' ? 19 : 21, e.n > 2); }
      else if (e.t === 'lamp') { word(e.n > 2 ? 'ALL THREE LIT' : WORD[e.move] + ' IS LIT', 21, e.n > 2); sfx('lamp_on', { pitch: [1, 1.12, 1.33][e.n - 1] || 1 }); }
      else if (e.t === 'dark') { word(e.n > 1 ? 'THE LAMPS GO OUT' : 'A LAMP GOES OUT', 19); sfx('lamp_off'); }
      else if (e.t === 'saved') { num(e.side, 'NOT YET', 23, false, 28); E.flash(23, 0.2); sfx('bell'); }
    }

    // ---------------------------------------------------------------- the exchange, or the flurry
    function* present(rs, was, sealed) {
      var i, r, n = rs.length, fin = rs[n - 1].over === 'p', out = has(rs[n - 1].events, 'ringout');
      S.rSigil = 'crack'; S.pSigil = 'crack'; S.rSigilT = 0; S.pSigilT = 0; sfx('crack');
      if (rs[0].tensionBefore >= 3 || fin) { sfx('deathblow'); E.buzz(12); yield 0.22; } else yield 0.1;
      if (rs[0].pot) { want.gust = 1; sfx('gust'); k.shake(1.5); }
      if (id === 'leak') { if (sealed.truth !== 'm') V.mclip = null; }          // the liar gives itself away as the blades start to move
      shown = null; want.habit = 0; named = 0; hush();
      for (i = 0; i < n; i++) {
        r = rs[i]; S.rSigil = 'open'; S.pSigil = 'open'; S.shownP = r.pm; S.shownR = r.rm; S.beat = n > 1 || r.beat !== undefined ? i : -1;
        var rose = has(r.events, 'rise'), last = i === n - 1, late = !!has(r.events, 'artfall'), crushed = late && r.over === 'r';
        yield* st.exchange((out && last) || crushed ? noEnd(r) : r, {
          pm: r.pm, rm: r.rm, beat: r.beat !== undefined ? i : null, last: last, next: last ? null : rs[i + 1].pm,
          heavy: r.tensionBefore >= 2 || (r.beat === 2) || r.pot > 1 || r.paid > 1 || r.push > 2 || r.undone > 1 || !!r.trusted || r.heat > 2 || r.drank > 1 || r.lamp > 2, fatal: !!rose,
          push: r.push || 0, charge: r.winner === 'p' && r.pm === 'S' ? r.charge || 0 : 0, undone: r.undone || 0, tide: id === 'leak' ? r.tensionBefore : 0, pot: r.pot || 0, trusted: !!r.trusted, broke: !!r.broke,
          heat: r.heat || 0, toast: !!r.toast, drank: r.drank || 0, swapped: !!r.swapped, lamp: r.lamp || 0, act: r.act || 0, dark: r.dark || 0,
          hit: hitter(r, was)
        });
        if (id === 'leak') V.mclip = null;
        if (r.broke) num('r', 'IT LIED', 19, false, 24); else if (r.doubted) num('r', r.winner === 'p' ? 'IT EXPECTED BETRAYAL' : 'IT SAW IT COMING', r.winner === 'p' ? 28 : 30, false, 24);
        for (var j = 0; j < r.events.length; j++) side(r.events[j], j);
        if (r.broken) yield* blow.broken(); else if (r.lock) blow.lock();
        if (rose) yield* nextGhost(rose.n);
        if (late) yield* falls(r); else if (last && view.art && !r.broken && S.duel.trial.art && !S.duel.over) blow.near();
      }
      S.beat = -1; want.gust = 0; if (o.ring) E.tween(o, 'ring', 0, 1.4);
      var e = null, up = null;
      for (i = 0; i < n; i++) if (has(rs[i].events, 'turned')) { e = true; up = has(rs[i].events, 'rally'); }
      if (!S.duel.over) { K.syncHp(); K.setLegal(); eyes(rs[n - 1], was); look2(); if (rs[n - 1].winner && id === 'draught' && was.wind !== rs[n - 1].winner) sfx('wind_turn'); }
      if (e && !S.duel.over && id !== 'wake') yield* turning(up, !!was.art && !rs.some(function (r) { return r.broken || r.fell !== undefined; }));
      ended = !!S.duel.over;
      yield S.duel.over ? 0.05 : 0.1;
    }
    function noEnd(r) { var c = {}, q; for (q in r) c[q] = r[q]; c.over = null; return c; }
    function hitter(r, was) {
      return function () {
        var c, w = r.winner, ls = w === 'p' ? 'r' : 'p', own = r.dmgP - (r.fell || 0), dmg = ls === 'p' ? own : r.dmgR;      // own: what this exchange cost you, without the heavy blow that follows it
        if (!w) {
          if (has(r.events, 'rupture')) { K.hurt('p', own); K.hurt('r', r.dmgR); if (own) num('p', '-' + own, 19); if (r.dmgR) num('r', '-' + r.dmgR, 19); word('RUPTURE', 23, true); E.buzz([20, 40, 20]); }
          else if (r.tensionAfter > r.tensionBefore) { S.pipPop = 0.3; sfx('bell', { pitch: 1 + 0.18 * r.tensionAfter }); if (id !== 'leak' && r.tensionAfter < 3) word('NEXT HIT +' + r.tensionAfter, 10); if (r.tensionAfter >= 3 && r.tensionBefore < 3) word(id === 'leak' ? 'HIGH TIDE' : 'DEATHBLOW', 21, true); if (id === 'leak') { want.water = r.tensionAfter; sfx('water_rise'); } }
          return;
        }
        K.hurt(ls, dmg);
        if (r.beat === undefined && (dmg = R.Learn.why(run, r))) word(dmg, w === 'p' ? 21 : 19);
        dmg = ls === 'p' ? own : r.dmgR;
        if (ls === 'r' && has(r.events, 'rally')) { S.hp.r = S.duel.r.hp; K.hpText(); word('IT HEALS ' + r.events.filter(function (e) { return e.t === 'rally'; })[0].n + '. YOUR NEXT HIT +' + S.duel.trial.owed, 21); }
        num(ls, dmg > 0 ? '-' + dmg : '0', dmg > 0 ? 19 : 8, dmg >= 4);
        if (ls === 'p') E.buzz(r.guardBreak ? [20, 40, 20] : 30);
        if (r.guardBreak) num(ls, 'GUARD BROKEN', 28, false, 28);
        if (has(r.events, 'overkill')) word('OVERKILL', 23, true);
        if ((c = has(r.events, 'ink'))) { word((w === 'p' ? R.Text.pages.believed : R.Text.pages.knew) + c.n, w === 'p' ? 21 : 19, w === 'p'); if (w === 'p') { E.flash(21, 0.08); k.shake(3); sfx('seal', { pitch: 1.5 }); E.buzz([15, 30, 40]); } }
        if (r.paid) { word('PATTERN BROKEN +' + r.paid, 21); sfx('eye_shut'); }
        if (r.pot) word((w === 'p' ? 'YOUR WIND +' : 'ITS WIND +') + r.pot, w === 'p' ? 21 : 19, r.pot > 2);
        if (id === 'leak' && r.tensionBefore) word('THE TIDE +' + r.tensionBefore * (1 + TR.TUNE.leak.tide), w === 'p' ? 21 : 19);
        if (id === 'wake' && w === 'p' && r.trusted) num('r', 'IT TRUSTED YOU', 21, false, 20);
        if (id === 'nave' && r.push) { sfx('shove'); if (w === 'p') word(PACES[r.push] || r.push + ' PACES', 21, r.push > 2); }
        if (id === 'kiln' && r.heat > 1) word(r.heat > 2 ? 'WHITE HOT' : 'RED HOT', w === 'p' ? 21 : 19, r.heat > 2);
        if (id === 'moon' && w === 'r' && r.pm === was.bet && was.eyes >= 2) word('IT KNEW', 19);
        if (S.duel.tension === 0 && r.tensionBefore > 0) S.pipPop = 0.3;
      };
    }
    function eyes(r, was) { var e = has(r.events, 'eyes'); if (id !== 'moon' || !e) return; if (e.n > e.from) { sfx('eye_open', { pitch: 1 - e.n * 0.08 }); k.shake(e.n * 0.7); } }

    // One ghost lies down, the next stands up.
    function* nextGhost(n) {
      var i;
      yield* M.handover(n);
      S.lag.r = 0; S.hp.r = 0; var full = S.duel.r.maxHp;
      for (i = 1; i <= full; i++) { S.hp.r = i; S.lag.r = i; K.hpText(); sfx('tick', { pitch: 0.8 + i * 0.05 }); yield 0.03; }
      look2(); k.play(V, 'idle'); word(view.laid[n - 1] ? 'BETRAYED: ' + view.known + ' OF ' + TR.TUNE.wake.need : 'KILLED WITHOUT TRUST', view.laid[n - 1] ? 21 : 9);      // how the challenge stands
      if (n === 2) { K.say(say('turn'), true); yield* showCard(name, TR.byId[id].turn, seen > 2 ? 1.4 : 3); }
    }

    // Half its health, or half the ground: the room itself changes.
    function* turning(up, gone) {                                     // gone: it was gathering a blow, and lost it
      var line = TR.byId[id].turn, i;
      if (id === 'wake') return;
      S.rSigil = 'gone'; S.pSigil = 'gone'; view = TR.view(S.duel);
      E.flash(23, 0.12); k.shake(4); k.punch(0.14); E.buzz([30, 40, 80]); hush();
      yield* M.turning();
      if (gone) { word('ITS HEAVY BLOW IS GONE', 21); yield 0.7; }
      k.play(P, 'idle'); k.play(V, 'idle'); k.face(P); k.face(V); look2(); heat();
      for (i = S.hp.r + 1; i <= S.duel.r.hp; i++) { S.hp.r = i; S.lag.r = i; K.hpText(); sfx('tick', { pitch: 0.8 + i * 0.05 }); yield 0.05; }     // it gets back up
      K.syncHp();
      K.say(say('turn'), true); turnedNow = true;
      yield* showCard(name, line, seen > 2 ? 1.4 : 3);                 // read before the next choice, never over it
    }

    // ---------------------------------------------------------------- the ends
    var took = R.SceneThings.create(S, L);
    // The last blow, done the way the endings before it have made you (_karma_ways.js). A tap goes past it, but not the tap that chose it.
    function* done(blow, open) { S.tapped = false; lastAt = S.clock + 0.4; yield* st.quick(R.KarmaScene.finish(st, blow, P, V, open, R.Karma.mood(run.scars))); lastAt = 0; S.tapped = false; }
    // What the button said, done in this room (_ends.js). A kill and a lie begin in your manner, a mercy goes on in it.
    function* act(blow) {
      if (blow !== 'G') yield* done(blow, true);
      k.reset(); if (blow !== 'F') k.play(V, 'kneel', 0.1); k.face(P); k.face(V); st.top = 'p'; S.tapped = false; lastAt = S.clock + 0.4;
      yield* st.quick(R.RoomEnds.run(id, blow, lent, M, dirOf()));
      lastAt = 0; S.tapped = false; E.timeScale = 1; k.ts(1); k.black(0); k.dark(0); st.cam.hold = null; st.cam.zf = 0; st.cam.fast = 6; P.free = V.free = false; P.hidden = false;
      if (blow === 'G') { V.hidden = false; k.reset(); k.face(P); k.face(V); if (R.KarmaWays.pick('G', R.Karma.mood(run.scars))) yield* done('G', false); else { yield* st.quick(R.RoomEnds.run(id, 'leave', lent, M, dirOf())); k.reset(); st.cam.hold = null; st.cam.zf = 0; st.cam.fast = 6; S.tapped = false; } } else if (!V.hidden && V.clip !== 'death') V.hidden = true;
    }
    room.outro = function* (winner) {
      var duel = S.duel, t = duel.trial, own = t.way === R.Trials.byId[id].ways[0], sig = own, m = duel.p.moves[duel.p.moves.length - 1] || 'S', d, blow = null, q, did = false;
      S.resolving = false; S.input = false; S.rSigil = 'gone'; S.pSigil = 'gone'; shown = null; ended = true; E.timeScale = 1;
      card = null;
      if (R.Audio) R.Audio.heartbeat(0);
      if (winner === 'p') {
        k.reset(); if (!V.hidden) k.play(V, 'kneel', 0.3);
        blow = yield* R.SceneForge.finisher(S);       // the player ends it: how, is who they are
        k.face(P); k.face(V);
        S.hp.r = S.lag.r = 0; K.hpText();                     // thrown out or under the curtain, it is over: no health left to show
        k.reset(); st.top = 'p'; k.face(P); k.face(V); d = dirOf();
        if (gh && blow !== 'G') { if (blow === 'F' && !V.hidden) { yield* done('F', true); k.reset(); k.face(P); k.face(V); d = dirOf(); st.top = 'p'; } yield* gh.fall(d); } else if (blow && !V.hidden && R.RoomEnds.has(id, blow)) { did = true; sig = own = false; yield* act(blow); } else if (blow === 'G' && !V.hidden) { sig = false; yield* done(blow, false); } else if (sig && M.sig) { if (blow && !V.hidden) { yield* done(blow, true); k.reset(); k.face(P); k.face(V); d = dirOf(); st.top = 'p'; } yield* M.sig(d); } else if (blow) yield* done(blow, false); else yield* st.finisher(m, look.style, false);
        E.timeScale = 1; q = did && blow !== 'G' && V.hidden; k.reset(); if (q) V.hidden = true; if (gh && blow !== 'G') sig = own = false; else if (did) { if (V.hidden) st.cam.hold = P.x; } else if (blow && !sig) V.hidden = true; else if (!sig || (!V.hidden && V.clip !== 'death' && id !== 'nave')) k.play(V, 'death');
        if (id === 'nave' && sig) V.hidden = true;
        if (sig && (id === 'nave' || id === 'draught' || id === 'wake' || id === 'kiln')) { V.hidden = true; st.cam.hold = P.x; }
        yield 0.2; k.play(P, blow === 'S' || !blow ? 'victory' : 'idle');
        hush(); word(blow === 'G' ? 'IT LIVES' : blow && !own ? '' : t.way === 'calm' && view.wind === 'r' ? 'AGAINST THE WIND' : t.way === 'blind' && t.used ? (open > 0 ? 'WHILE IT WATCHED' : 'CUT DOWN') : WAY[t.way] || '', own ? 21 : 9, false);
        if (blow === 'G' || own || !blow) yield* K.sayWait(t.way === 'yield' ? K.taunt('yielded') : blow === 'G' ? K.taunt('spared') : say(own ? 'sig' : id === 'moon' && open > 0 ? 'open' : t.used ? 'plain' : 'pure'), 0.25);
        if (R.SceneThings.ON) {
          S.tapped = false; q = !(G.meta.told && G.meta.told.thing); took.show(id, t.way, q, function () { return { p: at(P), r: V.hidden ? null : at(V) }; });
          yield function () { if (S.tapped) { S.tapped = false; took.tap(); } return took.over(); };
          if (q) { if (!G.meta.told || typeof G.meta.told !== 'object') G.meta.told = {}; G.meta.told.thing = 1; G.save(); }
        }
        yield* R.SceneForge.learned(S);          // the blow that ended it is the blow it learns
        G.duelOver('p');
      } else {
        if (R.Audio) R.Audio.music(null, 1.2);
        E.buzz(200);
        if (M.defeat) yield* M.defeat(); else yield* st.defeat();
        S.dying = 0.001; yield 0.6;
        G.duelOver('r');
      }
    };
    var WAY = { doors: 'THROWN OUT', blood: 'CUT DOWN', bell: 'ON THE BELL', silence: 'IN THE SILENCE', drowned: 'DROWNED', shallow: 'IN THE SHALLOWS', gust: 'BLOWN AWAY', calm: 'IN THE CALM', habit: 'IT TRUSTED YOU', force: 'BY FORCE', betrayal: 'BETRAYED', blind: 'UNSEEN', white: 'WHITE HOT', ash: 'GONE COLD', toast: 'TO YOUR HEALTH', hunger: 'STILL HUNGRY', curtain: 'CURTAIN', walkout: 'WALKED OUT', 'yield': 'IT YIELDS' };

    // ---------------------------------------------------------------- input
    // The bell: three taps, one for each place. Tapping a placed move takes it back.
    room.pick = function (m) {
      var a = S.order, i;
      if (!a) return false;
      if (!S.input || a.length >= 3) return true;
      i = a.indexOf(m);
      if (i >= 0) { a.length = i; sfx('back'); }
      else { a.push(m); sfx('select', { pitch: 1 + a.length * 0.12 }); E.buzz(8); }
      S.hint = a.length === 0 ? 'PICK FIRST' : a.length === 1 ? 'PICK SECOND. TAP ' + WORD[a[0]] + ' TO UNDO' : a.length === 2 ? 'PICK THIRD' : null;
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
      if (lastAt && st.long && S.tapped) { if (S.clock > lastAt) st.skip = true; S.tapped = false; }
      t0 += dt;
      if (card && !card.tap && S.tapped && S.input) card = null;            // a tap puts the card away
      for (var i = 0; i < S.floats.length; i++) if (S.floats[i].life > 0) { if (S.floats[i].a) S.floats[i].x = at(S.floats[i].a); if (S.floats[i].y < L.arenaY + 14) S.floats[i].y = L.arenaY + 14; }      // never over the strip
      if (card && card.until && S.clock > card.until) card = null;
      o.water = toward(o.water, want.water, dt * 1.6);
      o.wind = toward(o.wind, want.wind, dt * 2.2);
      o.gust = toward(o.gust, want.gust, dt * 4);
      o.pot = toward(o.pot, want.pot, dt * 8);
      o.trust = toward(o.trust, want.trust, dt * 3);
      o.habit = toward(o.habit, want.habit, dt * 3);
      o.eyes = toward(o.eyes, want.eyes, dt * 5);
      o.cupP = toward(o.cupP, want.cupP, dt * 7); o.cupR = toward(o.cupR, want.cupR, dt * 7); o.toast = toward(o.toast, want.toast, dt * 3); ease(dt * 4);
      o.look = toward(o.look, P.x < 60 ? -1 : P.x > 120 ? 1 : 0, dt * 1.5);
      st.update(hold ? dt * st.BREATH : dt);
      if (gh) gh.update(dt);
      pg.update(dt); took.update(dt);
    };
    function plate(g, text, x, y, col) {
      var w = (R.Font.width(text) >> 1) + 3;
      x = Math.max(w, Math.min(180 - w, x)); y = Math.max(L.arenaY + 14, y);      // clear of the strip in small arenas
      g.fillStyle = hex(1); g.fillRect(x - w, y - 2, w * 2, 10);
      R.Font.draw(g, text, x, y, col, C2);
    }
    function pip(g, x, y, on, col) { g.fillStyle = hex(1); g.fillRect(x - 1, y - 1, 6, 6); g.fillStyle = hex(on ? col : 5); g.fillRect(x, y, 4, 4); }
    function iron(g, x, y, m, h, on) {
      R.Font.draw(g, m, x, y + 2, h > 2 ? (on ? 23 : 22) : h ? 10 : 7);
      for (var i = 0; i < 3; i++) { g.fillStyle = hex(i < h ? (h > 2 ? 22 : i ? 20 : 19) : 5); g.fillRect(x + 7 + i * 3, y + 3 + (2 - i), 2, 4 + i); }
    }
    function drawStrip(g) {
      var y = L.arenaY, i, n, w, x, c, q, on = Math.floor(S.clock * 3) & 1;
      if (ended) return;
      g.fillStyle = hex(1); g.fillRect(0, y, 180, 11); g.fillStyle = hex(4); g.fillRect(0, y + 11, 180, 1);
      if (id === 'nave') {                     // the aisle: the ground won, in outline what the next Strike would win, the pillars and the doors at the end
        n = view.d0 + TR.TUNE.nave.behind; w = Math.floor(114 / n); x = 6;
        for (i = 0; i < n; i++) {              // banked ground, the ground of the charge, and what the next Strike would win
          c = i < n - view.d ? 21 : 5; q = i >= n - view.d && i < n - view.d + view.next;
          g.fillStyle = hex(q ? 13 : c); g.fillRect(x + i * w, y + 4, w - 1, 4); if (q) { g.fillStyle = hex(1); g.fillRect(x + i * w + 1, y + 5, w - 3, 2); }
        }
        for (i = 1; i <= TR.TUNE.nave.pillars; i++) { q = x + Math.round((n - view.d0 + Math.ceil(view.d0 * i / (TR.TUNE.nave.pillars + 1))) * w) - 1; g.fillStyle = hex(i <= view.pillars ? 22 : 8); g.fillRect(q, y + 1, 1, 10); g.fillRect(q - 1, y + 1, 3, 1); }     // the pillars
        x += n * w + 2; g.fillStyle = hex(view.turned ? 23 : 25); g.fillRect(x, y + 1, 7, 9); g.fillStyle = hex(view.turned ? 21 : 1); g.fillRect(x + 1, y + 2, 5, 8);
        R.Font.draw(g, strip, 176, y + 2, stripCol, RT);
        return;
      }
      if (id === 'wake') for (i = 0; i < 3; i++) pip(g, 5 + i * 7, y + 4, i >= view.ghost || view.laid[i], i < view.ghost ? 21 : i === view.ghost && on ? 10 : 9);
      if (S.beat >= 0) { R.Font.draw(g, BLOW[S.beat], 90, y + 2, 21, C2); return; }
      if (id === 'kiln') {                     // both racks of irons: S, G and F, each with its heat
        R.Font.draw(g, 'YOU', 5, y + 2, 9); R.Font.draw(g, 'IT', 175, y + 2, 9, RT);
        for (i = 0; i < 3; i++) { iron(g, 27 + i * 20, y, MOVES[i], view.mine[MOVES[i]], on); iron(g, 104 + i * 20, y, MOVES[i], view.its[MOVES[i]], on); }
        return;
      }
      if (id === 'feast') {                    // both cups, and where a toast is called
        n = view.cup.p + view.cup.r; R.Font.draw(g, 'YOUR CUP ' + view.cup.p, 5, y + 2, view.cup.p > 2 ? 19 : 10); R.Font.draw(g, 'ITS CUP ' + view.cup.r, 175, y + 2, view.cup.r > 2 ? 21 : 10, RT);
        if (view.toast) R.Font.draw(g, strip, 90, y + 2, on ? 22 : 21, C2); else for (i = 0; i < view.brim; i++) pip(g, 73 + i * 7, y + 4, i < n, 19);
        return;
      }
      if (id === 'stage') for (i = 0; i < 3; i++) { c = view.lamps.indexOf(MOVES[i]) >= 0; g.fillStyle = hex(c ? 22 : 5); g.fillRect(4 + i * 10, y + 1, 9, 9); R.Font.draw(g, MOVES[i], 9 + i * 10, y + 2, c ? 1 : 9, C2); }
      if (id === 'vespers') for (i = 0; i < view.every; i++) pip(g, 5 + i * 7, y + 4, i <= view.count, i === view.every - 1 ? 19 : 21);
      if (id === 'leak') for (i = 0; i < 3; i++) pip(g, 5 + i * 7, y + 4, i < view.tide, i === 2 ? 23 : 28);
      if (id === 'draught') for (i = 0; i < TR.TUNE.draught.cap; i++) { g.fillStyle = hex(i < view.pot ? (view.wind === 'r' ? 19 : 21) : 5); g.fillRect(5 + i * 4, y + 8 - i, 3, 1 + i); }     // it swells
      R.Font.draw(g, strip, id === 'moon' ? 90 : 101, y + 2, stripCol === 21 && on ? 22 : stripCol, C2);
    }
    // The heavy blow, right under the strip: what it deals, and in how many exchanges.
    function drawArt(g) {
      var a = view.art, y = L.arenaY + 13, i, w, x, t, hot;
      if (!a || ended || S.beat >= 0) return;
      hot = a.left === 1 && Math.floor(S.clock * 4) & 1; t = '\u2665-' + a.hit + (a.left === 1 ? ' NOW' : ' IN ' + a.left);
      w = R.Font.width(t) + 8 + a.locks.length * 11; x = S.order || (shown && shown.tells) ? 4 : 90 - (w >> 1);
      g.fillStyle = hex(hot ? 18 : 1); g.fillRect(x, y, w, 12); g.fillStyle = hex(19); g.fillRect(x, y + 11, Math.round(w * a.left / Math.max(a.left, a.of || TR.ART.wind[view.turned ? 1 : 0])), 1);
      R.Font.draw(g, t, x + 4, y + 2, hot ? 23 : 19);
      x += R.Font.width(t) + 7;
      for (i = 0; i < a.locks.length; i++) { t = a.open.indexOf(a.locks[i]) >= 0; g.fillStyle = hex(t ? 5 : MCOL[a.locks[i]]); g.fillRect(x + i * 11, y + 1, 9, 9); R.Font.draw(g, a.locks[i], x + i * 11 + 5, y + 2, t ? 8 : 1, C2); }
    }
    // Does this move break it, or a part of it?
    function breaks(m) { var a = view.art; return !!a && a.locks.indexOf(m) >= 0 && a.open.indexOf(m) < 0; }
    var BLOW = ['FIRST BLOW', 'SECOND BLOW', 'THIRD BLOW'];
    room.draw = function (g) {
      var i, x, y, bob = Math.floor(S.clock * 1.7) & 1, q, w, drop;
      st.draw(g);
      if (gh) gh.draw(g);
      drawStrip(g); drawArt(g);
      x = at(V); y = Math.max(L.arenaY + 20, st.headY(V) - 14);
      if (S.input && shown) {
        if (shown.tells) {                     // the bell: what it lets you see of its three
          for (i = 0; i < 3; i++) {
            q = Math.max(4, Math.min(124, x - 28)) + i * 19;
            if (i === 1 && shown.tells[1]) { g.fillStyle = hex(21); g.fillRect(q - 1, y - 7, 18, 18); g.fillStyle = hex(1); g.fillRect(q, y - 6, 16, 16); }
            if (shown.tells[i]) R.Art.sigil(g, q, y - 6, 'open', shown.tells[i], 'r'); else R.Art.sigil(g, q, y - 6, 'sealed', null, 'r');
          }
          plate(g, !shown.tells[1] ? 'THE FIRST MAY LIE' : view.ear > 1 ? '1 LIKELY, 2 TRUE' : 'THE SECOND IS TRUE', Math.max(4, Math.min(124, x - 28)) + 27, y + 13, shown.tells[1] ? 21 : 10);
        } else if (shown.mirror) {
          plate(g, plates.a, x, st.flipY ? (card ? L.bandY - card.lines.length * 9 - 40 : Math.min(L.bandY - 12, y + 18)) : y - 4, MCOL[shown.tell]);
          plate(g, plates.b, x, st.flipY ? L.arenaY + 22 : L.bandY - (view.tide > 2 ? 18 : 12), MCOL[shown.mirror]);
        } else if (plates.a) plate(g, plates.a, x, y - 6, view.cornered && !shown.tell && !shown.habit ? 19 : MCOL[shown.habit || shown.tell || view.want]);
        if (id === 'wake' && shown.habit) {    // how much this one trusts you, over what it says
          q = Math.max(28, Math.min(152, x)) - 24; w = Math.max(L.arenaY + 14, y - 16);
          g.fillStyle = hex(1); g.fillRect(q - 3, w - 2, 54, 10); R.Font.draw(g, 'TRUST', q, w, view.trust ? 21 : 8);
          for (i = 0; i < TR.TUNE.wake.most; i++) pip(g, q + 34 + i * 8, w + 1, i < view.trust, 21);
        }
        if (view.cornered && !shown.tells) plate(g, 'ITS HIT +' + TR.CORNER.hit + '  YOURS +' + TR.CORNER.take, x, st.flipY ? y - 4 : y - (S.stamp !== null ? 30 : 18), 19);
        if (S.glass) R.Art.sigil(g, Math.min(162, x + 14), y + 6, 'open', S.glass, 'r');
        if (S.stamp !== null) plate(g, S.stamp ? 'TRUE' : 'FALSE', x, y - 18, S.stamp ? 28 : 19);
        if (S.called) plate(g, S.calledText, at(P), st.headY(P) - 18, 31);
      }
      if (!ended && !S.tutorial) pg.draw(g);
      if (S.order && S.input) {                // your three
        for (i = 0; i < 3; i++) {
          q = Math.max(4, Math.min(124, at(P) - 28)) + i * 19;
          if (S.order[i]) R.Art.sigil(g, q, L.arenaY + 15, 'open', S.order[i], 'p');
          else { g.fillStyle = hex(i === S.order.length && bob ? 21 : 6); g.fillRect(q + 1, L.arenaY + 16, 14, 14); g.fillStyle = hex(1); g.fillRect(q + 2, L.arenaY + 17, 12, 12); R.Font.draw(g, ORD[i], q + 8, L.arenaY + 19, 8, C2); }
        }
      } else if (S.pSigil !== 'gone' && !ended) {
        if (S.rSigil !== 'gone' && !V.hidden) { drop = 0; R.Art.sigil(g, x - 8, y - 4 + bob, S.rSigil, S.shownR, 'r'); }
        if (!P.hidden) R.Art.sigil(g, at(P) - 8, Math.max(L.arenaY + 14, st.headY(P) - 18 + bob), S.pSigil, S.shownP, 'p');
      }
      if (card) {
        q = card.lines.length * 9 + 24; y = st.flipY ? L.bandY - q - 4 : S.order ? L.bandY - q - 4 : L.arenaY + 16;   // clear of the stances
        R.UI.panel(g, 12, y, 156, q, 'card');
        R.Font.draw(g, card.name, 90, y + 6, 31, C2);
        if (card.tap && R.Font.width(card.name) < 100 && Math.floor(S.clock * 2) & 1) R.Font.draw(g, 'TAP', 160, y + 6, 8, RT);
        for (i = 0; i < card.lines.length; i++) R.Font.draw(g, card.lines[i], 90, y + 18 + i * 9, 10, C2);
      }
      took.draw(g);
    };
    if (art.prime) art.prime();
    return room;
  }

  R.RoomScene = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
