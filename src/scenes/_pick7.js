// SHOW ME MY RIVAL - the held moments of the Scale and the Page. Rules: src/game/weigh7.js (altar.pick, R.Weigh7.odds, R.Weigh7.answer). Movement: scene7_scale.js, scene7_page.js.
// Nothing is sealed here and nothing is hidden: two answers, and what each of them does stands on it. _altar.js calls begin() inside the exchange that made the
// offer, and loop() when the game was closed in the middle of it.
//   the Scale   he has caught the edge: STAND or LEAP AFTER IT. You have caught it: LET GO or DRAG IT DOWN. Asked after the exchange has been shown
//   the last stage   he was caught and stands up: ONE MORE BLOW or BREATHE. Asked after the exchange has been shown
//   the Page    the move with three strokes has won while you are hurt, and one has landed: the other two go INTO IT or ONTO YOU. Asked before the exchange is
//               shown, for it says what the exchange is
(function (R) {
  'use strict';
  var C2 = { align: 'center' }, BEATS = { S: 'F', G: 'S', F: 'G' };
  function box(g, c, x, y, w, h) { g.fillStyle = R.Pal.hex[c]; g.fillRect(x, y, w, h); }

  // A: as for R.Press7Scene
  function create(A) {
    var E = R.Engine, G = R.Game, S = A.S, K = A.K, L = A.L, st = A.st, on = false, ask_ = null;
    function d() { return S.duel; }
    function of() { return d().altar.pick || null; }
    function healed(evs) { for (var i = 0, n = 0; i < evs.length; i++) if (evs[i].t === 'heal') n += evs[i].n; return n; }
    function sum(evs, side) { var i, n = 0; for (i = 0; i < evs.length; i++) if (evs[i].t === 'dmg' && evs[i].side === side) n += evs[i].n; return n; }
    function* ask() {
      var q = of(), o = R.Weigh7.odds(d()), y = o.yes, n = o.no, yes, evs, me = q.who === 'p', i, M = ['S', 'G', 'F'];
      ask_ = q.id === 4 ? { head: 'IT STANDS UP AGAIN. AND YOU?', yes: 'ONE MORE BLOW', ys: 'NEXT HIT WINS: YOURS OR ITS', no: 'BREATHE: ' + (n.heal ? '+' + n.heal + ' AND ' : '') + 'YOU BLOCK ' + n.block, ns: 'IT GETS ' + n.back + ' BACK' } :
        q.id === 12 ? { head: 'ONE STROKE HIT. TWO ARE LEFT', yes: 'INTO IT: IT LOSES ' + y.r + ' MORE', ys: y.r >= d().r.hp ? 'THAT ENDS IT' : 'THE PENCIL CUTS ON', no: 'ONTO YOU: YOU GET ' + n.heal + ' BACK', ns: 'THEY CLOSE YOUR LAST WOUND' } :
        me ? { head: 'YOU HANG BY ONE HAND', yes: 'DRAG IT DOWN: IT LOSES ' + y.r, ys: 'YOU LOSE ' + y.p, no: 'LET GO', ns: 'YOU LOSE ' + n.p + (d().p.status.bleed > 0 && d().p.hp - n.p > 1 ? ', BLEED 1. IT HANGS LOW' : ', IT HANGS 1 LOW') } :
          { head: 'IT HANGS BY ONE HAND', yes: 'LEAP AFTER IT: IT LOSES ' + y.r, ys: 'THEN YOU HANG 2 LOW', no: 'STAND: IT LOSES ' + n.r, ns: 'THEN THE SCALE IS LEVEL' };
      A.show(null); S.tell = null; A.odds({}); for (i = 0; i < 3; i++) S.legal[M[i]] = true; S.legal.B = true; S.only = S.hint = S.infoLine = S.glow = S.press = S.choice = null; S.fourth = true; S.idleT = 0;
      S.input = true;
      yield function () { return S.choice !== null; };
      S.input = false; S.fourth = false; S.legal.B = false; yes = S.choice === 'B'; ask_ = null; A.sfx('select'); E.buzz(8);
      evs = R.Weigh7.play(d(), yes ? 'S' : 'G').events; G.run.pHp = Math.max(0, d().p.hp); if (!G.save() && R.Save.stale) { G.reboot(); yield function () { return false; }; }
      return { yes: yes, ev: evs };
    }
    function pay(evs) { return function (w) { var i, e; for (i = 0; i < evs.length; i++) { e = evs[i]; if (e.t !== 'dmg' || e.side !== w || e.paid) continue; e.paid = true; K.hurt(w, Math.min(e.n, S.hp[w])); A.num(w, '-' + e.n, 19, true); E.buzz([40, 30, 90]); return; } }; }
    function open_() { on = true; S.noSkip = true; S.rSigil = S.pSigil = 'gone'; }
    function shut() { on = false; S.noSkip = false; A.wide(false); K.syncHp(); K.setLegal(); }
    function* edge() {
      var q = of(), a, hurt; open_(); A.wide(true); yield* st.quick(R.Slide11(st, q.who, true)); A.wide(false); a = yield* ask(); hurt = pay(a.ev); A.wide(true); st.opts.tilt = d().altar.tilt || 0; yield* st.quick(R.Drop11(st, q.who, hurt, a.yes)); hurt('p'); hurt('p'); hurt('r'); hurt('r');
      st.opts.tipx = null; shut();
    }
    // play(n): the exchange itself, with what it takes now
    function* strokes(play) {
      var q = of(), a; open_(); A.wide(false); yield* st.quick(R.Held12(st, q.move)); a = yield* ask(); A.wide(true); yield* st.quick(R.Done12(st, a.yes)); st.opts.ink = d().altar.ink; yield* play(a.ev, sum(a.ev, 'r'), pay(a.ev)); if (healed(a.ev)) { A.num('p', '+' + healed(a.ev), 28, true); K.syncHp(); yield 0.3; } shut();
    }
    // the last stage: he stands up. Nobody moves until you have said how it ends
    function* rises() {
      var a, i, e; open_(); A.wide(true); st.breathe(true); A.sfx('mind', { pitch: 0.5 }); yield 0.5; a = yield* ask(); st.breathe(false);
      if (a.yes) { A.word('ONE MORE BLOW', 23, true); A.sfx('seal'); E.buzz([20, 40, 90]); }
      for (i = 0; i < a.ev.length; i++) { e = a.ev[i]; if (e.t === 'heal') A.num(e.side, '+' + e.n, 28, true); }
      K.syncHp(); yield 0.6; shut();
    }
    function* begin(play) { if (of().id === 4) { yield* rises(); return; } if (of().id === 12) yield* strokes(play); else yield* edge(); }
    function* loop() {
      var m = of().move; if (of().id === 4) { yield* rises(); return; } if (of().id === 11) { yield* edge(); return; }
      yield* strokes(function* (ev, n, hurt) { yield* st.quick(st.exchange({ pm: m, rm: BEATS[m], clash: false, winner: 'p', dmgP: 0, dmgR: n, events: ev }, { hit: function () { hurt('r'); hurt('r'); } })); });
    }
    function button(g, y, a, b, c, p) { var o = p ? 1 : 0; box(g, p ? 23 : c, 4, y + o, 172, 22); box(g, 3, 5, y + 1 + o, 170, 20); R.Font.draw(g, a, 90, y + 4 + o, 23, C2); R.Font.draw(g, b, 90, y + 13 + o, 9, C2); }
    function over(g) {
      if (!ask_ || !S.input) return; var y = L.btnY - 34, p = S.press;
      box(g, 1, 0, L.bandY + 1, 180, L.btnY + L.btnH - L.bandY); R.Font.draw(g, ask_.head, 90, L.bandY + 8, 21, C2);
      button(g, y, ask_.yes, ask_.ys, 21, p === 'B'); button(g, L.btnY + (L.btnH >> 1) - 11, ask_.no, ask_.ns, 9, p && p !== 'B');
    }
    return { begin: begin, loop: loop, over: over, on: function () { return on; }, asking: function () { return !!ask_; } };
  }
  R.Pick7Scene = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
