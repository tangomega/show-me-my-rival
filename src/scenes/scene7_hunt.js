// SHOW ME MY RIVAL - the hunt on the screen (rules: src/game/hunt7.js). He is behind you, so many steps away, and he walks.
// It takes the place of the stage's own tell and exchange (_altar.js) as long as duel.altar.hunt is there. Movement and drawing only:
// everything it shows it reads from R.Altar.soul(duel).hunt and from results that are already resolved.
(function (R) {
  'use strict';
  var WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, MCOL = { S: 19, G: 28, F: 30 }, C2 = { align: 'center' };
  var FAR = [32, 50, 70, 90, 108, 124];        // how far apart they stand, by the steps between them
  function has(ev, t, by) { for (var i = 0; ev && i < ev.length; i++) if (ev[i].t === t && (!by || ev[i].by === by)) return ev[i]; return null; }

  // o: { S, K, L, st, sfx, num, word, wide(on) } as _altar.js has them.
  function create(o) {
    var E = R.Engine, T = R.Text.karma.hunt, S = o.S, K = o.K, L = o.L, st = o.st, k = st.kit, P = st.p, V = st.r, word = o.word, num = o.num, api = {}, beatT = 0, end = null, moved = 0;
    function view() { var h = R.Altar.soul(S.duel); return h && h.hunt; }
    api.on = function () { return !!S.duel.altar.hunt; };
    function away() { return P.x >= V.x ? 1 : -1; }      // the way out
    function back(e) { P.flip = e < 0; }                 // you look where you run

    // The road goes on for ever, the painted world does not: when it ends, the light goes out for a moment, and they are at its beginning again
    function* room(e, need) {
      var x = P.x + e * need, m = e > 0 ? -210 : 210; if (x < 262 && x > -82) return;
      k.black(1); yield 0.1; P.x = P.px = P.x + m; V.x = V.px = V.x + m; k.cam.foc = k.cam.foc + m; k.halt(P); k.halt(V); yield 0.05; k.black(0);
    }
    // What stands on the screen is what the rules say, whatever scene was there before
    function settle(gap, sec) { var e = away(), x = P.x - e * FAR[gap]; if (Math.abs(V.x - x) > 1.5) k.go(V, x, sec, k.eIO); }

    api.tell = function* (move) {
      var h = view(), e;
      k.reset(); st.anchor = 0; e = away(); k.cam.zf = h.near ? 1.35 : 0; beatT = 0.5;
      if (P.down || P.clip === 'slam') { k.play(P, 'rise'); yield 0.45; }
      if (P.clip !== 'idle') k.play(P, 'idle', 0.12); k.face(V); settle(h.gap, 0.16);
      if (h.near) {                            // no stance: he is behind you, and you see what falls over you
        back(e); k.play(V, h.gap ? 'stalk' : 'stand', 0.1); V.stance = null; k.dark(0); o.sfx('hunt_breath', { left: h.gap ? 0.35 : 0 }); yield 0.3; if (h.gap) k.play(V, 'stand', 0.1);
      } else { k.face(P); k.play(V, move ? 'tell_' + move : 'stand', 0.1); V.stance = move; o.sfx(move === 'S' ? 'whoosh_s' : move === 'G' ? 'guard_up' : 'whoosh_f', { pitch: 0.9, vol: 0.35 }); yield 0.2; }
    };

    // ---------------------------------------------------------------- the exchange
    // was: whether he was at your back
    api.exchange = function* (res, ex, hurt) {
      var ev = res.events, c = has(ev, 'caught'), q, why = res.clash ? T.tied : WORD[res.rm] + ' BEATS ' + WORD[res.pm];
      if (c) {
        o.wide(true); k.cam.zf = 0; P.flip = V.x < P.x;
        q = { m: res.rm, dead: res.over === 'r', hit: hurt, short: R.Beat7.seen(c.beat), say: function () { word(why, 19, true); S.rSigil = S.pSigil = 'gone'; } };
        yield* st.quick(q.dead && st.huntEnd ? st.huntEnd.fall(q) : st.beat(c.beat, q));      // the last one is not a beating any more
        if (!q.dead && res.pm === 'S') word(T.kept, 19);
        if (st.opts) k.halt(V); S.rSigil = S.pSigil = 'gone'; K.syncHp(); o.wide(false); k.reset(); if (res.over !== 'r') { if (P.down || P.clip === 'slam' || P.clip === 'getup7') k.play(P, 'idle', 0.1); V.hidden = P.hidden = false; }
        // a tap has cut it short: where it would have ended
        if (Math.abs(P.x - V.x) < 60) { P.x = P.px = 146; V.x = V.px = 34; k.face(P); k.face(V); } return;
      }
      if (res.winner === 'r') { word(res.pm === 'S' ? T.onYou : why, 19); yield* st.quick(slip(res)); return; }
      yield* st.quick(st.exchange(res, ex));
      if (res.clash) word(T.tieFar, 9);
    };
    // He reaches the place where you were. A hand's breadth
    var CUT = { S: 'strike', G: 'pommel', F: 'slash2' };
    function* slip(res) {
      var e = away(), x;
      yield* room(e, 60); k.reset(); st.top = 'r'; k.col(19); k.face(P); k.face(V); k.cam.fast = 8; x = P.x; k.play(P, 'guard', 0.1, 0, 1); k.cam.hold = x; k.cam.zf = 1.4;
      k.play(V, 'sprint'); k.go(V, x - e * 44, 0.2, k.eIn); V.trail = 0.3; o.sfx('dash', { pitch: 0.7 }); yield 0.17;
      k.cut(V, CUT[res.rm], 0.08); yield 0.04; k.play(P, 'leap', 0.06); P.land = 'land'; k.hop(P, x + e * 40, 12, 0.24); P.trail = 0.2; yield 0.05;
      k.line(x - e * 26, -48, x + e * 22, -8, 5, 0.3, 23, 19); k.line(x - e * 90, -2, x + e * 14, -2, 3, 0.5, 19); if (k.hit.gash) k.hit.gash(x, e, 40); k.shake(4); k.kick(e * 6, 2, 0); k.hold(0.1); o.sfx('land', { pitch: 0.6 }); E.buzz(24); k.puff(x, e * 60, true);
      yield 0.26; k.cam.hold = null; k.cam.zf = 0; k.play(P, 'skid'); P.flip = V.x < P.x; k.go(P, P.x + e * 12, 0.3, k.eOut); P.skid = 0.3; yield 0.3; k.play(P, 'idle', 0.12); k.play(V, 'stand', 0.1); yield 0.1;
    }

    // ---------------------------------------------------------------- between two exchanges
    // First the ground you have won, then his steps: one after the other, and each is heard
    api.steps = function* (res) {
      var ev = res.events, s = has(ev, 'steps'), caught = has(ev, 'caught'), e = away(), g, d, i, x;
      if (!s) return;
      k.reset(); st.anchor = 0; k.cam.fast = 6;
      if (!caught && s.away > s.from) {
        d = FAR[s.away]; x = V.x + e * d; yield* room(e, Math.max(0, (x - P.x) * e)); x = V.x + e * d;
        if (res.pm === 'F' && res.winner === 'p') { k.play(V, 'turnaway', 0.12); word(T.lost, 30); } else word(T.gained, res.pm === 'G' ? 28 : 21);
        back(e); k.play(P, 'sprint', 0.06); P.trail = 0.2; k.go(P, x, 0.42, k.eIO); o.sfx('dash', { pitch: 0.9, vol: 0.7 }); yield 0.44; k.play(P, 'walk', 0.1);
      } else if (!caught) { settle(s.away, 0.2); if (res.winner === 'p') { word(T.bled, 19); o.sfx('hunt_silence', {}); k.play(V, 'stand', 0.1); k.face(V); yield 0.6; } else yield 0.12; }      // a Strike that lands frees nothing
      for (g = s.away, i = 0; g > s.to; i++) {
        g--; k.face(V); k.play(V, 'stalk', 0.12); back(e); if (P.clip !== 'walk') k.play(P, 'walk', 0.1); yield* room(e, 14);
        x = P.x + e * 10; k.go(P, x, 0.34, k.eLin); k.go(V, x - e * FAR[g], 0.34, k.eIO); yield 0.24; o.sfx('hunt_step', { near: Math.max(0, 3 - g), pan: -e * 0.6 }); k.shake(g < 2 ? 2 : 0.6); k.puff(V.x, 0, g < 2); yield 0.12;
      }
      k.halt(P); k.halt(V); k.play(P, 'idle', 0.1); k.play(V, 'stand', 0.1);
      if (s.to <= R.Hunt7.TUNE.NEAR && s.from > R.Hunt7.TUNE.NEAR) { word(T.near, 19, true); k.cam.zf = 1.35; E.buzz([20, 60, 20]); yield 0.35; }
    };

    // ---------------------------------------------------------------- the turn of a stage
    // 1: his steps stop. He stands there, and does nothing at all; and then he takes two at a time.  2: the road is broken off in front of you
    api.turn = function* (stage) {
      var h = view(), e = away(), i;
      k.reset(); st.anchor = 0; k.face(V); k.halt(P); k.halt(V);
      if (stage === 1) {
        back(e); k.play(P, 'walk', 0.1); k.play(V, 'stalk', 0.1); k.go(P, P.x + e * 12, 0.5, k.eLin); yield 0.5; k.play(P, 'idle', 0.2); k.play(V, 'stand', 0.05); o.sfx('hunt_silence', {}); k.cam.fast = 2; k.cam.zf = 1; yield 1.5;
        k.play(V, 'sprint'); for (i = 0; i < 4; i++) { o.sfx('hunt_step', { near: 1 + i * 0.6, pan: -e * 0.5 }); k.go(V, P.x - e * (FAR[5] - i * 24), 0.13); k.shake(1 + i); yield 0.14; } k.play(V, 'skid'); k.hold(0.06); yield 0.3; k.play(V, 'stand', 0.1);
      } else {
        yield* room(e, 40); k.play(V, 'leap', 0.1); k.lift(V, -90, 0.3, k.eOut); k.go(V, P.x + e * 70, 0.44, k.eIO); o.sfx('whoosh_f', { pitch: 0.6 }); yield 0.3; k.lift(V, 0, 0.12, k.eIn); yield 0.13; V.y = 0; k.play(V, 'land', 0.3);
        k.shake(9); k.kick(0, 10, 0); k.hold(0.14); o.sfx('land', { pitch: 0.35 }); o.sfx('glass_storm', { pitch: 0.5 }); if (k.hit.slabs) { k.hit.slabs(V.x, 1, 1.8); k.hit.slabs(V.x, -1, 1.8); } k.scar(V.x - 30, 80, e); k.puff(V.x, 50, true); k.puff(V.x, -50, true); yield 0.7;      // from now on the way out is the way you came
        k.face(P); k.play(V, 'stand', 0.1); yield 0.9;
      }
      k.cam.fast = 6; settle(h.gap, 0.4); yield 0.42;
    };

    // ---------------------------------------------------------------- here it ends, for now
    // win: the first two stages are done. A tap begins it again, where somebody has said how (tools/preview.js); else the run goes its way
    api.over = function* (win) {
      var e = away(), i;
      if (win) {
        k.reset(); st.anchor = 0; k.play(P, 'idle', 0.1); k.face(P); k.face(V); k.play(V, 'kneel', 0.3); o.sfx('final_blow', { pitch: 0.7 }); k.shake(4); yield 1.1; k.play(V, 'rise', 0.7); yield 0.9; k.play(V, 'stand', 0.1); o.sfx('hunt_silence', {}); yield 1.1;
        for (i = 0; i < 3; i++) { k.play(V, 'stalk', 0.1); k.go(V, V.x - e * 16, 0.5, k.eIO); yield 0.42; o.sfx('hunt_step', { near: 2 - i, pan: 0 }); yield 0.2; } k.play(V, 'stand', 0.1); yield 0.6;      // it is he who steps back
      } else yield 0.5;
      if (!R.Hunt7.again) return;
      end = { t: 0, l: win ? T.endWon : [T.endLost[0], T.endLost[1][S.duel.p.moves[S.duel.p.moves.length - 1]] || T.endLost[1].S] }; yield 0.8; S.tapped = false; yield function () { return S.tapped; };
      R.Hunt7.again(); yield function () { return false; };
    };

    // ---------------------------------------------------------------- every frame
    api.update = function (dt) {
      var h; if (end) end.t += dt; if (!S.input || !(h = view())) return;
      if (h.near) { if ((beatT -= dt) <= 0) { beatT = h.gap ? 1.15 : 0.8; o.sfx('hunt_heart', { rate: h.gap ? 0.5 : 1 }); k.punch(h.gap ? 0.012 : 0.03); moved ^= 1; } }
    };
    api.heat = function () { var h = view(); return [3, 2, 1, 1, 0, 0][h.gap]; };
    // The road between you, and one line about what can be known this turn
    api.strip = function (g, y) {
      var h = view(), hex = R.Pal.hex, i, x, w = 24, X = function (n) { return 148 - n * w; }, t, c;
      function f(col, x, y, w, h) { g.fillStyle = hex[col]; g.fillRect(x, y, w, h); }
      f(1, 0, y, 180, 34);
      for (i = 0; i <= h.max; i++) f(i <= R.Hunt7.TUNE.NEAR ? 19 : 5, X(i) - 10, y + 13, 20, 2);
      if (h.max < R.Hunt7.TUNE.MAX) { f(23, X(h.max) - 14, y + 2, 2, 14); }
      f(28, 163, y + 5, 5, 8); f(10, 164, y + 2, 3, 3); if (!h.near) R.Font.draw(g, 'YOU', 165, y + 16, 28, C2);
      if (S.input && h.gap - h.step >= 0) for (i = 1; i <= h.step; i++) { x = X(h.gap - i); f(8, x - 1, y + 7, 3, 3); }      // where his next steps go
      x = X(h.gap); c = Math.floor(S.clock * 4) & 1; f(1, x - 5, y, 11, 13); f(h.near && c ? 23 : 19, x - 3, y + 6, 7, 7); f(10, x - 2, y + 1, 5, 5); f(1, x - 1, y + 3, 1, 1); f(1, x + 1, y + 3, 1, 1);
      R.Font.draw(g, h.tie ? T.noRoom : h.near ? T.atBack : T.steps(h.gap), h.tie ? 90 : h.near ? 140 : x, y + 16, h.near ? 19 : 9, C2); y += 25;
      if (S.input) { t = h.near ? h.no ? T.shadow(WORD[h.no]) : T.blind : S.tell ? T.truth(Math.round(h.truth * 10)) : ''; R.Font.draw(g, t, 90, y, h.near ? 23 : 9, C2); }
      y += 9;
      if (h.near) { f(1, 0, y, 180, 10); if (S.input && h.likely) R.Font.draw(g, T.likely(WORD[h.likely], Math.round(h.often * 10)), 90, y, 21, C2); y += 10; }
      if (h.stage === 2 && h.struck > 0) { f(1, 0, y, 180, 10); R.Font.draw(g, T.struck(h.struck), 90, y, MCOL.S, C2); y += 10; }      // what he remembers of you: until you get away
      return y;
    };
    api.plate = function () { var h = view(); return h.near && h.no ? T.not + WORD[h.no] : null; };
    // What each button does: a Strike hurts, a Guard and a Feint get you away; and how many steps are between you after it
    api.tag = function (m, q, w, l) {
      var h = view(); if (h.near && !w) { if (q.hit === 'CLASH') q.hit = 'TIE'; q.tag = T.cannot; q.col = 9; q.hot = q.skull = false; return; } if (w && w.over === 'p') return;
      if (!w) return; if (m !== 'S') { q.hit = T.away; q.c = MCOL[m]; } q.tag = T.to + h.to[m] + (m === 'S' && !h.near && l && h.to.S ? ' OR 0' : ''); q.col = MCOL[m]; q.hot = false;
    };
    api.drawEnd = function (g) {
      if (!end) return; var y = 172, top = y, i, l, hex = R.Pal.hex, j; g.fillStyle = hex[1]; g.fillRect(0, y - 11, 180, 80); g.fillStyle = hex[19]; g.fillRect(0, y - 11, 180, 1);
      R.Font.draw(g, end.l[0], 90, y, 23, { align: 'center', scale: 2 }); y += 24; l = R.Font.wrap(end.l[1], 160); for (j = 0; j < l.length; j++) R.Font.draw(g, l[j], 90, y + j * 10, 10, C2);
      if (Math.floor(end.t * 2) & 1) R.Font.draw(g, T.again, 90, top + 52, 21, C2);
    };
    return api;
  }
  R.Hunt7Scene = { create: create };
})(globalThis.RIVAL = globalThis.RIVAL || {});
