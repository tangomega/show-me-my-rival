// SHOW ME MY RIVAL - the same second again: the frozen choice of the Late Mirror. Rules: src/game/echo7.js. Movement: scene7_echo.js.
// _altar.js hands an exchange over to begin() when the rules keep its hit on its way, and a turn over to loop() when the game was closed in the middle of
// it. His answer is a local of ask(), saved before the buttons light, like every seal of this fight.
(function (R) {
  'use strict';
  var MOVES = ['S', 'G', 'F'], COL = { S: 19, G: 28, F: 30 }, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, DOES = { S: 'STRIKES', G: 'GUARDS', F: 'FEINTS' }, C2 = { align: 'center' }, BIG = { align: 'center', shadow: 1, scale: 3 };
  function hex(i) { return R.Pal.hex[i]; }

  // A: as for R.Knot7Scene
  function create(A) {
    var E = R.Engine, G = R.Game, H = R.Echo7, S = A.S, K = A.K, L = A.L, st = A.st, T = st.echo, on = false, val = 0, pop = 0, ask_ = null, told_ = 0;
    function d() { return S.duel; }
    function save() { if (!G.save() && R.Save.stale) { G.reboot(); return false; } return true; }
    function sync() { G.run.pHp = Math.max(0, d().p.hp); }
    function way(v) { val = v; pop = 0.4; E.buzz(v < 0 ? [30, 30, 60] : 20); }
    function fall(f) {
      var i;
      A.wide(false); if (!f || f.told) return; f.told = true; val = 0;
      if (f.side && f.n > 0) { K.hurt(f.side, Math.min(f.n, S.hp[f.side])); A.num(f.side, '-' + f.n, 19, true); }
      E.buzz([30, 40, 120]); for (i = 0; i < f.events.length; i++) if (f.events[i].t === 'saved') A.num(f.events[i].side || f.side, 'NOT YET', 23, false, 16);
    }
    function falls(f) { return { hit: function () {}, fall: function () { fall(f); }, mark: function () { pop = 0.3; E.buzz(30); }, dead: d().over || null, kneel: true }; }
    function calls(v) { return { hit: function (k) { if (k >= 1) way(v); else { pop = 0.3; E.buzz(12); } }, fall: function () {} }; }

    // The late blow of that exchange has landed long ago (altar.js); it is told here, because nothing comes after this
    function reflected(res) {
      var n = 0, w = res.late && (res.late.result === 'W' ? 'r' : res.late.result === 'L' ? 'p' : null); if (!w) return;
      res.events.forEach(function (e) { if (e.t === 'dmg' && e.by === 'late' && e.side === w) n += e.n; }); if (n) { K.hurt(w, Math.min(n, S.hp[w])); A.num(w, '-' + n, w === 'r' ? 28 : 19); }
    }

    function* begin(res) {
      var k = H.of(d()); on = true; S.rSigil = S.pSigil = 'gone'; val = 0; A.wide(true);
      T.vary = (G.run.seed >>> 0) % 2;
      yield* T.open(k.by, k.first, res.pm, calls(k.val)); reflected(res); A.word('THE SAME SECOND, AGAIN', 23);
      yield* loop();
    }
    function* loop() {
      var k, i, m, o, sealed, run = G.run;
      on = true; S.noSkip = true; T.vary = (G.run.seed >>> 0) % 2;
      while ((k = H.of(d()))) {
        i = k.n; val = k.val; T.freeze(k); A.wide(false);
        sealed = yield* ask();
        m = S.choice; if (!sealed) return;
        if (m === 'B') {
          o = H.out(d()); run.pending = null; sync(); if (!save()) yield function () { return false; };
          A.sfx('draw', { sec: 0.5 }); A.wide(true); yield* T.arrive(o.side, falls(o)); fall(o); break;
        }
        o = H.play(d(), m, sealed.move);
        G.brain.observe(sealed.ctx, sealed.tell, m, sealed.move, MOVES);
        R.Forge.noteSlip(run, d(), o.turn, sealed);
        run.pending = null; sync(); if (!save()) yield function () { return false; };
        S.rSigil = S.pSigil = 'crack'; S.rSigilT = S.pSigilT = 0; S.shownR = o.rm; S.shownP = o.pm; A.sfx('crack'); yield 0.09; S.rSigil = S.pSigil = 'open'; told_ = 0.6; A.wide(true); yield 0.16;
        yield* T.link(i, o, calls(o.val)); way(o.val);
        if (o.fall) { A.word(o.fall.side === 'r' ? 'NOW IT ARRIVES' : o.fall.side ? 'IT WAS MEANT FOR YOU' : 'NOTHING ARRIVES', o.fall.side === 'r' ? 21 : o.fall.side ? 19 : 9); yield* T.arrive(o.fall.side, falls(o.fall)); fall(o.fall); }
        else yield* T.again();
        S.rSigil = S.pSigil = 'gone';
      }
      A.wide(false); on = false; val = 0; K.syncHp(); K.setLegal();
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
      K.syncHp(); o = H.odds(duel); ask_ = { t: 0, o: o, n: Math.round(G.brain.honesty(o.truth) * 10) }; A.show(sealed.tell); T.show(sealed.tell); S.tell = sealed.tell; S.noStance = false;
      for (i = 0, q = {}; i < 3; i++) { m = MOVES[i]; q[m] = { hit: '+' + o.win, c: 21, risk: '-' + o.lose, dead: false, tag: null, col: 19, t: 0.25 }; S.legal[m] = true; }
      A.odds(q); S.legal.B = true; S.only = null; S.hint = null; S.infoLine = null; S.glow = null; S.press = null; S.choice = null; S.fourth = true; S.idleT = 0;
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
    function col(l) { return l > 0 ? 21 : l < 0 ? 19 : 9; }
    // What is on its way, under the feet of the one in the middle: green goes to him, red to you
    function hud(g) {
      var y, w, n = Math.abs(val);
      if (!on || !val || told_ > 0 || ask_) return;                // while you choose, the line at the top says it, and the sign stands here
      y = A.floor(); y += L.bandY - 27 - L.floorY + Math.min(24, Math.max(0, y - L.floorY));                // under his feet: he stands on it
      w = String(n).length * 9 + 5; y -= Math.round(pop > 0 ? pop * 24 : 0);
      g.fillStyle = hex(col(val)); g.fillRect(90 - w - 1, y - 4, 2 * w + 2, 29); g.fillStyle = hex(1); g.fillRect(90 - w, y - 3, 2 * w, 27);
      R.Font.draw(g, String(n), 90, y, pop > 0 && Math.floor(S.clock * 20) & 1 ? 23 : col(val), BIG);
    }
    // One column for each of his moves: what it does to those who stand there
    function cell(g, x, r, q) {
      R.Font.draw(g, 'IT ' + DOES[r], x, L.bandY + 5, COL[r], C2);
      var a = q.add ? '+' + q.add + ' ' : '', n = q.broke.length, w = R.Font.width(a) + n * 9 + R.Font.width('GONE'), i, l;      // the past moves he breaks, as the buttons draw them
      if (!n) { R.Font.draw(g, a ? '+' + q.add : 'NOTHING', x, L.bandY + 14, a ? 21 : 9, C2); return; }
      l = x - (w >> 1); if (a) R.Font.draw(g, a, l, L.bandY + 14, 21); l += R.Font.width(a);
      for (i = 0; i < n; i++) R.Art.sprite(g, 'mini_' + q.broke.charAt(i), l + i * 9, L.bandY + 14);
      R.Font.draw(g, 'GONE', l + n * 9, L.bandY + 14, 19);
    }
    function over(g) {
      var o, y = L.btnY - 34, p, c, w, i, s;
      if (!ask_ || !S.input) return;
      o = ask_.o; c = col(o.val);
      g.fillStyle = hex(1); g.fillRect(0, L.bandY + 1, 180, L.btnY - L.bandY - 1);
      if (o.list) for (i = 0; i < 3; i++) cell(g, 31 + i * 59, MOVES[i], o.by[MOVES[i]]); else R.Font.draw(g, 'NOBODY STANDS WITH YOU', 90, L.bandY + 9, 9, C2);
      g.fillStyle = hex(1); g.fillRect(0, L.arenaY + 1, 180, 31);
      R.Font.draw(g, o.val > 0 ? o.out + ' DAMAGE ON ITS WAY TO IT' : o.val < 0 ? o.out + ' DAMAGE ON ITS WAY TO YOU' : 'NOTHING IS ON ITS WAY', 90, L.arenaY + 3, c, C2);
      R.Font.draw(g, !o.list ? 'IT BROKE ALL OF YOUR PAST' : o.left === R.Echo7.TUNE.LINKS ? 'YOUR PAST MOVE PLAYS AGAIN' : 'YOUR PAST MOVES PLAY AGAIN', 90, L.arenaY + 13, 9, C2);
      p = ['SHOWS', WORD[S.tell], 'TRUE ' + (S.slip && S.slip.k ? 0 : ask_.n) + ' TIMES IN 10']; for (i = w = 0; i < 3; i++) w += R.Font.width(p[i]) + 6; w = 93 - (w >> 1);
      for (i = 0; i < 3; i++) { R.Font.draw(g, p[i], w, L.arenaY + 23, i === 1 ? COL[S.tell] : 9); w += R.Font.width(p[i]) + 6; }
      p = S.press === 'B' ? 1 : 0; s = 172; g.fillStyle = hex(p ? 23 : c); g.fillRect(90 - (s >> 1), y + p, s, 22); g.fillStyle = hex(3); g.fillRect(91 - (s >> 1), y + 1 + p, s - 2, 20);
      R.Font.draw(g, o.val > 0 ? 'LET IT COME: IT TAKES ' + o.out : o.val < 0 ? 'LET IT COME: YOU TAKE ' + o.out : 'LET IT END HERE', 90, y + 4 + p, 23, C2);
      R.Font.draw(g, o.outDead ? 'AND IT KILLS YOU' : o.left > 1 ? 'OR TAP A MOVE TO ADD IT' : 'OR TAP ONE LAST MOVE TO ADD IT', 90, y + 13 + p, o.outDead ? 19 : 9, C2);
    }
    function update(dt) { if (pop > 0) pop -= dt; if (ask_) ask_.t += dt; if (told_ > 0 && (told_ -= dt) <= 0 && on && !ask_) S.rSigil = S.pSigil = 'gone'; }
    return { begin: begin, loop: loop, hud: hud, over: over, update: update, on: function () { return on; }, asking: function () { return !!ask_; }, held: function () { return val; } };
  }
  R.Echo7Scene = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
