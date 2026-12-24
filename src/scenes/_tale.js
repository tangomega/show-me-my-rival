// SHOW ME MY RIVAL - tales: short playable pieces of ideas that are not in the game (R.Tale). Only the demo page opens them (tools/demo.js);
// the game itself never does. A tale has the seventh fight's own stage, bodies and places, three buttons, one line of words, and no save:
// it reads and writes nothing of the player's.
//
//   R.Tale.add('just', { act: 8, name: 'THE JUST', what: 'IDEA', music: null, opts: { who: 'k8' }, script: function* (D) { ... }, parts: { kill_S: function* (D) { ... } } })
//   opens as scene 'tale_just'; args { part: 'kill_S' } plays only that part; args.back is the scene that follows (default 'demo')
//
// D:  st, k (st.kit), P (you), V (him), W 180, H, hp { p, r, maxP, maxR } or null (no bars), clock, mem {}
//   yield* D.say(text, col, sec)      one line of words, at most 3 rows of 29 letters. A tap goes on, else it does after sec (default by its length)
//   D.line(text, col)                 the same, but it stays there and nobody waits
//   m = yield* D.ask({ line, col, tag: { S: 'KILL', ... }, only: 'SG', near: true })   'S', 'G' or 'F'. D.took = how many seconds that took
//   yield* D.tell(move)               he takes a stance
//   yield* D.blow(pm, rm, { p: 3, r: 0, fatal: true, scene, quiet })     one exchange, choreographed by the stage; p, r = what you and he lose
//   yield* D.wait(sec)                a wait that a tap does not end
//   yield* D.quick(gen)               a long scene that a tap may end (first look only: D.saw(id) says whether it has been seen before)
//   D.wide(on)                        the picture has the whole screen, bars and buttons gone
//   D.under / D.over = function (g, H) or null      drawn on the finished picture, below / above the words
//   D.status = 'two words' or null    a small line under the bars
//   yield* D.end(title, text, col)    the last card. The tale ends after it
(function (R) {
  'use strict';
  var BX = { S: 4, G: 62, F: 120 }, MCOL = { S: 19, G: 28, F: 30 }, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, BEATS = { S: 'F', G: 'S', F: 'G' }, MOVES = ['S', 'G', 'F'];
  var C2 = { align: 'center' }, CS = { align: 'center', shadow: 1 }, CB = { align: 'center', shadow: 1, scale: 2 };
  var seen = {}, T = R.Tale = { list: {}, auto: null, WORD: WORD, BEATS: BEATS, LOSES: { S: 'G', G: 'F', F: 'S' }, COL: MCOL };      // auto: moves for a film, taken one by one

  T.add = function (id, def) { T.list[id] = def; R.Scenes = R.Scenes || {}; R.Scenes['tale_' + id] = scene(id, def); return def; };

  function scene(id, def) {
    var E, K, S = null;
    function hex(i) { return R.Pal.hex[i]; }
    function bandY() { return E.lay.bandY; }

    function make(args) {
      var L = E.lay, AR = { y: 0, h: 0 }, D = { mem: {}, hp: null, status: null, under: null, over: null, W: 180, H: E.H, took: 0, clock: 0, id: id };
      S = { D: D, args: args || {}, clock: 0, wide: 0, wideTo: 0, ask: null, choice: null, asked: 0, text: null, tapped: false, card: null, press: null, pops: [], lag: { p: 0, r: 0 }, bst: { pressed: false, disabled: false, glow: false, accent: 0, icon: null }, leaving: false };
      D.st = S.st = R.Stage.create({
        sfx: function (n, p) { D.sfx(n, p); },
        getArena: function () { var w = S.wide > 0; AR.y = w ? 0 : L.arenaY; AR.h = w ? E.H : L.arenaH; return AR; },
        getFloorY: function () { var w = S.wide; return L.floorY + (w > 0 ? Math.round(Math.max(0, E.H - 100 - L.floorY) * w * w * (3 - 2 * w)) : 0); }
      });
      D.k = D.st.kit; D.P = D.st.p; D.V = D.st.r;
      D.sfx = function (n, p) { if (R.Audio) R.Audio.sfx(n, p); };
      D.music = function (c, f) { if (R.Audio) R.Audio.music(c, f === undefined ? 1.5 : f); };
      D.place = function (act, o) { def.act_ = act; D.st.setAct(act, Object.assign({ souls: 20, k: 0 }, o || {})); D.st.setWheel(null); };
      D.wait = function* (sec) { if (sec > 0) yield sec; };
      D.line = function (t, col) { S.text = t ? { l: R.Font.wrap(t, 172).slice(0, 3), col: col || 10, t: 0 } : null; };
      D.say = function* (t, col, sec) { var u; D.line(t, col); S.tapped = false; u = S.clock + (sec || 0.9 + t.length * 0.055); yield 0.15; yield function () { return !S || S.tapped || S.clock >= u; }; if (S) S.tapped = false; };
      D.wide = function (on) { S.wideTo = on ? 1 : 0; };
      D.pop = function (t, a, col, big) { S.pops.push({ t: 0, s: String(t), x: a ? D.st.screenX(a) : 90, y: a ? D.st.headY(a) : 90, col: col || 23, big: !!big }); };
      D.ask = function* (o) {
        var m; o = o || {}; if (o.line) D.line(o.line, o.col);
        S.choice = null; S.ask = { only: o.only || 'SGF', tag: o.tag || {}, t: 0 }; S.asked = S.clock; D.st.breathe(true);
        yield function () { if (!S) return true; if (o.near && (S.beat = (S.beat || 0) - 0.016) <= 0) { S.beat = 0.8; D.sfx('hunt_heart', { rate: 0.8 }); } if (T.auto && T.auto.length && S.clock - S.asked > (o.film || 1.1)) S.choice = T.auto.shift(); return S.choice !== null; };
        m = S.choice; D.took = S.clock - S.asked; S.ask = null; S.choice = null; D.st.breathe(false); D.sfx('seal'); E.buzz(10); return m;
      };
      D.tell = function* (m) { yield* D.st.tell(m || null, {}); };
      D.blow = function* (pm, rm, o) {
        var w = pm === rm ? null : BEATS[pm] === rm ? 'p' : 'r', base = { S: 3, G: 2, F: 2 }, p, r, done = false; o = o || {};
        p = o.p !== undefined ? o.p : w === 'r' ? base[rm] : 0; r = o.r !== undefined ? o.r : w === 'p' ? base[pm] : 0;
        function hit() {
          if (done || !S) return; done = true; if (D.hp) { D.hp.p = Math.max(0, D.hp.p - p); D.hp.r = Math.max(0, D.hp.r - r); }
          if (p > 0) D.pop('-' + p, D.P, 19, p > 3); if (r > 0) D.pop('-' + r, D.V, 21, r > 3); E.buzz(p > 0 ? 40 : 16);
        }
        if (!o.quiet) D.pop(w ? WORD[w === 'p' ? pm : rm] + ' BEATS ' + WORD[w === 'p' ? rm : pm] : 'CLASH', null, w === 'p' ? MCOL[pm] : w ? 19 : 9);
        yield* D.st.exchange({ pm: pm, rm: rm, clash: !w, winner: w, dmgP: p, dmgR: r, guardBreak: null, over: o.fatal ? w : null, events: [] }, { hit: hit, scene: o.scene, fatal: !!o.fatal });
        hit(); return w;
      };
      D.quick = function* (gen) { seen[id + (S.args.part || '')] = 1; yield* D.st.quick(gen); };
      D.saw = function (x) { var was = !!seen[id + x]; seen[id + x] = 1; return was; };
      D.end = function* (title, text, col) {
        D.line(null); S.ask = null; S.card = { t: 0, title: title, l: R.Font.wrap(text || '', 156), col: col || 10 }; yield 0.8; S.tapped = false;
        yield function () { return !S || S.tapped || T.auto && S.card.t > 3.4; };
        if (S && !S.leaving) { S.leaving = true; E.go(S.args.back || 'demo', { done: id }, 0.4); } yield function () { return false; };
      };
      return D;
    }

    function* run() {
      var D = S.D, f = S.args.part ? def.parts[S.args.part] : def.script;
      yield 0.05; yield* f(D); if (S && !S.card) yield* D.end(def.name, '', 10);
    }

    function bar(g, x, y, w, v, max, lag, col, right) {
      var n = Math.round(w * Math.max(0, v) / max), m = Math.round(w * Math.max(0, lag) / max);
      g.fillStyle = hex(1); g.fillRect(x - 1, y - 1, w + 2, 7); g.fillStyle = hex(4); g.fillRect(x, y, w, 5);
      g.fillStyle = hex(23); g.fillRect(right ? x + w - m : x, y, m, 5); g.fillStyle = hex(col); g.fillRect(right ? x + w - n : x, y, n, 5);
    }

    return {
      tale: true,
      enter: function (args) {
        E = R.Engine; K = R.SceneKit; var D = make(args); D.place(def.act, def.opts); D.music(def.music === undefined ? null : def.music); if (def.hp) { D.hp = { p: def.hp[0], r: def.hp[1], maxP: def.hp[0], maxR: def.hp[1] }; S.lag.p = D.hp.p; S.lag.r = D.hp.r; }
        E.co(run);
      },
      exit: function () { if (S && R.Audio && R.Audio.place) R.Audio.place(null); S = null; E.under = null; },
      peek: function () { return S && { ask: S.ask, card: !!S.card, text: S.text && S.text.l.join(' '), hp: S.D.hp, D: S.D }; },
      update: function (dt) {
        var i, D; if (!S) return; D = S.D; S.clock += dt; D.clock = S.clock; D.H = E.H; S.wide += Math.max(-dt * 3, Math.min(dt * 3, S.wideTo - S.wide));
        S.st.update(dt); if (S.ask) S.ask.t += dt; if (S.card) S.card.t += dt; if (S.text) S.text.t += dt;
        for (i = S.pops.length - 1; i >= 0; i--) if ((S.pops[i].t += dt) > 1.1) S.pops.splice(i, 1);
        if (D.hp) { S.lag.p = Math.max(D.hp.p, S.lag.p - dt * 9); S.lag.r = Math.max(D.hp.r, S.lag.r - dt * 9); }
      },
      draw: function (g) {
        var D, L, i, m, y, q, on; if (!S) return; D = S.D; L = E.lay; S.st.draw(g);
        if (D.under) D.under(g, E.H);
        if (S.wide < 0.5) {
          g.fillStyle = hex(1); g.fillRect(0, 0, 180, L.arenaY); g.fillStyle = hex(2); g.fillRect(0, L.bandY, 180, E.H - L.bandY); g.fillStyle = hex(5); g.fillRect(0, L.bandY, 180, 1); g.fillRect(0, L.arenaY - 1, 180, 1);
          R.Font.draw(g, def.name, 6, L.top + 5, 21); if (def.what) R.Font.draw(g, def.what, 174, L.top + 5, 30, { align: 'right' });
          if (D.hp) { bar(g, 6, L.top + 18, 76, D.hp.p, D.hp.maxP, S.lag.p, 28, false); bar(g, 98, L.top + 18, 76, D.hp.r, D.hp.maxR, S.lag.r, 19, true); }
          if (D.status) R.Font.draw(g, D.status, 90, L.arenaY + 4, 9, CS);
        }
        for (i = 0; i < S.pops.length; i++) { q = S.pops[i]; R.Font.draw(g, q.s, Math.max(12, Math.min(168, Math.round(q.x))), Math.round(q.y - 10 - 14 * Math.min(1, q.t * 2)), q.col, q.big ? CB : CS); }
        if (S.text && !S.card) {
          y = S.wide < 0.5 ? L.bandY + 5 : E.H - 42; if (S.wide >= 0.5) { g.fillStyle = hex(1); g.fillRect(0, y - 6, 180, S.text.l.length * 10 + 11); }
          for (i = 0; i < S.text.l.length; i++) R.Font.draw(g, S.text.l[i], 90, y + i * 10, K.ramp(S.text.t * 5, S.text.col), C2);
        }
        if (S.wide < 0.5) for (i = 0; i < 3; i++) {
          m = MOVES[i]; on = !!S.ask && S.ask.only.indexOf(m) >= 0; q = S.bst; q.icon = m; q.accent = MCOL[m]; q.disabled = !on; q.pressed = on && S.press === m;
          R.UI.button(g, BX[m], L.btnY, 56, L.btnH, WORD[m], q); if (on && S.ask.tag[m]) R.Font.draw(g, S.ask.tag[m], BX[m] + 28, L.btnY - 11, MCOL[m], CS);
        }
        if (D.over) D.over(g, E.H);
        if (S.card) {
          q = S.card; y = Math.round(E.H * 0.34); g.fillStyle = hex(1); g.fillRect(0, y - 16, 180, 58 + q.l.length * 10); g.fillStyle = hex(q.col); g.fillRect(0, y - 16, 180, 1); g.fillRect(0, y + 42 + q.l.length * 10, 180, 1);
          R.Font.draw(g, q.title, 90, y, q.col, R.Font.width(q.title) * 2 > 172 ? CS : CB); for (i = 0; i < q.l.length; i++) R.Font.draw(g, q.l[i], 90, y + 24 + i * 10, K.ramp(q.t * 2 - i * 0.3, 10), C2);
          if (q.t > 1 && Math.floor(q.t * 2) & 1) R.Font.draw(g, 'TAP', 90, y + 30 + q.l.length * 10, 8, C2);
        }
      },
      down: function (x, y) {
        var i, m, L = E.lay; if (!S) return; S.tapped = true; if (S.st.long) S.st.skip = true;
        if (S.ask && y >= L.btnY - 12) for (i = 0; i < 3; i++) { m = MOVES[i]; if (x >= BX[m] - 1 && x < BX[m] + 57 && S.ask.only.indexOf(m) >= 0 && S.ask.t > 0.12) S.press = m; }
      },
      up: function () { if (!S) return; if (S.press && S.ask) S.choice = S.press; S.press = null; },
      key: function (k) { if (!S) return; S.tapped = true; if (S.st.long) S.st.skip = true; if (S.ask && k.length === 1 && S.ask.only.indexOf(k) >= 0) S.choice = k; },
      back: function () { if (S && !S.leaving) { S.leaving = true; E.go(S.args.back || 'demo', { done: null }, 0.3); } }
    };
  }
})(globalThis.RIVAL = globalThis.RIVAL || {});
