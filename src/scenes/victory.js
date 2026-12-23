// SHOW ME MY RIVAL — victory: quiet. Dawn, ash, the fallen mask with your six wounds in it, the Rival you made of it,
// and the one that is already learning from your last blow. AGAIN goes straight there.
(function (R) {
  'use strict';

  var E, G, K, S = null, NONE = [];

  function* wait(sec) {
    var until = S.clock + sec;
    yield function () { return !S || S.skip || S.clock >= until; };
  }
  function markText() { if (S.firstText < 0) S.firstText = S.clock; }

  function* flow() {
    yield* wait(0.8);
    S.head = 0.0001; markText();
    if (!S.skip) K.sfx('bell', { pitch: 0.8 });
    yield* wait(0.9);
    S.woundT = 0;                                  // the wounds open one after another, in the order you gave them
    for (var i = 0; i < S.wounds.length; i++) {
      if (!S.skip) { K.sfx(S.wounds[i] === 'G' ? 'clang' : 'hit', { pitch: 0.7 + i * 0.07 }); E.buzz(8); }
      yield* wait(0.28);
    }
    yield* wait(0.4);
    S.panel = true;
    if (!S.skip) K.sfx('seal', { pitch: 0.7 });
    yield* wait(0.7);
    if (S.typer.set(S.line, 0, true)) {
      yield function () { return !S || S.skip || S.typer.done; };
      yield* wait(0.8);
    }
    S.rowN = 1;
    if (!S.skip) K.sfx('tick');
    yield* wait(0.5);
    while (!S.skip && S.reel.shown < S.reel.n) {
      S.reel.reveal();
      yield* wait(1.3);
    }
    if (S.after.length) { S.afterOn = true; if (!S.skip) K.sfx('you_died', { pitch: 1.6 }); }
    finish();
  }

  function finish() {
    if (S.head < 2) S.head = 2;
    if (S.woundT < 4) S.woundT = 4;
    markText();
    S.panel = true; S.afterOn = true;
    if (S.line && !S.typer.active) S.typer.set(S.line, 0, true);
    S.typer.skip();
    S.rowN = 1;
    S.reel.revealAll();
    if (!S.done) S.doneAt = S.clock;
    S.done = true;
  }

  // Never by the same double tap that hurried the screen: it stands complete for a moment first.
  function canLeave() { return S.done && S.clock >= S.doneAt + 1; }

  // again: into the next run at once. The credits come first after the first win, whichever way you leave.
  function leave(again) {
    if (S.leaving || !canLeave()) return;
    S.leaving = true;
    K.sfx('select'); E.buzz(12);
    S.credArgs.next = again ? 'run' : 'title';
    if (S.firstWin) E.go('credits', S.credArgs, 0.6);
    else if (again) G.startFlow();
    else E.go('title', null, 0.4);
  }

  function layout() {
    var L = K.layout(), room;
    S.top = L.top; S.bottom = L.bottom;
    S.bAgain.set(4, L.bottom - 40, 116, 38); S.bTitle.set(124, L.bottom - 40, 52, 38);
    S.panelH = 5 + (S.name ? 22 : 0) + S.lineN * 9 + 4 + 12 + (S.after.length ? 5 + S.after.length * 9 : 0) + 2;
    S.reelY = L.bottom - 44 - S.reel.h;
    S.panelY = S.reelY - 3 - S.panelH;
    room = S.panelY - (L.top + 26);                // the mask takes what is left; short of room it sinks behind the panel
    S.maskY = L.top + 26 + Math.max(0, (room - 64) >> 1);
    S.floorY = Math.max(S.maskY + 56, Math.min(S.panelY - 4, S.maskY + 60));
  }

  var scene = {
    enter: function () {
      E = R.Engine; G = R.Game; K = R.SceneKit;
      var last = G.last || {}, T = R.Text || {}, TF = T.forge, rec = last.rec || null, carry = R.Run.repairMeta(G.meta).forge.carry;
      var score = Math.max(0, Math.min(100, Math.round(last.score || 0))), i, lines;
      S = {
        clock: 0, skip: false, done: false, leaving: false, firstText: -1, doneAt: 0, firstWin: !!last.firstWin,
        top: 0, bottom: 320, floorY: 100, maskY: 40, panelY: 0, panelH: 0, reelY: 0,
        head: 0, title: K.ui('victory', 'THE MASK FALLS'),
        // who it was, and why: your six fights made it
        name: rec && rec.done ? TF.name(rec.key).toUpperCase() : '', wounds: rec ? rec.scars.map(function (c) { return c.blow; }) : [], woundT: -1,
        nameHead: TF.became + (last.made && last.made.first ? ' · NEW' : ''), count: Object.keys(G.meta.forge.made).length + ' / ' + R.Forge.BODIES.length * R.Forge.TEMPERS.length,
        line: rec && rec.done ? TF.made(rec.key) + ' ' + TF.why(rec.key) : K.taunt('victory_summary', { hp: last.hp | 0, turns: last.turns | 0, score: score, duel: 7 }) || '',
        lineN: 0, typer: K.typer(160, 4), panel: false,
        rowN: 0, stat: (last.turns | 0) + ' TURNS · ' + score + '% PREDICTED · ' + (last.hp | 0) + ' HP',
        after: [], afterOn: false, afterCarry: 0,
        reel: K.reel(last.unlocks || []),
        bAgain: K.Button(4, 0, 116, 38, TF.again, { glow: true }), bTitle: K.Button(124, 0, 52, 38, TF.toTitle), btns: null,
        fx: R.FX.create(120), bgOpts: { arena: 'pale_dawn', floorY: 0, variant: 7, gutter: 1, phase2: false },
        credArgs: { from: 'victory' }
      };
      S.btns = [S.bAgain, S.bTitle];
      S.lineN = Math.max(1, K.wrap(S.line, 160, 4).length);
      // the next one: the blow it is born with, and something you have never shown it
      if (carry) { S.after.push(K.fill(carry === 'B' ? TF.carryB : TF.carry, { move: T.move(carry) })); S.afterCarry = 1; }
      lines = K.wrap(last.nudge || '', 160, 2);
      for (i = 0; i < lines.length; i++) S.after.push(lines[i]);
      layout();
      S.fx.ambient('ash', 5);
      K.music(null, 1.5);
      E.co(function* () { yield* flow(); });
    },
    exit: function () { S = null; },
    resize: function () { if (S) layout(); },
    update: function (dt) {
      if (!S) return;
      S.clock += dt;
      if (S.head > 0) S.head += dt;
      if (S.woundT >= 0) S.woundT += dt;
      S.bAgain.hidden = S.bTitle.hidden = !(S.done && canLeave());
      S.typer.update(dt);
      S.reel.update(dt);
      S.fx.update(dt);
    },
    draw: function (g) {
      if (!S) return;
      var i, y, lines, level;
      S.bgOpts.floorY = S.floorY;
      R.Art.bg(g, 'cathedral', S.clock, S.bgOpts);
      R.SceneForge.mask(g, 58, S.maskY, S.woundT >= 0 ? S.wounds : NONE, S.woundT);
      S.fx.draw(g);

      if (S.head > 0) {
        R.Font.draw(g, S.title, 90, S.top + 8, 10, K.C2S);
        level = Math.floor(S.head / 0.2) + 1;
        if (level < 4) K.dither(g, 10, S.top + 8, 160, 18, level, 2, 1);
      }

      if (S.panel) {
        R.UI.panel(g, 4, S.panelY, 172, S.panelH, 'dark');
        y = S.panelY + 5;
        if (S.name) {
          R.Font.draw(g, S.nameHead, 10, y, 7); R.Font.draw(g, S.count, 170, y, 7, K.RT);
          R.Font.draw(g, S.name, 10, y + 10, 19);
          y += 22;
        }
        if (S.typer.active) {
          lines = S.typer.view();
          for (i = 0; i < lines.length; i++) R.Font.draw(g, lines[i], 10, y + i * 9, 10);
        }
        y += S.lineN * 9 + 4;
        if (S.rowN) R.Font.draw(g, S.stat, 10, y, 21);
        y += 12;
        if (S.after.length && S.afterOn) {
          g.fillStyle = K.hex(5); g.fillRect(10, y, 160, 1);
          for (i = 0; i < S.after.length; i++) R.Font.draw(g, S.after[i], 10, y + 5 + i * 9, i < S.afterCarry ? 19 : 12);
        }
      }

      S.reel.draw(g, 4, S.reelY);
      S.bAgain.draw(g); S.bTitle.draw(g);
    },
    down: function (x, y) { if (S && !S.done) S.skip = true; else if (S) K.press(S.btns, x, y); },
    up: function (x, y) {
      if (!S) return;
      var b = K.release(S.btns, x, y);
      if (b === S.bAgain) leave(true); else if (b === S.bTitle) leave(false);
    },
    key: function (k) { if (!S) return; if (!S.done) S.skip = true; else if (k === 'OK') leave(true); },
    back: function () { if (!S) return; if (!S.done) S.skip = true; else leave(false); },
    // Test hook: where the buttons are.
    peek: function () { return S ? { done: S.done, again: S.bAgain, title: S.bTitle } : null; }
  };

  R.Scenes = R.Scenes || {};
  R.Scenes.victory = scene;
})(globalThis.RIVAL = globalThis.RIVAL || {});
