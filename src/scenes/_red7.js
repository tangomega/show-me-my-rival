// SHOW ME MY RIVAL - the row: the frozen choice of the ruthless route. Rules: src/game/red7.js. Movement: scene7_red.js.
// _altar.js hands an exchange over to begin() when the rules keep its hit in the air, and a turn over to loop() when the game was closed in the
// middle of a row. His answer is a local of ask(), saved before the buttons light, like every seal of this fight.
(function (R) {
  'use strict';
  var MOVES = ['S', 'G', 'F'], C2 = { align: 'center' }, BIG = { align: 'center', shadow: 1, scale: 3 };
  function hex(i) { return R.Pal.hex[i]; }

  // A: as for R.Press7Scene
  function create(A) {
    var E = R.Engine, G = R.Game, H = R.Red7, S = A.S, K = A.K, L = A.L, st = A.st, T = st.red, on = false, pot = 0, over_ = null, pop = 0, ask_ = null, told_ = 0, show = { heat: 0, time: 1 };
    function d() { return S.duel; }
    function save() { if (!G.save() && R.Save.stale) { G.reboot(); return false; } return true; }
    function sync() { G.run.pHp = Math.max(0, d().p.hp); }
    // What the place shows (_soul7.js): whose it is, and how many exchanges are left. Four, three, two, and then there is nothing but the two of you
    function world(side, n) { show.heat = side === 'r' ? 3 : 1; show.time = n >= H.TUNE.LINKS - 1 ? 0.2 : 1 - n / H.TUNE.LINKS; T.show = show; }
    // the hit that does not fall: the count hangs over the one it is meant for
    function hang(n, side) { pot = n; over_ = side === 'p' ? 'r' : 'p'; pop = 0.4; A.sfx('string', { pitch: 0.8 + n * 0.04 }); E.buzz(side === 'p' ? 20 : [30, 30, 60]); }
    function fall(f) {
      var i;
      A.wide(false); if (!f || f.told) return; f.told = true; pot = 0; over_ = null;
      if (f.n > 0) { K.hurt(f.side, Math.min(f.n, S.hp[f.side])); A.num(f.side, '-' + f.n, 19, true); }
      E.buzz([30, 40, 90]); for (i = 0; i < f.events.length; i++) if (f.events[i].t === 'saved') A.num(f.side, 'NOT YET', 23, false, 16);
    }
    function calls(o) { return { hit: function () { hang(o.pot, o.side); if (o.side !== o.was) world(o.side, o.n); }, fall: function () {}, hurt: function () {} }; }
    // Every hit of it is counted as it comes back
    function falls(f) { return { fall: function () { fall(f); }, hurt: function () {}, mark: function (n) { pop = 0.12; A.num(f.side, String(n), 23, n > 2, 10 + n * 4); }, dead: !!f.over, kneel: d().phase >= 4 }; }

    function* begin() {
      var p = H.of(d()); on = true; A.wide(true); S.rSigil = S.pSigil = 'gone'; world(p.side, 0); A.word(p.side === 'p' ? 'YOUR ROW' : 'ITS ROW', p.side === 'p' ? 21 : 19, true);
      yield* T.open(p.side, p.from, { hit: function () { hang(p.pot, p.side); }, fall: function () {}, hurt: function () {} });
      yield* loop();
    }
    function* loop() {
      var p, i, m, o, was, sealed, run = G.run;
      on = true; S.noSkip = true;
      while ((p = H.of(d()))) {
        i = p.n; was = p.side; pot = p.pot; over_ = was === 'p' ? 'r' : 'p'; world(was, i); T.freeze(i, was, p.from, p.path); A.wide(false);
        sealed = yield* ask();
        m = S.choice; if (!sealed) return;
        if (m === 'B') {
          o = H.out(d()); run.pending = null; sync(); if (!save()) yield function () { return false; };
          A.sfx('draw', { sec: 0.5 }); A.wide(true); if (o.gave) yield* T.give(i, falls(o)); else yield* T.fall(i, 'r', falls(o)); fall(o);
          if (o.gave && !o.over) A.word('ITS ROW IS BROKEN', 28);
          break;
        }
        o = H.play(d(), m, sealed.move);
        G.brain.observe(sealed.ctx, sealed.tell, m, sealed.move, MOVES);
        R.Forge.noteSlip(run, d(), o.turn, sealed);
        run.pending = null; sync(); if (!save()) yield function () { return false; };
        S.rSigil = S.pSigil = 'crack'; S.rSigilT = S.pSigilT = 0; S.shownR = o.rm; S.shownP = o.pm; A.sfx('crack'); yield 0.09; S.rSigil = S.pSigil = 'open'; told_ = 0.6; A.wide(true); yield 0.16;
        yield* T.link(i, o.side, o.winner === 'p' ? m : o.winner === 'r' ? sealed.move : null, was, calls(o), m); hang(o.pot, o.side); world(o.side, i);
        if (o.heal) { A.num('p', '+' + o.heal, 28, false, 8); A.sfx('heal'); K.syncHp(); }
        if (o.clash) A.word('NEITHER. IT GROWS', 9); else if (o.side !== was) A.word(o.side === 'p' ? 'YOUR ROW' : 'ITS ROW', o.side === 'p' ? 21 : 19, true);
        if (o.fall) { yield* T.fall(-1, o.fall.side, falls(o.fall)); fall(o.fall); }
        S.rSigil = S.pSigil = 'gone';
      }
      A.wide(false); on = false; pot = 0; over_ = null; T.show = null; K.syncHp(); K.setLegal();
    }
    // The world has stopped. He seals an answer; the player has all the time there is.
    function* ask() {
      var run = G.run, duel = d(), key = H.key(duel), q = run.pending, ctx = R.Combat.ctx(duel), sealed, o, i, m, cfg = A.cfg();
      if (q && q.key === key && q.turn === duel.turn && q.phase === duel.phase) sealed = q.sealed;
      else {
        if (R.Save.stale || R.Save.check()) { G.reboot(); yield function () { return false; }; return null; }
        sealed = H.seal(duel, G.brain, { ctx: ctx, exploit: cfg.exploit, rng: G.rng });
        run.pending = { sealed: sealed, turn: duel.turn, n: duel.n, phase: duel.phase, called: null, key: key };
        if (!save()) { yield function () { return false; }; return null; }
      }
      K.syncHp(); o = H.odds(duel); ask_ = { t: 0, o: o, i: H.of(duel).n, n: Math.round(o.truth * 10) }; A.show(sealed.tell); T.stand(sealed.tell); S.tell = sealed.tell; S.noStance = false;
      for (i = 0, q = {}; i < 3; i++) q[MOVES[i]] = { hit: '+' + (o.win - o.pot), c: 21, risk: '', dead: o.last && o.dead, tag: null, col: 19, t: 0.25 };
      A.odds(q);
      m = R.Combat.legal(duel, 'p'); for (i = 0; i < 3; i++) S.legal[MOVES[i]] = m.indexOf(MOVES[i]) >= 0; S.legal.B = true; S.only = null; S.hint = null; S.infoLine = S.glass = S.stamp = null; S.glow = null; S.press = null; S.choice = null; S.fourth = true; S.idleT = 0;
      if (AUD() && AUD().breath) AUD().breath(true);
      S.input = true;
      yield function () { return S.choice !== null; };
      S.input = false; S.fourth = false; S.legal.B = false; ask_ = null; A.show(null); if (AUD() && AUD().breath) AUD().breath(false);
      A.sfx('select'); E.buzz(8);
      sealed.ctx = undefined; m = {}; for (i in sealed) m[i] = sealed[i]; m.ctx = ctx;
      return m;
    }
    function AUD() { return R.Audio; }

    // ---------------------------------------------------------------- drawing
    // What hangs there, on the health it will take
    function hud(g) {
      var a, y, x, w, q;
      if (!on || !pot || !over_ || told_ > 0) return;
      a = over_ === 'r' ? st.r : st.p; if (a.hidden) return;
      y = Math.max(L.arenaY + (ask_ ? 28 : 16), Math.round(st.headY(a) - (over_ === 'r' && ask_ ? 40 : 26) - (pop > 0 ? pop * 24 : 0)));
      x = st.screenX(st.r); if (ask_ && ask_.i === 2) y = L.arenaY + 60;                              // in front of the sun they are one shape: beside it
      if (!ask_) for (q = 0; q < S.floats.length; q++) if (S.floats[q].life > 0 && !S.floats[q].a && y < S.floats[q].y + 14) y = S.floats[q].y + 14;      // whose row it is stands above it
      w = String(pot).length * 9 + 5; q = Math.max(L.arenaY + 36, st.headY(st.r) - 14);      // q: where his stance is written (_altar.js), at x
      if (ask_ && ask_.i === 2) x = x < 90 ? 156 : 24; else if (ask_ && y < q + 11 && y + 26 > q - 3 && Math.abs(st.screenX(a) - x) < 38 + w) x += (x < 90 ? 1 : -1) * (42 + w); else x = Math.max(16, Math.min(164, st.screenX(a)));      // never over it: it hangs beside
      g.fillStyle = hex(over_ === 'r' ? 21 : 19); g.fillRect(x - w - 1, y - 4, 2 * w + 2, 29); g.fillStyle = hex(1); g.fillRect(x - w, y - 3, 2 * w, 27);      // on its own black: the page is white and the sun is not
      R.Font.draw(g, String(pot), x, y, pop > 0 && Math.floor(S.clock * 20) & 1 ? 23 : over_ === 'r' ? 21 : 19, BIG);
    }
    function cell(g, x, name, side, n, kills) {
      R.Font.draw(g, name, x, L.bandY + 5, 9, C2);
      R.Font.draw(g, kills ? (side === 'r' ? S.form.last ? 'ENDS IT' : 'IT FALLS' : 'KILLS YOU') : (side === 'r' ? 'IT' : 'YOU') + ' \u2665-' + n, x, L.bandY + 14, side === 'r' ? 21 : 19, C2);
    }
    function over(g) {
      var o, y = L.btnY - 34, s, p, me;
      if (!ask_ || !S.input) return;
      o = ask_.o; p = S.press === 'B'; me = o.side === 'p';
      g.fillStyle = hex(1); g.fillRect(0, L.bandY + 1, 180, L.btnY - L.bandY - 1);
      // what each end of it would do. A tie stays where it is, and the last one falls whoever it is over
      cell(g, 30, 'WIN', 'r', o.win, o.kills); cell(g, 90, 'TIE', me ? 'r' : 'p', o.tie, me ? o.tieKills : o.last && o.tie >= o.php); cell(g, 150, 'LOSE', 'p', o.lose, o.last && o.dead);
      g.fillStyle = hex(1); g.fillRect(0, L.arenaY + 1, 180, 21);
      R.Font.draw(g, o.last ? 'THE LAST ONE. THEN IT LANDS' : o.pot + ' DAMAGE HANGS OVER ' + (me ? 'IT' : 'YOU'), 90, L.arenaY + 3, me ? 21 : 19, C2);
      R.Font.draw(g, S.slip && S.slip.k ? 'ITS STANCE IS A LIE THIS TIME' : 'ITS STANCE IS TRUE ' + ask_.n + ' TIMES IN 10', 90, L.arenaY + 13, 9, C2);
      s = 172; g.fillStyle = hex(p ? 23 : me ? 21 : 19); g.fillRect(90 - (s >> 1), y + (p ? 1 : 0), s, 22); g.fillStyle = hex(3); g.fillRect(91 - (s >> 1), y + 1 + (p ? 1 : 0), s - 2, 20);
      R.Font.draw(g, me ? 'LET GO: IT TAKES ' + o.pot : 'GIVE WAY: YOU TAKE ' + o.out, 90, y + 4 + (p ? 1 : 0), 23, C2);
      R.Font.draw(g, me ? (o.last ? 'ALL OF IT, NOW' : 'OR WIN AGAIN: +' + (o.win - o.pot) + '. ' + o.left + (o.left > 1 ? ' TURNS' : ' TURN') + ' LEFT') : o.outDead ? 'HALF OF IT, AND IT KILLS YOU' : o.last ? 'HALF OF IT. ITS ROW ENDS' : 'OR WIN: IT HANGS OVER IT', 90, y + 13 + (p ? 1 : 0), o.outDead ? 19 : 9, C2);
    }
    function update(dt) { if (pop > 0) pop -= dt; if (ask_) ask_.t += dt; if (told_ > 0 && (told_ -= dt) <= 0 && on && !ask_) S.rSigil = S.pSigil = 'gone'; }
    return { begin: begin, loop: loop, hud: hud, over: over, update: update, on: function () { return on; }, asking: function () { return !!ask_; }, held: function () { return pot; } };
  }
  R.Red7Scene = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
