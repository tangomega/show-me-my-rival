// SHOW ME MY RIVAL — the bonfire: rest, the Rival drafts first (and says why), then the player picks.
// From the second run on two doors come first (R.Forge.doors): the room of the next fight, and what the Rival drafts there.
// The Rival's pick and both boon lists stay on screen while the player chooses: that is the counter-draft.
(function (R) {
  'use strict';

  var E, G, K, S = null;
  var memo = { key: null, step: 0 };           // which bonfire has already played its intro (dossier round trip)
  var L = { top: 0, bottom: 320, btnY: 0, detY: 0, cardsY: 0, stripY: 0, floorY: 0, panelY: 0, header: false };
  var PX = 44, RX = 136;                       // seated figures (centre x)
  var DET_H = 66, CARD_H = 46, STRIP_H = 20;
  var DOOR_COL = { nave: [24, 21], vespers: [29, 30], leak: [26, 28], draught: [6, 8], wake: [24, 22], moon: [16, 18] };
  var DOOR_Y = { nave: 62, vespers: 96, leak: 96, draught: 80, wake: 96, moon: 40 };      // which part of the backdrop shows
  var NOTE = { choice: '', pick: 'ITS PICK', own: 'YOURS', its: 'ITS' };
  var NOTE_COL = { choice: 7, pick: 19, own: 28, its: 19 };

  // What the offer and both boon lists hold now (again once a door is taken: the Rival's pick depends on it).
  function readOffer() {
    var o = S.offer, run = G.run, pick = S.doors ? null : o.rivalPick, i, next = (o.bonfire || run.duelN) + 1, names = (R.Text && R.Text.duelNames) || [];
    S.rv.info = pick ? K.boonInfo(pick, 48, 160) : null;
    S.rv.desc = pick ? K.wrap(S.rv.info.desc, 104, 3) : null;
    S.pStrip.length = S.rStrip.length = 0;
    for (i = 0; i < run.pBoons.length && i < 7; i++) S.pStrip.push(K.boonInfo(run.pBoons[i], 48, 160));
    for (i = 0; i < run.rBoons.length && i < 7; i++) {
      if (S.doors && run.rBoons[i] === o.rivalPick) continue;            // not drafted yet: it waits for the door
      S.rStrip.push(run.rBoons[i] === pick ? S.rv.info : K.boonInfo(run.rBoons[i], 48, 160));
    }
    S.nextA = S.doors ? '' : 'NEXT: DUEL ' + next;
    S.nextB = S.doors ? '' : String(next < 7 && R.Trials ? R.Trials.byId[R.Forge.roomAt(run, next)].name : names[next - 1] || '').toUpperCase();
  }

  function layout() {
    var b = K.layout(), n = S.cards.length, i, c, x0;
    L.top = b.top; L.bottom = b.bottom;
    L.btnY = b.bottom - 40;
    L.detY = L.btnY - 3 - DET_H;
    L.cardsY = L.detY - 2 - CARD_H;
    L.stripY = L.cardsY - 3 - STRIP_H;
    L.floorY = L.stripY - 36;
    L.panelY = Math.max(b.top + 2, L.floorY - 78);
    L.header = L.panelY - 11 >= b.top + 1;
    if (n <= 3) {
      x0 = (180 - (n * 56 + (n - 1) * 2)) >> 1;
      for (i = 0; i < n; i++) { c = S.cards[i]; c.x = x0 + i * 58; c.y = L.cardsY; c.w = 56; c.h = CARD_H; }
    } else {
      for (i = 0; i < n; i++) { c = S.cards[i]; c.x = 4 + (i & 1) * 87; c.y = L.cardsY + (i >> 1) * 24; c.w = 85; c.h = 22; }
    }
    S.bDos.set(4, L.btnY, 56, 38);
    S.bOk.set(64, L.btnY, 112, 38);
    for (i = 0; S.doors && i < 2; i++) { S.doors[i].x = 4 + i * 87; S.doors[i].y = L.cardsY; }
    S.emberArea.x = 80; S.emberArea.y = L.floorY - 36; S.emberArea.w = 20; S.emberArea.h = 26;
  }

  // ------------------------------------------------------------------ small helpers
  function floatText(text, x, y, col) {
    var f = null, i;
    for (i = 0; i < S.floats.length; i++) if (S.floats[i].life <= 0) { f = S.floats[i]; break; }
    if (!f) { if (S.floats.length >= 6) return; f = { text: '', x: 0, y: 0, col: 10, life: 0 }; S.floats.push(f); }
    f.text = String(text); f.x = x; f.y = y; f.col = col; f.life = 1.3;
  }
  function hpText() {
    var n = Math.round(S.hpShown);
    if (n !== S.hpN) { S.hpN = n; S.hpStr = n + '/' + S.hpMax; }
  }
  function setView(info, kind) { S.view = info; S.kind = kind; S.note = NOTE[kind]; S.noteCol = NOTE_COL[kind]; }

  function* wait(sec) {
    var until = S.clock + sec;
    S.tapped = false;
    yield function () { return !S || S.clock >= until || S.tapped; };
    if (S) S.tapped = false;
  }
  function* sayWait(text, hold) {
    if (!S.typer.set(text, 0, true)) return;
    S.tapped = false;
    yield function () { return !S || S.typer.done || S.tapped; };
    S.typer.skip();
    yield* wait(hold);
  }

  function rivalLine() {
    var o = S.offer, v = { rivalBoon: S.rv.info.name }, t = null;
    if (o.rivalWhy) t = K.taunt('bonfire_rival_pick_' + o.rivalWhy, v);
    return t || K.taunt('bonfire_rival_pick', v);
  }

  // ------------------------------------------------------------------ the sequence
  function* flow(skipIntro) {
    var o = S.offer, T = (R.Text && R.Text.tutorial) || {}, i, c, e, n = 0, fresh = false;
    if (!skipIntro) {
      yield* wait(0.5);
      // (a) the rest
      if (o.healed > 0) {
        K.sfx('heal'); E.buzz(10);
        S.fx.burst('heal', PX, L.floorY - 14, 12);
        floatText(K.fill(K.ui('healed', '+{n}'), { n: o.healed }), PX, L.floorY - 40, 22);
        E.tween(S, 'hpShown', S.hp, 0.6);
      }
      for (i = 0; o.events && i < o.events.length; i++) {
        e = o.events[i];
        if (e && e.t === 'boon' && e.id && n < 3) { floatText(K.boonInfo(e.id, 48).name.toUpperCase(), 62, L.floorY - 52 - n * 9, 21); n++; }
        else if (e && e.t === 'forget') { floatText('IT FORGETS', RX - 14, L.floorY - 44, 28); S.fx.burst('ash', RX, L.floorY - 24, 10); }
      }
      yield* wait(1.1);
      // (b) what the last blow is making of it (R.Forge)
      if (S.become) {
        S.becomeT = 0; K.sfx('bell', { pitch: 0.6 });
        yield* wait(S.becomeNew ? 1.7 : 0.8);
      }
    }
    // (c) two doors, then what the Rival takes behind the one you chose
    if (S.doors) { fresh = true; yield* chooseDoor(); }
    if (!skipIntro || fresh) {
      if (S.rv.info) {
        if (S.firstEver && T.bonfire_first) yield* sayWait(T.bonfire_first, 0.8);
        S.rv.shown = true; S.rv.rise = 0;
        E.tween(S.rv, 'rise', 1, 0.45, 'out');
        K.sfx('rival_draft'); E.buzz(12);
        S.fx.burst('ember', 90, L.floorY - 16, 8);
        yield* wait(0.5);
        S.rv.text = true;
        yield* sayWait(rivalLine(), 1.3);
      }
    }
    // (d) the player's cards
    if (o.fresh && !skipIntro) { floatText(R.Text.forge.oneMore, 90, L.cardsY - 30, 21); K.sfx('unlock', { pitch: 1.2 }); }
    S.hpShown = S.hp; S.banner = 9; if (S.become) S.becomeT = 9;
    S.rv.shown = S.rv.text = !!S.rv.info;
    if (!(S.rv.rise < 1 && S.rv.rise > 0)) S.rv.rise = 1;
    for (i = 0; i < S.cards.length; i++) {
      c = S.cards[i];
      c.shown = true;
      if (!skipIntro) {
        c.oy = 10; E.tween(c, 'oy', 0, 0.2, 'out');
        K.sfx('boon', { pitch: 1 + i * 0.06 });
        yield 0.14;
      }
    }
    S.step = 1; S.tapped = false;
    memo.key = S.key; memo.step = 1;
    if (!o.seen) { o.seen = true; G.save(); }       // a reload resumes at the card choice
    if (!skipIntro && S.firstEver && T.bonfire_cards) S.typer.set(T.bonfire_cards, 2.6, false);
    else if (S.typer.active) S.typer.release(1.6);
  }

  function* leave(card) {
    var line = G.crng.chance(0.7) ? K.taunt('bonfire_player_pick', { boon: card.info.name }) : null;
    K.sfx('select'); E.buzz(15);
    S.fx.burst('ember', card.x + (card.w >> 1), card.y + 8, 10);
    S.typer.clear();
    yield 0.3;
    if (line) yield* sayWait(line, 1.2);
    else yield 0.25;
    E.go('duel', null, 0.6);
  }

  // ------------------------------------------------------------------ the doors
  // Door i: the room, what the Rival takes behind it, and the room's own way to win (gold until you have done it once).
  function doorInfo(id, i, o) {
    var x = R.Trials.byId[id], T = R.Text.forge, won = !!R.Run.repairMeta(G.meta).forge.ways[id + '.' + x.ways[0]], b = i ? (o.other || {}).id : o.rivalPick;
    b = b ? K.boonInfo(b, 48, 160) : null;
    return { id: id, name: x.name.toUpperCase(), takes: b ? T.takes + b.name.toUpperCase() : '', desc: b ? K.wrap(b.desc, 160, 2) : [], won: won,
             goal: K.wrap((won ? T.goalOld : T.goalNew) + x.goal, 160, 2), x: 0, y: 0, w: 85, h: CARD_H, oy: 0 };
  }
  // The player goes first here: where the next fight is decides what the Rival drafts.
  function* chooseDoor() {
    var i;
    S.step = 5; S.door = -1; S.tapped = false;
    S.bOk.label = R.Text.forge.enter;
    S.typer.clear();
    K.sfx('step'); E.buzz(10);
    for (i = 0; i < 2; i++) { S.doors[i].oy = 12; S.doors[i].shown = true; E.tween(S.doors[i], 'oy', 0, 0.25 + i * 0.1, 'out'); }
    yield function () { return !S || S.step !== 5; };
    yield 0.45;
    S.doors = null; S.step = 0; S.tapped = false;
    S.bOk.label = K.ui('confirm', 'CONFIRM');
    readOffer();
  }
  function doorAt(x, y) {
    for (var i = 0; i < 2; i++) { var d = S.doors[i]; if (x >= d.x && x < d.x + d.w && y >= d.y - 3 && y < d.y + d.h) return i; }
    return -1;
  }
  function enterDoor() {
    if (S.step !== 5 || S.door < 0 || !G.door(S.doors[S.door].id)) return;
    S.step = 2;
    K.sfx('guard_up', { pitch: 0.5 }); E.buzz([10, 40, 20]);
  }
  // An 81 x 31 picture of a room, half size, baked once from its own backdrop.
  var VIEWS = {};                                    // by room id: six at most, kept for the page
  function doorView(id) { return id in VIEWS ? VIEWS[id] : (VIEWS[id] = bakeDoor(id)); }
  function bakeDoor(id) {
    var A = R.Art.ROOMS && R.Art.ROOMS[id], c, o, t;
    if (!A || typeof document === 'undefined') return null;
    try {
      c = document.createElement('canvas'); c.width = 180; c.height = 200;
      A.bg(c.getContext('2d'), 1, { x: 0, y: 0, z: 1 }, { floorY: 160, top: 0, bottom: 200, turn: 0, flash: 0, end: 0, doors: 0, passed: 0, ring: 0, count: 0, water: 0.3, wind: 0, gust: 0, laid: 0, habit: 0, eyes: id === 'moon' ? 2 : 0, look: 0 });
      o = document.createElement('canvas'); o.width = 81; o.height = 31; t = o.getContext('2d'); t.imageSmoothingEnabled = false;
      t.drawImage(c, 9, DOOR_Y[id], 162, 62, 0, 0, 81, 31);
      return o;
    } catch (e) { return null; }
  }
  function drawDoor(g, d, sel, dim) {
    var c = DOOR_COL[d.id] || DOOR_COL.nave, x = d.x, y = d.y + Math.round(d.oy) - (sel ? 3 : 0), i, w, on = sel && (Math.floor(S.clock * 3) & 1) === 0;
    g.fillStyle = K.hex(1); g.fillRect(x + 1, y, d.w - 2, d.h); g.fillRect(x, y + 1, d.w, d.h - 2);
    g.fillStyle = K.hex(on ? 23 : dim ? 4 : sel ? 10 : 6); g.fillRect(x + 1, y + 1, d.w - 2, d.h - 2);
    g.fillStyle = K.hex(2); g.fillRect(x + 2, y + 2, d.w - 4, d.h - 4);
    if (d.view === undefined) d.view = doorView(d.id);
    if (d.view) {                                    // the room itself, seen through an arch
      if (dim) g.globalAlpha = 0.35;
      g.drawImage(d.view, x + 2, y + 2);
      g.globalAlpha = 1; g.fillStyle = K.hex(2);
      for (i = 0; i < 8; i++) { w = 8 - Math.round(Math.sqrt(64 - (8 - i) * (8 - i))); g.fillRect(x + 2, y + 2 + i, w, 1); g.fillRect(x + d.w - 2 - w, y + 2 + i, w, 1); }
    } else for (i = 0; i < 28; i++) {                // no room art: a plain arch, with the light of the room behind it
      w = i < 10 ? Math.round(Math.sqrt(100 - (10 - i) * (10 - i)) * 1.5) : 15;
      g.fillStyle = K.hex(dim ? 3 : 5); g.fillRect(x + 42 - w - 2, y + 4 + i, w * 2 + 5, 1);
      g.fillStyle = K.hex(dim ? 4 : c[0]); g.fillRect(x + 42 - w, y + 4 + i, w * 2 + 1, 1);
      if (!dim && i > 5 && ((i + (sel ? Math.floor(S.clock * 6) : 0)) & 3) < 2) { g.fillStyle = K.hex(c[1]); g.fillRect(x + 42 - (w >> 1), y + 4 + i, w + 1, 1); }
    }
    R.Font.draw(g, d.name, x + 42, y + 35, dim ? 6 : sel ? 23 : 10, K.C);
  }
  function drawDoorDetail(g) {
    var d = S.door >= 0 ? S.doors[S.door] : null, i, y = L.detY + 5;
    if (!d) { drawSteer(g, R.Text.forge.where, R.Text.forge.whereHint); return; }
    R.Font.draw(g, d.takes, 10, y, 19); y += 10;
    for (i = 0; i < d.desc.length; i++) { R.Font.draw(g, d.desc[i], 10, y, 10); y += 9; }
    y = L.detY + DET_H - 3 - d.goal.length * 9;
    for (i = 0; i < d.goal.length; i++) R.Font.draw(g, d.goal[i], 10, y + i * 9, d.won ? 7 : 21);
  }
  // Nothing chosen yet: where each move would take the Rival from here (from the second scar on, while one more counts).
  function drawSteer(g, head, hint) {
    var i;
    if (!S.steer) {
      R.Font.draw(g, head, 90, L.detY + 14, 21, K.C);
      if (typeof hint === 'string') R.Font.draw(g, hint, 90, L.detY + 28, 8, K.C);
      else for (i = 0; i < hint.length; i++) R.Font.draw(g, hint[i], 90, L.detY + 28 + i * 9, 8, K.C);
      return;
    }
    R.Font.draw(g, head, 90, L.detY + 6, 21, K.C);
    R.Font.draw(g, R.Text.forge.steer, 90, L.detY + 18, 7, K.C);
    R.SceneForge.drawSteer(g, 22, L.detY + 31, S.steer);
  }

  function confirm() {
    if (S.step !== 1 || S.sel < 0) return;
    var card = S.cards[S.sel];
    if (S.view !== card.info || !G.draft(card.info.id)) return;         // stored at once: closing the page now loses nothing
    S.step = 2;
    E.co(function* () { yield* leave(card); });
  }
  function toDossier() {
    if (S.step !== 1) return;
    S.step = 3;
    K.sfx('select');
    E.go('dossier', S.dosArgs);
  }

  // ------------------------------------------------------------------ hit tests
  function cardAt(x, y) {
    for (var i = 0; i < S.cards.length; i++) {
      var c = S.cards[i];
      if (c.shown && x >= c.x && x < c.x + c.w && y >= c.y - 3 && y < c.y + c.h) return i;
    }
    return -1;
  }
  function pickAt(x, y) { return S.rv.text && x >= 4 && x < 176 && y >= L.panelY && y < L.panelY + 44; }
  // >= 0: the player's boon i; <= -2: the Rival's boon (-2 - j); -1: nothing.
  function stripAt(x, y) {
    if (y < L.stripY || y >= L.stripY + STRIP_H) return -1;
    if (x >= 4 && x < 4 + S.pStrip.length * 13) return ((x - 4) / 13) | 0;
    if (x < 176 && x >= 176 - S.rStrip.length * 13) return -2 - (((175 - x) / 13) | 0);
    return -1;
  }

  // ------------------------------------------------------------------ drawing
  function drawGround(g) {
    var y = L.floorY + 9;
    R.UI.bar(g, 6, y, 62, 7, S.hpShown / S.hpMax, S.hpShown / S.hpMax, 18, S.barOpts);
    R.Font.draw(g, S.hpStr, 72, y, 10, K.LS);
    R.Font.draw(g, S.nextA, 174, y, 8, K.RS);
    if (S.nextB) R.Font.draw(g, S.nextB, 174, y + 10, 21, K.RS);
    R.SceneForge.row(g, 6, y + 10, S.scars);
  }

  // Its name: large news in the middle first, then a line at the top.
  function drawBecome(g) {
    var t = S.becomeT, y;
    if (!S.become || t < 0) return;
    if (t < 9) {
      y = L.floorY - 66;
      g.fillStyle = K.hex(1); g.fillRect(0, y, 180, 27);
      g.fillStyle = K.hex(18); g.fillRect(0, y, 180, 1); g.fillRect(0, y + 26, 180, 1);
      R.Font.draw(g, S.becomeHead, 90, y + 5, 8, K.CS);
      if (t > 0.35) R.Font.draw(g, S.become, 90, y + 15, t < 0.5 ? 23 : 19, K.CS);
    } else if (L.header && L.panelY - 21 >= L.top) R.Font.draw(g, S.become, 90, L.panelY - 21, 13, K.CS);
  }

  function drawPick(g) {
    var rv = S.rv, k, x, y, i;
    if (!rv.shown) return;
    k = rv.rise;
    x = Math.round(62 + (120 - 62) * k); y = Math.round(L.floorY - 48 + (L.panelY - (L.floorY - 48)) * k);
    if (rv.text) {
      if (L.header) R.Font.draw(g, S.pickHead, 90, L.panelY - 10, 19, K.CS);
      R.UI.panel(g, 4, L.panelY, 114, 44, 'dark');
      R.Font.draw(g, rv.info.name, 9, L.panelY + 4, 19);
      for (i = 0; i < rv.desc.length; i++) R.Font.draw(g, rv.desc[i], 9, L.panelY + 14 + i * 9, 10);
    }
    S.cst.sel = S.view === rv.info; S.cst.dim = false; S.cst.pressed = S.pressPick;
    K.card(g, x, y, 56, 44, rv.info, S.cst);
  }

  function drawStrip(g) {
    var y = L.stripY, i, x, info, np = S.pStrip.length, nr = S.rStrip.length;
    var blink = (Math.floor(S.clock * 2.5) & 1) === 0;
    g.fillStyle = K.hex(2); g.fillRect(0, y, 180, E.H - y);
    g.fillStyle = K.hex(5); g.fillRect(0, y, 180, 1);
    g.fillStyle = K.hex(3); g.fillRect(0, y + STRIP_H - 1, 180, 1);
    for (i = 0; i < np; i++) {
      info = S.pStrip[i]; x = 4 + i * 13;
      if (S.view === info) { g.fillStyle = K.hex(5); g.fillRect(x - 1, y + 2, 14, 16); }
      K.icon(g, info, x, y + 3);
      g.fillStyle = K.hex(28); g.fillRect(x + 1, y + 16, 10, 1);
    }
    for (i = 0; i < nr; i++) {
      info = S.rStrip[i]; x = 164 - i * 13;
      if (S.view === info) { g.fillStyle = K.hex(5); g.fillRect(x - 1, y + 2, 14, 16); }
      K.icon(g, info, x, y + 3);
      g.fillStyle = K.hex(i === nr - 1 && blink ? 23 : 18); g.fillRect(x + 1, y + 16, 10, 1);
    }
    if (np + nr <= 9) {
      R.Font.draw(g, 'YOU', 6 + np * 13, y + 7, 6);
      R.Font.draw(g, 'IT', 174 - nr * 13, y + 7, 6, K.RT);
    }
  }

  function drawCards(g) {
    var i, c, st = S.cst;
    if (S.doors) {
      for (i = 0; i < 2; i++) if (S.doors[i].shown) drawDoor(g, S.doors[i], i === S.door, S.step === 2 && i !== S.door);
      return;
    }
    for (i = 0; i < S.cards.length; i++) {
      c = S.cards[i];
      if (!c.shown) continue;
      st.sel = i === S.sel; st.pressed = i === S.pressCard;
      st.dim = S.step === 2 && i !== S.sel;
      K.card(g, c.x, c.y + Math.round(c.oy) - (st.sel ? (c.h >= 30 ? 3 : 1) : 0), c.w, c.h, c.info, st);
    }
  }

  function drawDetail(g) {
    R.UI.panel(g, 4, L.detY, 172, DET_H, 'dark');
    if (S.doors) { if (S.doors[0].shown) drawDoorDetail(g); return; }
    if (S.view) { K.detail(g, 10, L.detY + 5, 160, S.view, S.note, S.noteCol); return; }
    if (S.step < 1) return;
    drawSteer(g, S.pickOne, S.hint);
  }

  var scene = {
    enter: function () {
      E = R.Engine; G = R.Game; K = R.SceneKit;
      var run = G.run, o = run && run.offer, mem = (G.meta && G.meta.memory) || {}, i, skip, key, doors, become, becomeNew, n;
      if (!run || !o) { S = null; E.go('title'); return; }
      key = run.seed + ':' + (o.bonfire || run.duelN);
      skip = (memo.key === key && memo.step >= 1) || !!o.seen;
      doors = o.doors && o.doors.length === 2 ? o.doors.map(function (id, i) { return doorInfo(id, i, o); }) : null;
      // its name so far, from the second scar on; news when it is not the name of the last fire
      n = (run.scars || []).length;
      become = n >= 2 ? R.Text.forge.name(R.Forge.of(run).key).toUpperCase() : null;
      becomeNew = n === 2 || (n > 2 && become !== R.Text.forge.name(R.Forge.of(Object.assign({}, run, { scars: run.scars.slice(0, n - 1) })).key).toUpperCase());
      S = {
        clock: 0, step: 0, tapped: false, key: key, offer: o,
        firstEver: (mem.runs | 0) <= 1 && (mem.deaths | 0) === 0 && (mem.wins | 0) === 0 && (o.bonfire || run.duelN) === 1,
        cards: [], sel: -1, view: null, kind: '', note: '', noteCol: 7,
        pressCard: -1, pressPick: false, pressStrip: -1, pressDoor: -1,
        rv: { info: null, desc: null, shown: false, text: false, rise: 0 },
        pStrip: [], rStrip: [],
        hp: run.pHp, hpMax: Math.max(1, run.pMaxHp), hpShown: skip ? run.pHp : Math.max(0, run.pHp - (o.healed || 0)), hpN: -1, hpStr: '',
        barOpts: { ticks: Math.max(1, run.pMaxHp) },
        nextA: '', nextB: '', steer: n >= 2 && n < 6 ? R.SceneForge.steer(run) : null,
        doors: doors, door: -1, scars: R.SceneForge.blowsOf(run),
        become: become, becomeNew: becomeNew, becomeT: skip ? 9 : -1, becomeHead: R.Text.forge.becoming,
        banner: skip ? 9 : 0, restText: K.ui('rest', 'REST'),
        pickHead: K.ui('itChoosesFirst', 'IT CHOOSES FIRST'), pickOne: K.ui('pickOne', 'PICK ONE'),
        hint: K.wrap('Tap a card to read it. Its pick is above.', 160, 2),
        typer: K.typer(164, 3), fx: R.FX.create(160), floats: [],
        emberArea: { x: 80, y: 0, w: 20, h: 26 }, bgOpts: { floorY: 0 }, dosArgs: { from: 'bonfire' },
        cst: { sel: false, dim: false, pressed: false, label: null },
        bDos: K.Button(4, 0, 56, 38, K.ui('dossier', 'DOSSIER')),
        bOk: K.Button(64, 0, 112, 38, K.ui('confirm', 'CONFIRM')),
        btns: null
      };
      S.btns = [S.bDos, S.bOk];
      readOffer();
      for (i = 0; o.choices && i < o.choices.length && i < 4; i++) {
        S.cards.push({ info: K.boonInfo(o.choices[i], o.choices.length > 3 ? 60 : 48, 160), x: 0, y: 0, w: 56, h: CARD_H, oy: 0, shown: false });
      }
      layout();
      hpText();
      S.fx.ambient('ember', 7, S.emberArea);
      K.music('bonfire', 1.2);
      E.co(function* () { yield* flow(skip); });
    },
    exit: function () { S = null; },
    resize: function () { if (S) layout(); },
    update: function (dt) {
      if (!S) return;
      var i, f;
      S.clock += dt;
      if (S.banner < 9) S.banner += dt;
      if (S.becomeT >= 0 && S.becomeT < 9) S.becomeT += dt;
      S.typer.update(dt);
      S.fx.update(dt);
      hpText();
      for (i = 0; i < S.floats.length; i++) { f = S.floats[i]; if (f.life > 0) { f.life -= dt; f.y -= 12 * dt; } }
      S.bOk.st.disabled = S.step === 5 ? S.door < 0 : !(S.step === 1 && S.sel >= 0 && S.view === S.cards[S.sel].info);
      S.bOk.st.glow = !S.bOk.st.disabled;
      S.bDos.st.disabled = S.step !== 1;
    },
    draw: function (g) {
      if (!S) return;
      var i, f;
      S.bgOpts.floorY = L.floorY;
      R.Art.bg(g, 'bonfire', S.clock, S.bgOpts);
      R.Art.sprite(g, 'bonfire_player', PX - 16, L.floorY - 32);
      R.Art.sprite(g, 'bonfire_rival', RX - 16, L.floorY - 32);
      S.fx.draw(g);
      drawGround(g);
      drawBecome(g);
      drawPick(g);
      drawStrip(g);
      drawCards(g);
      drawDetail(g);
      S.bDos.draw(g); S.bOk.draw(g);
      if (S.typer.active) R.UI.bubble(g, 4, L.floorY + 6, 172, S.typer.view(), RX - 2, 'up');
      for (i = 0; i < S.floats.length; i++) {
        f = S.floats[i];
        if (f.life > 0 && (f.life > 0.3 || (Math.floor(f.life * 30) & 1))) R.Font.draw(g, f.text, Math.round(f.x), Math.round(f.y), f.col, K.CS);
      }
      if (S.banner < 1.5 && !S.rv.shown && (S.banner < 1.2 || (Math.floor(S.banner * 20) & 1))) {
        R.Font.draw(g, S.restText, 90, L.top + 8, 22, K.C2S);
      }
    },
    down: function (x, y) {
      if (!S) return;
      if (S.step === 5) { if (!K.press(S.btns, x, y)) { S.pressDoor = doorAt(x, y); if (S.pressDoor >= 0) K.sfx('tick'); } return; }
      if (S.step !== 1) { S.tapped = true; return; }
      if (K.press(S.btns, x, y)) return;
      S.pressCard = cardAt(x, y);
      if (S.pressCard >= 0) { K.sfx('tick'); return; }
      if (pickAt(x, y)) { S.pressPick = true; return; }
      S.pressStrip = stripAt(x, y);
    },
    up: function (x, y) {
      if (!S) return;
      var b = K.release(S.btns, x, y), c, s;
      if (S.step === 5) {
        if (b === S.bOk) enterDoor();
        else if (S.pressDoor >= 0 && doorAt(x, y) === S.pressDoor) { S.door = S.pressDoor; E.buzz(6); }
        S.pressDoor = -1;
      } else if (S.step === 1) {
        if (b === S.bOk) confirm();
        else if (b === S.bDos) toDossier();
        else if (S.pressCard >= 0) {
          c = cardAt(x, y);
          if (c === S.pressCard) { S.sel = c; setView(S.cards[c].info, 'choice'); E.buzz(6); }
        } else if (S.pressPick) {
          if (pickAt(x, y)) { K.sfx('tick'); setView(S.rv.info, 'pick'); }
        } else if (S.pressStrip !== -1) {
          s = stripAt(x, y);
          if (s === S.pressStrip) {
            K.sfx('tick');
            if (s >= 0) setView(S.pStrip[s], 'own');
            else { c = S.rStrip[-2 - s]; setView(c, c === S.rv.info ? 'pick' : 'its'); }
          }
        }
      }
      S.pressCard = -1; S.pressPick = false; S.pressStrip = -1;
    },
    key: function (k) {
      if (!S) return;
      if (S.step === 5) {
        if (k === 'S' || k === 'G') { S.door = k === 'S' ? 0 : 1; K.sfx('tick'); }
        else if (k === 'OK') enterDoor();
        return;
      }
      if (S.step !== 1) { S.tapped = true; return; }
      var i = k === 'S' ? 0 : k === 'G' ? 1 : k === 'F' ? 2 : -1;
      if (i >= 0 && i < S.cards.length) { S.sel = i; setView(S.cards[i].info, 'choice'); K.sfx('tick'); }
      else if (k === 'OK') confirm();
    },
    pause: function () { if (S && G) G.save(); },
    back: function () { if (S) S.tapped = true; },
    // Test hook: the doors on screen.
    peek: function () { return S ? { step: S.step, doors: S.doors, door: S.door } : null; }
  };

  R.Scenes = R.Scenes || {};
  R.Scenes.bonfire = scene;
})(globalThis.RIVAL = globalThis.RIVAL || {});
