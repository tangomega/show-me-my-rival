// SHOW ME MY RIVAL - press on, or break off: the frozen choice in the seventh fight. Rules: src/game/press7.js. Movement: scene7_storm.js.
// _altar.js hands an exchange over to begin() when the rules hold its blow in the air, and a turn over to loop() when the game was
// closed in the middle of one. His answer is a local of ask(), saved before the buttons light, like every seal of this fight.
(function (R) {
  'use strict';
  var MOVES = ['S', 'G', 'F'], MCOL = { S: 19, G: 28, F: 30 }, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, C2 = { align: 'center' }, CB = { align: 'center', shadow: 1, scale: 2 };
  function hex(i) { return R.Pal.hex[i]; }

  // A: { S, K, L, st, num, word, sfx, line, show(tell), odds(o), cfg() }
  function create(A) {
    var E = R.Engine, G = R.Game, H = R.Press7, S = A.S, K = A.K, L = A.L, st = A.st, T = st.storm, on = false, held = 0, shownHeld = 0, pop = 0, ask_ = null, told_ = 0, stay = false;      // stay: the last blow of all keeps the whole screen until the sea has gone by
    function d() { return S.duel; }
    function save() { if (!G.save() && R.Save.stale) { G.reboot(); return false; } return true; }
    function way() { var a = d().altar; return ((G.run.seed >>> 0) + (a.pressed | 0)) % 3; }                                     // which of the three roads to the edge: never the same one twice running
    function sync() { G.run.pHp = Math.max(0, d().p.hp); }

    // what the numbers do while the bodies move
    function hold(n) { held = n; pop = 0.35; A.sfx('string', { pitch: 1 + n * 0.03 }); A.num('r', 'HELD ' + n, 21, n > 9, 6); E.buzz(20); }
    function fall(f) {
      if (!stay) A.wide(false); if (!f || f.told) return; f.told = true; held = 0;      // the bars are back in time to show it
      if (f.n > 0) { K.hurt('r', Math.min(f.n, S.hp.r)); A.num('r', '-' + f.n, 19, f.n > 6); }
      if (f.shed) A.num('p', 'YOUR BAR -' + f.shed, 28, false, 10);
      if (f.carry) { A.word('ITS NEXT FORM STARTS ' + f.carry + ' LOWER', 21); }
      E.buzz([30, 40, 90]);
    }
    function hurt(o) { A.wide(false); if (o.told) return; o.told = true; if (o.hit) { K.hurt('p', o.hit); A.num('p', '-' + o.hit, 19, true); E.buzz([40, 30, 80]); } for (var i = 0; i < o.events.length; i++) if (o.events[i].t === 'saved') A.num('p', 'NOT YET', 23, false, 16); }

    // The exchange that opened it has been resolved; its blow is held. was: the health on screen stays as it is.
    function* begin(res) {
      var p = H.of(d()), n = p.held; on = true; A.wide(true); S.rSigil = S.pSigil = 'gone'; S.stamp = S.glass = null;
      yield* T.open(res.pm, { hit: function () { hold(n); }, fall: function () {}, hurt: function () {} }, way());
      yield* loop();
    }
    function* loop() {
      var p, i, m, o, sealed, run = G.run;
      on = true; S.noSkip = true;
      while ((p = H.of(d()))) {
        i = p.n; held = p.held; T.freeze(i, p.path.charAt(0), way()); A.wide(false);
        sealed = yield* ask();
        m = S.choice; if (!sealed) return;
        if (m === 'B') {
          o = H.out(d()); run.pending = null; sync(); if (!save()) yield function () { return false; };
          A.sfx('draw', { sec: 0.5 }); A.wide(true); yield* T.out(i, { fall: function () { fall(o); }, hit: function () {}, dead: o.over === 'p' }); fall(o);
          break;
        }
        o = H.play(d(), m, sealed.move);
        G.brain.observe(sealed.ctx, sealed.tell, m, sealed.move, MOVES);
        R.Forge.noteSlip(run, d(), o.turn, sealed);
        run.pending = null; sync(); if (!save()) yield function () { return false; };
        S.rSigil = S.pSigil = 'crack'; S.rSigilT = S.pSigilT = 0; S.shownR = o.rm; S.shownP = o.pm; A.sfx('crack'); yield 0.09; S.rSigil = S.pSigil = 'open'; told_ = 0.6; A.wide(true); yield 0.16;
        if (o.clash) { yield* T.clash(i, m, {}); hold(o.held); A.word('YOUR GRIP SLIPS', 9); if (o.done) yield* T.lose(i, sealed.move, { fall: function () {}, hurt: function () {}, hit: function () {} }); }
        else if (o.winner === 'p') {
          stay = i === 2; yield* T.win(i, m, { hit: function () { if (!stay) hold(o.held); }, calm: function () { stay = false; A.wide(false); }, fall: function () { fall(o.fall); }, dead: o.over === 'p' }); stay = false; if (o.fall) fall(o.fall);
        } else {
          stay = true; yield* T.lose(i, sealed.move, { fall: function () { fall(o.fall); }, hurt: function () { stay = false; hurt(o); }, hit: function () {}, dead: o.over }); stay = false; fall(o.fall); hurt(o);
        }
        S.rSigil = S.pSigil = 'gone';
      }
      A.wide(false); on = false; held = 0; K.syncHp(); K.setLegal();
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
      o = H.odds(duel); ask_ = { t: 0, o: o, n: Math.round(G.brain.honesty(o.truth) * 10) }; A.show(sealed.tell); T.stand(sealed.tell); S.tell = sealed.tell; S.noStance = false;
      for (i = 0, q = {}; i < 3; i++) { m = MOVES[i]; q[m] = { hit: '+' + o.gain, c: 21, risk: '\u2665-' + o.hit, dead: o.dead, tag: o.ends && o.carryWin ? 'NEXT -' + o.carryWin : o.wins ? 'ENOUGH' : null, col: 21, t: 0.25 }; }
      A.odds(q);
      m = R.Combat.legal(duel, 'p'); for (i = 0; i < 3; i++) S.legal[MOVES[i]] = m.indexOf(MOVES[i]) >= 0; S.legal.B = true; S.only = null; S.hint = null; S.infoLine = null; S.glow = null; S.press = null; S.choice = null; S.fourth = true; S.idleT = 0;
      if (AUD()) AUD().breath && AUD().breath(true);
      S.input = true;
      yield function () { return S.choice !== null; };
      S.input = false; S.fourth = false; S.legal.B = false; ask_ = null; A.show(null); if (AUD() && AUD().breath) AUD().breath(false);
      A.sfx('select'); E.buzz(8);
      sealed.ctx = undefined; m = {}; for (i in sealed) m[i] = sealed[i]; m.ctx = ctx;
      return m;
    }
    function AUD() { return R.Audio; }

    // ---------------------------------------------------------------- drawing
    // The gold on his health: what hangs there and has not fallen.
    function hud(g, y) {
      var hp = S.hp.r, mx = d().r.maxHp, a, b, f;
      if (!on || !held) return;
      b = 105 + 70 * hp / mx; a = 105 + 70 * Math.max(0, hp - held) / mx; f = Math.floor(S.clock * (pop > 0 ? 20 : 3)) & 1;
      g.fillStyle = hex(f ? 23 : 21); g.fillRect(Math.round(a), y - 6, Math.max(1, Math.round(b - a)), 5); g.fillStyle = hex(1); for (f = Math.round(a); f < b; f += 4) g.fillRect(f, y - 6, 1, 5);
    }
    function over(g) {
      var o, y = L.btnY - 34, s, p;
      if (!ask_ || !S.input) return;
      o = ask_.o; p = S.press === 'B';
      g.fillStyle = hex(1); g.fillRect(0, L.bandY + 1, 180, L.btnY - L.bandY - 1);
      R.Font.draw(g, 'YOU HOLD ' + o.held + ', IT HAS ' + o.hp + '. PRESS ON?', 90, L.bandY + 6, 21, C2);
      R.Font.draw(g, (o.ends && o.carryWin ? 'WIN: NEXT FORM -' + o.carryWin : 'WIN: ' + o.total) + '   TIE: ' + o.tie + '   LOSE: ' + o.keep, 90, L.bandY + 15, 9, C2);
      s = S.slip && S.slip.k ? 'ITS STANCE IS A LIE THIS TIME' : 'ITS STANCE IS TRUE ' + ask_.n + ' TIMES IN 10'; g.fillStyle = hex(1); g.fillRect(0, L.arenaY + 1, 180, 11); R.Font.draw(g, s, 90, L.arenaY + 4, 9, C2);
      s = 172; g.fillStyle = hex(p ? 23 : 21); g.fillRect(90 - (s >> 1), y + (p ? 1 : 0), s, 22); g.fillStyle = hex(3); g.fillRect(91 - (s >> 1), y + 1 + (p ? 1 : 0), s - 2, 20);
      R.Font.draw(g, o.ends ? 'BREAK OFF: END IT' : 'BREAK OFF: IT TAKES ' + o.held, 90, y + 4 + (p ? 1 : 0), 23, C2);
      R.Font.draw(g, o.carry ? 'ITS NEXT FORM STARTS ' + o.carry + ' LOWER' : o.ends ? 'ALL OF IT FALLS NOW' : o.shed ? 'AND YOUR BAR DROPS BY ' + o.shed : 'TAKE IT, AND STAND BACK', 90, y + 13 + (p ? 1 : 0), 9, C2);
    }
    function update(dt) { if (pop > 0) pop -= dt; if (ask_) ask_.t += dt; if (told_ > 0 && (told_ -= dt) <= 0 && on && !ask_) S.rSigil = S.pSigil = 'gone'; }      // the two signs have been read: out of the picture with them
    return { begin: begin, loop: loop, hud: hud, over: over, update: update, on: function () { return on; }, asking: function () { return !!ask_; }, held: function () { return held; } };
  }
  R.Press7Scene = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
