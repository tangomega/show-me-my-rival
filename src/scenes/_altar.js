// SHOW ME MY RIVAL - the seventh fight on screen (SEVENTH.md). Not a scene: duel.js hands duel 7 over to this file as it
// hands duels 1 to 6 to _trials.js. Rules live in R.Altar and R.Run, movement in R.Stage, art in R.Art.arena7.
// Fairness: the seal is a local of turn(). Input can only fill S.choice. Everything drawn comes from R.Altar's PUBLIC
// readers (wheel, known, mind, betOn, tolls) or from a result that is already resolved.
(function (R) {
  'use strict';

  var MOVES = ['S', 'G', 'F'], MCOL = { S: 19, G: 28, F: 30, B: 16 }, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT', B: 'BLEEDING' };
  var BEATS = { S: 'F', F: 'G', G: 'S' }, BEATS_BY = { S: 'G', G: 'F', F: 'S' };
  var BX = { S: 4, G: 62, F: 120 };
  var C = { align: 'center', shadow: 1 }, C2 = { align: 'center' }, CB = { align: 'center', shadow: 1, scale: 2 }, RT = { align: 'right' };
  var MINI = { S: 'mini_S', G: 'mini_G', F: 'mini_F', B: 'st_bleed' };

  // The finishers and the endings, as they stand over the buttons.
  var CHOICE = { S: 'CUT DEEP', G: 'BREATHE', F: 'UNBALANCE', end: { S: ['END', 'IT'], G: ['LOWER', 'THE BLADE'], F: ['TAKE', 'THE MASK'] } };

  function hex(i) { return R.Pal.hex[i]; }
  function has(evs, t) { for (var i = 0; evs && i < evs.length; i++) if (evs[i].t === t) return evs[i]; return null; }
  function sumBy(evs, side, by, not) {
    for (var i = 0, n = 0; i < evs.length; i++) if (evs[i].t === 'dmg' && evs[i].side === side && (by ? by.indexOf(evs[i].by) >= 0 : not.indexOf(evs[i].by) < 0)) n += evs[i].n;
    return n;
  }

  function create(K) {
    var E = R.Engine, G = R.Game, A = R.Altar, S = K.S, L = K.L, run = G.run, AU = R.Audio;
    var st = R.Stage.create({ sfx: function (n, p) { sfx(n, p); }, getArena: function () { AR.y = L.arenaY; AR.h = L.arenaH; return AR; }, getFloorY: function () { return L.floorY; } });
    var six = R.Six7.create({ S: S, st: st, run: run });      // movement 8: the bodies and their comings and goings (_six7.js)
    var AR = { y: 0, h: 0 }, P = st.p, V = st.r, room = { st: st, id: 'altar' };
    var hold = false, card = null, shown = null, know = null, mind = null, wheel = null, bet = null, ended = false, odds = {}, law = null, lawC = 10, lawT = 0, roll = 0, stripT = 1;
    var sixv = null, bars = { p: 0, r: 0, fp: 0, fr: 0 }, choosing = null, fly = null, over = null, cut = null, title = null, name = null, lit = 0, boltT = 3, boltN = 0, lates = 0, brokeT = 0;
    var seen = (G.meta.altar && G.meta.altar.seen) || 0;

    function sfx(n, q) { if (AU) AU.sfx(n, q); }
    function ui(k, v) { var u = (R.Text.ui || {})['seventh_' + k] || ''; if (v) for (var q in v) u = u.replace('{' + q + '}', v[q]); return u; }
    function line(k, v) { return K.taunt('seventh_' + k, v) || null; }
    function act() { return S.duel.altar.act; }
    function place(n) { return n === 8 ? 1 : n; }                // the six are fought in the altar's place
    function opts() {
      var D = S.form;
      return { who: D.who, mask: D.mask || (D.who === 'rival' ? S.rvOpts[0].mask : null), swap: !!D.swap && S.duel.phase === 1, souls: Math.min(66, (G.meta.memory && G.meta.memory.deaths) || 0), k: 0, held: S.duel.altar.stolen, flash: 0 };
    }
    function read() {                          // the public state of the rules, once per change
      var d = S.duel, a = d.altar, i = wheel ? wheel.i : -1, t = act(), no6;
      wheel = A.wheel(d); if (!a.six) sixv = null; know = A.known(d); bet = a.bet ? A.betOn(d) : null;
      if (wheel && i >= 0 && i !== wheel.i) { i = (wheel.i - i + 6) % 6; roll = (i > 3 ? i - 6 : i) * 11; }
      st.opts.held = a.stolen; sixv = A.six(d);
      bars.p = a.poise.p / a.max.p; bars.r = a.poise.r / a.max.r;
      if (AU && AU.stake && a.bet) AU.stake(a.bet.stake);
      // the rule of this place, in one line
      i = law; law = null; lawC = 10;
      if (a.six) { no6 = A.six(d).no; law = d.over ? null : no6 ? ui('six_law', { move: WORD[no6] }) : ui('six_law_B'); lawC = no6 ? MCOL[no6] : 9; }
      else if (know.n) { law = ui('law_' + know.law); lawC = 21; }
      else if (a.toll !== null) { law = a.toll === 0 ? 'NO STANCE. ALL HITS x2' : a.toll === 1 ? 'NEXT: BLIND, x2. CLASH WAITS' : 'BELL IN ' + a.toll + '. A CLASH HOLDS IT'; lawC = a.toll === 0 ? 22 : a.toll === 1 ? 19 : 25; }
      else if (a.bet) { law = bet ? 'IT BETS ' + a.bet.stake + ' YOU REPEAT ' + WORD[bet] : 'NO BET THIS TURN'; lawC = a.bet.stake === 3 ? 19 : 22; }
      else if (t === 7 || a.rule === 7) { law = a.late ? 'YOUR LAST ' + WORD[a.late] + ' HITS TOO' : null; lawC = 28; }
      else if (a.stolen) { law = 'IT HOLDS ' + WORD[a.stolen] + ': IT CANNOT ' + WORD[BEATS_BY[a.stolen]]; lawC = 19; }
      else if (t === 3 && a.last) { law = 'IT TAKES ' + WORD[a.last] + (a.grab > 1 ? ' IN ' + a.grab + ' TURNS' : ' NEXT TURN'); lawC = 19; }
      else if (a.law && a.rest < 9) { law = a.rest > 1 ? 'THREE BLOWS AT ONCE IN ' + a.rest + ' TURNS' : 'NEXT TURN: THREE BLOWS AT ONCE'; lawC = 21; }
      if (law !== i) lawT = 0.3;
    }
    // What each button would do now if it wins and if it loses. Played on copies by the real rules, with nothing of the seal.
    function sim(m, r) {
      var c = R.Combat.clone(S.duel), e, q = { p: 0, r: 0, over: null, poise: false }, i;
      c.intel = null; c.pendingEvents = [];
      e = R.Combat.resolve(c, m, r);
      for (i = 0; i < e.events.length; i++) if (e.events[i].t === 'dmg') q[e.events[i].side] += e.events[i].n;
      q.over = c.over; q.poise = e.finish === 'poise';
      return q;
    }
    function reckon(legalR) {
      var a = S.duel.altar, i, m, o, w, l, was = odds, c;
      odds = {};
      for (i = 0; i < 3; i++) {
        m = MOVES[i]; if (!S.legal[m]) continue;
        o = odds[m] = { hit: null, risk: 'SAFE', dead: false, tag: null, col: 21, t: 0.25 };
        w = legalR.indexOf(BEATS[m]) >= 0 ? sim(m, BEATS[m]) : null;
        l = legalR.indexOf(BEATS_BY[m]) >= 0 ? sim(m, BEATS_BY[m]) : null;
        if (w) o.hit = 'HIT ' + w.r;
        else { c = legalR.indexOf(m) >= 0 ? sim(m, m) : null; o.hit = 'NO HIT'; if (c && c.r) { o.tag = 'CLASH ' + c.r; o.col = 9; } }
        if (l) { o.risk = '\u2665-' + l.p; o.dead = l.over === 'r'; }
        o.c = !w ? 9 : 21;
        if (a.six && w) {
          o.hit = w.r ? 'FELL ' + w.r : 'NO HIT'; o.c = w.r ? 21 : 8;
          if (A.six(S.duel).no === m && !w.r) { o.tag = ui('six_tag'); o.col = 8; }
          else if (w.r > 1) { o.tag = w.poise ? 'BREAKS ' + w.r : 'TAKES TWO'; o.col = 23; o.hot = true; }
          else if (w.over === 'p') { o.tag = 'ENDS IT'; o.col = 23; o.hot = true; }
        }
        else if (w && w.over === 'p') { o.tag = w.poise ? 'BREAKS IT' : 'ENDS IT'; o.col = 23; o.hot = true; }
        else if (w && !w.r) { o.tag = 'BLOCKED'; o.col = o.c = 8; }
        else if (a.burn === m) { o.tag = 'BURNS +' + A.TUNE.BURN; o.col = 22; }
        else if (bet === m) { o.tag = 'BET ' + a.bet.stake; o.col = 19; }
        else if (wheel && wheel.top === m) { o.tag = 'HALVED'; o.col = 8; o.c = 8; }
        else if (wheel && wheel.fresh.indexOf(m) >= 0) { o.tag = 'UNSEEN +' + A.TUNE.UNLEARNED; }
        if (was[m] && was[m].hit === o.hit && was[m].tag === o.tag) o.t = 0;
      }
    }
    function heat() {
      var d = S.duel, x = 0.3 + (d.phase - 1) * 0.12 + (1 - d.r.hp / d.r.maxHp) * 0.25 + d.tension * 0.06 + (d.p.hp * 3 <= d.p.maxHp ? 0.15 : 0) + (d.altar.str ? 0.12 : 0);
      if (AU && AU.intensity) AU.intensity(Math.min(1, x));
    }
    function at(a) { return st.screenX(a); }
    function num(side, text, col, big, up, stay) { var a = side === 'p' ? P : V, f = K.floatText(text, at(a), st.headY(a) - (up || 0), col, big); f.a = stay ? null : a; }
    var row = 0, torn = S.duel.altar.stolen;     // torn: the button that is out of the panel right now
    function word(text, col, big) { K.floatText(text, 90, L.arenaY + (sixv ? 42 : 34) + (row % 3) * 13, col, big); row++; }

    // A fight that opens in the middle: everything where it stands.
    st.setAct(place(act()), opts());
    P.x = P.px = 58; V.x = V.px = 122; st.setWheel(S.duel.altar.wheel); if (S.duel.altar.six) six.restore(S.duel.altar.six);
    read(); bars.fp = bars.p; bars.fr = bars.r;
    room.music = S.form.music;
    if (AU && AU.tollCount && S.duel.altar.toll !== null) AU.tollCount(S.duel.altar.toll, 0);

    // ---------------------------------------------------------------- cards
    // A new rule is told while the player already holds the turn: one card a turn, never a wait.
    var due = [];
    function cards(ids) {
      for (var i = 0; ids && i < ids.length; i++) if ((R.Text.rules || {})[ids[i]] && due.indexOf(ids[i]) < 0) due.push(ids[i]);
    }
    function deal() {
      if (!due.length) return;
      var id = due.shift(), c = R.Text.rules[id], a = S.duel.altar;
      if (id === 'returns' && a.rule) c = { name: ui('act_' + a.rule) + ' RETURNS', line: R.Text.rules[a.rule === 2 ? 'law_' + run.law : a.rule === 5 ? 'toll' : a.rule === 6 ? 'wager' : 'late'].line };
      card = { name: c.name, lines: R.Font.wrap(c.line, 144), t: 0 }; S.banner = null; sfx('boon', { vol: 0.5 });
    }

    // ---------------------------------------------------------------- how it begins
    room.intro = function* () {
      var w = S.duel.altar.wheel, n = { S: 0, G: 0, F: 0, B: 0 }, i, top = 'S', rec = R.Forge.of(run), mem = run.memory7, t = null;
      st.setWheel(null); wheel = null; law = null;
      if (AU) AU.music(S.form.music, 1.4);
      name = { t: 0, a: 'DUEL 7', b: String(R.Text.forge && rec.key ? R.Text.forge.name(rec.key) : 'THE ALTAR').toUpperCase() };
      if (S.duel.altar.six) {                  // nobody is waiting for you here
        name.b = ui('act_8'); t = mem ? line('mem_' + mem) : null;
        yield* st.quick(six.intro(S.duel.altar.six, function () { K.say(t || line('m8'), true); }));
        read(); stripT = 0; cards(S.form.cards); return;
      }
      yield* st.quick(st.enter(1));
      if (mem) t = line('mem_' + mem); if (!t) t = line('intro_1');
      if (t) yield* K.sayWait(t, 0.4);
      if (w) {                                 // the six ways you killed him
        for (i = 0; i < 6; i++) n[w.spokes[i]]++;
        for (i in n) if (n[i] > n[top]) top = i;
        K.say(line(n[top] >= 4 && top !== 'B' ? 'arm_' + top : n.S === 2 && n.G === 2 && n.F === 2 ? 'arm_even' : 'arm'), true);
        yield* st.quick(st.arm(w.spokes));
        st.setWheel(w);
      }
      read(); stripT = 0;
      cards(S.form.cards);
    };
    // Resumed: the cards of this movement the player has not been dealt yet, and on its first turn the line it opens with.
    room.manner = function* () {
      var n = S.duel.p.moves.length;
      cards((S.form.cards || []).slice(n));
      if (!n) K.say(opener());
      yield 0.01;
    };
    function opener() { var a = S.duel.altar; return a.act === 1 ? line('intro_1') : a.act === 4 && a.rule ? line('returns_' + a.rule) : line('m' + a.act); }

    // ---------------------------------------------------------------- one turn
    room.turn = function* () {
      var duel = S.duel, brain = G.brain, a = duel.altar, pend = run.pending, evs, e, i;
      var resume = !!(pend && pend.turn === duel.turn && pend.n === duel.n && pend.phase === duel.phase), beat = a.str ? a.str.i : 0;
      S.resolving = false; S.noSkip = true;

      if (!resume) {
        evs = R.Combat.beginTurn(duel);
        yield* opening(evs || []);
        K.syncHp();
        if (duel.over) { ended = true; return; }
        cards(R.Run.tell(run, duel, null));
      }
      read(); K.mood(); heat();
      if (!duel.intel) duel.intel = {};
      var ctx = R.Combat.ctx(duel), legalP = K.setLegal(), legalR = R.Combat.legal(duel, 'r'), cfg = K.cfgOf(duel), sealed;

      // The Rival commits. Nothing below this line can change it.
      if (resume) sealed = pend.sealed;
      else {
        if (R.Save.stale || R.Save.check()) { G.reboot(); yield function () { return false; }; }
        sealed = A.seal(duel, brain, { ctx: ctx, payoff: R.Combat.payoff(duel), legalR: legalR, legalP: legalP, exploit: cfg.exploit, honestyBase: cfg.honesty, rng: G.rng });
        run.pending = { sealed: sealed, turn: duel.turn, n: duel.n, phase: duel.phase, called: null };
        if (!G.save() && R.Save.stale) { G.reboot(); yield function () { return false; }; }
      }
      read(); beat = know.n ? know.i : 0; mind = A.mind(duel, sealed);
      var fresh = know.n && beat === 0;
      S.called = null; S.calledText = ''; S.rSigil = 'sealed'; S.rSigilT = 0; S.pSigil = 'gone'; S.glass = null; S.stamp = null; S.order = null;
      if (!beat) sfx('seal');
      if (fresh) { sfx('string'); word(ui('law_' + know.law).split('. ')[0].replace(/\.$/, ''), 21); K.say(line('string')); }

      // What it shows
      shown = null;
      yield* (a.six ? six : st).tell(sealed.shown ? sealed.tell : null, { beat: beat });
      shown = { tell: sealed.shown ? sealed.tell : null };
      S.tell = shown.tell; S.noStance = !shown.tell;
      var info = R.Combat.info(duel);
      S.infoLine = mind ? 'IT EXPECTS ' + WORD[sealed.top] : null;
      if (info && !mind) {
        if (info.coinTurn1 && duel.turn === 1 && shown.tell) S.stamp = sealed.honest;
        if (info.ledger) S.infoLine = 'IT EXPECTS ' + WORD[sealed.top] + (sealed.confidence > 0.66 ? ' !!!' : sealed.confidence > 0.33 ? ' !!' : ' !');
        else if (info.tally) S.infoLine = 'HONESTY ~' + (Math.round(brain.honesty(cfg.honesty) * 10) * 10) + '%';
      }

      // The player's window: time all but stops, and waits.
      S.reveal = function (kind) {
        if (kind === 'glimpse') S.glass = sealed.move; else if (kind === 'honesty') S.stamp = sealed.honest;
        if (run.pending) run.pending['seen_' + kind] = true;
      };
      if (resume && pend.seen_glimpse) S.glass = sealed.move;
      if (resume && pend.seen_honesty) S.stamp = sealed.honest;
      S.choice = null; S.coin = false; S.idleT = 0; S.fast = false; E.timeScale = 1; S.only = null; S.glow = null;
      S.hint = hint(duel); S.glow = a.burn && S.legal[a.burn] ? a.burn : null;
      reckon(legalR);
      hold = true; st.breathe(true); if (AU && AU.breath) AU.breath(true);
      deal();
      S.input = true;
      yield function () { return S.choice !== null; };
      S.input = false; card = null; S.glow = null; S.reveal = null; S.hint = null; hold = false; st.breathe(false); if (AU && AU.breath) AU.breath(false);
      if (S.bub && !S.bub.sticky) S.bub = null;
      var pm = S.choice;
      S.pSigil = 'sealed'; S.pSigilT = 0; S.shownP = pm; S.shownR = sealed.move;
      sfx('select'); E.buzz(8);

      // The rules, all at once. Everything after this is presentation.
      duel.intel.honest = sealed.honest; duel.intel.pred = sealed.pred; duel.intel.coin = S.coin;
      var was = { stolen: a.stolen, burn: a.burn, beat: know.n ? beat : null, stake: a.bet ? a.bet.stake : 0, wheel: wheel, hpR: duel.r.hp }, res = R.Combat.resolve(duel, pm, sealed.move);
      brain.observe(ctx, sealed.shown ? sealed.tell : null, pm, sealed.move, legalP);
      R.Run.record(run, G.meta, res, sealed);
      var told = R.Run.tell(run, duel, res);
      run.pending = null;
      if (!G.save() && R.Save.stale) { G.reboot(); yield function () { return false; }; }

      S.resolving = true;
      yield* present(res, was, sealed);
      S.infoLine = null; S.stamp = null; S.glass = null; S.tell = null; S.rSigil = 'gone'; S.pSigil = 'gone';
      if (S.cool > 0) S.cool--;
      e = duel.over ? null : comment(res, sealed, pm, was);
      if (e) K.say(e); else S.silent++;
      if (!duel.over) cards(told);
      K.mood();
    };
    function hint(d) {
      if (d.p.status.guardBroken > 0) return 'GUARD BROKEN';
      if (know.n && know.i === 2) return ui('heavy');
      return d.tension >= 3 ? 'DEATHBLOW' : null;
    }

    // Bleed, heals and the thief's hand at the start of a turn.
    function* opening(evs) {
      for (var i = 0; i < evs.length; i++) {
        var e = evs[i], a = e.side === 'p' ? P : V;
        if (e.t === 'bleed') { K.hurt(e.side, e.n || 1); num(e.side, '-' + (e.n || 1), 19); a.white = 40; st.kit.blood(a.x, -24, 5, -Math.PI / 2); sfx('hit', { pitch: 0.6 }); yield 0.16; }
        else if (e.t === 'steal') yield* theft(e.move);
        else side(e);
      }
    }
    function side(e) {
      if (e.t === 'heal') { num(e.side, '+' + (e.n || 1), 28, false, 8); st.kit.burst('heal', (e.side === 'p' ? P : V).x, -20, 6, -Math.PI / 2, 2); sfx('heal'); }
      else if (e.t === 'saved') { num(e.side, 'NOT YET', 23, false, 16); E.flash(23, 0.2); sfx('bell'); }
    }
    // The button itself leaves the panel, and hangs in his hand.
    function* theft(m) {
      st.kit.reset(); st.kit.dark(0.5); st.kit.play(V, 'tell_F', 0.16); sfx('steal'); E.buzz([20, 30, 80]);
      fly = { m: m, t: 0, dur: 0.42, back: false }; torn = m; st.kit.shake(3); K.setLegal();
      yield 0.42; fly = null; read(); st.kit.dark(0); sfx('wheel_arm'); st.kit.ring(V.x, -30, 46, 1, 0.3, MCOL[m], 4); E.flash(MCOL[m], 0.08);
      K.say(line('steal_' + m)); yield 0.34;
    }
    function* giveBack(m, burn) {
      fly = { m: m, t: 0, dur: 0.3, back: true }; sfx('give_back'); if (!burn) word(ui('returned'), 21); read(); yield 0.3; fly = null; torn = null; E.shake(3, 0.2); E.flash(MCOL[m], 0.1);
      if (burn) { sfx('ember', { pitch: 0.7 }); word(ui('burning', { move: WORD[m] }), 22, true); }
      K.setLegal(); yield 0.12;
    }

    // ---------------------------------------------------------------- the exchange
    function* present(res, was, sealed) {
      var ev = res.events, i, e, lateKill = res.late && res.over === 'p' && was.hpR - sumBy(ev, 'r', null, ['late', 'wrench']) > 0, r = res, fin = !!res.over && !lateKill && res.finish !== 'poise', fast = was.beat !== null && !res.over;
      S.rSigil = 'crack'; S.pSigil = 'crack'; S.rSigilT = 0; S.pSigilT = 0; row = 0; sfx('crack');
      mind = null;
      if (AU && AU.tension) AU.tension(res.tensionAfter);
      if (res.tensionBefore >= 3 || fin || res.doubled) { sfx('draw'); E.buzz(12); yield 0.2; } else yield fast ? 0.05 : 0.09;
      shown = null; S.rSigil = 'open'; S.pSigil = 'open'; S.shownR = res.rm; S.shownP = res.pm;
      if (was.burn === res.pm) { st.kit.burst('ember', P.x, -24, 12, -Math.PI / 2, 3, 1.6); P.trail = 0.5; }
      if (res.over && !fin) { r = {}; for (e in res) r[e] = res[e]; r.over = null; }
      var own = res.six ? six.options(res) : {};
      yield* st.exchange(r, {
        pm: res.pm, rm: res.rm, beat: was.beat, last: !own.next && (was.beat === null || was.beat === 2), next: was.beat !== null && was.beat < 2 && !res.over ? 'x' : own.next || null, force: own.force,
        heavy: res.heavy || res.tensionBefore >= 2 || res.doubled || res.unlearned || res.burned, fatal: fin && res.over === 'p' && S.duel.phase === 4 || res.over === 'r', hit: hitter(res, was)
      });
      if (was.beat !== null && was.beat < 2) S.rSigil = S.pSigil = 'gone';
      for (i = 0; i < ev.length; i++) side(ev[i]);
      if (res.six) { if (!res.over) S.rSigil = S.pSigil = 'gone'; if (res.six.broke) word(ui('six_break'), 23, true); if (res.six.cut) word(ui('six_gone'), 19); yield* six.after(res); }
      if (res.late) yield* reflection(res);
      if ((e = has(ev, 'return'))) yield* giveBack(e.move, !!has(ev, 'burn'));
      if (!(res.over === 'r') && (e = has(ev, 'turn'))) {
        if (has(ev, 'learn')) { word(ui('learned', { move: WORD[res.pm] }), 31); sfx('mind', { pitch: 0.6 }); st.setWheel({ spokes: S.duel.altar.wheel.spokes, i: was.wheel.i }); st.kit.ring(V.x, -40, 60, 1, 0.35, MCOL[res.pm], 4); if (!res.over) yield 0.16; }
        if (!res.over) yield* st.turnWheel(e.i, {}); else st.setWheel(S.duel.altar.wheel);
      }
      if (has(ev, 'hold_poise')) word(ui('hold_poise'), 9);
      if (res.stagger && !res.over) { word(ui('posture_p'), 19); brokeT = 0.6; E.buzz([30, 40, 80]); yield* st.quick(st.stagger('p')); }
      if (res.finish === 'poise') { word(ui('posture_r'), 23); E.buzz([40, 40, 120]); yield* st.quick(st.posture('r')); }
      S.beat = -1; read(); K.syncHp(); K.setLegal(); heat();
      if (!res.over && (e = has(ev, 'toll'))) yield* tolling(e);
      if (!res.over && S.duel.altar.bet) yield* betting(was);
      ended = !!S.duel.over;
      yield fast ? 0.01 : 0.06;
    }
    function hitter(res, was) {
      return function () {
        var ev = res.events, w = res.winner, ls = w === 'p' ? 'r' : 'p', n, e;
        if (has(ev, 'string_end') && !res.over) sfx('string', { pitch: 1.2, vol: 0.6 });
        if (!w) {
          if (has(ev, 'rupture')) { n = sumBy(ev, 'p', ['rupture']); K.hurt('p', n); if (n) num('p', '-' + n, 19); n = sumBy(ev, 'r', ['rupture']); K.hurt('r', n); if (n) num('r', '-' + n, 19); word('RUPTURE', 23, true); E.buzz([20, 40, 20]); }
          else if (res.tensionAfter > res.tensionBefore) { S.pipPop = 0.3; sfx('bell', { pitch: [1, 1.1225, 1.4983, 1.7818][res.tensionAfter] || 1.7818, vol: 0.5 }); if (res.tensionAfter >= 3 && res.tensionBefore < 3) word('DEATHBLOW', 21, true); }
          if ((n = sumBy(ev, 'p', ['clash']))) { K.hurt('p', n); num('p', '-' + n, 19); }
          if ((n = sumBy(ev, 'r', ['wrench']))) { K.hurt('r', n); num('r', '-' + n, 19); }
          strain(res); return;
        }
        n = sumBy(ev, ls, null, ['late', 'stagger', 'posture']); K.hurt(ls, n);
        if (res.six) { six.hit(res); if (sixv) for (e = 0; e < res.six.felled; e++) sixv.past[sixv.i++] = 'f'; }
        if (res.six && ls === 'r') { if (res.six.none) { num('r', ui('six_none'), 8, true, 0, true); sfx('resist'); } else if (n) num('r', n > 1 ? ui('six_two') : ui('six_one'), n > 1 ? 23 : 21, n > 1, 0, true); else num('r', '0', 8); }
        else num(ls, n > 0 ? '-' + n : '0', n > 0 ? 19 : 8, n >= 4 || res.doubled);
        n = sumBy(ev, w, null, ['late', 'stagger']); if (n) { K.hurt(w, n); num(w, '-' + n, 19); }
        if (ls === 'p') E.buzz(res.guardBreak ? [20, 40, 20] : 30);
        if (res.guardBreak && !res.stagger) num(ls, 'GUARD BROKEN', 28, false, 12);
        // why it hurt that much: one reason, the biggest
        if (res.resisted) { sfx('resist'); st.kit.ring(V.x, -30, 40, 1, 0.24, 9, 5); }
        if (res.unlearned) sfx('unlearned');
        if (res.burned) { sfx('unlearned', { pitch: 1.2 }); st.kit.burst('ember', V.x, -26, 20, -Math.PI / 2, 4, 2); }
        if (res.bet && res.bet.won) sfx(res.bet.won === 'p' ? 'bet_win' : 'bet_lose');
        if (res.doubled) word(ui('double'), 22, true);
        else if (res.burned) word('IT BURNS +' + A.TUNE.BURN, 22, true);
        else if (res.bet && res.bet.won) word((res.bet.won === 'p' ? 'YOU TAKE THE STAKE +' : 'IT TAKES THE STAKE +') + res.bet.stake, res.bet.won === 'p' ? 21 : 19);
        else if ((e = has(ev, 'edge'))) word('ITS BEST BLOW +' + e.n, 19);
        else if (res.unlearned) word('NEVER LEARNED +' + A.TUNE.UNLEARNED, 21);
        else if (res.resisted) word(WORD[res.pm] + ' HALVED', 8);
        else if (has(ev, 'overkill') && !res.six) word('OVERKILL', 23, true);
        if (S.duel.tension === 0 && res.tensionBefore > 0) S.pipPop = 0.3;
        strain(res);
      };
    }
    function strain(res) {                     // the bars move on the blow, not after it
      var a = S.duel.altar;
      bars.r = res.finish === 'poise' ? 1 : a.poise.r / a.max.r; bars.p = res.stagger ? 1 : a.poise.p / a.max.p;
      if (res.poiseR >= 3 || res.finish === 'poise') sfx('clank', { pitch: 1.5, vol: 0.5 });
    }
    function* reflection(res) {
      var won = res.late.result === 'W', lost = res.late.result === 'L', n = sumBy(res.events, won ? 'r' : 'p', ['late']);
      lates++; E.timeScale = lates > 2 && !res.over ? 1.7 : 1.15;
      yield* st.late(res.late.move, won ? 'win' : lost ? 'lose' : 'x', function () { sfx('late'); if (won || lost) { K.hurt(won ? 'r' : 'p', n); num(won ? 'r' : 'p', n ? '-' + n : '0', won ? 28 : 19); } });
      E.timeScale = 1;
    }
    function* tolling(e) {
      if (e.held) { word(ui('toll_held'), 25); if (S.cool <= 0 && G.crng.chance(0.5)) { K.say(line('hold')); S.cool = 1; } return; }
      if (AU && AU.tollCount) AU.tollCount(e.n, e.n === 0 ? 0.58 : 0);
      if (e.n > 0) sfx('tick_low');
      if (e.n > 0 && G.crng.chance(0.7)) K.say(line('toll_' + e.n));
      if (e.n === 0) { E.buzz([60, 40, 160]); yield* st.quick(st.toll(0)); word(ui('toll_0'), 19, true); } else yield* st.toll(e.n);
    }
    function* betting(was) {
      var b = S.duel.altar.bet;
      if (!b.on || b.stake <= was.stake) { if (b.stake < was.stake) sfx('tick_low'); return; }
      if (S.cool <= 0) { K.say(line('bet_up') || line('bet_' + b.on)); S.cool = 1; }
      yield* st.bet(b.on, b.stake);
    }
    function comment(res, sealed, pm, was) {
      var t = null, ev = res.events, a = S.duel.altar, i;
      if (!S.lowSaid.r && S.duel.r.hp * 3 <= S.duel.r.maxHp) S.lowSaid.r = true;
      if (res.stagger) return line('balance_p');
      if (res.six) { i = res.six; if (i.none) return line('six_none'); if (i.to > i.from && G.crng.chance(0.6)) return line('six_in'); }
      if (has(ev, 'learn')) return line('learn') || line('unlearned');
      if (has(ev, 'return')) return line('return');
      if (res.burned) return line('burned');
      if (S.cool > 0 || S.bub) return null;
      S.cool = 2;
      if (res.doubled) return line(res.winner === 'p' ? 'toll_miss' : res.winner === 'r' ? 'toll_hit' : 'hold');
      if (res.late && res.late.result !== 'C' && G.crng.chance(0.5)) return line(res.late.result === 'W' ? 'late_win' : 'late_lose');
      if (res.bet && res.bet.won) return line(res.bet.won === 'r' ? 'bet_won' : 'bet_lost');
      if (res.resisted && G.crng.chance(0.7)) return line('resist_' + pm) && G.crng.chance(0.5) ? line('resist_' + pm) : line('resist');
      if (was.beat !== null && !sealed.honest && sealed.shown && res.winner === 'r') return line('lie_hit');
      if (was.beat === 2 && res.winner === 'p') return line('string_clean');
      if (a.open && res.winner && G.crng.chance(0.4)) return line(res.winner === 'r' ? 'mind_right' : 'mind_wrong');
      if (has(ev, 'turn') && G.crng.chance(0.35)) return line('turn');
      S.cool = 0;
      if (a.act === 4) return null;
      t = K.reaction(res, sealed, pm, null); S.forceLine = false;
      return t;
    }

    // ---------------------------------------------------------------- one movement ends, the next begins
    function* choose(kind, open) {
      var m = null;
      choosing = { kind: kind, open: open, t: 0, heal: kind === 'fin' ? healed() : 0 };
      S.legal.S = open.S; S.legal.G = open.G; S.legal.F = open.F;
      S.bub = null; S.choice = null; S.only = null; S.hint = null; S.infoLine = null; S.press = null;
      hold = true; st.breathe(true); if (AU && AU.breath) AU.breath(true);
      S.input = true;
      yield function () { return S.choice !== null; };
      S.input = false; hold = false; st.breathe(false); if (AU && AU.breath) AU.breath(false);
      m = S.choice; choosing = null; sfx('draw', { sec: 1.6 }); E.buzz(30);
      return m;
    }
    function healed() { var d = S.duel, T = A.TUNE; return Math.min(d.p.maxHp - d.p.hp, T.BREATH + (R.Run.PHASE2_HEAL || 0)); }

    room.next = function* () {
      var old = S.duel, nextD, m, duel, i, base, D, hpWas = old.p.hp, sting;
      E.timeScale = 1; S.noSkip = true; S.resolving = false; S.rSigil = 'gone'; S.pSigil = 'gone'; S.tell = null; shown = null; mind = null; ended = true;
      if (AU) { AU.heartbeat(0); if (AU.intensity) AU.intensity(0.15); }
      st.kit.reset(); st.kit.face(P); st.kit.face(V); st.kit.play(V, 'kneel', 0.2);
      m = yield* choose('fin', A.finishers(G.meta, old));

      // The rules first: a page closed during any of what follows opens on the next movement.
      m = A.finish(old, m);
      R.Run.endDuel(run, G.meta, 'p', null);
      duel = R.Run.nextPhase(run, { finish: m });
      G.save();
      nextD = R.Run.cfg(run, duel);
      sting = nextD.change === 'cut';
      if (AU) AU.music(null, sting ? 1.6 : 0.5);
      S.hp.r = 0; S.lag.r = Math.min(S.lag.r, 1);
      yield* st.quick(st.finisher(m, place(old.altar.act), sting));
      if (duel.p.hp > hpWas) { S.hp.p = duel.p.hp; S.lag.p = duel.p.hp; K.hpText(); num('p', '+' + (duel.p.hp - hpWas), 28, true); sfx('heal'); st.kit.burst('heal', P.x, -20, 14, -Math.PI / 2, 3); }
      if (sting) yield* falseEnding(hpWas);
      else if (nextD.change === 'mirror') yield* falseTitle();
      else { K.say(line('fin_' + m)); yield 0.3; S.bub = null; }

      if (old.altar.six) { if (sting) six.bare(st.opts.swap ? 'player' : 'rival', S.rvOpts[0].mask); else yield* gathering(duel, true); }
      S.duel = duel; K.setForm(duel); torn = null;
      if (AU) AU.music(S.form.music, 0.25);
      if (AU && AU.tollCount && duel.altar.toll !== null) AU.tollCount(duel.altar.toll, 0);
      bars.p = duel.altar.poise.p / duel.altar.max.p; bars.r = 0; bars.fr = 0;
      name = { t: -0.4, a: null, b: ui('act_' + act()) };
      K.setLegal(); read();
      if (old.altar.six && !sting) six.end();
      yield* st.quick(st.transition(place(old.altar.act), act(), opts()));
      if (old.altar.six && sting) yield* gathering(duel, false);
      st.setWheel(duel.altar.wheel);
      if (duel.altar.stolen) yield* theft(duel.altar.stolen);
      base = duel.r.hp; S.hp.p = duel.p.hp; S.lag.p = duel.p.hp; S.lowSaid.r = false;
      for (i = 1; i <= base; i++) { S.hp.r = i; S.lag.r = i; K.hpText(); if (i & 1) sfx('tick', { pitch: 0.8 + i * 0.05 }); yield 0.03; }
      K.syncHp(); read(); heat();
      read(); ended = false; stripT = 0;
      D = duel.altar.stolen ? null : opener();
      if (D) K.say(D, true);
      i = due; due = []; cards(S.form.cards); cards(i);       // what is new here comes before what is still untold
      S.noSkip = false;
    };

    // The last of the six is down, and the man himself comes in for his blades (after the false ending: when he has cut it).
    function* gathering(duel, last) {
      K.say(line('arm')); if (AU && last) AU.music('altar1', 0.4);
      yield* st.quick(six.gather(duel.altar.wheel.spokes, st.opts.swap ? 'player' : 'rival', S.rvOpts[0].mask, last)); S.bub = null;
    }
    function hush() { for (var i = 0; i < S.floats.length; i++) S.floats[i].life = 0; }
    // The victory screen. It is no copy: the real scene, with this run's Rival, until he cuts it.
    function* falseEnding(hp) {
      var s = run.stats, again = seen > 1, until, W = R.Scenes.victory, keep = G.last, rec = R.Forge.of(run), c;
      st.kit.play(V, 'death'); sfx('final_blow'); yield 0.7; st.kit.play(P, 'victory'); S.bub = null;
      yield* K.sayWait(line('false_1'), again ? 0.2 : 0.8); S.bub = null;
      hush(); over = { t: 0, real: false }; S.tapped = false; until = S.clock + (again ? 0.5 : 1.4);
      yield function () { return S.clock >= until || S.tapped; };
      G.last = { won: true, rec: rec, hp: hp, turns: s.turns || 0, score: G.brain.runScore() || 0, unlocks: [], made: { first: !G.meta.forge.made[rec.key] } };
      W.enter(); G.last = keep; over.real = true;
      until = S.clock + (again ? 5 : 11);
      yield function () { if (S.tapped) W.down(-1, -1); return W.peek().done && (S.tapped || S.clock >= until); };
      yield 0.3;
      if (AU) AU.music(null, 0.05);
      over.stop = true; sfx('screen_cut'); E.buzz([60, 30, 160]); yield 0.24;     // it stops moving
      c = document.createElement('canvas'); c.width = 180; c.height = E.H; W.draw(c.getContext('2d')); W.exit();
      cut = { t: 0, page: c }; E.hitStop(0.06); E.shake(5, 0.4); E.flash(23, 0.08);
      yield 0.5; over = null; cut = null;
      K.say(line(again ? 'false_again' : 'false_cut'), true);
    }
    // The first screen of the game: the real one again, dead buttons and all. Until it blinks.
    function* falseTitle() {
      var T = R.Scenes.title, until;
      S.bub = null; E.flash(1, 0.3); st.kit.black(1); yield 0.35; hush(); T.enter(); title = { t: 0, look: false }; st.kit.black(0); sfx('title_false');
      S.tapped = false; until = S.clock + (seen > 2 ? 1.8 : 3.4);
      yield function () { return S.clock >= until || S.tapped; };
      S.tapped = false; title.look = true; if (AU) AU.music(null, 0.02); sfx('eye'); yield 0.75;
      K.say(line('false_title'), true); yield 0.5; S.bub = null; yield 0.05; title = null; T.exit();
    }

    // ---------------------------------------------------------------- the end of it
    room.outro = function* (winner) {
      var m, t;
      S.resolving = false; S.input = false; S.rSigil = 'gone'; S.pSigil = 'gone'; shown = null; mind = null; ended = true; E.timeScale = 1; S.noSkip = true; card = null;
      if (AU) AU.heartbeat(0);
      if (winner === 'p') {
        st.kit.reset(); st.kit.face(P); st.kit.face(V); if (V.clip !== 'death') st.kit.play(V, 'kneel', 0.3);
        if (AU && AU.intensity) AU.intensity(0.1);
        yield 0.5;
        m = yield* choose('end', { S: true, G: true, F: true });
        m = A.finish(S.duel, m); G.save();
        if (AU && AU.resolve) AU.resolve();
        S.hp.r = 0; S.lag.r = 0; K.hpText();
        yield* st.quick(st.end(m));
        t = line('end_' + m); if (t) yield* K.sayWait(t, 1.4);
        yield 0.4;
        G.duelOver('p');
      } else {
        if (AU) AU.music(null, 1.2);
        E.buzz(200); if (act() === 8) six.close();
        yield* st.quick(st.defeat());
        t = line('death_' + act()); if (t) yield* K.sayWait(t, 0.8);
        S.dying = 0.001; yield 0.8;
        G.duelOver('r');
      }
    };

    // ---------------------------------------------------------------- input
    room.pick = function () { return false; };
    room.skips = function () { return !!(title || over); };          // his screens: any tap or key moves them on
    room.deny = function (id) { var kind = (R.Boons.byId[id].active || {}).kind; return !!choosing || (kind === 'honesty' && !S.tell); };
    room.tail = function () { return Math.max(14, Math.min(166, Math.round(at(V)))); };
    room.place = function () { return 0; };
    room.choosing = function () { return choosing ? choosing.kind : null; };

    // ---------------------------------------------------------------- frame
    room.update = function (dt) {
      var i, d = S.duel, k;
      lit += dt; if (brokeT > 0) brokeT -= dt; if (lawT > 0) lawT -= dt; if (card) card.t += dt;
      stripT = Math.min(1, stripT + dt * 5); roll *= Math.max(0, 1 - dt * 12); if (Math.abs(roll) < 0.5) roll = 0;
      if (S.input) for (i in odds) if (odds[i].t > 0) odds[i].t -= dt;
      if (over && over.real && !over.stop) R.Scenes.victory.update(dt); if (title && !title.look) R.Scenes.title.update(dt);
      if (st.long && S.tapped) { S.tapped = false; st.skip = true; }
      for (i = 0; i < S.floats.length; i++) if (S.floats[i].life > 0 && S.floats[i].a) S.floats[i].x = at(S.floats[i].a);
      bars.fp += (bars.p - bars.fp) * Math.min(1, dt * 6); bars.fr += (bars.r - bars.fr) * Math.min(1, dt * 6);
      if (fly) fly.t += dt; if (over && !over.stop) over.t += dt; if (cut) cut.t += dt; if (title) title.t += dt; if (choosing) choosing.t += dt;
      if (name) { name.t += dt; if (name.t > 2.4) name = null; }
      if (!st.long && st.act === place(act())) {      // the place gives way as he does
        k = 1 - Math.max(0, S.hp.r) / d.r.maxHp; if (S.hp.r > 0 && k > st.opts.k) st.opts.k += Math.min(dt * 0.6, k - st.opts.k);
        if (st.act === 2) { boltT -= dt; if (boltT <= 0) { boltN = boltN ? boltN - 1 : 2; boltT = boltN ? 0.08 : 4 + (Math.sin(lit * 13) + 1) * 3; st.opts.flash = boltN & 1 ? 1 : 0.5; if (boltN === 2 && !hold) sfx('thunder', { vol: 0.4 }); } else st.opts.flash = Math.max(0, st.opts.flash - dt * 6); }
      }
      st.update(hold ? dt * st.BREATH : dt);
    };
    function plate(g, text, x, y, col) {
      var w = (R.Font.width(text) >> 1) + 3;
      x = Math.max(w, Math.min(180 - w, x));
      g.fillStyle = hex(1); g.fillRect(x - w, y - 2, w * 2, 10); R.Font.draw(g, text, x, y, col, C2);
    }
    // The wheel, one row: what it halves now, and the blades to come. The ticks stand where each of your moves would
    // turn it to; a finger on a button lights that place.
    function mark(g, x, y, ok) {               // a blow already played: its stance was true (tick) or a lie (cross)
      g.fillStyle = hex(1); g.fillRect(x, y, 11, 9); g.fillStyle = hex(ok ? 28 : 19);
      for (var i = 0; i < 5; i++) { if (ok) g.fillRect(x + 2 + i, y + (i < 2 ? 4 + i : 7 - i), 2, 2); else { g.fillRect(x + 2 + i, y + 2 + i, 2, 1); g.fillRect(x + 6 - i, y + 2 + i, 2, 1); } }
    }
    function strips(g) {
      var q, y = L.arenaY - Math.round((1 - stripT) * 22), i, j, x, m, n, a = S.duel.altar, to = S.press && S.legal[S.press] && wheel ? (wheel.next[S.press] - wheel.i + 6) % 6 : -1;
      if (wheel) {
        g.fillStyle = hex(1); g.fillRect(0, y, 180, 14);
        g.save(); g.beginPath(); g.rect(2, y, 70, 14); g.clip();
        for (j = -2; j < 8; j++) {
          i = (j + 6) % 6; x = 4 + j * 11 + Math.round(roll); m = wheel.spokes[(wheel.i + i) % 6];
          if (x < -10 || (j > 5 && !roll) || j < 0 && !roll) continue;
          g.fillStyle = hex(j === to ? 23 : 3); g.fillRect(x, y + 1, 10, 10); g.fillStyle = hex(2); g.fillRect(x + 1, y + 2, 8, 8);
          R.Art.sprite(g, MINI[m], x + (m === 'B' ? 1 : 2), y + (m === 'B' ? 2 : 3));
        }
        g.restore();
        g.fillStyle = hex(roll ? 23 : 21); g.fillRect(3, y, 12, 1); g.fillRect(3, y + 11, 12, 1); g.fillRect(3, y, 1, 12); g.fillRect(14, y, 1, 12);
        for (n in wheel.next) { j = (wheel.next[n] - wheel.i + 6) % 6; g.fillStyle = hex(MCOL[n]); g.fillRect(6 + j * 11, y + 12, 6, 1); }
        R.Font.draw(g, wheel.top === 'B' ? 'NO STRAIN, NO BLEED' : WORD[wheel.top] + ' HALVED', 176, y + 3, wheel.top === 'B' ? 9 : MCOL[wheel.top], RT);
        y += 14;
      }
      if (a.six && sixv) {                     // six of them, each under the blow that ended it. Framed: the one that stands there
        q = sixv; g.fillStyle = hex(1); g.fillRect(0, y, 180, 14);
        for (i = 0; i < 6; i++) {
          x = 4 + i * 13; m = q.blows[i]; n = q.past[i];
          g.fillStyle = hex(n ? 2 : 3); g.fillRect(x, y + 1, 10, 10); if (!n) { g.fillStyle = hex(2); g.fillRect(x + 1, y + 2, 8, 8); }
          if (n) { g.fillStyle = hex(n === 'c' ? 19 : 5); for (j = 0; j < 6; j++) { g.fillRect(x + 2 + j, y + 3 + j, 1, 1); if (n === 'f') g.fillRect(x + 7 - j, y + 3 + j, 1, 1); } continue; }
          R.Art.sprite(g, MINI[m], x + (m === 'B' ? 1 : 2), y + (m === 'B' ? 2 : 3));
          if (i === q.i) { g.fillStyle = hex(21); g.fillRect(x - 1, y, 12, 1); g.fillRect(x - 1, y + 11, 12, 1); g.fillRect(x - 1, y, 1, 12); g.fillRect(x + 10, y, 1, 12); }
        }
        if (q.i < 6) R.Font.draw(g, six.look(q.i).name, 176, y + 3, six.look(q.i).rim, RT);
        y += 14;
      }
      if (law) {
        g.fillStyle = hex(1); g.fillRect(0, y, 180, 10); x = a.toll !== null ? 98 : 90;
        R.Font.draw(g, law, x, y + 1, lawT > 0 ? 23 : a.toll === 0 && Math.floor(S.clock * 3) & 1 ? 19 : lawC, C2);
        if (a.toll !== null) for (i = 0; i < 3; i++) { g.fillStyle = hex(i < 3 - a.toll ? 19 : 5); g.fillRect(3 + i * 5, y + 3, 4, 4); }
        y += 10;
      }
      g.fillStyle = hex(4); g.fillRect(0, y, 180, 1);
      return y;
    }

    room.draw = function (g) {
      var x, y, i, q, m, top, bob = Math.floor(S.clock * 1.7) & 1;
      if (title) { drawTitle(g); return; }
      if (cut) { g.fillStyle = hex(1); g.fillRect(0, 0, 180, E.H); } else if (!over || !over.real) st.draw(g);
      if (over) { drawOver(g); return; }
      top = ended ? L.arenaY : strips(g);
      if (card) top = drawCard(g, top + 3);
      x = at(V); y = Math.max(top + 14, st.headY(V) - 14);
      if (S.input && shown && !choosing) {
        if (know.n) {                          // three blows, sealed together
          q = Math.max(4, Math.min(118, x - 31));
          for (i = 0; i < 3; i++) {
            m = i < know.i ? know.past[i].move : know.tells[i];
            if (i === know.i) { g.fillStyle = hex(21); g.fillRect(q + i * 20 - 1, y - 5, 18, 18); g.fillStyle = hex(1); g.fillRect(q + i * 20, y - 4, 16, 16); }
            R.Art.sigil(g, q + i * 20, y - 4, m ? 'open' : 'sealed', m, 'r');
            if (i < know.i && know.past[i].honest !== null) mark(g, q + i * 20 + 3, y + 13, know.past[i].honest);
          }
          plate(g, know.sure ? 'SO: ' + WORD[know.sure] : shown.tell ? 'STANCE: ' + WORD[shown.tell] : 'NO STANCE', q + 28, y + 24, know.sure ? 21 : shown.tell ? MCOL[shown.tell] : 8);
        } else plate(g, shown.tell ? 'STANCE: ' + WORD[shown.tell] : 'NO STANCE', x, y, shown.tell ? MCOL[shown.tell] : 19);
        if (know.bow) plate(g, 'IT BOWS. THIS ONE IS TRUE', 90, top + 4, 28);
        if (S.glass) R.Art.sigil(g, Math.min(162, x + 14), y + 34, 'open', S.glass, 'r');
        if (S.stamp !== null) plate(g, S.stamp ? 'TRUE' : 'FALSE', x, y + 12, S.stamp ? 28 : 19);
      } else if (S.pSigil !== 'gone' && !ended && !S.input) {
        if (S.rSigil !== 'gone' && !V.hidden) R.Art.sigil(g, x - 8, y - 2 + bob, S.rSigil, S.shownR, 'r');
        if (!P.hidden) R.Art.sigil(g, at(P) - 8, Math.max(top + 4, st.headY(P) - 18) + bob, S.pSigil, S.shownP, 'p');
      }
      if (name && name.t > 0 && !S.input && (name.t < 2 || Math.floor(name.t * 20) & 1)) {
        if (name.a) R.Font.draw(g, name.a, 90, L.arenaY + 34, 10, CB);
        R.Font.draw(g, name.b, 90, L.arenaY + (name.a ? 54 : 40), name.a ? 21 : 10, R.Font.width(name.b, 2) < 172 && !name.a ? CB : C);
      }
    };
    function drawCard(g, y) {                  // a new rule: under the strip it is about, never on it
      var i, h = card.lines.length * 9 + 21;
      y += Math.max(0, 9 - Math.floor(card.t * 60));
      R.UI.panel(g, 12, y, 156, h, 'card'); R.Font.draw(g, card.name, 90, y + 5, 31, C2);
      for (i = 0; i < card.lines.length; i++) R.Font.draw(g, card.lines[i], 90, y + 15 + i * 9, 10, C2);
      return y + h - 6;
    }
    // Posture: from the middle outwards, under each health bar (duel.js calls this inside its HUD).
    room.hud = function (g, y) {
      var i, w, c, x, v, n;
      for (i = 0; i < 2; i++) {
        x = i ? 104 : 4; v = i ? bars.fr : bars.fp; n = Math.round(35 * Math.min(1, i ? bars.r : bars.p)); w = Math.round(35 * Math.min(1, v)); c = v > 0.99 || (!i && brokeT > 0) ? 23 : v > 0.7 ? (Math.floor(S.clock * 5) & 1 ? 22 : 19) : 21;
        g.fillStyle = hex(1); g.fillRect(x, y, 72, 4); g.fillStyle = hex(4); g.fillRect(x + 1, y + 1, 70, 2);
        if (n > w) { g.fillStyle = hex(23); g.fillRect(x + 36 - n, y, n * 2, 4); }       // what this blow just added
        g.fillStyle = hex(c); g.fillRect(x + 36 - w, y + 1, w * 2, 2); g.fillStyle = hex(9); g.fillRect(x + 35, y, 2, 4);
      }
      for (n = S.duel.phase, i = 0; i < n; i++) { g.fillStyle = hex(i < n - 1 ? 18 : 23); g.fillRect(106 + i * 6, y + 6, 4, 4); }       // only the ones you have seen
    };
    // On and around the three buttons: what each would do here, the hole he left, what he thinks of you.
    room.over = function (g) {
      var i, m, x, a = S.duel.altar, t, w, h, y = L.btnY, o;
      if (choosing) { drawChoice(g); return; }
      if (S.input && mind) for (i = 0; i < 3; i++) {
        m = MOVES[i]; if (!S.legal[m]) continue;
        o = mind[m] >= mind.S && mind[m] >= mind.G && mind[m] >= mind.F; w = Math.round(54 * mind[m]);
        g.fillStyle = hex(1); g.fillRect(BX[m], y - 10, 56, 5); g.fillStyle = hex(o ? 19 : 6); g.fillRect(BX[m] + 1, y - 9, w, 3);
        if (o) eye(g, BX[m] + Math.min(47, w), y - 12);
      }
      for (i = 0; i < 3; i++) {
        m = MOVES[i]; x = BX[m];
        if (torn === m) hole(g, x, y, m);
        else if (S.input && S.legal[m] && (o = odds[m])) readout(g, x, y, o, a.burn === m, S.press === m);
      }
      if (fly) {
        t = Math.min(1, fly.t / fly.dur); if (fly.back) t = 1 - t; t = t * t; x = BX[fly.m] + (at(V) - 28 - BX[fly.m]) * t; h = y + (st.headY(V) - 10 - y) * t - Math.sin(t * Math.PI) * 26;
        g.save(); g.translate(Math.round(x + 28), Math.round(h + 20)); g.scale(1 - t * 0.6, 1 - t * 0.6); g.rotate(t * 0.9);
        g.fillStyle = hex(1); g.fillRect(-29, -21, 58, 42); g.fillStyle = hex(MCOL[fly.m]); g.fillRect(-28, -20, 56, 40); g.fillStyle = hex(3); g.fillRect(-26, -18, 52, 36); R.Font.draw(g, WORD[fly.m], 0, -3, 10, C2); g.restore();
      }
    };
    // Foot of a button: what it hits for if it wins, what you lose if it does not. Over its top edge: why that is unusual.
    function readout(g, x, y, o, burn, press) {
      var h = L.btnH, i, k, w, f = Math.floor(S.clock * 12), pop = o.t > 0, by = y + h - 12;
      if (burn) {                              // it is on fire
        for (i = 0; i < 14; i++) { k = 3 + ((i * 7 + f) % 6); g.fillStyle = hex(20); g.fillRect(x + i * 4, y - k, 3, k); g.fillStyle = hex(22); g.fillRect(x + i * 4 + 1, y - (k >> 1), 1, k >> 1); }
        g.fillStyle = hex(f & 2 ? 22 : 20); g.fillRect(x, y, 56, 2); g.fillRect(x, y + h - 2, 56, 2); g.fillRect(x, y, 2, h); g.fillRect(x + 54, y, 2, h);
      }
      g.fillStyle = hex(1); g.fillRect(x + 4, by, 48, 9);
      R.Font.draw(g, o.hit, x + 6, by + 1 - (pop ? 1 : 0), pop ? 23 : burn ? 22 : o.c);
      if (o.dead) skull(g, x + 43, by + 1, Math.floor(S.clock * 4) & 1 ? 23 : 19); else R.Font.draw(g, o.risk, x + 51, by + 1, o.risk === 'SAFE' ? 28 : 19, RT);
      if (o.tag) {
        w = (R.Font.width(o.tag) >> 1) + 3; k = y - 5 - (pop ? 2 : 0) + (press ? 1 : 0); i = o.hot && f & 4;
        g.fillStyle = hex(i ? 19 : o.col); g.fillRect(x + 27 - w, k, w * 2 + 1, 10); g.fillStyle = hex(1); g.fillRect(x + 28 - w, k + 1, w * 2 - 1, 8);
        R.Font.draw(g, o.tag, x + 28, k + 1, i ? 19 : o.col, C2);
      }
    }
    function skull(g, x, y, c) {
      g.fillStyle = hex(c); g.fillRect(x + 1, y, 5, 5); g.fillRect(x, y + 1, 7, 3); g.fillRect(x + 1, y + 5, 1, 2); g.fillRect(x + 3, y + 5, 1, 2); g.fillRect(x + 5, y + 5, 1, 2);
      g.fillStyle = hex(1); g.fillRect(x + 1, y + 2, 2, 1); g.fillRect(x + 4, y + 2, 2, 1);
    }
    function eye(g, x, y) {
      g.fillStyle = hex(1); g.fillRect(x, y, 9, 9); g.fillStyle = hex(23); g.fillRect(x + 2, y + 2, 5, 5); g.fillRect(x + 1, y + 3, 7, 3); g.fillStyle = hex(19); g.fillRect(x + 3 + (Math.floor(S.clock * 0.8) & 1), y + 3, 2, 3);
    }
    function hole(g, x, y, m) {
      var i, h = L.btnH;
      g.fillStyle = hex(1); g.fillRect(x - 1, y - 1, 58, h + 2);
      g.fillStyle = hex(3); for (i = 0; i < 14; i++) { g.fillRect(x + i * 4, y - 1, 3, 1 + (i * 5) % 4); g.fillRect(x + i * 4, y + h - (i * 3) % 4, 3, 1 + (i * 3) % 4); }
      g.fillStyle = hex(5); g.fillRect(x + 12, y, 1, 9 + (Math.floor(S.clock * 2) & 1)); g.fillRect(x + 41, y, 1, 14 - (Math.floor(S.clock * 1.5) & 1));
      if (!fly) { R.Font.draw(g, 'TAKEN', x + 28, y + (h >> 1) - 12, 19, C2); R.Font.draw(g, 'WIN OR', x + 28, y + (h >> 1) + 2, 9, C2); R.Font.draw(g, 'CLASH', x + 28, y + (h >> 1) + 11, 9, C2); }
    }
    function drawChoice(g) {
      var i, m, y = L.bandY, end = choosing.kind === 'end', open, l, j, d = S.duel, T = A.TUNE, miss = d.p.maxHp - d.p.hp, c;
      g.fillStyle = hex(1); g.fillRect(0, y + 1, 180, L.btnY - y - 1);
      R.Font.draw(g, end ? 'HOW DOES IT END?' : ui('choose'), 90, y + 4, Math.floor(S.clock * 2) & 1 ? 23 : 21, C);
      for (i = 0; i < 3; i++) {
        m = MOVES[i]; open = choosing.open[m]; c = BX[m] + 28; j = Math.max(0, 6 - Math.floor(choosing.t * 30) + i * 3); if (choosing.t > 0.6) j = 0;
        if (i) { g.fillStyle = hex(5); g.fillRect(BX[m] - 2, y + 17, 1, 36); }
        if (end) { l = CHOICE.end[m]; R.Font.draw(g, l[0], c, y + 22 + j, MCOL[m], C2); R.Font.draw(g, l[1], c, y + 32 + j, MCOL[m], C2); continue; }
        if (!open) { R.Font.draw(g, 'USED', c, y + 24, 6, C2); R.Font.draw(g, 'LAST TIME', c, y + 34, 6, C2); continue; }
        R.Font.draw(g, CHOICE[m], c, y + 17 + j, MCOL[m], C2);
        l = m === 'G' ? choosing.heal : Math.min(miss, T.BREATH);
        if (l || m === 'G') R.Font.draw(g, l ? 'YOU \u2665+' + l : 'BLOCK 1', c, y + 29 + j, m === 'G' ? 28 : 9, C2);
        l = m === 'S' ? 'IT \u2665-' + T.CUT_HP : m === 'F' ? 'IT STRAIN+' + T.CUT_POISE : d.altar.poise.p ? 'STRAIN 0' : null;
        if (l) R.Font.draw(g, l, c, y + 39 + j, m === 'G' ? 28 : 21, C2);
      }
    }
    // The false ending: a black page, the real victory screen, and the two pieces of it.
    function drawOver(g) {
      var t, k, H = E.H, i, m, W = R.Scenes.victory;
      if (!cut) {
        if (over.real) { W.draw(g); return; }
        g.globalAlpha = Math.min(1, Math.ceil(over.t * 12) / 4); g.fillStyle = hex(1); g.fillRect(0, 0, 180, H); g.globalAlpha = 1;
        if (over.t > 0.3) R.Font.draw(g, ui('over'), 90, (H >> 1) - 20, 21, CB);
        return;
      }
      t = Math.min(1, cut.t / 0.5); k = Math.round(t * t * (H * 0.75)); m = Math.round(t * t * 60);
      for (i = 0; i < 2; i++) {                // along one clean diagonal
        g.save(); g.beginPath();
        if (!i) { g.moveTo(0 - m, 0 - k); g.lineTo(180 - m, 0 - k); g.lineTo(180 - m, H * 0.36 - k); g.lineTo(0 - m, H * 0.62 - k); } else { g.moveTo(180 + m, H * 0.36 + k); g.lineTo(180 + m, H + k); g.lineTo(0 + m, H + k); g.lineTo(0 + m, H * 0.62 + k); }
        g.closePath(); g.clip(); g.drawImage(cut.page, i ? m : -m, i ? k : -k); g.restore();
      }
      if (cut.t < 0.12) { g.strokeStyle = hex(23); g.lineWidth = 3; g.beginPath(); g.moveTo(-4, H * 0.625); g.lineTo(184, H * 0.355); g.stroke(); }
    }
    function drawTitle(g) {
      var B = R.SceneKit.layout(), y = B.top + Math.round(B.h * 0.56) - 33, k = Math.floor(S.clock * 30) & 1;
      R.Scenes.title.draw(g);
      if (title.look) { g.fillStyle = hex(23); g.fillRect(76, y, 9, 3); g.fillRect(95, y, 9, 3); g.fillStyle = hex(19); g.fillRect(79 + k, y, 3, 3); g.fillRect(98 + k, y, 3, 3); }
    }
    // True while the whole screen is his: duel.js draws no HUD then.
    room.takes = function () { return !!(title || over); };
    return room;
  }

  R.AltarScene = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
