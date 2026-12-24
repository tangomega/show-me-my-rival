// SHOW ME MY RIVAL - the house: the held moment of the Toll. Rules: src/game/heave7.js. Movement: scene7_heave.js.
// _altar.js calls begin() when the exchange the bell fell on has been shown, and loop() when the game was closed in the middle of it. His answer is a local
// of ask(), saved before the buttons light, like every seal of this fight. The three buttons are the same three, but here they say how much.
(function (R) {
  'use strict';
  var MOVES = ['S', 'G', 'F'], BX = { S: 4, G: 62, F: 120 }, NAME = { S: 'HAND', G: 'SHOULDER', F: 'RUN' }, C2 = { align: 'center' }, CR = { align: 'right' }, BIG = { align: 'center', shadow: 1, scale: 3 };
  function hex(i) { return R.Pal.hex[i]; }

  // A: as for R.Knot7Scene
  function create(A) {
    var E = R.Engine, G = R.Game, H = R.Heave7, AMT = H.AMT, S = A.S, K = A.K, L = A.L, st = A.st, T = st.heave, on = false, val = 0, pop = 0, ask_ = null, said = null;
    function d() { return S.duel; }
    function save() { if (!G.save() && R.Save.stale) { G.reboot(); return false; } return true; }
    function sync() { G.run.pHp = Math.max(0, d().p.hp); }
    function AUD() { return R.Audio; }
    // q: one pass. last: he, or you, does not live through it: then the last of it waits until the house has come down
    function numbers(q, last, none) {                       // none: no pass comes after it
      var w = q.winner === 'p' ? 'r' : 'p', left = q.n;
      function take(n) { n = Math.min(n, left); left -= n; if (!n) return; K.hurt(w, Math.min(n, S.hp[w])); A.num(w, '-' + n, 19, true); E.buzz([30, 40, 80]); }
      return {
        count: function (a, b) { said = { a: a, b: b, t: 1.5 }; val = 0; E.buzz(12); },
        hit: function (j, of) { if (j < of - 1 || !last) take(H.TUNE.HIT); },
        stays: function () { if (q.both) { val = 0; ['r', 'p'].forEach(function (s) { if (!q.both[s]) return; K.hurt(s, Math.min(q.both[s], S.hp[s])); A.num(s, '-' + q.both[s], 19, true); }); E.buzz([30, 40, 80]); A.word('EVEN: HALF OF IT FOR EACH', 23); return; } val = none ? 0 : H.of(d()) ? H.odds(d()).hit : q.carry; pop = 0.4; A.word(none ? 'EVEN: IT GOES BACK UP' : 'EVEN: THE NEXT TAKES ' + val, 23); },
        fall: function () { var i; take(left); for (i = 0; i < q.events.length; i++) if (q.events[i].t === 'saved') A.num(q.events[i].side || w, 'NOT YET', 23, false, 16); },
        dead: last ? d().over : null, kneel: true
      };
    }

    function* begin() {
      on = true; S.noSkip = true; S.rSigil = S.pSigil = 'gone'; S.infoLine = S.stamp = S.glass = S.tell = null; val = 0; A.wide(true); T.vary = ((G.run.seed >>> 0) + d().turn) % 3;
      yield* T.open(H.of(d()).by); A.word('SOMEBODY LIVES IN IT', 23);
      yield* loop();
    }
    function* loop() {
      var k, i, m, o, sealed, run = G.run;
      on = true; S.noSkip = true; T.vary = ((G.run.seed >>> 0) + d().turn) % 3;
      while ((k = H.of(d()))) {
        i = k.n; val = H.odds(d()).hit; T.freeze(k); A.wide(false);
        sealed = yield* ask();
        m = S.choice; val = 0; if (!sealed) return;
        o = H.play(d(), m, sealed.move);
        R.Forge.noteSlip(run, d(), o.turn, sealed);
        run.pending = null; sync(); if (!save()) yield function () { return false; };
        A.wide(true); yield* T.pass(i, o.one, numbers(o.one, !o.last && !!d().over), false);
        if (o.last) { val = 0; yield* T.again(i + 1); A.word('ONE LAST PUSH: ALL YOU HAVE', 23); yield* T.pass(i + 1, o.last, numbers(o.last, !!d().over, true), true); }
        if (o.done && !d().over) yield* T.rise(); else if (!o.done) yield* T.again(i + 1);
      }
      A.wide(false); on = false; val = 0; said = null; K.syncHp(); K.setLegal();
    }
    // It hangs still between them. He seals how hard; the player has all the time there is.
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
    function box(g, n, x, y, c, w) { g.fillStyle = hex(c); g.fillRect(x - w - 1, y - 4, 2 * w + 2, 29); g.fillStyle = hex(1); g.fillRect(x - w, y - 3, 2 * w, 27); R.Font.draw(g, String(n), x, y, pop > 0 && Math.floor(S.clock * 20) & 1 ? 23 : c, BIG); }
    // What it will do when it goes, on the floor under it; and, once both have gone back, how much each of them has taken
    function hud(g) {
      var y; if (!on) return;
      y = A.floor(); y += L.bandY - 27 - L.floorY + Math.min(24, Math.max(0, y - L.floorY));
      if (val && !said && !(ask_ && S.input)) box(g, val, 90, y - Math.round(pop > 0 ? pop * 24 : 0), val > H.TUNE.HIT ? 21 : 9, 14);
      if (said) { box(g, said.a, 28, y, said.a > said.b ? 21 : said.a < said.b ? 9 : 23, 14); box(g, said.b, 152, y, said.b > said.a ? 19 : said.b < said.a ? 9 : 23, 14); }
    }
    function breath(g, y, name, n, full, c, take) {
      var i, x = 78; R.Font.draw(g, name, x - 5, y, 9, CR);
      for (i = 0; i < H.TUNE.FULL; i++) { if (i >= full) break; g.fillStyle = hex(i < n ? i >= n - take ? 23 : c : 4); g.fillRect(x + i * 11, y, 8, 7); if (i >= n) { g.fillStyle = hex(1); g.fillRect(x + i * 11 + 1, y + 1, 6, 5); } }
    }
    function over(g) {
      var o, i, j, m, x, y, w, n, dn, can, c, p;
      if (on && !ask_) { g.fillStyle = hex(1); g.fillRect(0, L.btnY - 1, 180, L.btnH + 3); }
      if (!ask_ || !S.input) return;
      o = ask_.o; g.fillStyle = hex(1); g.fillRect(0, L.bandY + 1, 180, L.btnY + L.btnH - L.bandY + 2);
      n = S.press && AMT[S.press] && o.can.indexOf(S.press) >= 0 ? AMT[S.press] : 0;
      breath(g, L.bandY + 5, 'YOU HAVE', o.p, H.TUNE.FULL, 28, n); breath(g, L.bandY + 16, 'IT HAS', o.r, H.TUNE.FULL, 19, 0);
      R.Font.draw(g, o.can.length < 3 ? 'KEEP 1 BREATH FOR EACH PUSH LEFT' : o.big === o.n ? 'THIS PUSH COUNTS DOUBLE' : o.big > o.n ? 'THE NEXT PUSH COUNTS DOUBLE' : 'KEEP SOME FOR THE LAST PUSH', 90, L.btnY - 16, 9, C2);
      for (i = 0; i < 3; i++) {
        m = MOVES[i]; x = BX[m]; can = o.can.indexOf(m) >= 0; dn = S.press === m && can ? 1 : 0; y = L.btnY + dn; c = can ? 21 : 5;
        g.fillStyle = hex(c); g.fillRect(x, y, 56, L.btnH); g.fillStyle = hex(3); g.fillRect(x + 1, y + 1, 54, L.btnH - 2); g.fillStyle = hex(1); g.fillRect(x + 2, y + 2, 52, 1);
        R.Font.draw(g, String(AMT[m]), x + 28, y + 5, can ? 23 : 5, BIG);
        w = AMT[m] * 9 - 2; for (j = 0; j < AMT[m]; j++) { g.fillStyle = hex(can ? 28 : 4); g.fillRect(x + 28 - (w >> 1) + j * 9, y + 30, 7, 5); }
        R.Font.draw(g, can ? NAME[m] : 'TOO MUCH', x + 28, y + L.btnH - 12, can ? 23 : 5, C2);
      }
      g.fillStyle = hex(1); g.fillRect(0, L.arenaY + 1, 180, o.n ? 31 : 41);
      if (!o.n) R.Font.draw(g, o.by === 'p' ? 'THE BELL HIT IT: ONE BREATH LESS' : 'THE BELL HIT YOU: ONE BREATH LESS', 90, L.arenaY + 33, o.by === 'p' ? 28 : 19, C2);
      R.Font.draw(g, o.can.length > 1 ? 'PUSH ' + (o.n + 1) + ' OF ' + o.of + ': HARDER THAN IT' : 'YOU HAVE ONE BREATH TO GIVE', 90, L.arenaY + 3, 23, C2);
      R.Font.draw(g, 'WEAKER PUSH: \u2665-' + o.hit + (o.next > o.hit ? '. TIE: NEXT \u2665-' + o.next : ''), 90, L.arenaY + 13, o.hit >= o.php ? 19 : 21, C2);
      p = AMT[S.tell]; R.Font.draw(g, o.r - (o.left - 1) < 2 ? 'IT CAN ONLY PUSH 1' : 'IT SHOWS A PUSH OF ' + p + '. TRUE ' + ask_.n + ' IN 10', 90, L.arenaY + 23, 9, C2);
    }
    function update(dt) { if (pop > 0) pop -= dt; if (ask_) ask_.t += dt; if (said && (said.t -= dt) <= 0) said = null; }
    return { begin: begin, loop: loop, hud: hud, over: over, update: update, on: function () { return on; }, asking: function () { return !!ask_; }, held: function () { return val; } };
  }
  R.Heave7Scene = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
