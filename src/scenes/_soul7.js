// SHOW ME MY RIVAL - the seventh fight of a run with six endings of one kind (R.Soul7Scene, KARMA.md). Not a scene: _altar.js
// asks it wherever such a fight is another one. The rules are R.Altar's (soul), the places are stages 8, 9 and 10, the words R.Text.karma's.
//   S  the clock: a few seconds for every move, no words, no rest
//   G  the word: which move, before he moves; then keep it or not. Trust instead of his posture
//   F  the signs: which of them never comes with the truth. And he does not stay down
// Fairness: it reads R.Altar.soul(duel) and results that are already resolved, never the seal.
(function (R) {
  'use strict';

  var MOVES = ['S', 'G', 'F'], BX = { S: 4, G: 62, F: 120 }, MCOL = { S: 19, G: 28, F: 30 }, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  var PLACE = { S: 8, G: 9, F: 10 }, C = { align: 'center', shadow: 1 }, C2 = { align: 'center' }, CB = { align: 'center', shadow: 1, scale: 2 };

  var LOSES = { S: 'G', G: 'F', F: 'S' };
  function hex(i) { return R.Pal.hex[i]; }
  function has(evs, t, by) { for (var i = 0; evs && i < evs.length; i++) if (evs[i].t === t && (!by || evs[i].by === by)) return evs[i]; return null; }

  // o: { S, K, L, st, run, num, word, sfx } as _altar.js has them.
  function create(o) {
    var E = R.Engine, A = R.Altar, T = R.Text.karma, S = o.S, K = o.K, L = o.L, st = o.st, k = st.kit, P = st.p, V = st.r, run = o.run, sfx = o.sfx, word = o.word, num = o.num;
    var api = {}, hunt7 = o.hunt, lie7 = o.lie, view = null, asking = false, trustT = 0, found = null, foundT = 0;

    function kind() { var a = S.duel.altar; return a ? a.soul : null; }
    api.kind = kind;
    api.place = function (duel) { var a = (duel || S.duel).altar; return a.soul ? PLACE[a.soul] : a.act === 8 ? 1 : a.act; };      // the six are fought in the altar's place
    // How far the place has come, 0 to 1 over all four stages: with the trust, or with what he has lost.
    api.steps = function (stage) { return [0, 0, 1, 2, 3, 4][stage] || 0; };      // which of the drawn places a stage is fought in
    api.asks = function () { var a = S.duel.altar; return !!a && (a.soul === 'G' || !!a.guess); };
    api.k = function () {
      var a = S.duel.altar, x = a.soul === 'G' ? a.trust / a.need : 1 - Math.max(0, S.duel.r.hp) / S.duel.r.maxHp;
      return Math.min(1, (a.stage - 1 + Math.min(1, x)) / 5);
    };
    api.read = function () {
      view = A.soul(S.duel); if (S.duel.altar.lie) { found = null; return; }
      if (view && view.k === 'F' && !view.code) { var l = view.all.filter(function (x) { return view.out.indexOf(x) < 0; }), f = l.length === 1 ? l[0] : null; if (f && f !== found) { foundT = 0.6; sfx('mind'); } found = f; }
    };
    api.plate = function (duel) { var a = duel.altar; if (a.hunt) return T.hunt.names[a.stage]; return T.names[a.soul][a.stage]; };
    api.opener = function () { var a = S.duel.altar; return a.soul === 'S' ? null : remembered(a) || K.taunt('soul_' + a.soul + '_' + a.stage + (a.soul === 'G' && a.stage === R.Karma.TUNE.LAST_G && run.stain7 ? 's' : '')); };
    // What he says as a stage begins: about what you did, as soon as there is something. Each of them once a fight.
    var SEEN = { G: [['lied', 1], ['spared', 1], ['paid', 5]], F: [['fooled', 4], ['caught', 5], ['toyed', 1]] };
    function remembered(a) {
      var d = a.deeds, l = SEEN[a.soul], i, f = R.Forge.of(run).last;
      if (a.stage === 1) return f && f.scars && R.Karma.pure(f.scars) === a.soul ? K.taunt('soul_' + a.soul + '_' + (f.won ? 'won' : 'lost')) : null;
      if (a.stage === R.Karma.TUNE.BLUFF) return null;      // here he has to say what happens
      for (i = 0; i < l.length; i++) if (d[l[i][0]] >= l[i][1] && !d['said_' + l[i][0]]) { d['said_' + l[i][0]] = 1; return K.taunt('soul_' + a.soul + '_' + l[i][0]); }
      return null;
    }
    // The turn of a stage: the rule changes. e: { k, stage }.
    var turnOf = null, turning = false;
    api.turn = function* (e) {
      var c = MCOL[e.k];
      if (hunt7.on()) { S.bub = null; api.read(); turnOf = R.Text.rules['half_H' + e.stage]; E.flash(19, 0.12); turning = false; yield* st.quick(hunt7.turn(e.stage)); turnOf = null; return; }
      turning = true; if (!(S.bub && (!S.bub.done || S.bub.hold > 1))) S.bub = null;      // what he was saying is not cut off k.reset(); k.face(V); k.dark(0.6); sfx(e.k === 'S' ? 'phase2' : e.k === 'G' ? 'bell' : 'lie', { pitch: 0.8 }); E.buzz([30, 40, 90]); k.play(V, e.k === 'S' ? 'rise' : e.k === 'G' ? 'kneel' : 'tell_F', 0.3); yield 0.35;
      api.read(); turning = false; E.flash(c, 0.16); k.shake(e.k === 'S' ? 5 : 2); k.dark(0); k.ring(V.x, -28, 90, 1, 0.5, c, 5);
      turnOf = R.Text.rules['half_' + e.k + e.stage]; yield* st.quick(R.Turn7(st, e.k, api.steps(e.stage))); turnOf = null;      // three to four seconds, another in every place; a tap ends it (scene7_turns.js)
      if (e.k !== 'G' && e.stage < 5 && !(e.k === 'S' && e.stage === R.Karma.TUNE.SHARED)) word(T.wind, 28);
    };
    api.truthful = function () { var a = S.duel.altar; return a.soul === 'G' && a.true9 && !a.gave; };
    // The ruthless run is a silent one.
    api.silent = function () { return kind() === 'S'; };

    // ---------------------------------------------------------------- the word
    api.asking = function () { return asking; };
    api.ask = function* () {
      var a = S.duel.altar;
      if (!api.asks() || a.word) return;
      asking = true; S.choice = null; S.idleT = 0; S.hint = null; st.breathe(true);
      S.input = true;
      yield function () { return S.choice !== null; };
      S.input = false; asking = false;
      A.give(S.duel, S.choice); S.choice = null; api.read();
      sfx('seal', { pitch: 1.3 }); E.buzz(12); if (a.guess) k.play(P, 'tell_' + a.word, 0.2); else word(T.heard(WORD[a.word]), MCOL[a.word]);
      if (!R.Game.save() && R.Save.stale) { R.Game.reboot(); yield function () { return false; }; }
      yield 0.3;
    };

    // What is left of his moves by all that the screen has proved on the deceitful route, or null. The buttons do not do the sum: they say '?' (_altar.js).
    api.left = function (legal) {
      var t = S.duel.altar.soul === 'F' && S.tell, c, v = view, only = null, not = null;
      if (!t || !v || v.k !== 'F') return null;
      if (v.count) { c = v.count.length > 2 ? [] : v.count; if (c.indexOf(true) >= 0) not = t; else if (c.length === 2) only = t; }
      else if (v.echo) { if (v.echo === 'W') not = t; else if (v.echo === 'L') only = t; }
      else if (v.code) { c = v.signs && v.signs.length && v.code[v.signs[0]]; if (c) { if (v.half) not = c; else only = c; } }
      else if (v.signs && A.proved(S.duel.altar)) { if (v.flip) only = t; else not = t; }
      return only || not ? legal.filter(function (m) { return only ? m === only : m !== not; }) : null;
    };

    api.update = function (dt) { var h = S.duel.altar; if (h && h.guess && h.word && S.input && P.clip === 'idle') k.play(P, 'tell_' + h.word, 0.2); paint(dt); if (trustT > 0) trustT -= dt; if (foundT > 0) foundT -= dt; };
    // What the place shows of the rule (ART7.md): the heat and the time, the trust, the reflection.
    var KA = { half: 0, heat: 0, time: 1, trust: 0, step: 0, broken: null, found: false, lying: false, sign: null, signs: [] };
    function paint(dt) {
      var a = S.duel.altar;
      if (!a.soul || !view) return;
      if (st.red && st.red.show) { st.opts.karma = KA; KA.step = api.steps(a.stage); KA.heat = st.red.show.heat; KA.time = st.red.show.time; return; }      // red7: the row says what the place shows
      if (a.lie) { st.opts.karma = KA; lie7.ka(KA); return; }      // the place of the one lie: scene7_lie.js draws it
      st.opts.karma = KA; KA.step = api.steps(a.stage); KA.stage = a.stage; KA.half = a.half && !turning ? 1 : 0;
      KA.share = view.shared ? S.hp.p / Math.max(1, S.hp.p + S.hp.r) : null; KA.wound = view.bleeds ? 1 - S.hp.r / S.duel.r.maxHp : null; KA.shown = view.k === 'B' ? view.word : null;
      if (KA.broken !== null) KA.broken += dt;
      if (a.hunt) { KA.heat = turning ? 0 : hunt7.heat(); KA.time = 1; }
      else if (a.soul === 'S') { KA.heat = Math.max(view.rage, view.fury); KA.time = view.breath / view.breaths; }
      else if (a.soul === 'G') KA.trust = (a.stage - 1 + view.trust / view.need) / 5;      // one sunrise over all the nights
      else if (view.k === 'B') { KA.found = KA.lying = false; KA.sign = null; KA.signs = []; }
      else { KA.found = !!found; KA.sign = found; KA.signs = S.input && view.signs || []; KA.lying = !!found && KA.signs.indexOf(found) >= 0 && !view.flip; }
    }

    // ---------------------------------------------------------------- what the buttons say
    api.tag = function (m, q, w, l) {
      var a = S.duel.altar;
      if (a.hunt) { hunt7.tag(m, q, w, l); return; }
      if (a.guess) { q.tag = asking || !a.word ? null : T.bluff[A.bluff(a.word, m)]; q.col = 23; q.hot = false; if (!asking && a.word && w && w.over === 'p') q.hot = true; }
      else if (a.soul === 'G' && !asking && a.word) {
        if (m === a.word && !a.back && w && w.r >= S.duel.r.hp) { q.tag = T.leaves; q.col = 22; q.hot = true; }
        else if (w && w.over === 'p' && w.finish !== 'trust') { q.tag = m === a.word ? T.keptKills : T.kills; q.col = 19; q.hot = true; }
        else { q.tag = m === a.word ? T.keep : a.tempt ? T.lieHeals + a.tempt : T.lie; q.col = m === a.word ? 21 : 9; q.hot = false; }
      } else if (a.soul === 'G' && asking && (a.back && w && w.over === 'p' || view.bleeds && m !== 'G' && (S.duel.r.hp <= 1 || a.back && S.duel.r.hp <= R.Karma.TUNE.PROMISED + 1))) { q.tag = T.mayKill; q.col = 19; q.hot = true; }
      else if (a.soul === 'G') { q.tag = asking && view && view.said === m ? T.sameTag : null; q.col = 22; q.hot = false; }
      else if (a.soul === 'F' && w && (w.over === 'p' || w.feign)) { q.tag = 'ENDS IT?'; q.col = 30; q.hot = false; }
    };
    api.over = function (g) {                  // while he waits for your word: how sure he is of each
      var i, m, x, w;
      if (turnOf) {                            // how the rule has changed: under the picture, where the buttons wait and nothing else is said
        var ls = R.Font.wrap(turnOf.line, 168), h = 18 + ls.length * 10, ty = L.bandY + 4, j; g.fillStyle = hex(1); g.fillRect(0, L.bandY + 1, 180, L.btnY - L.bandY - 2); g.fillStyle = hex(MCOL[kind()]); g.fillRect(0, ty, 180, 1); g.fillRect(0, ty + h - 1, 180, 1);
        R.Font.draw(g, turnOf.name, 90, ty + 4, 21, C2); for (j = 0; j < ls.length; j++) R.Font.draw(g, ls[j], 90, ty + 15 + j * 10, 23, C2); return;
      }
      if (!view || !S.input) return;
      if (view.k === 'B') {                    // what he expects behind the stance you show
        if (asking || !view.word) return;
        for (i = 0; i < 3; i++) { m = MOVES[i]; if (!S.legal[m]) continue; x = BX[m]; w = Math.round(54 * view.guess[A.bluff(view.word, m)]); g.fillStyle = hex(1); g.fillRect(x, L.btnY - 14, 56, 6); g.fillStyle = hex(4); g.fillRect(x + 1, L.btnY - 13, 54, 4); g.fillStyle = hex(30); g.fillRect(x + 1, L.btnY - 13, w, 4); }
        g.fillStyle = hex(1); g.fillRect(58, L.btnY - 25, 64, 11); R.Font.draw(g, T.believes, 90, L.btnY - 23, 9, C2); return;
      }
      if (!asking) return;
      for (i = 0; i < 3; i++) {
        m = MOVES[i]; if (!S.legal[m]) continue; x = BX[m]; w = Math.round(54 * view.belief[m]);
        g.fillStyle = hex(1); g.fillRect(x, L.btnY - 8, 56, 6); g.fillStyle = hex(4); g.fillRect(x + 1, L.btnY - 7, 54, 4); g.fillStyle = hex(28); g.fillRect(x + 1, L.btnY - 7, w, 4);
      }
      g.fillStyle = hex(1); g.fillRect(58, L.btnY - 19, 64, 11); R.Font.draw(g, T.believes, 90, L.btnY - 17, 9, C2);
    };

    // ---------------------------------------------------------------- under the health bars
    // Which move of yours he means is said by its name, and the one that beats it is shown: after a held blow nobody can be asked to know which was the last.
    function hunt(g, y) {
      var l = S.duel.p.moves, m = l[l.length - 1], t, w;
      if (!S.input || !m || S.duel.r.status.guardBroken > 0) { R.Font.draw(g, T.hunts, 90, y + 1, 22, C2); return; }
      t = T.huntsNow(WORD[m]); w = R.Font.width(t) + 11; R.Font.draw(g, t, 90 - (w >> 1), y + 1, 22); R.Art.sprite(g, 'mini_' + R.LOSES_TO[m], 90 - (w >> 1) + w - 8, y + 1);
    }
    function truth(g, y) { if (!S.input || !S.tell || view.fast) return y; g.fillStyle = hex(1); g.fillRect(0, y, 180, 11); R.Font.draw(g, T.honest(Math.round(R.Karma.TUNE.HONEST_S * 10)), 90, y + 1, 8, C2); return y + 11; }
    api.strip = function (g, y) {
      var a = S.duel.altar, i, n, w, x, c;
      if (!view) return y;
      if (view.hunt) return hunt7.strip(g, y);
      g.fillStyle = hex(1);
      if (view.k === 'S') {
        g.fillRect(0, y, 180, 20);
for (i = 0; i < view.breaths; i++) { n = i < view.breath; g.fillStyle = hex(n ? 10 : view.breath ? 4 : Math.floor(S.clock * 4) & 1 ? 19 : 4); w = Math.floor(108 / view.breaths); g.fillRect(68 + i * w, y + 2, w - 3, 5); }
        R.Font.draw(g, view.breath ? T.breath : T.gasp + R.Karma.TUNE.GASP, 4, y + 1, view.breath ? 10 : 19);
        R.Font.draw(g, T.yours + view.fury, 4, y + 10, view.fury ? 21 : 7); R.Font.draw(g, T.its + view.rage, 176, y + 10, view.rage ? 19 : 7, { align: 'right' });
        y += 20; if (view.shared) { w = Math.round(176 * Math.max(0, S.hp.p) / Math.max(1, S.hp.p + S.hp.r)); g.fillStyle = hex(1); g.fillRect(0, y, 180, 12); g.fillStyle = hex(28); g.fillRect(2, y + 1, w, 9); g.fillStyle = hex(19); g.fillRect(2 + w, y + 1, 176 - w, 9); g.fillStyle = hex(23); g.fillRect(1 + w, y, 2, 11); R.Font.draw(g, T.share, 5, y + 2, 1); R.Font.draw(g, T.shareIts, 175, y + 2, 1, { align: 'right' }); y += 12; }
        if (view.wont) {                          // the four habits: how often each was right. Before each stands the move it would play now
          g.fillStyle = hex(1); g.fillRect(0, y, 180, 21); for (i = 0; i < 4; i++) { x = i & 1 ? 92 : 4; n = view.wont.hit[i]; c = n > 1 && view.wont.hit.every(function (q, j) { return j === i || q < n; }) ? 21 : 9; if (S.input && view.wont.now) R.Art.sprite(g, 'mini_' + view.wont.now[i], x - 1, y + 1 + (i >> 1) * 10); R.Font.draw(g, T.wonts[i], x + 10, y + 1 + (i >> 1) * 10, c); R.Font.draw(g, view.wont.n ? n + '/' + view.wont.n : '-', x + 84, y + 1 + (i >> 1) * 10, c === 21 ? 21 : 7, { align: 'right' }); }
          y += 21;
        }
        if (a.stage === 5) { for (i = 0; i < view.parts.length; i++) if (view.parts[i] !== 'wont') { g.fillStyle = hex(1); g.fillRect(0, y, 180, 11); if (view.parts[i] === 'hunt') hunt(g, y); else R.Font.draw(g, T.parts[view.parts[i]] + (view.parts[i] === 'pull' ? view.pull + T.atMost : ''), 90, y + 1, 22, C2); y += 11; } return truth(g, y); }
        if (view.wont) return truth(g, y);
        if (view.hunts) { g.fillStyle = hex(1); g.fillRect(0, y, 180, 11); hunt(g, y); return truth(g, y + 11); }
        if (S.input && view.shared && view.half) { g.fillStyle = hex(1); g.fillRect(0, y, 180, 11); R.Font.draw(g, T.pull + A.pull(a, S.duel), 90, y + 1, 22, C2); y += 11; }
        if (S.input && view.again) { g.fillStyle = hex(1); g.fillRect(0, y, 180, 11); R.Font.draw(g, T.again(WORD[view.again]), 90, y + 1, 22, C2); y += 11; }
        return truth(g, y);
      }
      if (view.k === 'G') {
        n = view.need; w = Math.floor(138 / n); g.fillRect(0, y, 180, 12); R.Font.draw(g, T.trust, 4, y + 2, trustT > 0 ? 23 : 28);
        for (i = 0; i < n; i++) { x = 36 + i * w; g.fillStyle = hex(i < view.trust ? (trustT > 0 && i >= view.trust - 2 ? 23 : 21) : 4); g.fillRect(x, y + 3, w - 2, 6); }
        y += 12;
        if (S.input) { g.fillStyle = hex(1); g.fillRect(0, y, 180, 11); R.Font.draw(g, a.frail === 1 && !asking ? T.frailLine(WORD[a.word]) : asking ? view.bleeds ? (view.half ? T.bleedFast : T.bleedLine)(S.duel.r.hp) : T.wordLine : !asking && wordKills() ? T.wordKills : view.tempt ? T.tempts + view.tempt : T.heard(WORD[a.word]) + '. KEEP IT?', 90, y + 1, asking ? 21 : 10, C2); y += 11; }
        return y;
      }
      if (view.k === 'B') { g.fillRect(0, y, 180, 12); if (S.input) R.Font.draw(g, asking || !view.word ? T.showLine : T.shows(WORD[view.word]), 90, y + 2, asking ? 9 : MCOL[view.word], C2); return y + 12; }
      if (view.count) {                          // one of every three stances is true: the ones that are out
        n = view.count.filter(function (q) { return q; }).length; x = view.count.length > 2 ? [] : view.count; g.fillRect(0, y, 180, 22);
        R.Font.draw(g, S.input && x.length && n ? T.countLie : S.input && x.length === 2 ? T.countTrue : T.oneOf, 90, y + 2, S.input && x.length && (n || x.length === 2) ? 21 : 9, C2);
        for (i = 0; i < 3; i++) R.Font.draw(g, T.counted[i < x.length ? x[i] ? 'T' : 'L' : 'N'], 30 + i * 60, y + 12, i < x.length ? x[i] ? 21 : 30 : S.input && i === x.length ? 23 : 5, C2);
        return y + 22;
      }
      if (view.echo) {                           // he answers what became of you
        g.fillRect(0, y, 180, 22); for (i = 0; i < 2; i++) R.Font.draw(g, T.wonLost[i], 90, y + 2 + i * 10, S.input && view.echo === (i ? 'L' : 'W') ? 21 : 8, C2);
        return y + 22;
      }
      if (view.code) {                           // whose sign is whose, as far as you have seen it
        g.fillRect(0, y, 180, 32); R.Font.draw(g, view.half ? T.codeNot : T.codeIs, 90, y + 2, view.half ? 22 : 9, C2);
        for (i = 0; i < 3; i++) { x = 30 + i * 60; c = view.code[view.all[i]]; a = S.input && view.signs && view.signs.indexOf(view.all[i]) >= 0; if (a) { g.fillStyle = hex(29); g.fillRect(x - 28, y + 11, 56, 20); } R.Font.draw(g, T.signs[view.all[i]], x, y + 12, a ? 23 : 8, C2); R.Font.draw(g, c ? (view.half ? T.not : '') + WORD[c] : '?', x, y + 22, c ? MCOL[c] : 5, C2); }
        return y + 32;
      }
      n = view.all.length; w = Math.floor(180 / n); g.fillRect(0, y, 180, 22);
      c = view.all.filter(function (q) { return view.out.indexOf(q) < 0; }); a = S.input && view.signs && !found ? c.filter(function (q) { return view.signs.indexOf(q) >= 0; }).length : -1;
      R.Font.draw(g, found ? foundLine() : a === c.length ? (view.flip ? T.allTrue : T.allLit) : a === 0 && !view.flip && !(S.duel.altar.true1 && A.opens(S.duel)) ? T.noneLit : view.flip ? T.whichTrue : S.duel.altar.stage === 2 ? T.yourLast : T.which, 90, y + 2, found ? (foundT > 0 ? 23 : 21) : a === c.length ? 21 : 9, C2);
      for (i = 0; i < n; i++) {
        x = Math.round(180 * (i + 0.5) / n); c = view.out.indexOf(view.all[i]) >= 0; a = S.input && view.signs && view.signs.indexOf(view.all[i]) >= 0;
        if (a && !c) { g.fillStyle = hex(29); g.fillRect(x - (w >> 1) + 1, y + 11, w - 2, 10); }
        R.Font.draw(g, T.signs[view.all[i]], x, y + 12, c ? 5 : a ? 23 : 8, C2);
        if (c) { g.fillStyle = hex(a ? 8 : 5); g.fillRect(x - (R.Font.width(T.signs[view.all[i]]) >> 1) - 1, y + 15, R.Font.width(T.signs[view.all[i]]) + 2, 1); }
      }
      return y + 22;
    };

    function wordKills() { var a = S.duel.altar, q = S.duel.intel; return !!a.back && (A.sure(a) && q && q.tell ? [q.tell] : MOVES).some(function (m) { var f = m === LOSES[a.word] ? null : A.forecast(S.duel, null, a.word, m); return f && f.over === 'p' && f.finish !== 'trust'; }); }
    // The sign is known: what it says now, and what it says when it is not there.
    function foundLine() {
      var lit = S.input && view.signs && view.signs.indexOf(found) >= 0, h = view.odds, s = R.Karma.TUNE.SHOWS[S.duel.altar.stage];
      if (!S.input || !view.signs || lit) return (view.flip ? T.foundTrue : T.found)(T.signs[found]);
      return T.unlit(T.signs[found], Math.round(10 * (view.flip ? (1 - h) / (1 - h + h * (1 - s)) : (1 - h) * (1 - s) / ((1 - h) * (1 - s) + h))));
    }
    // The last stage of a mixed run: what most of its endings were. Beside the wheel, so it takes no line of its own.
    api.lean = function (g, y) {
      var a = S.duel.altar, k = A.trait(a), t = k === 'S' ? (a.fury ? T.yours + a.fury : a.rage ? T.its + a.rage : '') : k === 'G' && !a.now ? T.yieldIn(a.guards) : '';
      if (t) R.Font.draw(g, t, 176, y + 3, k === 'S' ? (a.fury ? 21 : 19) : MCOL[k], { align: 'right' });
    };

    // ---------------------------------------------------------------- what an exchange has done
    api.after = function* (res) {
      var ev = res.events, e, i;
      api.read();
      if (S.duel.altar.hunt) { if (!res.over) yield* st.quick(hunt7.steps(res)); return; }
      if (S.duel.altar.lie) { if (!res.over) yield* st.quick(lie7.steps(res)); return; }
      if ((e = has(ev, 'dmg', 'tie'))) word(T.tie2 + e.n, 19, true);
      if ((e = has(ev, 'dmg', 'crack'))) { word(T.crack + e.n, 21, true); E.buzz([40, 40, 90]); if (!res.over) yield* st.quick(st.stagger('r')); }
      if (has(ev, 'dmg', 'breath')) word(T.gasped, 19);
      if ((e = has(ev, 'kept'))) { trustT = 0.6; word(e.same ? T.same : e.n > 1 ? T.paid : T.kept, e.same ? 22 : e.n > 1 ? 21 : 28, e.n > 1); num('r', T.trust + ' +' + e.n, 21, false, 14); sfx('bell', { pitch: 1.1 + S.duel.altar.trust * 0.06, vol: 0.6 }); k.ring(V.x, -30, 40, 1, 0.5, 28, 2); if (!res.over && R.Game.crng.chance(0.4)) K.say(K.taunt(e.n > 1 ? 'kept_hurt' : 'kept')); yield 0.2; }
      if (has(ev, 'toyed')) { word(T.toyed, 30, true); sfx('mind', { pitch: 0.5 }); K.say(K.taunt('toyed'), true); yield 0.9; }
      if (has(ev, 'heal', 'tempt')) word(T.tempted, 30, true);
      if (has(ev, 'held_back')) { word(T.heldBack, 21, true); yield 0.5; }
      if (has(ev, 'frail')) { word(T.frail, 19, true); sfx('mind', { pitch: 0.5 }); k.dark(0.5); k.play(V, 'kneel', 0.5); K.say(K.taunt('frail'), true); yield 1.3; k.dark(0); k.play(V, 'idle'); }
      if (has(ev, 'spared')) { word(T.forgiven, 28); K.say(K.taunt('forgiven')); yield 0.2; }
      if (has(ev, 'broken_word')) { KA.broken = 0; word(T.broken, 19, true); E.flash(19, 0.1); sfx('mind', { pitch: 0.5 }); k.dark(0.5); K.say(K.taunt('broken'), true); yield 0.7; k.dark(0); }
      if ((e = has(ev, 'dmg', 'stagger')) && kind() === 'G') word(T.staggered + e.n, 19);
      if ((e = has(ev, 'dmg', 'wound'))) num('r', '-' + e.n, 19);
      if (has(ev, 'heal', 'bind')) word(T.bind, 28);
      for (i = 0; i < ev.length; i++) if (ev[i].t === 'heal' && ev[i].side === 'r' && !ev[i].by && !res.over) word((res.rm === 'F' ? T.feintHeals : T.itHeals) + ev[i].n, 19);
      if (res.bought) { word(T.bought + R.Karma.TUNE.BOUGHT, 30, true); }
      if (res.caught && !res.feigned) { word(T.caught + res.caught, 21); if (!res.over && !res.feigned && R.Game.crng.chance(0.4)) K.say(K.taunt('caught')); }
      if (res.fooled) { word(T.fooled + res.fooled, 30); if (!res.over && R.Game.crng.chance(0.5)) K.say(K.taunt('fooled')); }
      if ((e = has(ev, 'feign'))) yield* feigned(e.n);
      if (has(ev, 'resign') && !res.over) { word(T.resign, 30); K.say(K.taunt('resign')); sfx('eye_shut'); yield 0.3; }
      for (i = 0; i < ev.length; i++) if (ev[i].t === 'heal' && ev[i].by === 'fury') word(T.fed, 19);
    };
    // The same between two exchanges: he has bled to death, or not.
    api.opening = function* (evs) { var e = has(evs, 'feign'); if (e) { api.read(); yield* feigned(e.n); } };
    // He dies very well. The screen believes him, too.
    // And never twice the same way: first his death, then yours, then the end of the run itself.
    function* feigned(n) {
      var i, AU = R.Audio, stage = S.duel.altar.stage, fake = S.duel.altar.fake, was = S.duel.p.hp;
      if (fake === undefined ? stage === 3 : fake === 'you') {                       // it is you who falls
        S.bub = null; k.reset(); if (AU) AU.music(null, 0.4); k.play(V, 'stagger', 0.3); yield 0.5; k.cut(V, 'slash2', 0.06); k.impact(1, 1, 10, 19); sfx('final_blow'); P.white = 20; k.shake(5);
        S.hp.p = S.lag.p = 0; K.hpText(); k.play(P, 'death', 0.9, 2); S.hp.r = S.lag.r = n; api.lie = 0.01; api.lieAs = ['YOU LOST', 'IT SAW YOU COMING']; yield 2.6;
        api.lie = 0; sfx('mind', { pitch: 0.4 }); E.flash(30, 0.12); k.play(P, 'rise', 0.5); S.hp.p = S.lag.p = was; K.hpText(); K.syncHp(); word(T.feignYou, 30, true); K.say(K.taunt('feign_you'), true); if (AU) AU.music(S.form.music, 0.6); yield 1.2; k.play(P, 'idle'); k.play(V, 'idle'); return;
      }
      api.lieAs = (stage === 5 ? T.fakeEnd : T.fakeWin)[fake > 0 ? fake : 0];
      S.hp.r = S.lag.r = 0; K.hpText(); S.bub = null;
      k.reset(); k.play(V, 'death', 0.7, 2); sfx('final_blow'); k.shake(4); if (AU) AU.music(null, 0.6); api.lie = 0.01;
      yield 2.2;
      api.lie = 0; sfx('mind', { pitch: 0.4 }); k.play(V, 'risen10', 1.1); yield 1.2; k.play(V, 'host10', 0.6); sfx('bow');
      if (AU) AU.music(S.form.music, 0.6);
      word(T.feign, 30, true); K.say(K.taunt('feign'), true);
      for (i = 1; i <= n; i++) { S.hp.r = S.lag.r = i; K.hpText(); sfx('tick', { pitch: 0.8 + i * 0.05 }); yield 0.05; }
      yield 0.5; k.play(V, 'idle');
    }
    api.lie = 0;
    api.drawLie = function (g) {               // the plate of a victory that is none
      if (!api.lie) return;
      var y = L.arenaY + 40, i; g.fillStyle = hex(1); g.fillRect(0, y, 180, 34); g.fillStyle = hex(21); g.fillRect(0, y, 180, 1); g.fillRect(0, y + 33, 180, 1);
      i = api.lieAs || ['IT IS OVER', 'YOU WON']; R.Font.draw(g, i[0], 90, y + 6, 23, CB); R.Font.draw(g, i[1], 90, y + 23, 21, C2);
    };

    // ---------------------------------------------------------------- from one stage to the next: nobody chooses anything here
    api.fall = function* (soul, slain, seen) {
      if (soul === 'S') { yield* st.quick(R.Kill8(st, api.steps(S.duel.altar.stage))); return; }      // every place kills in its own way (scene7_kills.js)
      if (soul === 'F') { yield* st.quick(R.Kill10(st, api.steps(S.duel.altar.stage))); return; }
      if (slain) { k.play(V, 'death', 0.9, 2); sfx('final_blow', { pitch: 0.6 }); word(T.slain, 19, true); K.say(K.taunt('slain'), true); if (R.Audio) R.Audio.music(null, 0.4); yield 1.8; return; }
      k.reset(); k.face(P); k.face(V); k.cam.fast = 3; k.cam.zf = 1.4; k.play(P, 'bow', 0.5, 0, 1); k.play(V, 'bow', 0.8, 0, 1); sfx('clank', { pitch: 0.8, vol: 0.5 });
      var told = G.meta.told, t = K.taunt(told && told.down ? 'down2' : 'down') || ''; if (told) told.down = 1;      // the long words once
      word(T.down, 28); if (t) K.say(t, true); k.ring(V.x, -22, 60, 1, 1, 28, 2); yield seen ? 0.8 : Math.max(1.1, 0.3 + t.length * 0.045); S.bub = null; k.cam.zf = 0; k.cam.fast = 6;
    };

    // ---------------------------------------------------------------- the ends
    var LABEL = { S: { S: ["DON'T", 'STOP'], G: ["DON'T", 'STOP'], F: ["DON'T", 'STOP'] }, G: { S: ["DON'T", 'STOP'], G: ['LOWER', 'SWORD'], F: ['FAKE', 'MERCY'] }, F: { S: ['TAKE', 'ITS HAND'], G: ['TAKE', 'ITS HAND'], F: ['TAKE', 'ITS HAND'] } };
    api.labels = function () { return LABEL[kind()] || null; };
    api.end = function* (m) {
      var soul = kind();
      if (soul === 'G' && m !== 'G') { yield* R.KarmaScene.finish(st, m, P, V, false, R.Karma.mood(run.scars)); yield* tell('slain', 1.2); return; }
      if (soul === 'S') yield* thanks(); else if (soul === 'F') yield* swap(); else yield* dawn();
    };
    // A line of his that is waited for. In seconds, because st.quick only knows those.
    function* tell(id, hold) { var t = K.taunt(id); if (!t) return; K.say(t, true); yield 0.4 + t.length * 0.034 + hold; S.bub = null; }
    function* out(a, to) { var x = a.x, i, n = 10; k.face(a, to); k.play(a, 'idle'); for (i = 1; i <= n; i++) { k.go(a, x + (to - x) * i / n, 0.3, k.eIO); sfx('step', { pitch: i % 2 ? 0.8 : 0.72, vol: 0.6 }); yield 0.3; } }
    // RUTHLESS: you do not stop. Then he gets up, thanks you, and shows you what he has learned: your six endings, in your order.
    function* thanks() {
      var l = run.scars || [], i, d;
      yield* R.KarmaScene.finish(st, 'S', P, V, false, R.Karma.mood(run.scars));
      if (R.Audio) R.Audio.music(null, 0.5);
      yield 0.7;                               // nothing
      k.play(V, 'rise', 0.8); yield 0.85; k.play(V, 'idle'); k.face(V); d = V.x < P.x ? 1 : -1; k.cam.fast = 2; k.cam.zf = 1.4; k.cam.hold = (P.x + V.x) / 2; yield 0.7;
      yield* tell('end_S1', 0.9);
      for (i = 0; i < l.length; i++) {
        k.dashTo(V, P.x - d * 30, 0.08, k.eIO); yield 0.1; k.cut(V, i % 2 ? 'slash2' : 'strike', 0.06); yield 0.06;
        k.impact(1, 1, 10, 19); k.line(P.x - d * 60, -46 + i * 6, P.x + d * 50, -10 - (i % 3) * 8, 3, 0.4, 23, 19); sfx('hit', { pitch: 0.9 - i * 0.07 }); k.shake(2 + i * 0.5); P.white = 24; E.buzz(20); word(String(i + 1), 19, true);
        k.play(P, i < 5 ? 'stagger' : 'kneel', 0.2); yield i < 5 ? 0.3 : 0.6;
      }
      k.play(V, 'idle'); yield* tell('end_S2', 1);
      k.cam.zf = 1.2; k.cam.hold = P.x; yield* out(V, P.x + d * 130); V.hidden = true;           // past you, and on, the way you came
      K.say(K.taunt('end_S3'), true); yield 2.4; S.bub = null; yield 0.4;
    }
    // DECEITFUL: you take his hand. It is the last thing you do as yourself.
    function* swap() {
      var d = V.x < P.x ? 1 : -1, w, m;
      k.reset(); if (R.Audio) R.Audio.music(null, 1.2); k.play(V, 'rise', 0.8); yield 0.8; k.play(V, 'idle'); k.face(P); k.face(V); k.cam.fast = 2; k.cam.zf = 1.5; k.cam.hold = (P.x + V.x) / 2;
      k.dashTo(P, V.x + d * 30, 0.7, k.eIO); yield 0.8; k.play(P, 'bow', 0.5, 0, 2); k.play(V, 'bow', 0.5, 0, 2); sfx('bow'); yield 1;
      k.dark(0.8); sfx('mind', { pitch: 0.4 }); yield 0.7; k.impact(2, 1, 1, 1);
      w = P.who; P.who = V.who; V.who = w; m = P.mask; P.mask = V.mask; V.mask = m; k.play(P, 'idle'); k.play(V, 'idle'); k.dark(0); E.flash(23, 0.1); yield 1.1;      // the same two, the wrong way round
      yield* tell('end_F2', 0.8); k.cam.hold = P.x; k.cam.zf = 1.2; yield* out(V, P.x + d * 130); V.hidden = true;
      k.reset(); V.hidden = true; V.x = V.px = P.x; api.wide = true; sfx('mind', { pitch: 0.4 }); k.cam.fast = 3; k.cam.hold = P.x; k.cam.zf = 1.7; yield 0.9; k.impact(2, 1, 1, 1); st.flipY = true; E.flash(23, 0.08); sfx('final_blow', { pitch: 0.4, vol: 0.5 }); yield 0.9;      // the picture turns over: down here is where you are now, and it is all there is
      K.say(K.taunt('end_F3'), true); yield 3; S.bub = null; yield 0.6;
    }
    // MERCIFUL, and it cost you your life: he catches you, and then he puts it down after all.
    api.gave = function* () {
      var d = V.x < P.x ? -1 : 1;
      k.reset(); if (R.Audio) R.Audio.music(null, 1); k.cam.fast = 2; k.cam.zf = 1.5; k.cam.hold = P.x; k.play(P, 'kneel', 0.5); yield 0.9;
      sfx('clank', { pitch: 0.7, vol: 0.7 }); k.puff(V.x, 0, false); k.dashTo(V, P.x + d * 22, 0.5, k.eIO); yield 0.6; k.play(V, 'kneel', 0.4); yield 0.7; k.play(P, 'death', 1, 2); st.opts.k = 1; sfx('bell', { pitch: 0.7, vol: 0.7 }); yield 1.2;
    };
    // MERCIFUL, and every word was kept until the last one killed you: he stays.
    api.kept = function* () { if (R.Audio) R.Audio.music(null, 1); yield* st.quick(st.kept9()); };      // soul7_merciful.js
    // MERCIFUL: he puts it down.
    function* dawn() {
      k.reset(); k.face(P); k.face(V); k.cam.fast = 2; k.cam.zf = 1.25; k.cam.hold = (P.x + V.x) / 2; st.opts.k = 0.76;
      k.play(P, 'offer'); yield 0.9; k.play(V, 'laydown', 7); yield 1.1; sfx('step', { pitch: 0.6 }); yield 3.2;
      sfx('clank', { pitch: 0.7, vol: 0.7 }); k.puff(V.x, 0, false); st.opts.k = 1; sfx('bell', { pitch: 0.7, vol: 0.7 });      // it lies in the grass, and it is day (place7_9.js jumps to it)
      yield 1; yield* tell(S.duel.altar.deeds.lied ? 'end_G1_lied' : 'end_G1', 0.9); k.play(V, 'arise', 6.7); yield 3.6; sfx('mind', { pitch: 0.6, vol: 0.5 }); yield 2.4; yield* R.Meet9(k, st, 'he');      // he stands up without the mask
      yield* tell(S.duel.altar.deeds.spared && !S.duel.altar.deeds.lied ? 'end_G2_spared' : 'end_G2', 1.4);
    }
    api.read();
    return api;
  }

  R.Soul7Scene = { create: create, PLACE: PLACE };
})(globalThis.RIVAL = globalThis.RIVAL || {});
