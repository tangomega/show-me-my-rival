// SHOW ME MY RIVAL — victory: the Rival you made lands, six wounds and a name. Then the one you were a fight away
// from, what this one does next, and AGAIN. The landing cannot be tapped away; everything after it can be hurried.
(function (R) {
  'use strict';

  var E, G, K, A, S = null, NONE = [];
  var MASK = 64, SIDE_W = 102;                     // the portrait at rest beside its name: right column in px
  var UP = 62, DOWN = 54;                          // what the mask covers above and below its middle at twice its size
  var OPEN = 3.5;                                  // how much faster than on the title the wounds open here

  function* wait(sec) {
    var until = S.clock + sec;
    yield function () { return !S || S.skip || S.clock >= until; };
  }
  function* beat(sec) {                            // a wait no tap shortens
    var until = S.clock + sec;
    yield function () { return !S || S.clock >= until; };
  }

  function* flow() {
    var i, z = S.repeat ? 0.3 : 1;                 // a win you have had before: the same landing, and AGAIN at once
    yield* beat(S.repeat ? 0.25 : 0.4);                              // the screen is still fading in
    S.dropT = 0;
    K.sfx('whoosh_s', { pitch: 0.6 });
    yield* beat(0.2);
    S.landT = 0;                                   // it lands
    K.sfx('final_blow'); K.sfx('clang', { pitch: 0.5 });
    E.hitStop(0.09); E.shake(5, 0.35); E.flash(23, 0.1); E.buzz([30, 30, 60]);
    S.fx.burst('dust', 90, S.cy + S.scale * 30, 26); S.fx.burst('shard', 90, S.cy, 10);
    yield* beat(0.12);
    S.woundT = 0;                                  // the wounds, in the order you gave them
    for (i = 0; i < S.wounds.length; i++) {
      K.sfx(S.wounds[i] === 'G' ? 'clang' : 'hit', { pitch: 0.8 + i * 0.09 }); E.buzz(8);
      S.fx.burst(S.wounds[i] === 'G' ? 'spark' : 'blood', 90 + (i % 3 - 1) * 14 * S.scale, S.cy + (i - 3) * 6 * S.scale, 5);
      yield* beat(S.repeat ? 0.05 : 0.08);
    }
    yield* beat(S.repeat ? 0.03 : 0.1);
    S.nameT = 0;
    K.sfx('seal', { pitch: 0.6 }); K.sfx('bell', { pitch: 0.8 });
    E.hitStop(0.06); E.shake(3, 0.2); E.buzz(40);
    yield* beat(0.05);
    S.landed = true;                               // from here a tap (or one that came early) hurries
    yield* wait(1.2 * z);
    if (S.compact) { S.restT = 0; K.sfx('whoosh_f', { pitch: 0.8 }); yield* wait(0.25 * z); }
    S.whyT = 0;
    yield* wait(0.7 * z);
    if (S.nearHead) { S.hookT = 0; if (!S.skip) { K.sfx('crack', { pitch: 0.8 }); E.shake(1, 0.1); } yield* wait(0.6 * z); }
    finish();
  }

  function finish() {
    if (S.compact && S.restT < 0) S.restT = 0;
    if (S.whyT < 0) S.whyT = 0;
    if (S.hookT < 0) S.hookT = 0;
    S.unl.start();                                 // the unlocks fall in while AGAIN is already there
    S.doneAt = S.clock; S.done = true;
  }

  // Never by the same double tap that hurried the screen: it stands complete for a moment first.
  function canLeave() { return S.done && S.clock >= S.doneAt + (S.repeat ? (S.skip ? 0.35 : 0.1) : S.skip ? 1 : 0.4); }

  // again: into the next run at once, also after the first win: the credits wait behind TITLE and in the settings.
  function leave(again) {
    if (S.leaving || !canLeave()) return;
    S.leaving = true;
    K.sfx('select'); E.buzz(12);
    if (again) G.startFlow();
    else if (S.firstWin) E.go('credits', { from: 'victory', next: 'title' }, 0.6);
    else E.go('title', null, 0.4);
  }

  function layout() {
    var L = K.layout(), room, gap, y, big, side;
    S.top = L.top; S.bottom = L.bottom;
    S.bAgain.set(4, L.bottom - 42, 120, 40); S.bTitle.set(128, L.bottom - 42, 48, 40);
    S.whyH = 5 + S.why.length * 9 + 3;
    S.hookH = S.nearHead ? 5 + 11 + 11 + 10 + (S.next.length ? 4 + S.next.length * 9 : 0) + 3 : 0;
    room = S.bottom - 44 - L.top - S.whyH - 3 - (S.hookH ? S.hookH + 3 : 0) - (S.unl.h ? S.unl.h + 3 : 0);
    big = UP + DOWN + S.nameH; side = 4 + MASK + 4;
    S.compact = room < big;                        // no room for the big portrait under the words: it steps aside
    gap = Math.max(0, room - (S.compact ? side : big));
    // landing pose: twice the size, in the middle, the name under it
    S.cy = S.compact ? L.top + 40 + MASK + Math.max(0, ((L.h - 330) >> 2)) : L.top + Math.min(20, gap >> 2) + UP;
    S.nameY = S.cy + DOWN + 3;
    S.floorY = S.cy + MASK - 6;
    // resting pose
    S.restY = L.top + 4 + Math.min(12, gap >> 2);
    y = S.bottom - 44;
    if (S.unl.h) { y -= S.unl.h; S.unlY = y; y -= 3; }
    y -= Math.min(10, gap >> 3);
    if (S.hookH) { y -= S.hookH; S.hookY = y; y -= 3 + Math.min(8, gap >> 3); }
    S.whyY = y - S.whyH;
  }

  function drawName(g, k) {
    var c = S.nameT < 0.1 ? 23 : 19, dy = S.nameT < 0.05 ? 3 : 0, x = 74, y;
    if (k < 1) {                                   // under the portrait, on a dark band
      y = S.nameY + dy;
      g.fillStyle = K.hex(1); g.fillRect(0, S.nameY - 3, 180, S.nameH);
      g.fillStyle = K.hex(S.nameT < 0.12 ? 23 : 17); g.fillRect(0, S.nameY - 3, 180, 1); g.fillRect(0, S.nameY + S.nameH - 4, 180, 1);
      R.Font.draw(g, S.headAll, 90, S.nameY, 21, K.C);
      R.Font.draw(g, S.adj, 90, y + 11, c === 23 ? 23 : 10, K.C2S);
      R.Font.draw(g, S.noun, 90, y + 27, c, K.C2S);
      return;
    }
    y = S.restY;
    g.fillStyle = K.hex(1); g.fillRect(x - 3, y, 109, MASK);
    g.fillStyle = K.hex(17); g.fillRect(x - 3, y, 109, 1); g.fillRect(x - 3, y + MASK - 1, 109, 1);
    R.Font.draw(g, S.head, x + 1, y + 5, 21);
    R.Font.draw(g, S.adj, x + 1, y + 18, 10);
    R.Font.draw(g, S.noun, x + 1, y + 28, 19, A.L2);
    R.SceneForge.row(g, x + 1, y + 50, S.wounds);
    R.Font.draw(g, S.count, x + SIDE_W, y + 50, 7, K.RT);
  }

  // The Rival one fight away, and what this one does next.
  function drawHook(g) {
    var y = S.hookY + (S.hookT < 0.05 ? 2 : 0), i;
    R.UI.panel(g, 4, y, 172, S.hookH, 'card');
    A.shade(g, 11, y + 8, S.hookT < 0.1 ? 23 : 6, S.near.met ? 19 : 1);
    R.Font.draw(g, S.nearHead, 30, y + 5, 21); R.Font.draw(g, S.nearNote, 169, y + 5, S.near.met ? 7 : 22, K.RT);
    R.Font.draw(g, S.nearName, 30, y + 16, S.hookT < 0.1 ? 23 : 10);
    R.Font.draw(g, S.nearLine, Math.min(30, 170 - R.Font.width(S.nearLine)), y + 27, 9);     // the longest line starts further left, under the shape
    if (!S.next.length) return;
    g.fillStyle = K.hex(5); g.fillRect(10, y + 38, 160, 1);
    for (i = 0; i < S.next.length; i++) R.Font.draw(g, S.next[i], 10, y + 42 + i * 9, i ? 8 : 19);
  }

  var scene = {
    enter: function () {
      E = R.Engine; G = R.Game; K = R.SceneKit; A = R.SceneAfter;
      var last = G.last || {}, T = R.Text || {}, TF = T.forge, f = R.Run.repairMeta(G.meta).forge, rec = last.rec && last.rec.done ? last.rec : null;
      var score = Math.max(0, Math.min(100, Math.round(last.score || 0))), name, i, near = rec ? A.near(rec, G.meta) : null, text, pure;
      name = rec ? TF.name(rec.key).toUpperCase() : 'THE MASK FALLS';
      i = name.lastIndexOf(' ');
      pure = last.land && last.land.broke ? T.karma.made[last.land.late ? 'late' : 'broke'] : last.land && Math.max(last.land.at.S, last.land.at.G, last.land.at.F) === 6 ? T.karma.made[last.land.path[0]] : null;
      text = rec ? TF.made(rec.key) + ' ' + TF.why(rec.key, G.meta.memory.runs) : K.taunt('victory_summary', { hp: last.hp | 0, turns: last.turns | 0, score: score, duel: 7 }) || '';
      if (pure) text = pure.why;
      S = {
        clock: 0, skip: false, landed: false, done: false, leaving: false, doneAt: 0, firstWin: !!last.firstWin, repeat: !last.firstWin && (!!last.again || (G.meta.memory.wins | 0) > 1),
        top: 0, bottom: 320, floorY: 100, cy: 90, scale: 2, nameY: 0, nameH: 49, restY: 0, whyY: 0, whyH: 0, hookY: 0, hookH: 0, unlY: 0, compact: false,
        dropT: -1, landT: -1, woundT: -1, nameT: -1, restT: -1, whyT: -1, hookT: -1,
        adj: pure ? pure.adj : name.slice(0, i), noun: pure ? pure.noun : name.slice(i + 1), wounds: rec ? rec.scars.map(function (c) { return c.blow; }) : [],
        head: rec ? TF.became + (last.made && last.made.first ? ' · ' + TF.isNew : '') : K.ui('victory', 'VICTORY').slice(0, 20),
        count: Object.keys(f.made).length + ' / ' + R.Forge.BODIES.length * R.Forge.TEMPERS.length, headAll: '',
        why: K.wrap(text, 160, 3),
        near: near, nearHead: near ? TF.nearHead(near.k) : '', nearNote: near ? (near.met ? '' : TF.never) : '',
        nearName: near ? TF.name(near.key).toUpperCase() : '', nearLine: near ? TF.nearLine(near) : '', next: [],
        unl: A.cascade(last.unlocks),
        bAgain: K.Button(4, 0, 120, 40, TF.again, { glow: true }), bTitle: K.Button(128, 0, 48, 40, TF.toTitle), btns: null,
        fx: R.FX.create(140), bgOpts: { arena: 'pale_dawn', floorY: 0, variant: 7, gutter: 1, phase2: false }
      };
      S.headAll = S.head + (rec ? ' · ' + S.count + TF.metCount : '');
      S.btns = [S.bAgain, S.bTitle];
      if (near) {
        if (R.Forge.ghostFrom(G.meta)) S.next.push(TF.waits);
        if (f.carry) S.next.push(K.fill(f.carry === 'B' ? TF.nextCarryB : TF.nextCarry, { move: T.move(f.carry) }));
      }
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
      if (S.dropT >= 0) S.dropT += dt;
      if (S.landT >= 0) S.landT += dt;
      if (S.woundT >= 0) S.woundT += dt * OPEN;
      if (S.nameT >= 0) S.nameT += dt;
      if (S.restT >= 0) S.restT += dt;
      if (S.whyT >= 0) S.whyT += dt;
      if (S.hookT >= 0) S.hookT += dt;
      S.bAgain.hidden = S.bTitle.hidden = !canLeave();
      S.unl.update(dt);
      S.fx.update(dt);
    },
    draw: function (g) {
      if (!S) return;
      var i, k, r, x, y;
      S.bgOpts.floorY = S.floorY;
      R.Art.bg(g, 'cathedral', S.clock, S.bgOpts);
      r = S.restT < 0 ? 0 : Math.min(1, S.restT / 0.16);
      if (S.dropT >= 0) {
        k = S.landT >= 0 ? 0 : Math.max(0, 1 - S.dropT / 0.2);        // falling: it comes from in front of the screen
        x = 90 + (4 + MASK / 2 - 90) * r; y = S.cy - k * 40 + (S.restY + MASK / 2 - S.cy) * r;
        if (S.landT >= 0 && S.landT < 0.3 && r === 0) {               // the shock along the floor
          i = Math.round(90 * Math.min(1, S.landT / 0.14)); g.fillStyle = K.hex(S.landT < 0.12 ? 23 : 12);
          g.fillRect(90 - i, S.cy + MASK - 5, i * 2, S.landT < 0.12 ? 3 : 1);
        }
        A.portrait(g, x, y, k > 0 ? 2 + k * 3 : 2 - r, S.woundT >= 0 ? S.wounds : NONE, S.woundT);
      }
      S.fx.draw(g);
      if (S.nameT >= 0) drawName(g, r);
      if (S.whyT >= 0) {
        R.UI.panel(g, 4, S.whyY, 172, S.whyH, 'dark');
        for (i = 0; i < S.why.length; i++) R.Font.draw(g, S.why[i], 10, S.whyY + 5 + i * 9, K.ramp(S.whyT * 5, 10));
      }
      if (S.hookT >= 0 && S.nearHead) drawHook(g);
      S.unl.draw(g, S.unlY);
      S.bAgain.draw(g); S.bTitle.draw(g);
    },
    down: function (x, y) {
      if (!S) return;
      if (!S.done) S.skip = true;
      else if (!K.press(S.btns, x, y)) S.unl.tap(x, y);
    },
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
