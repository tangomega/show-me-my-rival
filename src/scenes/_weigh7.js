// SHOW ME MY RIVAL - the question of the Scale and of the Page. Rules: src/game/weigh7.js (duel.altar.pick). Movement: scene7_scale.js, scene7_page.js.
// _altar.js calls begin() when the exchange that raised it has been shown, and loop() when the game was closed in the middle of it. Nothing is sealed here:
// two buttons, and each says all of what it does. 'S' is the one that cuts, 'G' the other.
(function (R) {
  'use strict';
  var C2 = { align: 'center' }, BIG = { align: 'center', shadow: 1, scale: 2 }, BX = { S: 4, G: 92 }, BW = 84;
  // name, and what the place looks like afterwards
  var SAY = {
    r: { head: 'IT HANGS ON THE EDGE', S: ['LEAP AFTER IT', 'YOU LAND 2 STEPS LOW'], G: ['STAND', 'THE BEAM COMES LEVEL'] },
    p: { head: 'YOU HANG ON THE EDGE', S: ['DRAG IT DOWN', 'YOU BOTH FALL'], G: ['LET GO', 'YOU FALL ALONE'] },
    page: { head: 'TWO STROKES ARE LEFT', S: ['INTO IT', 'BOTH GO THROUGH IT'], G: ['ONTO YOU', 'THEY CLOSE A WOUND'] }
  };
  function hex(i) { return R.Pal.hex[i]; }

  // A: as for R.Knot7Scene
  function create(A) {
    var E = R.Engine, G = R.Game, W = R.Weigh7, S = A.S, K = A.K, L = A.L, st = A.st, on = false, ask_ = null;
    function d() { return S.duel; }
    function save() { if (!G.save() && R.Save.stale) { G.reboot(); return false; } return true; }

    // What it did, shown when somebody comes down. part: the first of two falls takes this much of it
    function teller() {
      var left = { p: 0, r: 0 }, heal = 0, saved = null;
      return {
        fill: function (o) { o.events.forEach(function (e) { if (e.t === 'dmg') left[e.side] += e.n; else if (e.t === 'heal') heal += e.n; else if (e.t === 'saved') saved = e.side || 'p'; }); },
        hurt: function (who, part) {
          var n = Math.min(left[who], part || left[who]); if (!n) return; left[who] -= n;
          K.hurt(who, Math.min(n, S.hp[who])); A.num(who, '-' + n, 19, n > 3); E.buzz([40, 30, 90]);
        },
        heal: function () { if (heal) { A.num('p', '+' + heal, 28, true); heal = 0; } K.syncHp(); },
        end: function () { this.hurt('p'); this.hurt('r'); this.heal(); if (saved) A.num(saved, 'NOT YET', 23, false, 16); saved = null; }
      };
    }
    function* begin() { yield* loop(); }
    function* loop() {
      var k = W.of(d()), o = null, tell = teller(), falls = 0, run = G.run;
      if (!k) return;
      on = true; S.noSkip = true; S.rSigil = S.pSigil = 'gone'; S.infoLine = S.stamp = S.glass = S.tell = S.bub = null; A.wide(true); K.syncHp();
      function* gate() {
        A.wide(false); yield* ask();
        o = W.play(d(), S.choice); run.pHp = Math.max(0, d().p.hp); run.pending = null; if (!save()) yield function () { return false; };
        tell.fill(o); A.wide(true); return o.pm === 'S';
      }
      if (k.id === W.PAGE) { if (R.Held12) yield* st.safe('held', R.Held12(st, k.move, gate)); }
      else if (R.Fell11) yield* st.safe('fell', R.Fell11(st, k.who, function (who) { tell.hurt(who, who === 'r' && k.who === 'r' && !falls++ ? W.TUNE.FALL_R : 0); }, gate));
      if (!o) yield* gate();                   // a scene that broke off still owes the question
      if (k.id === W.PAGE) { if (o.pm === 'S') { st.kit.play(st.r, 'launch', 0.3); st.kit.shake(5); A.sfx('hit', { pitch: 0.8 }); tell.end(); yield 0.4; } else { tell.end(); yield 0.35; } }
      tell.end(); st.opts.tipx = null; A.wide(false); on = false; K.syncHp(); K.setLegal();
    }
    function* ask() {
      ask_ = { o: W.odds(d()) }; A.show(null); A.odds({});
      S.legal.S = S.legal.G = true; S.legal.F = S.legal.B = false; S.only = null; S.hint = null; S.infoLine = null; S.glow = null; S.press = null; S.choice = null; S.fourth = false; S.two = true; S.idleT = 0;
      if (R.Audio && R.Audio.breath) R.Audio.breath(true);
      S.input = true;
      yield function () { return S.choice !== null; };
      S.input = false; S.two = false; ask_ = null; if (R.Audio && R.Audio.breath) R.Audio.breath(false);
      A.sfx('select'); E.buzz(8);
    }

    // ---------------------------------------------------------------- drawing
    function button(g, m, say, q, dead) {
      var x = BX[m], y = L.btnY + (S.press === m ? 1 : 0), cx = x + (BW >> 1), t = [], i, w;
      g.fillStyle = hex(m === 'S' ? 21 : 28); g.fillRect(x, y, BW, L.btnH); g.fillStyle = hex(3); g.fillRect(x + 1, y + 1, BW - 2, L.btnH - 2); g.fillStyle = hex(1); g.fillRect(x + 2, y + 2, BW - 4, 1);
      R.Font.draw(g, say[0], cx, y + 6, 23, C2);
      if (q.r) t.push(['IT -' + q.r, 21]); if (q.p) t.push(['YOU -' + q.p, 19]); if (q.heal) t.push(['YOU +' + q.heal, 28]); if (!t.length) t.push(['NOTHING', 9]);
      w = t.length === 1 ? 0 : 20; for (i = 0; i < t.length; i++) R.Font.draw(g, t[i][0], cx + (i ? w : -w), y + (w ? 21 : 18), t[i][1], w ? C2 : BIG);
      R.Font.draw(g, dead ? 'THAT ENDS IT' : say[1], cx, y + L.btnH - 11, dead ? 23 : 9, C2);
    }
    function over(g) {
      var o, s;
      if (on && !ask_) { g.fillStyle = hex(1); g.fillRect(0, L.btnY - 1, 180, L.btnH + 3); }
      if (!ask_ || !S.input) return;
      o = ask_.o; s = SAY[o.id === W.PAGE ? 'page' : o.who]; g.fillStyle = hex(1); g.fillRect(0, L.bandY + 1, 180, L.btnY + L.btnH - L.bandY + 2);
      R.Font.draw(g, s.head, 90, L.bandY + ((L.btnY - L.bandY) >> 1) - 6, o.who === 'p' ? 19 : 23, C2);
      button(g, 'S', s.S, o.yes, o.yes.r >= d().r.hp); button(g, 'G', s.G, o.no, false);
    }
    return { begin: begin, loop: loop, over: over, on: function () { return on; }, asking: function () { return !!ask_; } };
  }
  R.Weigh7Scene = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
