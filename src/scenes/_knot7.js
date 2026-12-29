// SHOW ME MY RIVAL - the strings: the frozen choice of the Wager. Rules: src/game/knot7.js. Movement: scene7_knot.js.
// _altar.js hands an exchange over to begin() when the rules keep its hit in the air, and a turn over to loop() when the game was closed while they
// hung there. His answer is a local of ask(), saved before the buttons light, like every seal of this fight.
(function (R) {
  'use strict';
  var MOVES = ['S', 'G', 'F'], COL = { S: 19, G: 28, F: 30 }, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, C2 = { align: 'center' }, BIG = { align: 'center', shadow: 1, scale: 3 };
  function hex(i) { return R.Pal.hex[i]; }

  // A: as for R.Press7Scene, and wide(on): the whole screen for what happens between two choices; floor(): where the boards are then
  function create(A) {
    var E = R.Engine, G = R.Game, H = R.Knot7, S = A.S, K = A.K, L = A.L, st = A.st, T = st.knot, on = false, pot = 0, lead = 0, pop = 0, ask_ = null, told_ = 0;
    T.told = function () { A.word('IT IS STRUNG AGAIN', 19); };
    function d() { return S.duel; }
    function save() { if (!G.save() && R.Save.stale) { G.reboot(); return false; } return true; }
    function sync() { G.run.pHp = Math.max(0, d().p.hp); }
    function ahead(k) { return k.lead > 0 ? 'p' : k.lead < 0 ? 'r' : (/[pr]c*$/.exec(k.path) || [k.by])[0].charAt(0); }      // who hangs higher: the one in front, or the one who hit last
    function hang(n, l) { pot = n; lead = l; pop = 0.4; A.sfx('string', { pitch: 0.7 + n * 0.03 }); E.buzz(l < 0 ? [30, 30, 60] : 20); }
    function fall(f) {
      var i;
      A.wide(false); if (!f || f.told) return; f.told = true; pot = 0;      // the bars are back in time to show it
      if (f.side === 'x') { K.hurt('r', Math.min(f.n, S.hp.r)); A.num('r', '-' + f.n, 19, true); if (f.both) { K.hurt('p', Math.min(f.n, S.hp.p)); A.num('p', '-' + f.n, 19, true); } }
      else if (f.n > 0) { K.hurt(f.side, Math.min(f.n, S.hp[f.side])); A.num(f.side, '-' + f.n, 19, true); }
      E.buzz([30, 40, 120]); for (i = 0; i < f.events.length; i++) if (f.events[i].t === 'saved') A.num(f.events[i].side || f.side, 'NOT YET', 23, false, 16);
    }
    function falls(f) { return { hit: function () {}, fall: function () { fall(f); }, mark: function () { pop = 0.3; E.buzz(30); }, dead: d().over || null, kneel: true }; }
    function calls(n, l) { return { hit: function (k) { hang(n, l); pop = 0.2 + 0.2 * k; }, fall: function () {} }; }

    function* begin() {
      var k = H.of(d()); on = true; S.rSigil = S.pSigil = 'gone'; S.stamp = S.glass = null; pot = 0; A.wide(true);
      T.vary = (G.run.seed >>> 0) % 2; A.word('EVERY MOVE IS A STRING', 23);
      yield* T.open(k.by, k.first, k, calls(k.pot, k.lead));
      yield* loop();
    }
    function* loop() {
      var k, i, m, o, sealed, run = G.run, side, lp;
      on = true; S.noSkip = true; T.vary = (G.run.seed >>> 0) % 2;
      while ((k = H.of(d()))) {
        i = k.n; pot = k.pot; lead = k.lead; T.freeze(k, ahead(k)); A.wide(false);
        sealed = yield* ask();
        m = S.choice; if (!sealed) return;
        if (m === 'B') {
          side = k.lead; o = H.out(d()); run.pending = null; sync(); if (!save()) yield function () { return false; };
          A.sfx('draw', { sec: 0.5 }); pot = side ? pot : 0; A.wide(true);
          if (side > 0) yield* T.cutloose(falls(o)); else if (side < 0) yield* T.fall('p', falls(o), true); else yield* T.down(falls(o));
          fall(o); break;
        }
        lp = H.legal(d(), 'p'); o = H.play(d(), m, sealed.move);
        G.brain.observe(sealed.ctx, sealed.tell, m, sealed.move, lp);
        R.Forge.noteSlip(run, d(), o.turn, sealed);
        run.pending = null; sync(); if (!save()) yield function () { return false; };
        S.rSigil = S.pSigil = 'crack'; S.rSigilT = S.pSigilT = 0; S.shownR = o.rm; S.shownP = o.pm; A.sfx('crack'); yield 0.09; S.rSigil = S.pSigil = 'open'; told_ = 0.6; A.wide(true); yield 0.16;
        side = o.lead > 0 ? 'p' : o.lead < 0 ? 'r' : o.winner || ahead(k);
        yield* T.link(i, o, side, calls(o.pot, o.lead)); hang(o.pot, o.lead);
        if (o.last) { A.word('THE LAST STRING PLAYS ITSELF', 23); yield* T.last(o.last, side, calls(o.pot, o.last.lead)); hang(o.pot, o.last.lead); }
        if (o.fall) {
          if (o.fall.side === 'x') { A.word('EVEN. BOTH FALL', 23, true); yield* T.both(falls(o.fall)); } else { if (!o.last) A.word(o.fall.side === 'r' ? 'IT CANNOT CATCH YOU' : 'YOU CANNOT CATCH IT', o.fall.side === 'r' ? 21 : 19); yield* T.fall(o.fall.side, falls(o.fall)); }
          fall(o.fall);
        }
        S.rSigil = S.pSigil = 'gone';
      }
      A.wide(false); on = false; pot = 0; K.syncHp(); K.setLegal();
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
      for (i = 0, q = {}; i < 3; i++) q[MOVES[i]] = { hit: o.n[MOVES[i]] ? o.n[MOVES[i]] + ' LEFT' : 'GONE', c: o.n[MOVES[i]] ? 21 : 8, risk: '', dead: false, tag: null, col: 19, t: 0.25 };
      A.odds(q);
      m = H.legal(duel, 'p'); for (i = 0; i < 3; i++) S.legal[MOVES[i]] = m.indexOf(MOVES[i]) >= 0; S.legal.B = true; S.only = null; S.hint = null; S.infoLine = null; S.glow = null; S.press = null; S.choice = null; S.fourth = true; S.idleT = 0;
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
    // While the world waits it hangs on two ropes right over the head of whoever it would fall on
    function weight(g) {
      var a = lead > 0 ? st.r : st.p, w = String(pot).length * 9 + 5, x = Math.max(w + 3, Math.min(177 - w, st.screenX(a))), y = L.arenaY + 46, c = col(lead), i;
      for (i = -1; i < 2; i += 2) { g.fillStyle = hex(1); g.fillRect(x + i * (w - 4) - 1, L.arenaY + 32, 3, 14); g.fillStyle = hex(c); g.fillRect(x + i * (w - 4), L.arenaY + 32, 1, 14); }
      g.fillStyle = hex(c); g.fillRect(x - w - 1, y - 4, 2 * w + 2, 29); g.fillStyle = hex(1); g.fillRect(x - w, y - 3, 2 * w, 27); R.Font.draw(g, String(pot), x, y, c, BIG);
    }
    // What hangs there, between the two of them and under their feet, on the boards: it is nobody's until it falls
    function hud(g) {
      var y, x, w;
      if (!on || !pot || told_ > 0) return;
      if (ask_ && lead) { weight(g); return; }
      y = A.floor() + L.bandY - 42 - L.floorY;                                                       // on the boards, where nobody is standing any more
      x = 90; w = String(pot).length * 9 + 5; y -= Math.round(pop > 0 ? pop * 24 : 0);
      g.fillStyle = hex(col(lead)); g.fillRect(x - w - 1, y - 4, 2 * w + 2, 29); g.fillStyle = hex(1); g.fillRect(x - w, y - 3, 2 * w, 27);
      R.Font.draw(g, String(pot), x, y, pop > 0 && Math.floor(S.clock * 20) & 1 ? 23 : col(lead), BIG);
    }
    function cell(g, x, name, l, n) { R.Font.draw(g, name, x, L.bandY + 5, 9, C2); R.Font.draw(g, l > 0 ? 'IT \u2665-' + n : l < 0 ? 'YOU \u2665-' + n : 'BOTH \u2665-' + Math.ceil(n / 2), x, L.bandY + 14, col(l), C2); }
    // The last string of each plays itself, and everybody can see which one that will be: so this is not a guess any more, but a table
    function ends(g, x, e) {
      var i, m, y = L.bandY + 5, t, w; if (!e) return;
      for (i = 0; i < 3; i++) { m = MOVES[i]; if (!(m in e)) continue; t = e[m] > 0 ? 'WIN' : e[m] < 0 ? 'LOSE' : 'TIE'; w = R.Font.width(WORD[m] + ': ' + t); R.Font.draw(g, WORD[m] + ':', x - (w >> 1), y, COL[m]); R.Font.draw(g, t, x - (w >> 1) + R.Font.width(WORD[m] + ': '), y, col(e[m])); y += 9; }
    }
    // His strings, as his buttons would be: a short end of each, in its colour, and its letter
    function strings(g, y) {
      var o = ask_.o, i, m, x, s = WORD, h = o.end ? 'IF IT PLAYS' : 'IT HAS', w = R.Font.width(h), n; for (i = 0; i < 3; i++) if ((n = o.r.split(MOVES[i]).length - 1)) w += 6 + R.Font.width(s[MOVES[i]] + (n > 1 ? ' x2' : ''));
      x = 90 - (w >> 1); R.Font.draw(g, h, x, y, 9); x += R.Font.width(h) + 6;
      for (i = 0; i < 3; i++) { m = MOVES[i]; n = o.r.split(m).length - 1; if (!n) continue; m = s[m] + (n > 1 ? ' x2' : ''); R.Font.draw(g, m, x, y, COL[MOVES[i]]); x += R.Font.width(m) + 6; }
    }
    // What it shows, in the colour of the move, and how often that is true. Three pieces, so that none is written over another
    function said(g, y) {
      var t = ['SHOWS', WORD[S.tell], S.slip && S.slip.k ? 'A LIE' : 'TRUE ' + ask_.n + ' TIMES IN 10'], w = t.map(function (s) { return R.Font.width(s); }), x = 90 - ((w[0] + w[1] + w[2] + 12) >> 1), i;
      for (i = 0; i < 3; i++) { R.Font.draw(g, t[i], x, y, i === 1 ? COL[S.tell] : 9); x += w[i] + 6; }
    }
    function over(g) {
      var o, y = L.btnY - 34, s, p, c;
      if (!ask_ || !S.input) return;
      o = ask_.o; p = S.press === 'B'; c = col(o.lead);
      g.fillStyle = hex(1); g.fillRect(0, L.bandY + 1, 180, L.btnY - L.bandY - 1);
      if (o.end) for (s = 0; s < 3; s++) ends(g, 31 + s * 59, o.end[MOVES[s]]);                    // the last choice: how it ends, over each of your moves
      else { cell(g, 31, 'WIN', 1, o.next); cell(g, 90, 'TIE', o.lead, o.next); cell(g, 149, 'LOSE', -1, o.next); }
      g.fillStyle = hex(1); g.fillRect(0, L.arenaY + 1, 180, 31);
      R.Font.draw(g, o.pot + ' DAMAGE HANGS OVER ' + (o.lead > 0 ? 'IT' : o.lead < 0 ? 'YOU' : 'YOU BOTH'), 90, L.arenaY + 3, c, C2);
      strings(g, L.arenaY + 13); said(g, L.arenaY + 23); p = S.press === 'B';
      s = 172; g.fillStyle = hex(p ? 23 : c); g.fillRect(90 - (s >> 1), y + (p ? 1 : 0), s, 22); g.fillStyle = hex(3); g.fillRect(91 - (s >> 1), y + 1 + (p ? 1 : 0), s - 2, 20);
      R.Font.draw(g, o.lead > 0 ? 'CUT NOW: IT TAKES ' + o.out : o.lead < 0 ? 'LET GO: YOU TAKE ' + o.out : 'LET GO NOW: NOBODY IS HURT', 90, y + 4 + (p ? 1 : 0), 23, C2);
      R.Font.draw(g, o.outDead ? 'AND IT KILLS YOU' : o.end ? 'OR PICK: THE LOSER TAKES ' + o.next : 'OR PLAY A MOVE. ' + o.left + ' LEFT', 90, y + 13 + (p ? 1 : 0), o.outDead ? 19 : 9, C2);
    }
    function update(dt) { if (pop > 0) pop -= dt; if (ask_) ask_.t += dt; if (told_ > 0 && (told_ -= dt) <= 0 && on && !ask_) S.rSigil = S.pSigil = 'gone'; }
    return { begin: begin, loop: loop, hud: hud, over: over, update: update, on: function () { return on; }, asking: function () { return !!ask_; }, held: function () { return pot; } };
  }
  R.Knot7Scene = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
