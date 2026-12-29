// SHOW ME MY RIVAL — YOU DIED. Entered on black, after the duel scene has played the death and faded.
// What it was becoming, what killed you, one thing to try, and AGAIN after about two seconds. The unlocks fall in
// meanwhile. The first tap completes the screen; the leaving tap (anywhere) is only taken once it could be read.
(function (R) {
  'use strict';

  var E, G, K, A, S = null;
  var SCALE3 = { scale: 3 }, MASK = 64;

  function* wait(sec) {
    var until = S.clock + sec;
    yield function () { return !S || S.skip || S.clock >= until; };
  }

  function* flow() {
    yield* wait(0.2);
    S.died = 0.0001; S.firstText = S.clock;
    K.sfx('you_died'); E.buzz(200);
    yield* wait(0.45);
    S.bornT = 0;
    if (!S.skip) K.sfx(S.wounds.length ? 'hit' : 'tick', { pitch: 0.6 });
    yield* wait(0.35);
    S.insN = 1;
    if (!S.skip && S.ins.length) K.sfx('tick', { pitch: 0.8 });
    yield* wait(0.3);
    finish();
  }

  // Everything on screen.
  function finish() {
    if (S.skip && S.died < 1) S.died = 1;
    if (S.firstText < 0) S.firstText = S.clock;
    if (S.bornT < 0) S.bornT = 0;
    S.insN = S.ins.length;
    S.unl.start();
    S.doneAt = S.clock; S.done = true;
  }

  function canLeave() { return S.done && S.clock >= Math.max(S.firstText + 1.2, S.doneAt + 0.7); }

  function tap() {
    if (S.leaving) return;
    if (!S.done) { S.skip = true; return; }             // the coroutine runs out on the next frame
    if (!canLeave()) return;
    S.leaving = true;
    K.sfx('select');
    // "One more run": rise straight into the next attempt (relic choice first, if any are unlocked).
    if (R.Game && R.Game.startFlow) R.Game.startFlow();
    else E.go('title', null, 0.4);
  }

  function insH() { for (var i = 0, h = 0; i < S.ins.length; i++) h += 11 + S.ins[i].lines.length * 9 + 4; return h; }

  function layout() {
    var L = K.layout(), y, i, room, gap;
    S.top = L.top; S.bottom = L.bottom;
    S.bAgain.set(30, L.bottom - 36, 120, 34);
    room = L.h - 38 - 50 - 9 - (MASK + 5) - insH() - (S.unl.h ? S.unl.h + 2 : 0);
    S.partN = room >= S.part.length * 9 + 3 ? S.part.length : 0;       // its parting line, where there is room for it
    gap = Math.min(12, Math.max(0, room - (S.partN ? S.partN * 9 + 3 : 0)) >> 2);
    y = L.top + 8 + (gap >> 1); S.diedY = y;
    y += 32; S.subY = y; y += 13;
    S.partY = y; if (S.partN) y += S.partN * 9 + 3;
    y += gap; S.maskY = y; y += MASK + 5 + gap;
    for (i = 0; i < S.ins.length; i++) { S.ins[i].y = y; y += 11 + S.ins[i].lines.length * 9 + 4; }
    S.unlY = Math.min(y + (gap >> 1), L.bottom - 38 - S.unl.h);
  }

  function block(head, text, col) { if (text) S.ins.push({ head: head, lines: K.wrap(text, 160, 3), col: col, y: 0 }); }

  var scene = {
    enter: function () {
      E = R.Engine; G = R.Game; K = R.SceneKit; A = R.SceneAfter;
      var last = G.last || {}, T = R.Text || {}, TF = T.forge, i, st = last.insights && last.insights[0], text, chars = [], widths = [], total = 0, ex, cat, name, pure, a, m, made = R.Run.repairMeta(G.meta).forge.made;
      var duel = last.duel | 0 || 1, score = Math.max(0, Math.min(100, Math.round(last.score || 0))), rec = last.rec || null, n = rec ? rec.scars.length : 0, reads = last.reads | 0, turns = last.turns | 0;
      ex = { duel: duel, rivalHp: last.rivalHp | 0, turns: turns, score: score, hp: 0, reads: reads };
      cat = last.short ? 'short_G' : duel === 1 ? 'player_death_duel1' : duel === 7 ? 'player_death_final' : (last.rivalHp | 0) <= 2 ? 'player_death_close' : 'player_death';
      text = K.ui('youDied', 'YOU DIED');
      for (i = 0; i < text.length; i++) { chars.push(text.charAt(i)); widths.push(R.Font.width(text.charAt(i), 3)); total += widths[i]; }
      name = n ? TF.name(rec.key).toUpperCase() : TF.nobody;
      i = name.lastIndexOf(' ');
      pure = last.land && !last.land.broke && Math.max(last.land.at.S, last.land.at.G, last.land.at.F) === 6 ? T.karma.fell[last.land.path[0]] : null;
      S = {
        clock: 0, skip: false, done: false, leaving: false, firstText: -1, doneAt: 0,
        top: 0, bottom: 320, diedY: 0, subY: 0, partY: 0, partN: 0, maskY: 0, unlY: 0,
        died: 0, chars: chars, widths: widths, wSum: total,
        subLine: last.short ? T.karma.short(last.short) : K.fill(TF.diedAt, { duel: duel, hp: Math.max(1, last.rivalHp | 0) }),
        part: K.wrap(K.taunt(cat, ex) || K.taunt('player_death', ex) || '...', 164, 2),
        // what it had become so far: its scars and its name
        wounds: rec ? rec.scars.map(function (c) { return c.blow; }) : [], bornT: -1,
        head: rec && rec.done ? TF.became + (last.made && last.made.first ? ' · ' + TF.isNew : '') : TF.wasBecoming,
        adj: pure ? pure.adj : name.slice(0, i), noun: pure ? pure.noun : name.slice(i + 1), side: K.wrap(n >= R.Forge.FIGHTS ? TF.unbeaten : n ? TF.toGo(R.Forge.FIGHTS - n) : '', 60, 1)[0] || '',
        ins: [], insN: 0, unl: A.cascade(last.unlocks),
        bAgain: K.Button(30, 0, 120, 34, TF.again, { glow: true }),
        fx: R.FX.create(80)
      };
      // what killed you: the habit it used most, else how often it read you
      text = null;
      if (st && !pure) { try { text = T.taunt('learned_lines', T.tauntVars(st), G.crng); } catch (e) { text = null; } }
      if (!text && turns) text = K.fill(reads > 1 ? TF.readYou : reads ? TF.readOnce : TF.notRead, ex);
      block(TF.killed, (last.fell && TF.fell[last.fell] ? TF.fell[last.fell] + ' ' : last.blow ? K.fill(TF.theBlow, { its: T.move(last.blow.its), yours: T.move(last.blow.yours) }) + ' ' : '') + (text || ''), 19);
      // one thing to try: break that habit; without one, where it was going
      text = st ? TF.tip(st) : null;
      if (!text && rec && n && n < R.Forge.FIGHTS) {
        a = R.Forge.ahead({ scars: rec.scars, carry: rec.carry });
        for (i = 2; i >= 0; i--) if (!m || !made[a[R.Forge.BLOWS[i]]]) m = R.Forge.BLOWS[i];
        text = K.fill(TF.steerOn, { move: T.move(m), name: TF.name(a[m]) });
      }
      if (rec && rec.done) text = TF.lost7[last.act] || TF.settle;
      if (pure) text = last.stage7 === 3 && last.land.path[0] === 'F' ? T.karma.tip3F : last.stage7 === 4 && T.karma.tip4[last.land.path[0]] || pure.tips && pure.tips[last.stage7] || pure.tip;
      if (last.fell && TF.fellTip[last.fell]) text = TF.fellTip[last.fell];
      block(TF.tryThis, text || TF.noScar, 22);
      layout();
      S.fx.ambient('ash', 2);
      K.music('death', 1.5);
      E.co(function* () { yield* flow(); });
    },
    exit: function () { S = null; },
    resize: function () { if (S) layout(); },
    update: function (dt) {
      if (!S) return;
      S.clock += dt;
      if (S.died > 0) S.died += dt;
      if (S.bornT >= 0) S.bornT += dt * 3;
      S.bAgain.hidden = !canLeave();
      S.unl.update(dt);
      S.fx.update(dt);
    },
    draw: function (g) {
      if (!S) return;
      var i, j, x, y, it, gap, w, level;
      g.fillStyle = K.hex(1); g.fillRect(0, 0, 180, E.H);
      S.fx.draw(g);

      // YOU DIED: dithers in over 4 steps while the letter spacing widens
      if (S.died > 0) {
        gap = 3 + Math.min(4, Math.floor(S.died * 4));              // 3 -> 7 px between glyphs
        w = S.wSum + (S.chars.length - 1) * gap;
        x = 90 - (w >> 1); y = S.diedY;
        for (i = 0; i < S.chars.length; i++) {
          if (S.chars[i] !== ' ') R.Font.draw(g, S.chars[i], x, y, 18, SCALE3);
          x += S.widths[i] + gap;
        }
        level = Math.floor(S.died / 0.1) + 1;
        if (level < 4) K.dither(g, 90 - (w >> 1), y, w, 24, level, 3, 1);
        else { g.fillStyle = K.hex(16); g.fillRect(90 - (w >> 1), y + 27, w, 1); }
        R.Font.draw(g, S.subLine, 90, S.subY, 7, K.C);
        for (i = 0; i < S.partN; i++) R.Font.draw(g, S.part[i], 90, S.partY + i * 9, 10, K.C);
      }

      if (S.bornT >= 0) {
        A.portrait(g, 36, S.maskY + 32, 1, S.wounds, S.bornT);
        y = S.maskY + 5;
        R.Font.draw(g, S.head, 75, y, 7);
        R.Font.draw(g, S.adj, 75, y + 13, 10);
        R.Font.draw(g, S.noun, 75, y + 23, S.wounds.length ? 19 : 6, A.L2);
        R.SceneForge.row(g, 75, y + 45, S.wounds);
        R.Font.draw(g, S.side, 176, y + 45, 7, K.RT);
      }

      for (i = 0; i < S.insN; i++) {
        it = S.ins[i];
        g.fillStyle = K.hex(it.col); g.fillRect(6, it.y, 1, 9 + it.lines.length * 9);
        R.Font.draw(g, it.head, 11, it.y, it.col);
        for (j = 0; j < it.lines.length; j++) R.Font.draw(g, it.lines[j], 11, it.y + 11 + j * 9, 10);
      }

      S.unl.draw(g, S.unlY);
      S.bAgain.draw(g);
    },
    down: function () { if (S) tap(); },
    key: function () { if (S) tap(); },
    back: function () { if (S) tap(); }
  };

  R.Scenes = R.Scenes || {};
  R.Scenes.death = scene;
})(globalThis.RIVAL = globalThis.RIVAL || {});
