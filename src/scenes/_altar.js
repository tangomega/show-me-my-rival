// SHOW ME MY RIVAL - the seventh fight on screen (SEVENTH.md). Not a scene: duel.js hands duel 7 over to this file as it
// hands duels 1 to 6 to _trials.js. Rules live in R.Altar and R.Run, movement in R.Stage, art in R.Art.arena7.
// Fairness: the seal is a local of turn(). Input can only fill S.choice. Everything drawn comes from R.Altar's PUBLIC
// readers (wheel, known, mind, betOn, tolls) or from a result that is already resolved.
(function (R) {
  'use strict';

  var MOVES = ['S', 'G', 'F'], MCOL = { S: 19, G: 28, F: 30, B: 16 }, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT', B: 'BLEEDING' };
  var BEATS = { S: 'F', F: 'G', G: 'S' };
  var BX = { S: 4, G: 62, F: 120 };
  var C = { align: 'center', shadow: 1 }, C2 = { align: 'center' }, CB = { align: 'center', shadow: 1, scale: 2 }, RT = { align: 'right' };

  function hex(i) { return R.Pal.hex[i]; }
  function has(evs, t) { for (var i = 0; evs && i < evs.length; i++) if (evs[i].t === t) return evs[i]; return null; }
  function sumBy(evs, side, by, not) {
    for (var i = 0, n = 0; i < evs.length; i++) if (evs[i].t === 'dmg' && evs[i].side === side && (by ? by.indexOf(evs[i].by) >= 0 : not.indexOf(evs[i].by) < 0)) n += evs[i].n;
    return n;
  }

  function create(K) {
    var E = R.Engine, G = R.Game, A = R.Altar, S = K.S, L = K.L, run = G.run, AU = R.Audio;
    var st = R.Stage.create({ sfx: function (n, p) { sfx(n, p); }, getArena: function () { AR.y = L.arenaY; AR.h = L.arenaH; return AR; }, getFloorY: function () { return L.floorY; } });
    var AR = { y: 0, h: 0 }, P = st.p, V = st.r, room = { st: st, id: 'altar' };
    var hold = false, card = null, shown = null, know = null, mind = null, wheel = null, bet = null, late = null, ended = false, quiet = false;
    var bars = { p: 0, r: 0, fp: 0, fr: 0 }, choosing = null, fly = null, over = null, cut = null, title = null, name = null, lit = 0, boltT = 3, boltN = 0, tolled = 0, lates = 0, brokeT = 0, tagT = 0, darkIn = 0;
    var seen = (G.meta.altar && G.meta.altar.seen) || 0;

    function sfx(n, q) { if (AU) AU.sfx(n, q); }
    function ui(k, v) { var u = (R.Text.ui || {})['seventh_' + k] || ''; if (v) for (var q in v) u = u.replace('{' + q + '}', v[q]); return u; }
    function line(k, v) { return K.taunt('seventh_' + k, v) || null; }
    function act() { return S.duel.altar.act; }
    function opts() {
      var D = S.form;
      return { who: D.who, mask: D.mask || (D.who === 'rival' ? S.rvOpts[0].mask : null), swap: !!D.swap && S.duel.phase === 1, souls: Math.min(66, (G.meta.memory && G.meta.memory.deaths) || 0), k: 0, held: S.duel.altar.stolen, flash: 0 };
    }
    function read() {                          // the public state of the rules, once per change
      var d = S.duel, a = d.altar;
      wheel = A.wheel(d); know = A.known(d); bet = a.bet ? A.betOn(d) : null; late = a.late;
      st.opts.held = a.stolen;
      bars.p = a.poise.p / a.max.p; bars.r = a.poise.r / a.max.r;
      if (AU && AU.stake && a.bet) AU.stake(a.bet.stake);
    }
    function heat() {
      var d = S.duel, x = 0.3 + (d.phase - 1) * 0.12 + (1 - d.r.hp / d.r.maxHp) * 0.25 + d.tension * 0.06 + (d.p.hp * 3 <= d.p.maxHp ? 0.15 : 0) + (d.altar.str ? 0.12 : 0);
      if (AU && AU.intensity) AU.intensity(Math.min(1, x));
    }
    function at(a) { return st.screenX(a); }
    function num(side, text, col, big, up) { var a = side === 'p' ? P : V, f = K.floatText(text, at(a), st.headY(a) - (up || 0), col, big); f.a = a; }
    var row = 0;
    function word(text, col, big) { K.floatText(text, 90, L.arenaY + 34 + (row % 3) * 13, col, big); row++; }

    // A fight that opens in the middle: everything where it stands.
    st.setAct(act(), opts());
    P.x = P.px = 58; V.x = V.px = 122; st.setWheel(S.duel.altar.wheel);
    read(); bars.fp = bars.p; bars.fr = bars.r;
    room.music = S.form.music;
    if (AU && AU.tollCount && S.duel.altar.toll !== null) AU.tollCount(S.duel.altar.toll, 0);

    // ---------------------------------------------------------------- cards
    function* cards(ids, sec) {
      var T = R.Text.rules || {}, i, until;
      for (i = 0; ids && i < ids.length; i++) {
        if (!T[ids[i]]) continue;
        card = { name: T[ids[i]].name, lines: R.Font.wrap(T[ids[i]].line, 144) }; S.banner = null; sfx('boon'); S.tapped = false;
        until = S.clock + (sec || (seen > 3 ? 1.8 : 5));
        yield function () { return S.clock >= until || S.tapped; };
      }
      card = null; S.tapped = false;
    }

    // ---------------------------------------------------------------- how it begins
    room.intro = function* () {
      var w = S.duel.altar.wheel, n = { S: 0, G: 0, F: 0, B: 0 }, i, top = 'S', rec = R.Forge.of(run), mem = run.memory7, t = null;
      st.setWheel(null);
      if (AU) AU.music(S.form.music, 1.4);
      name = { t: 0, a: 'DUEL 7', b: String(R.Text.forge && rec.key ? R.Text.forge.name(rec.key) : 'THE ALTAR').toUpperCase() };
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
      read();
      yield* cards(S.form.cards);
    };
    room.manner = function* () { yield 0.01; };       // resumed: nothing to say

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
        yield* cards(R.Run.tell(run, duel, null), 5);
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
      know = A.known(duel); beat = know.n ? know.i : 0; mind = A.mind(duel, sealed);
      var fresh = know.n && beat === 0;
      S.called = null; S.calledText = ''; S.rSigil = 'sealed'; S.rSigilT = 0; S.pSigil = 'gone'; S.glass = null; S.stamp = null; S.order = null;
      if (!beat) sfx('seal');
      if (fresh) { sfx('string'); word(ui('law_' + know.law).split('. ')[0].replace(/\.$/, ''), 21); K.say(line('string')); }

      // What it shows
      shown = null;
      yield* st.tell(sealed.shown ? sealed.tell : null, { beat: beat });
      shown = { tell: sealed.shown ? sealed.tell : null };
      S.tell = shown.tell; S.noStance = !shown.tell;
      var info = R.Combat.info(duel);
      S.infoLine = null;
      if (info) {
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
      S.hint = hint(duel);
      hold = true; st.breathe(true); if (AU && AU.breath) AU.breath(true);
      S.input = true;
      yield function () { return S.choice !== null; };
      S.input = false; S.reveal = null; S.hint = null; hold = false; st.breathe(false); if (AU && AU.breath) AU.breath(false);
      if (S.bub && !S.bub.sticky) S.bub = null;
      var pm = S.choice;
      S.pSigil = 'sealed'; S.pSigilT = 0; S.shownP = pm; S.shownR = sealed.move;
      sfx('select'); E.buzz(8);

      // The rules, all at once. Everything after this is presentation.
      duel.intel.honest = sealed.honest; duel.intel.pred = sealed.pred; duel.intel.coin = S.coin;
      var was = { stolen: a.stolen, burn: a.burn, beat: know.n ? beat : null, stake: a.bet ? a.bet.stake : 0, wheel: wheel, hpR: duel.r.hp }, res = R.Combat.resolve(duel, pm, sealed.move);
      brain.observe(ctx, sealed.shown ? sealed.tell : null, pm, sealed.move, legalP);
      R.Run.record(run, G.meta, res, sealed);
      var due = R.Run.tell(run, duel, res);
      run.pending = null;
      if (!G.save() && R.Save.stale) { G.reboot(); yield function () { return false; }; }

      S.resolving = true;
      yield* present(res, was, sealed);
      S.infoLine = null; S.stamp = null; S.glass = null; S.tell = null; S.rSigil = 'gone'; S.pSigil = 'gone';
      if (S.cool > 0) S.cool--;
      e = duel.over ? null : comment(res, sealed, pm, was);
      if (e) K.say(e); else S.silent++;
      if (!duel.over) yield* cards(due, 6);
      K.mood();
    };
    function hint(d) {
      var a = d.altar;
      if (d.p.status.guardBroken > 0) return 'GUARD BROKEN';
      if (A.tolls(d)) return 'NO STANCE. ALL x2';
      if (know.n && know.i === 2) return ui('heavy');
      if (d.tension >= 3) return 'DEATHBLOW';
      return a.open ? ui('reads') : null;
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
      else if (e.t === 'boon' && e.id) K.lane(e.id, e.side, e.by);
      else if (e.t === 'saved') { num(e.side, 'NOT YET', 23, false, 16); E.flash(23, 0.2); sfx('bell'); }
    }
    // The button itself leaves the panel, and hangs in his hand.
    function* theft(m) {
      st.kit.reset(); st.kit.dark(0.5); st.kit.play(V, 'tell_F', 0.16); sfx('steal'); E.buzz([20, 30, 80]);
      fly = { m: m, t: 0, dur: 0.42, back: false }; st.kit.shake(3); K.setLegal();
      yield 0.42; fly = null; read(); st.kit.dark(0); sfx('lock'); st.kit.ring(V.x, -30, 46, 1, 0.3, MCOL[m], 4); E.flash(MCOL[m], 0.08);
      word(ui('holds', { move: WORD[m] }), 19); K.say(line('steal_' + m)); yield 0.34;
    }
    function* giveBack(m, burn) {
      fly = { m: m, t: 0, dur: 0.3, back: true }; sfx('give_back'); word(ui('returned'), 21); read(); yield 0.3; fly = null; E.shake(3, 0.2); E.flash(MCOL[m], 0.1);
      if (burn) { sfx('ember', { pitch: 0.7 }); word(ui('burning', { move: WORD[m] }), 22); tagT = 0; }
      K.setLegal(); yield 0.12;
    }

    // ---------------------------------------------------------------- the exchange
    function* present(res, was, sealed) {
      var ev = res.events, i, e, lateKill = res.late && res.over === 'p' && was.hpR - sumBy(ev, 'r', null, ['late', 'wrench']) > 0, r = res, fin = !!res.over && !lateKill && res.finish !== 'poise', fast = was.beat !== null && !res.over;
      S.rSigil = 'crack'; S.pSigil = 'crack'; S.rSigilT = 0; S.pSigilT = 0; row = 0; sfx('crack');
      mind = null;
      if (res.tensionBefore >= 3 || fin || res.doubled) { sfx('deathblow'); E.buzz(12); yield 0.2; } else yield fast ? 0.05 : 0.09;
      shown = null; S.rSigil = 'open'; S.pSigil = 'open'; S.shownR = res.rm; S.shownP = res.pm;
      if (was.burn === res.pm) { st.kit.burst('ember', P.x, -24, 12, -Math.PI / 2, 3, 1.6); P.trail = 0.5; }
      if (res.over && !fin) { r = {}; for (e in res) r[e] = res[e]; r.over = null; }
      yield* st.exchange(r, {
        pm: res.pm, rm: res.rm, beat: was.beat, last: was.beat === null || was.beat === 2, next: was.beat !== null && was.beat < 2 && !res.over ? 'x' : null,
        heavy: res.heavy || res.tensionBefore >= 2 || res.doubled || res.unlearned || res.burned, fatal: fin && res.over === 'p' && S.duel.phase === 4 || res.over === 'r', hit: hitter(res, was)
      });
      if (was.beat !== null && was.beat < 2) S.rSigil = S.pSigil = 'gone';
      for (i = 0; i < ev.length; i++) side(ev[i]);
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
          else if (res.tensionAfter > res.tensionBefore) { S.pipPop = 0.3; sfx('bell', { pitch: 1 + 0.18 * res.tensionAfter }); if (res.tensionAfter >= 3 && res.tensionBefore < 3) word('DEATHBLOW', 21, true); }
          if ((n = sumBy(ev, 'p', ['clash']))) { K.hurt('p', n); num('p', '-' + n, 19); }
          if ((n = sumBy(ev, 'r', ['wrench']))) { K.hurt('r', n); num('r', '-' + n, 19); }
          strain(res); return;
        }
        n = sumBy(ev, ls, null, ['late', 'stagger']); K.hurt(ls, n);
        num(ls, n > 0 ? '-' + n : '0', n > 0 ? 19 : 8, n >= 4 || res.doubled);
        n = sumBy(ev, w, null, ['late', 'stagger']); if (n) { K.hurt(w, n); num(w, '-' + n, 19); }
        if (ls === 'p') E.buzz(res.guardBreak ? [20, 40, 20] : 30);
        if (res.guardBreak && !res.stagger) num(ls, 'GUARD BROKEN', 28, false, 12);
        if (res.resisted) { sfx('resist'); word(WORD[res.pm] + ' HALVED', 8); st.kit.ring(V.x, -30, 40, 1, 0.24, 9, 5); }
        if (res.unlearned) { sfx('unlearned'); word('NEVER LEARNED +1', 21); }
        if (res.burned) { sfx('unlearned', { pitch: 1.2 }); word('IT BURNS +2', 22, true); st.kit.burst('ember', V.x, -26, 20, -Math.PI / 2, 4, 2); }
        if ((e = has(ev, 'edge'))) word('ITS BEST BLOW +' + e.n, 19);
        if (res.doubled) word(ui('double'), 22, true);
        if (res.bet && res.bet.won) { sfx(res.bet.won === 'p' ? 'bet_win' : 'bet_lose'); word((res.bet.won === 'p' ? 'YOU TAKE THE STAKE +' : 'IT TAKES THE STAKE +') + res.bet.stake, res.bet.won === 'p' ? 21 : 19); }
        if (has(ev, 'overkill')) word('OVERKILL', 23, true);
        if (S.duel.tension === 0 && res.tensionBefore > 0) S.pipPop = 0.3;
        strain(res);
      };
    }
    function strain(res) {                     // the bars move on the blow, not after it
      var a = S.duel.altar;
      bars.r = res.finish === 'poise' ? 1 : a.poise.r / a.max.r; bars.p = res.stagger ? 1 : a.poise.p / a.max.p;
      if (res.poiseR >= 3 || res.finish === 'poise') sfx('parry', { vol: 0.8 });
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
      tolled++;
    }
    function* betting(was) {
      var b = S.duel.altar.bet;
      if (!b.on || b.stake <= was.stake) { if (b.stake < was.stake) sfx('tick_low'); return; }
      sfx('bet'); if (S.cool <= 0) { K.say(line('bet_up') || line('bet_' + b.on)); S.cool = 1; }
      yield* st.bet(b.on, b.stake);
    }
    function comment(res, sealed, pm, was) {
      var t = null, ev = res.events, a = S.duel.altar;
      if (!S.lowSaid.r && S.duel.r.hp * 3 <= S.duel.r.maxHp) S.lowSaid.r = true;
      if (res.stagger) return line('balance_p');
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
      m = S.choice; choosing = null; sfx('deathblow'); E.buzz(30);
      return m;
    }
    function healed() { var d = S.duel, T = A.TUNE; return Math.min(d.p.maxHp - d.p.hp, T.BREATH + (R.Run.PHASE2_HEAL || 0)); }

    room.next = function* () {
      var old = S.duel, k = old.phase, nextD, m, duel, i, base, D, hpWas = old.p.hp, sting;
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
      yield* st.quick(st.finisher(m, old.altar.act, sting));
      if (m === 'G' && duel.p.hp > hpWas) { S.hp.p = duel.p.hp; S.lag.p = duel.p.hp; K.hpText(); num('p', '+' + (duel.p.hp - hpWas), 28, true); sfx('heal'); st.kit.burst('heal', P.x, -20, 14, -Math.PI / 2, 3); }
      if (sting) yield* falseEnding(old);
      else if (nextD.change === 'mirror') yield* falseTitle();
      else { K.say(line('fin_' + m)); yield 0.3; S.bub = null; }

      S.duel = duel; K.setForm(duel); ended = false; quiet = duel.phase === 4;
      if (AU) AU.music(S.form.music, 0.25);
      if (AU && AU.tollCount && duel.altar.toll !== null) AU.tollCount(duel.altar.toll, 0);
      bars.p = duel.altar.poise.p / duel.altar.max.p; bars.r = 0; bars.fr = 0;
      name = { t: -0.4, a: null, b: ui('act_' + act()) };
      K.setLegal(); read();
      yield* st.quick(st.transition(old.altar.act, act(), opts()));
      st.setWheel(duel.altar.wheel); cut = null; title = null;
      if (duel.altar.stolen) yield* theft(duel.altar.stolen);
      base = duel.r.hp; S.hp.p = duel.p.hp; S.lag.p = duel.p.hp; S.lowSaid.r = false;
      for (i = 1; i <= base; i++) { S.hp.r = i; S.lag.r = i; K.hpText(); if (i & 1) sfx('tick', { pitch: 0.8 + i * 0.05 }); yield 0.03; }
      K.syncHp(); read(); heat();
      D = act() === 4 && duel.altar.rule ? line('returns_' + duel.altar.rule) : null;
      if (!duel.altar.stolen) { D = line('m' + act()); if (D) yield* K.sayWait(D, 0.3); }
      yield* cards(S.form.cards);
      S.noSkip = false;
    };

    // The victory screen. It is a very good copy.
    function* falseEnding(old) {
      var s = run.stats, again = seen > 1, until;
      st.kit.play(V, 'death'); sfx('final_blow'); yield 0.7; st.kit.play(P, 'victory'); S.bub = null;
      yield* K.sayWait(line('false_1'), again ? 0.2 : 0.8); S.bub = null;
      over = { t: 0, rows: [[ui('over_turns'), String(s.turns || 0)], [ui('over_score'), (Math.round(G.brain.runScore ? G.brain.runScore() : 50)) + '%'], [ui('over_move'), WORD[s.lastMove] || ''], [ui('over_hp'), old.p.hp + '/' + old.p.maxHp]] };
      if (AU) AU.music('credits', 1.2);
      S.tapped = false; until = S.clock + (again ? 2.4 : 7);
      yield 0.9; S.tapped = false;
      yield function () { return S.clock >= until || S.tapped; };
      S.tapped = false;
      if (AU) AU.music(null, 0.05);
      over.stop = true; sfx('screen_cut'); E.buzz([60, 30, 160]); yield 0.24;     // the pen stops
      cut = { t: 0 }; E.hitStop(0.06); E.shake(5, 0.4); E.flash(23, 0.08);
      yield 0.5; over = null; cut = null;
      K.say(line(again ? 'false_again' : 'false_cut'), true);
    }
    // The first screen of the game, where it always was. Until it blinks.
    function* falseTitle() {
      S.bub = null; E.flash(1, 0.3); st.kit.black(1); yield 0.35; title = { t: 0 }; st.kit.black(0); sfx('title_false');
      S.tapped = false; var until = S.clock + (seen > 2 ? 1.8 : 3.4);
      yield function () { return S.clock >= until || S.tapped; };
      S.tapped = false; title.look = true; if (AU) AU.music(null, 0.02); sfx('eye'); yield 0.75;
      K.say(line('false_title'), true); yield 0.5; S.bub = null; yield 0.05;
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
        E.buzz(200);
        yield* st.quick(st.defeat());
        t = line('death_' + act()); if (t) yield* K.sayWait(t, 0.8);
        S.dying = 0.001; yield 0.8;
        G.duelOver('r');
      }
    };

    // ---------------------------------------------------------------- input
    room.pick = function () { return false; };
    room.deny = function (id) { var kind = (R.Boons.byId[id].active || {}).kind; return !!choosing || (kind === 'honesty' && !S.tell); };
    room.tail = function () { return Math.max(14, Math.min(166, Math.round(at(V)))); };
    room.place = function () { return 0; };
    room.choosing = function () { return choosing ? choosing.kind : null; };

    // ---------------------------------------------------------------- frame
    room.update = function (dt) {
      var i, d = S.duel, k;
      lit += dt; tagT += dt; if (brokeT > 0) brokeT -= dt;
      if (st.long && S.tapped) { S.tapped = false; st.skip = true; }
      for (i = 0; i < S.floats.length; i++) if (S.floats[i].life > 0 && S.floats[i].a) S.floats[i].x = at(S.floats[i].a);
      bars.fp += (bars.p - bars.fp) * Math.min(1, dt * 14); bars.fr += (bars.r - bars.fr) * Math.min(1, dt * 14);
      if (fly) fly.t += dt; if (over && !over.stop) over.t += dt; if (cut) cut.t += dt; if (title) title.t += dt; if (choosing) choosing.t += dt;
      if (name) { name.t += dt; if (name.t > 2.4) name = null; }
      if (!st.long && st.act === act()) {      // the place gives way as he does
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
    function blade(g, x, y, m, on) {           // one of the six, 7 x 9
      g.fillStyle = hex(1); g.fillRect(x, y, 7, 9);
      g.fillStyle = hex(on ? 23 : 6); g.fillRect(x + 1, y + (on ? 0 : 1), 5, on ? 9 : 7);
      g.fillStyle = hex(MCOL[m]); g.fillRect(x + 2, y + (on ? 1 : 2), 3, on ? 7 : 5);
    }
    // Two rows under the bars: what the wheel resists, and the rule of this place.
    function strips(g) {
      var y = L.arenaY, i, x, d = S.duel, a = d.altar, blink = Math.floor(S.clock * 3) & 1, s;
      if (wheel) {
        g.fillStyle = hex(1); g.fillRect(0, y, 180, 12);
        for (i = 0; i < 6; i++) blade(g, 4 + i * 8, y + 1, wheel.spokes[(wheel.i + i) % 6], i === 0);
        R.Font.draw(g, wheel.top === 'B' ? 'NO STRAIN, NO BLEED' : 'IT RESISTS ' + WORD[wheel.top], 176, y + 3, wheel.top === 'B' ? 16 : MCOL[wheel.top], RT);
        y += 12;
      }
      s = null; x = 10;
      if (know && know.n) { s = ui('law_' + know.law); x = 21; }
      else if (a.toll !== null) { s = a.toll === 0 ? 'THE BELL. EVERYTHING x2' : 'TOLL ' + a.toll + (a.toll === 1 ? ': THEN BLIND, x2' : ''); x = a.toll === 0 ? (blink ? 19 : 22) : a.toll === 1 ? 19 : 25; }
      else if (a.bet) { s = bet ? 'IT BETS ' + a.bet.stake + ' ON ' + WORD[bet] + ' AGAIN' : 'NO BET YET'; x = a.bet.stake === 3 ? 19 : 22; }
      else if (a.late) { s = 'LATE: YOUR ' + WORD[a.late] + ' STRIKES TOO'; x = 28; }
      else if (a.stolen) { s = ui('cannot', { move: WORD[denies(a.stolen)] }); x = 19; }
      else if (a.burn) { s = WORD[a.burn] + ' BURNS: +2, NEVER HALVED'; x = blink ? 22 : 21; }
      if (s) { g.fillStyle = hex(1); g.fillRect(0, y, 180, 10); R.Font.draw(g, s, 90, y + 1, x, C2); if (a.toll !== null) for (i = 0; i < 3; i++) { g.fillStyle = hex(i < 3 - a.toll ? 19 : 5); g.fillRect(5 + i * 6, y + 3, 4, 4); } y += 10; }
      g.fillStyle = hex(4); g.fillRect(0, y, 180, 1);
      return y;
    }
    function denies(m) { return m === 'S' ? 'G' : m === 'G' ? 'F' : 'S'; }

    room.draw = function (g) {
      var x, y, i, q, m, top, bob = Math.floor(S.clock * 1.7) & 1;
      if (title) { drawTitle(g); return; }
      st.draw(g);
      top = ended || over ? L.arenaY : strips(g);
      x = at(V); y = Math.max(top + 14, st.headY(V) - 14);
      if (S.input && shown && !choosing) {
        if (know.n) {                          // three blows, sealed together
          q = Math.max(4, Math.min(118, x - 31));
          for (i = 0; i < 3; i++) {
            m = i < know.i ? know.past[i].move : know.tells[i];
            if (i === know.i) { g.fillStyle = hex(21); g.fillRect(q + i * 20 - 1, y - 5, 18, 18); g.fillStyle = hex(1); g.fillRect(q + i * 20, y - 4, 16, 16); }
            R.Art.sigil(g, q + i * 20, y - 4, m ? 'open' : 'sealed', m, 'r');
            if (i < know.i) { m = know.past[i].honest; plate(g, m === null ? 'WAS' : m ? 'TRUE' : 'LIE', q + i * 20 + 8, y + 14, m === false ? 19 : m ? 28 : 8); }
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
      if (card) {
        q = card.lines.length * 9 + 24; y = L.arenaY + 34;
        R.UI.panel(g, 12, y, 156, q, 'card'); R.Font.draw(g, card.name, 90, y + 6, 31, C2);
        if (Math.floor(S.clock * 2) & 1) R.Font.draw(g, 'TAP', 160, y + 6, 8, RT);
        for (i = 0; i < card.lines.length; i++) R.Font.draw(g, card.lines[i], 90, y + 18 + i * 9, 10, C2);
      }
    };
    // Posture: from the middle outwards, under each health bar (duel.js calls this inside its HUD).
    room.hud = function (g, y) {
      var i, w, c, x, v, n;
      if (over || title) return;
      for (i = 0; i < 2; i++) {
        x = i ? 104 : 4; v = i ? bars.fr : bars.fp; w = Math.round(35 * Math.min(1, v)); c = v > 0.99 || (!i && brokeT > 0) ? 23 : v > 0.7 ? (Math.floor(S.clock * 5) & 1 ? 22 : 19) : 21;
        g.fillStyle = hex(1); g.fillRect(x, y, 72, 4); g.fillStyle = hex(4); g.fillRect(x + 1, y + 1, 70, 2);
        g.fillStyle = hex(c); g.fillRect(x + 36 - w, y + 1, w * 2, 2); g.fillStyle = hex(9); g.fillRect(x + 35, y, 2, 4);
      }
      for (n = S.duel.phase, i = 0; i < n; i++) { g.fillStyle = hex(i < n - 1 ? 18 : 23); g.fillRect(106 + i * 6, y + 6, 4, 4); }       // only the ones you have seen
    };
    // On and around the three buttons: what each would do here, the hole he left, what he thinks of you.
    room.over = function (g) {
      var i, m, x, a = S.duel.altar, t, w, h, y = L.btnY, q;
      if (choosing) { drawChoice(g); }
      else if (!over && !title) {
        if (S.input && mind) for (i = 0; i < 3; i++) {
          m = MOVES[i]; if (!S.legal[m]) continue;
          w = Math.round(52 * mind[m] * Math.min(1, 1)); g.fillStyle = hex(1); g.fillRect(BX[m], y - 5, 56, 4); g.fillStyle = hex(mind[m] >= mind.S && mind[m] >= mind.G && mind[m] >= mind.F ? 19 : 31); g.fillRect(BX[m] + 2, y - 4, w, 2);
        }
        for (i = 0; i < 3; i++) {
          m = MOVES[i]; x = BX[m];
          if (a.stolen === m || (fly && fly.m === m)) hole(g, x, y, m);
          else if (S.input && S.legal[m] && wheel) {
            t = a.burn === m ? '+2' : wheel.top === m ? 'HALF' : wheel.fresh.indexOf(m) >= 0 ? '+1' : null;
            if (t) R.Font.draw(g, t, x + 4, y + 4, a.burn === m ? 22 : t === 'HALF' ? 8 : 21);
            q = wheel.spokes[wheel.next[m]]; blade(g, x + 45, y + 3, q, false);        // where the wheel would stop
            if (bet === m) { g.fillStyle = hex(19); g.fillRect(x, y - 1, 56, 1); R.Font.draw(g, '-' + a.bet.stake, x + 52, y + L.btnH - 11, 19, RT); }
            if (a.burn === m) { g.fillStyle = hex(Math.floor(S.clock * 12) & 1 ? 22 : 20); for (t = 0; t < 14; t++) { h = 2 + ((t * 7 + Math.floor(S.clock * 14)) % 5); g.fillRect(x + t * 4, y - h, 3, h); } }
          }
        }
        if (fly) {
          t = Math.min(1, fly.t / fly.dur); if (fly.back) t = 1 - t; t = t * t; x = BX[fly.m] + (at(V) - 28 - BX[fly.m]) * t; h = y + (st.headY(V) - 10 - y) * t - Math.sin(t * Math.PI) * 26;
          g.save(); g.translate(Math.round(x + 28), Math.round(h + 20)); g.scale(1 - t * 0.6, 1 - t * 0.6); g.rotate(t * 0.9);
          g.fillStyle = hex(1); g.fillRect(-29, -21, 58, 42); g.fillStyle = hex(MCOL[fly.m]); g.fillRect(-28, -20, 56, 40); g.fillStyle = hex(3); g.fillRect(-26, -18, 52, 36); R.Font.draw(g, WORD[fly.m], 0, -3, 10, C2); g.restore();
        }
      }
      if (over) drawOver(g);
      if (title && title.look && title.t > 0) { /* the eyes are drawn with the title */ }
    };
    function hole(g, x, y, m) {
      var i, h = L.btnH;
      g.fillStyle = hex(1); g.fillRect(x - 1, y - 1, 58, h + 2);
      g.fillStyle = hex(3); for (i = 0; i < 14; i++) { g.fillRect(x + i * 4, y - 1, 3, 1 + (i * 5) % 4); g.fillRect(x + i * 4, y + h - (i * 3) % 4, 3, 1 + (i * 3) % 4); }
      g.fillStyle = hex(5); g.fillRect(x + 12, y, 1, 9 + (Math.floor(S.clock * 2) & 1)); g.fillRect(x + 41, y, 1, 14 - (Math.floor(S.clock * 1.5) & 1));
      if (!fly) { R.Font.draw(g, 'IT HAS', x + 28, y + (h >> 1) - 8, 19, C2); R.Font.draw(g, 'YOUR ' + WORD[m], x + 28, y + (h >> 1) + 2, 19, C2); }
    }
    function drawChoice(g) {
      var i, m, y = L.bandY, k = choosing.kind, w, l, j, t = k === 'fin' ? ui('choose') : null, open, s;
      g.fillStyle = hex(1); g.fillRect(0, y + 1, 180, L.btnY - y - 1);
      if (t) R.Font.draw(g, t, 90, y + 5, Math.floor(S.clock * 2) & 1 ? 23 : 21, C);
      for (i = 0; i < 3; i++) {
        m = MOVES[i]; open = choosing.open[m];
        s = k === 'end' ? ui('end_' + m) : !open ? ui('fin_closed') : m === 'G' ? (choosing.heal > 0 ? ui('fin_G_line', { n: choosing.heal }) : ui('fin_G_none')) : ui('fin_' + m + '_line');
        l = R.Font.wrap(s, 56); w = k === 'end' ? y + 14 : y + 18;
        for (j = 0; j < l.length && j < 4; j++) R.Font.draw(g, l[j], BX[m] + 28, w + j * 9, open ? (k === 'end' ? 10 : 9) : 6, C2);
        if (i) { g.fillStyle = hex(5); g.fillRect(BX[m] - 2, w, 1, 34); }
      }
    }
    // "IT IS OVER", whole, and then in two pieces.
    function page(g) {
      var i, r = over.rows, y = Math.max(20, L.arenaY - 6), n = over.t;
      g.fillStyle = hex(2); g.fillRect(0, 0, 180, E.H); g.fillStyle = hex(4); g.fillRect(0, y + 84, 180, 1); g.fillRect(0, y + 156, 180, 1);
      R.Font.draw(g, ui('over'), 90, y + 12, 21, CB);
      if (R.SceneForge && R.SceneForge.mask) R.SceneForge.mask(g, 58, y + 26, wheel ? wheel.spokes : ['S'], n - 0.4);
      if (n > 0.6) R.Font.draw(g, ui('over_line'), 90, y + 98, 10, C2);
      for (i = 0; i < r.length; i++) if (n > 0.8 + i * 0.16) { R.Font.draw(g, r[i][0], 16, y + 114 + i * 10, 8); R.Font.draw(g, r[i][1], 164, y + 114 + i * 10, 10, RT); }
      if (n > 1.4 && (over.stop || Math.floor(n * 1.6) & 1)) R.Font.draw(g, ui('over_tap'), 90, y + 178, 9, C2);
    }
    var half = null;
    function drawOver(g) {
      var t, k, H = E.H, i, m;
      if (!cut) { if (over.t < 0.3) { g.globalAlpha = Math.ceil(over.t * 12) / 4 > 1 ? 1 : Math.ceil(over.t * 12) / 4; } page(g); g.globalAlpha = 1; return; }
      if (!half) { half = document.createElement('canvas'); half.width = 180; half.height = H; page(half.getContext('2d')); }
      t = Math.min(1, cut.t / 0.5); k = Math.round(t * t * (H * 0.75)); m = Math.round(t * t * 60);
      for (i = 0; i < 2; i++) {                // along one clean diagonal
        g.save(); g.beginPath();
        if (!i) { g.moveTo(0 - m, 0 - k); g.lineTo(180 - m, 0 - k); g.lineTo(180 - m, H * 0.36 - k); g.lineTo(0 - m, H * 0.62 - k); } else { g.moveTo(180 + m, H * 0.36 + k); g.lineTo(180 + m, H + k); g.lineTo(0 + m, H + k); g.lineTo(0 + m, H * 0.62 + k); }
        g.closePath(); g.clip(); g.drawImage(half, i ? m : -m, i ? k : -k); g.restore();
      }
      if (cut.t < 0.12) { g.strokeStyle = hex(23); g.lineWidth = 3; g.beginPath(); g.moveTo(-4, H * 0.625); g.lineTo(184, H * 0.355); g.stroke(); }
    }
    function drawTitle(g) {
      var q = { floorY: Math.round(E.H * 0.62) }, y = L.top, t = title.t;
      R.Art.bg(g, 'title', S.clock, q);
      R.SceneForge.mask(g, 58, q.floorY - 58, wheel ? wheel.spokes : ['S'], 9);
      if (title.look) { g.fillStyle = hex(23); g.fillRect(76, q.floorY - 33, 9, 3); g.fillRect(95, q.floorY - 33, 9, 3); g.fillStyle = hex(19); g.fillRect(79 + (Math.floor(S.clock * 30) & 1), q.floorY - 33, 3, 3); g.fillRect(98 + (Math.floor(S.clock * 30) & 1), q.floorY - 33, 3, 3); }
      R.Art.sprite(g, 'logo', 30, y + 14);
      if (!title.look && t > 0.5) R.UI.button(g, 40, E.H - 74, 100, 26, 'CONTINUE', { disabled: false, pressed: false });
    }
    // True while the whole screen is his: duel.js draws no HUD then.
    room.takes = function () { return !!title; };
    return room;
  }

  R.AltarScene = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
