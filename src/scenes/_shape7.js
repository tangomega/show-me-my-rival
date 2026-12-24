// SHOW ME MY RIVAL - the shapes: the held moment of the Thief. Rules: src/game/shape7.js. Movement: scene7_shape.js.
// _altar.js calls begin() when the exchange that tore your move out of his hand has been shown, and loop() when the game was closed in the middle of it. His
// answer is a local of ask(), saved before the buttons light, like every seal of this fight. The three buttons are the three places, as they lie in the picture.
(function (R) {
  'use strict';
  var MOVES = ['S', 'G', 'F'], BX = { S: 4, G: 62, F: 120 }, NAME = { S: 'WINDOW', G: 'DOOR', F: 'STAIRS' }, C2 = { align: 'center' }, BIG = { align: 'center', shadow: 1, scale: 3 };
  function hex(i) { return R.Pal.hex[i]; }

  // A: as for R.Knot7Scene
  function create(A) {
    var E = R.Engine, G = R.Game, H = R.Shape7, S = A.S, K = A.K, L = A.L, st = A.st, T = st.shape, on = false, ask_ = null;
    function d() { return S.duel; }
    function save() { if (!G.save() && R.Save.stale) { G.reboot(); return false; } return true; }
    function sync() { G.run.pHp = Math.max(0, d().p.hp); }
    function AUD() { return R.Audio; }
    // o: one cut. Whoever does not live through it loses the last of it only to the scissors
    function numbers(o) {
      var left = o.n, w = o.side;
      function take(n) { n = Math.min(n, left); left -= n; if (!n) return; K.hurt(w, Math.min(n, S.hp[w])); A.num(w, '-' + n, 19, true); E.buzz([30, 40, 80]); }
      return {
        hit: function () { A.word(o.found ? 'FOUND' : 'NOT FOUND', o.found === (o.hides === 'r') ? 21 : 19); take(o.over ? left - 1 : left); },
        fall: function () { var i; take(left); for (i = 0; i < o.events.length; i++) if (o.events[i].t === 'saved') A.num(o.events[i].side || w, 'NOT YET', 23, false, 16); },
        dead: o.over || null, kneel: true
      };
    }

    function* begin() {
      on = true; S.noSkip = true; S.rSigil = S.pSigil = 'gone'; S.infoLine = S.stamp = S.glass = S.tell = null; A.wide(true);
      yield* T.open(); A.word('ONE OF THEM IS NOT PAPER', 23);
      yield* loop();
    }
    function* loop() {
      var k, o, sealed, run = G.run;
      on = true; S.noSkip = true;
      while ((k = H.of(d()))) {
        T.freeze(k); A.wide(false);
        sealed = yield* ask();
        if (!sealed) return;
        o = H.play(d(), S.choice, sealed.move);
        R.Forge.noteSlip(run, d(), o.turn, sealed);
        run.pending = null; sync(); if (!save()) yield function () { return false; };
        A.wide(true); yield* T.cut(o, numbers(o));
        if (o.over) break;
        if (!o.done) yield* T.between(false); else if (!o.half) { yield* T.swap(); A.word('NOW THEY ARE ALL YOU', 23); } else yield* T.rise();
      }
      A.wide(false); on = false; K.syncHp(); K.setLegal();
    }
    // Nobody moves. He has made up his mind; the player has all the time there is.
    function* ask() {
      var run = G.run, duel = d(), key = H.key(duel), q = run.pending, ctx = R.Combat.ctx(duel), sealed, o, i, m, cfg = A.cfg();
      if (q && q.key === key && q.turn === duel.turn && q.phase === duel.phase) sealed = q.sealed;
      else {
        if (R.Save.stale || R.Save.check()) { G.reboot(); yield function () { return false; }; return null; }
        sealed = H.seal(duel, G.brain, { ctx: ctx, exploit: cfg.exploit, rng: G.rng });
        run.pending = { sealed: sealed, turn: duel.turn, n: duel.n, phase: duel.phase, called: null, key: key };
        if (!save()) { yield function () { return false; }; return null; }
      }
      K.syncHp(); o = H.odds(duel); ask_ = { t: 0, o: o, n: Math.round(G.brain.honesty(o.truth) * 10), step: sealed.step }; A.show(sealed.tell); T.show(sealed.tell, o.hides === 'p'); S.tell = sealed.tell; S.noStance = false;
      if (o.n && o.hides === 'r') { A.sfx(sealed.step ? 'step' : 'silence', { pitch: 0.9 }); }
      for (i = 0, q = {}; i < 3; i++) { m = MOVES[i]; q[m] = { hit: '', c: 21, risk: '', dead: false, tag: null, col: 19, t: 0.25 }; S.legal[m] = o.can.indexOf(m) >= 0; }
      A.odds(q); S.legal.B = false; S.only = null; S.hint = null; S.infoLine = null; S.glow = null; S.press = null; S.choice = null; S.fourth = false; S.idleT = 0;
      if (AUD() && AUD().breath) AUD().breath(true);
      S.input = true;
      yield function () { return S.choice !== null; };
      S.input = false; ask_ = null; A.show(null); if (AUD() && AUD().breath) AUD().breath(false);
      A.sfx('select'); E.buzz(8);
      return sealed;
    }

    // ---------------------------------------------------------------- drawing
    function icon(g, m, x, y, c) {
      var i; g.fillStyle = hex(c);
      if (m === 'S') { g.fillRect(x - 8, y, 17, 1); g.fillRect(x - 8, y + 12, 17, 1); g.fillRect(x - 8, y + 6, 17, 1); g.fillRect(x - 8, y, 1, 13); g.fillRect(x, y, 1, 13); g.fillRect(x + 8, y, 1, 13); }
      else if (m === 'G') { g.fillRect(x - 5, y - 1, 11, 1); g.fillRect(x - 5, y - 1, 1, 14); g.fillRect(x + 5, y - 1, 1, 14); g.fillRect(x + 2, y + 6, 2, 2); }
      else for (i = 0; i < 4; i++) g.fillRect(x - 8 + i * 4, y + 9 - i * 3, 17 - i * 4, 3);
    }
    function over(g) {
      var o, i, m, x, y, dn, can, mine, a, n;
      if (!ask_ || !S.input) return;
      o = ask_.o; mine = o.hides === 'p'; g.fillStyle = hex(1); g.fillRect(0, L.bandY + 1, 180, L.btnY + L.btnH - L.bandY + 2);
      y = L.btnY - 41;
      if (mine) { R.Font.draw(g, 'IT CUTS YOUR SHAPE: YOU TAKE ' + o.hit + (o.hit >= o.php ? '!' : ''), 90, y, 19, C2); R.Font.draw(g, o.last ? 'IT CUTS PAPER: YOU COME OUT' : 'IT CUTS PAPER: ONE CUT LEFT', 90, y + 10, 21, C2); }
      else { R.Font.draw(g, 'CUT THE RIGHT ONE: IT TAKES ' + o.hit, 90, y, 21, C2); R.Font.draw(g, o.last ? 'CUT PAPER: IT COMES OUT' : 'CUT PAPER: ONE CUT LEFT', 90, y + 10, 19, C2); }
      R.Font.draw(g, 'UNFOUND TWICE, ' + (mine ? 'YOU HIT' : 'IT HITS') + ' FOR:', 90, y + 26, 9, C2);
      for (i = 0; i < 3; i++) {
        m = MOVES[i]; x = BX[m]; can = o.can.indexOf(m) >= 0; dn = S.press === m && can ? 1 : 0; y = L.btnY + dn; n = o.worth[m];
        g.fillStyle = hex(can ? 21 : 5); g.fillRect(x, y, 56, L.btnH); g.fillStyle = hex(3); g.fillRect(x + 1, y + 1, 54, L.btnH - 2); g.fillStyle = hex(1); g.fillRect(x + 2, y + 2, 52, 1);
        if (can) R.Font.draw(g, String(n), x + 40, y + 6, mine ? 21 : 19, BIG); icon(g, m, x + (can ? 16 : 28), y + 9, can ? 23 : 5);
        R.Font.draw(g, can ? NAME[m] : 'GONE', x + 28, y + L.btnH - 12, can ? 23 : 5, C2);
      }
      g.fillStyle = hex(1); g.fillRect(0, L.arenaY + 1, 180, 31); a = 'TRUE ' + ask_.n + ' IN 10';
      R.Font.draw(g, (mine ? 'WHERE DO YOU HIDE? CUT ' : 'WHICH ONE IS IT? CUT ') + (o.n + 1) + ' OF ' + o.of, 90, L.arenaY + 3, 23, C2);
      R.Font.draw(g, (mine ? 'IT EYES THE ' : 'EYES IN THE ').replace('IN THE', S.tell === 'F' && !mine ? 'ON THE' : 'IN THE') + NAME[S.tell] + '. ' + a, 90, L.arenaY + 13, 9, C2);
      R.Font.draw(g, mine ? o.at ? 'YOU ARE ' + (o.at === 'F' ? 'ON' : 'IN') + ' THE ' + NAME[o.at] + '. STAY OR GO' : 'ONLY YOU KNOW WHICH IS YOU' : !o.n ? 'IF IT MOVES, YOU HEAR A STEP' : ask_.step ? 'YOU HEARD A STEP: IT HAS MOVED' : 'NOT A SOUND: IT HAS NOT MOVED', 90, L.arenaY + 23, !mine && o.n ? 28 : 9, C2);
    }
    function update(dt) { if (ask_) ask_.t += dt; }
    return { begin: begin, loop: loop, over: over, update: update, on: function () { return on; }, asking: function () { return !!ask_; } };
  }
  R.Shape7Scene = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
