// SHOW ME MY RIVAL — the bonfire: rest, the Rival drafts first (and says why), then the player picks.
// From the second run on two doors come first (R.Forge.doors): the room of the next fight, and what the Rival drafts there.
// The Rival's pick and both boon lists stay on screen while the player chooses: that is the counter-draft.
// Nothing here makes the player wait after the first fire of the first run: the doors or cards open at once, and what the
// Rival has become (news), its pick and its line play above them. From fire to fire the light shrinks and it sits closer.
(function (R) {
  'use strict';

  var E, G, K, S = null;
  var memo = { key: null, step: 0, sel: -1 };           // which bonfire has already played its intro (dossier round trip)
  var L = { top: 0, bottom: 320, btnY: 0, detY: 0, cardsY: 0, stripY: 0, floorY: 0, panelY: 0, detH: 66, pitch: 13, header: false, talkY: 0, maskY: 0, mask: false };
  var PX = 44, RX = 136;                       // seated figures (centre x)
  var DET_H = 66, DET_SHORT = 55, CARD_H = 46, STRIP_H = 20, GRID_H = 26;
  // By fire 1..6: where it sits (at the last one it stands), how far the light has shrunk, sparks a second, its pulse.
  var SEAT = [0, 136, 136, 132, 126, 117, 118], DARK = [0, 0, 0, 1, 2, 3, 4], SPARKS = [0, 6, 7, 10, 14, 20, 28], PULSE = [0, 0, 0, 0, 0, 40, 52];
  var LIGHT = [0, 92, 76, 62, 50, 38, 26, 16];   // radius of the firelight by darkness; two more steps for a flicker
  var HOT = [20, 19, 19, 18];
  var CUT = { S: 'clash_s', G: 'clash_g', F: 'clash_f', B: 'seal' };
  var MASK = 64, PUSH = 0.5;
  var DOOR_COL = { nave: [24, 21], vespers: [29, 30], leak: [26, 28], draught: [6, 8], wake: [24, 22], moon: [16, 18], kiln: [20, 22], feast: [18, 21], stage: [19, 23] };
  var DOOR_Y = { nave: 62, vespers: 96, leak: 96, draught: 80, wake: 96, moon: 40, kiln: 90, feast: 90, stage: 80 };      // which part of the backdrop shows
  var NOTE = { choice: '', pick: 'ITS PICK', own: 'YOURS', its: 'ITS' };
  var NOTE_COL = { choice: 7, pick: 19, own: 28, its: 19 };

  // What the offer and both boon lists hold now (again once a door is taken: the Rival's pick depends on it).
  function readOffer() {
    var o = S.offer, run = G.run, pick = S.doors ? null : o.rivalPick, i, next = (o.bonfire || run.duelN) + 1, names = (R.Text && R.Text.duelNames) || [];
    S.rv.info = pick ? K.boonInfo(pick, 48, 160) : null;
    if (pick && S.rv.info.nameLines.length > 2 && S.rv.info.nameLines[0] === 'The') S.rv.info.nameLines.shift();     // the full name stands beside the card
    S.rv.desc = pick ? K.wrap(S.rv.info.desc, 104, 3) : null;
    S.pStrip.length = S.rStrip.length = 0;
    for (i = 0; i < run.pBoons.length && i < 7; i++) S.pStrip.push(K.boonInfo(run.pBoons[i], 48, 160));
    for (i = 0; i < run.rBoons.length && i < 7; i++) {
      if (S.doors && run.rBoons[i] === o.rivalPick) continue;            // not drafted yet: it waits for the door
      S.rStrip.push(run.rBoons[i] === pick ? S.rv.info : K.boonInfo(run.rBoons[i], 48, 160));
    }
    layStrip();
    S.nextA = S.doors ? '' : 'NEXT: DUEL ' + next;
    S.nextB = S.doors ? '' : String(next < 7 && R.Trials ? R.Trials.byId[R.Forge.roomAt(run, next)].name : names[next - 1] || '').toUpperCase();
  }

  // The boons of both sides spread over the row as far as it goes: up to 22 px each; an icon is 12.
  function layStrip() {
    var n = S.pStrip.length + S.rStrip.length;
    L.pitch = Math.max(12, Math.min(22, Math.floor((n <= 9 ? 138 : 172) / Math.max(1, n))));
  }

  function layout() {
    var b = K.layout(), n = S.cards.length, i, c, x0, dy;
    L.top = b.top; L.bottom = b.bottom;
    L.btnY = b.bottom - 40;
    L.detH = b.h < 306 ? DET_SHORT : DET_H;                  // browser bars showing: the fire needs the rows more
    L.detY = L.btnY - 3 - L.detH;
    L.cardsY = L.detY - 2 - (n > 3 ? GRID_H * 2 + 1 : CARD_H);
    L.stripY = L.cardsY - 3 - STRIP_H;
    L.floorY = L.stripY - (L.stripY - L.top < 150 ? 30 : 36);
    L.talkY = L.floorY - 34;                                 // over their heads: its line, or its name
    L.panelY = Math.max(b.top + 2, L.talkY - 77);
    L.header = L.panelY - 11 >= b.top + 1;                   // else the panel says it in place of the name (the card has that)
    L.maskY = L.talkY - 2 - MASK;
    L.mask = L.maskY >= b.top;
    if (L.mask) L.maskY -= (L.maskY - b.top) >> 1;
    if (n <= 3) {
      x0 = (180 - (n * 56 + (n - 1) * 2)) >> 1;
      for (i = 0; i < n; i++) { c = S.cards[i]; c.x = x0 + i * 58; c.y = L.cardsY; c.w = 56; c.h = CARD_H; }
    } else {
      for (i = 0; i < n; i++) { c = S.cards[i]; c.x = 4 + (i & 1) * 87; c.y = L.cardsY + (i >> 1) * (GRID_H + 1); c.w = 85; c.h = GRID_H; }
    }
    S.bDos.set(4, L.btnY, 56, 38);
    S.bOk.set(64, L.btnY, 112, 38);
    if (S.pages) R.ScenePages.lay(S.pages.list, L.cardsY + (n > 3 ? 4 : 0));
    dy = n > 3 ? 4 : 0;
    for (i = 0; S.doors && i < 2; i++) { S.doors[i].x = 4 + i * 87; S.doors[i].y = L.cardsY + dy; }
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

  // Its line over its pick. From the fourth fire on: what your fighting is making of the last fight, and why. Else a habit of yours if it has one, darker near the end. Two lines where three do not fit.
  function omenLine() {
    var id = S.n >= 4 && !S.firstEver ? R.Run.omen(G.run) : null, l = R.Karma.lean(G.run.scars), T = R.Text.karma;
    if (id && l.k && l.n >= 4) {                             // on the way to a pure route: the fight it leads to has no stages of the others
      S.omen = l.n === 6 ? T.names[l.k][0] : T.lean[l.k];
      return l.n === 6 ? K.taunt('omen_pure_' + l.k, {}) : null;
    }
    S.omen = id ? K.ui('seventh_act_' + id, null) : null;
    return id ? K.taunt((S.n === 6 ? 'omen_last_' : 'omen_') + id, {}) : null;
  }
  // With a pick to speak over. Where it took none (its power was denied), it has only the omen to tell.
  function rivalLine() {
    if (S.seat === 'gone') { omenLine(); return null; }      // nobody there to say it
    if (!S.rv.info) return omenLine();
    var o = S.offer, v = { rivalBoon: S.rv.info.name }, t = null, i, room = L.talkY - L.panelY - 44 >= 33;
    for (i = 0; i < 6; i++) {
      t = omenLine();
      if (!t && S.n === 6) t = K.taunt('fire_last', v);
      if (!t && o.rivalWhy) t = K.taunt('bonfire_rival_pick_' + o.rivalWhy, v);
      if (!t && S.n >= 4) t = K.taunt('fire_late', v);
      if (!t) t = K.taunt('bonfire_rival_pick', v);
      if (S.n === 6 || room || !t || K.wrap(t, 164).length < 3) break;
    }
    return t;
  }

  // ------------------------------------------------------------------ what it has become
  // Letter i of the name turns at LET * i seconds after the cut.
  var CUT_T = 0.3, LET = 0.035;
  function nameOf(scars) {
    var k = R.Text.forge.split(R.Forge.of(Object.assign({}, G.run, { scars: scars })).key), b = R.Text.forge.BODY[k.body], t = R.Text.forge.TEMPER[k.temper];
    return ['THE ' + t.adj.toUpperCase(), b.noun.toUpperCase()];
  }
  function letters(two) {
    var out = [], i, j, x, sc;
    for (j = 0; two && j < 2; j++) {
      for (i = 0, x = 8, sc = j + 1; i < two[j].length; i++) {
        out.push({ ch: two[j].charAt(i), x: x, big: j === 1, i: i });
        x += R.Font.width(two[j].slice(0, i + 1) + 'I', sc) - R.Font.width(two[j].slice(0, i) + 'I', sc);
      }
    }
    return out;
  }
  // now, was: the name of this fire and of the last one (a first scar has no name yet: it shows the blow it kept).
  function newsOf(scars) {
    var n = scars.length, F = R.Text.forge, blow = n ? scars[n - 1].blow : null, now, was = null, i, a, b;
    if (!n) return null;
    if (n === 1) now = blow === 'B' ? F.fireOpen : [F.fireKept, R.Text.move(blow).toUpperCase()];
    else { now = nameOf(scars); if (n > 2) was = nameOf(scars.slice(0, n - 1)); }
    a = letters(now); b = letters(was);
    return { now: a, was: b, n: Math.max(now[0].length, was ? was[0].length : 0), m: Math.max(now[1].length, was ? was[1].length : 0), blow: blow,
      col: n === 1 ? R.SceneForge.LIT[blow] : 19, head: n === 1 ? '' : F.becoming, fresh: n < 3 || now.join() !== was.join(), t: -1, step: -1, len: 0 };
  }
  function endNews() { if (S.news) S.news.t = 9; }
  // The scar is cut, the fire ducks, and the name is forged again letter by letter. Plays over a screen that already works.
  function startNews() {
    var N = S.news;
    N.t = 0; N.len = CUT_T + (N.n + N.m) * LET + 0.45;
    K.sfx(CUT[N.blow], { pitch: 0.7 }); E.buzz([12, 30, 20]); E.shake(1, 0.12);
    S.duck = 0.5;
    if (L.mask) S.fx.burst(N.blow === 'B' ? 'blood' : 'spark', 146, L.maskY + 30, 14);
    S.fx.burst('ash', 90, L.floorY - 20, 8);
  }
  function stepNews(dt) {
    var N = S.news, k;
    if (!N || N.t < 0 || N.t >= 9) return;
    N.t += dt;
    k = Math.floor((N.t - CUT_T) / LET);
    if (k !== N.step && k >= 0 && k <= N.n + N.m) {
      N.step = k;
      if (k === N.n + N.m) { K.sfx('bell', { pitch: 0.6 }); E.buzz(15); S.duck = 0.2; S.fx.burst('ember', 90, L.floorY - 14, 14); }
      else {
        if (k % 3 === 0) K.sfx('ember', { pitch: 0.8 + k * 0.03 });
        S.fx.burst('ember', 8 + (k < N.n ? k * 6 : (k - N.n) * 12 + 5), L.nameY + (k < N.n ? 14 : 30), 1);
      }
    }
    if (N.t > N.len) N.t = 9;
  }
  function newsOn() { return !!S.news && S.news.t >= 0 && S.news.t < 9; }

  // The Rival's pick comes up and it speaks; nobody waits for it.
  function showPick(quick) {
    S.rv.shown = S.rv.text = true; S.rv.rise = 0;
    E.tween(S.rv, 'rise', 1, quick ? 0.25 : 0.45, 'out');
    K.sfx('rival_draft'); E.buzz(12);
    S.fx.burst('ember', 90, L.floorY - 16, 8);
  }

  // ------------------------------------------------------------------ the sequence
  function rest() {
    var o = S.offer, i, e, n = 0;
    if (S.rested) return;
    S.rested = true;
    if (o.healed > 0) {
      K.sfx('heal'); E.buzz(10);
      S.fx.burst('heal', PX, L.floorY - 14, 12);
      floatText(K.fill(K.ui('healed', '+{n}'), { n: o.healed }), PX, L.floorY - 34, 22);
      E.tween(S, 'hpShown', S.hp, 0.6);
    }
    if (o.wrote > 0 && S.seat !== 'gone') { floatText(R.Text.pages.writes, 110, L.floorY - 46, 11); K.sfx('tick', { pitch: 0.5 }); }
    for (i = 0; o.events && i < o.events.length; i++) {
      e = o.events[i];
      if (e && e.t === 'boon' && e.id && n < 3) { floatText(K.boonInfo(e.id, 48).name.toUpperCase(), 62, L.floorY - 24 + n * 9, 21); n++; }
      else if (e && e.t === 'forget') { floatText('IT FORGETS', 142, L.floorY - 38, 28); S.fx.burst('ash', S.rx, L.floorY - 24, 10); }
    }
  }
  function* flow(skip) {
    if (S.pages) { S.banner = 9; if (skip) { S.hpShown = S.hp; S.rested = true; } yield* burnPage(); if (!S) return; }
    if (skip) { S.hpShown = S.hp; S.banner = 9; if (!S.doors) { endNews(); yield* deal(true); return; } }
    if (S.firstEver) { yield* firstFire(); return; }
    S.banner = 9;
    if (S.doors) { if (!skip) E.after(0.25, function () { if (S) rest(); }); yield* chooseDoor(); yield* deal(false); return; }
    // no doors: its news and then its pick play over the open cards
    yield 0.2;
    rest();
    yield* deal(false, S.news && S.news.fresh);
  }
  // The first fire there ever was: one thing after another.
  function* firstFire() {
    var T = (R.Text && R.Text.tutorial) || {};
    yield* wait(0.5);
    rest();
    yield* wait(0.9);
    if (S.news) { startNews(); yield* wait(S.news.len + 0.2); endNews(); }
    if (S.rv.info) {
      if (T.bonfire_first) yield* sayWait(T.bonfire_first, 0.8);
      showPick(false);
      yield* wait(0.5);
      yield* sayWait(rivalLine(), 1.1);
    }
    yield* deal(true, false, true);
    if (T.bonfire_cards) S.typer.set(T.bonfire_cards, 2.6, false);
    else if (S.typer.active) S.typer.release(1.6);
  }
  // The player's cards. still: nothing left to tell. news: what it became comes before its pick.
  function* deal(still, news, slow) {
    var o = S.offer, i, c;
    if (!still && !news) speak();
    if (o.gift === 'card' && !(still && !slow)) K.sfx('unlock', { pitch: 1.2 });
    if (still) { S.rv.shown = S.rv.text = !!S.rv.info; S.rv.rise = 1; }
    for (i = 0; i < S.cards.length; i++) {
      c = S.cards[i];
      c.shown = true;
      if (!still || slow) { c.oy = 10; E.tween(c, 'oy', 0, 0.2, 'out'); K.sfx('boon', { pitch: 1 + i * 0.06 }); yield 0.07; }
    }
    S.step = 1; S.tapped = false;
    if (memo.key !== S.key) memo.sel = -1;
    memo.key = S.key; memo.step = 1;
    if (memo.sel >= 0 && memo.sel < S.cards.length) { S.sel = memo.sel; setView(S.cards[S.sel].info, 'choice'); }      // back from the dossier: the card in hand is still in hand
    if (!o.seen) { o.seen = true; G.save(); }       // a reload resumes at the card choice
    if (still || !news) return;
    yield 0.25;
    if (!S || S.step !== 1) return;
    startNews();
    yield function () { return !S || S.step !== 1 || !newsOn(); };
    if (!S || S.step !== 1) return;
    speak();
  }
  function speak() {
    var t = rivalLine();
    if (S.rv.info) showPick(true);
    if (t) S.typer.set(t, 1.8, false);
  }

  function* leave(card) {
    var line = S.n < 6 && G.crng.chance(0.35) ? K.taunt('bonfire_player_pick', { boon: card.info.name }) : null;
    K.sfx('select'); E.buzz(15);
    S.fx.burst('ember', card.x + (card.w >> 1), card.y + 8, 10);
    S.typer.clear(); endNews();
    if (S.n === 6) {                               // the last fire goes out
      S.duck = 9; S.fx.ambient('ember', 0); S.fx.burst('ash', 90, L.floorY - 12, 24);
      K.sfx('guard_up', { pitch: 0.4 });
      yield 0.6;
    } else {
      yield 0.2;
      if (line && S.typer.set(line, 0, true)) { S.typer.skip(); yield* wait(1); }
      else yield 0.1;
    }
    E.go('duel', null, 0.6);
  }

  // ------------------------------------------------------------------ the pages
  // What it wrote about you lies open before anything else: one goes into the fire, and it keeps the others (R.Pages).
  function* burnPage() {
    var P = S.pages, i;
    if (!S.rested) { yield 0.2; rest(); }
    S.bOk.label = R.Text.pages.burn; K.sfx('seal', { pitch: 1.3 });
    S.step = 6; S.tapped = false;
    for (i = 0; i < P.list.length; i++) { P.list[i].shown = true; P.list[i].oy = 12; E.tween(P.list[i], 'oy', 0, 0.18 + i * 0.07, 'out'); }
    yield function () { return !S || S.step !== 6; };
    if (!S) return;
    K.sfx('whoosh_s'); E.tween(P, 'fly', 1, 0.38, 'in'); yield 0.38;
    if (!S) return;
    P.gone = true; K.sfx('ember', { pitch: 0.6 }); E.buzz([10, 30, 20]); E.shake(1, 0.12);
    S.fx.burst('ember', 90, L.floorY - 16, 22); S.fx.burst('ash', 90, L.floorY - 22, 10);
    if (S.seat !== 'gone' && G.crng.chance(0.4)) S.typer.set(G.crng.pick(R.Text.pages.said.burnt), 1.6, false);
    yield 0.35;
    if (!S) return;
    S.pages = null; S.step = 0; S.tapped = false; S.bOk.label = K.ui('confirm', 'CONFIRM');
  }
  function pageAt(x, y) {
    for (var i = 0; S.pages && i < S.pages.list.length; i++) { var c = S.pages.list[i]; if (x >= c.x && x < c.x + c.w && y >= c.y - 3 && y < c.y + c.h) return i; }
    return -1;
  }
  function burnIt() {
    if (S.step !== 6 || S.pages.sel < 0 || !G.burn(S.pages.sel)) return;
    S.step = 2; K.sfx('select');
  }

  // ------------------------------------------------------------------ the doors
  // Door i: the room, what the Rival takes behind it, and the room's own way to win (gold until you have done it once).
  function doorInfo(id, i, o) {
    var x = R.Trials.byId[id], T = R.Text.forge, won = !!R.Run.repairMeta(G.meta).forge.ways[id + '.' + x.ways[0]], b = i ? (o.other || {}).id : o.rivalPick;
    b = b ? K.boonInfo(b, 48, 160) : null;
    return { id: id, name: x.name.toUpperCase(), takes: b ? T.takes + b.name.toUpperCase() : o.gift === 'deny' ? T.takesNone : '', desc: b ? K.wrap(b.desc, 160, 2) : [], won: won,
             goal: K.wrap((won ? T.goalOld : T.goalNew) + x.goal, 160, 2), x: 0, y: 0, w: 85, h: CARD_H, oy: 0 };
  }
  // The player goes first here: where the next fight is decides what the Rival drafts.
  function* chooseDoor() {
    var i;
    S.step = 5; S.door = -1; S.tapped = false;
    S.bOk.label = R.Text.forge.enter;
    S.typer.clear();
    K.sfx('step'); E.buzz(10);
    for (i = 0; i < 2; i++) { S.doors[i].oy = 12; S.doors[i].shown = true; E.tween(S.doors[i], 'oy', 0, 0.2 + i * 0.08, 'out'); }
    if (S.news && S.news.fresh) E.after(0.7, function () { if (S && S.step === 5) startNews(); });
    yield function () { return !S || S.step !== 5; };
    if (S.push) yield PUSH;                        // through the door
    S.doors = null; S.push = null; S.step = 0; S.tapped = false; endNews();
    S.bOk.label = K.ui('confirm', 'CONFIRM');
    S.hpShown = S.hp;
    readOffer();
  }
  function doorAt(x, y) {
    for (var i = 0; i < 2; i++) { var d = S.doors[i]; if (x >= d.x && x < d.x + d.w && y >= d.y - 3 && y < d.y + d.h) return i; }
    return -1;
  }
  function enterDoor() {
    if (S.step !== 5 || S.door < 0 || !G.door(S.doors[S.door].id)) return;
    S.step = 2; S.push = S.doors[S.door]; S.pushT = 0;
    S.typer.clear();
    K.sfx('guard_up', { pitch: 0.5 }); K.sfx('step'); E.buzz([10, 40, 20]);
    E.after(0.22, function () { K.sfx('step', { pitch: 0.85 }); });
  }
  // The room behind each door, or the next one, is painted a little at a time while you sit here: no wait when the fight opens.
  function idlePaint() {
    var f = R.Art.room6idle, i; if (!f) return;
    if (!S.doors) { f(R.Forge.roomAt(G.run, S.n + 1)); return; }
    for (i = 0; i < 2; i++) if (!S.doors[i].ready) { S.doors[i].ready = f(S.doors[i].id); return; }
  }
  // An 81 x 31 picture of a room, half size, baked once from its own backdrop.
  var VIEWS = {};                                    // by room id, kept for the page
  function doorView(id) { return id in VIEWS ? VIEWS[id] : (VIEWS[id] = bakeDoor(id)); }
  function bakeDoor(id) {
    var A = R.Art.ROOMS && R.Art.ROOMS[id], c, o, t;
    if (!A || typeof document === 'undefined') return null;
    try {
      c = document.createElement('canvas'); c.width = 180; c.height = 200;
      A.bg(c.getContext('2d'), 1, { x: 0, y: 0, z: 1 }, { floorY: 160, top: 0, bottom: 200, turn: 0, flash: 0, end: 0, doors: 0, passed: 0, ring: 0, count: 0, water: 0.3, wind: 0, gust: 0, laid: 0, habit: 0, eyes: id === 'moon' ? 2 : 0, look: 0, heatP: { S: 1, G: 2, F: 3 }, heatR: { S: 3, G: 1, F: 2 }, cupP: 2, cupR: 3, toast: 0, lamp: { S: 1, G: 1, F: 0 }, act: 0 });
      o = document.createElement('canvas'); o.width = 81; o.height = 31; t = o.getContext('2d'); t.imageSmoothingEnabled = false;
      t.drawImage(c, 9, DOOR_Y[id], 162, 62, 0, 0, 81, 31);
      o.room = c;                                    // the whole room, for the way in
      return o;
    } catch (e) { return null; }
  }
  // Walking in: the picture grows out of its frame over the fire, closer and closer, and goes dark.
  function drawPush(g) {
    var d = S.push, t = Math.min(1, S.pushT / PUSH), k = Math.min(1, t * 1.25), x, y, w, h, z, sw, sh, sy, end = L.stripY;
    if (!d || !d.view) return;
    k = k * k * (3 - 2 * k);
    x = Math.round((d.x + 2) * (1 - k)); y = Math.round((d.y - 1) * (1 - k)); w = Math.round(81 + 99 * k); h = Math.round(31 + (end - 31) * k);
    z = Math.max(0.5 + 1.3 * t, h / 200, w / 180);
    sw = Math.min(180, w / z); sh = Math.min(200, h / z);
    sy = Math.max(0, Math.min(200 - sh, DOOR_Y[d.id] + 31 - sh / 2));
    g.fillStyle = K.hex(1); g.fillRect(x - 1, y - 1, w + 2, h + 2);
    g.drawImage(d.view.room, (180 - sw) / 2, sy, sw, sh, x, y, w, h);
    z = t < 0.7 ? 0 : t < 0.8 ? 1 : t < 0.9 ? 2 : 3;
    if (z) { g.globalAlpha = z / 4; g.fillStyle = K.hex(1); g.fillRect(x, y, w, h); g.globalAlpha = 1; }
  }
  function drawDoor(g, d, sel, dim) {
    var c = DOOR_COL[d.id] || DOOR_COL.nave, x = d.x, y = d.y + Math.round(d.oy) - (sel ? 3 : 0), i, w, on = sel && (Math.floor(S.clock * 3) & 1) === 0;
    g.fillStyle = K.hex(1); g.fillRect(x + 1, y, d.w - 2, d.h); g.fillRect(x, y + 1, d.w, d.h - 2);
    g.fillStyle = K.hex(on ? 23 : dim ? 4 : sel ? 10 : 6); g.fillRect(x + 1, y + 1, d.w - 2, d.h - 2);
    g.fillStyle = K.hex(2); g.fillRect(x + 2, y + 2, d.w - 4, d.h - 4);
    if (d.view === undefined && (d.ready || d === S.push || !R.Art.room6idle)) d.view = doorView(d.id);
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
    if (!d) { drawHint(g, R.Text.forge.where, S.n === R.Forge.GHOST - 1 && G.run.ghost ? R.Text.forge.waitsHere : R.Text.forge.whereHint); return; }
    R.Font.draw(g, d.takes, 10, y, 19); y += 10;
    for (i = 0; i < d.desc.length; i++) { R.Font.draw(g, d.desc[i], 10, y, 10); y += 9; }
    y = L.detY + L.detH - 3 - d.goal.length * 9;
    for (i = 0; i < d.goal.length; i++) R.Font.draw(g, d.goal[i], 10, y + i * 9, d.won ? 7 : 21);
  }
  // Nothing chosen yet.
  function drawHint(g, head, hint) {
    var i;
    R.Font.draw(g, head, 90, L.detY + 14, 21, K.C);
    if (typeof hint === 'string') R.Font.draw(g, hint, 90, L.detY + 28, 8, K.C);
    else for (i = 0; i < hint.length; i++) R.Font.draw(g, hint[i], 90, L.detY + 28 + i * 9, 8, K.C);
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
    S.step = 3; memo.sel = S.sel;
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
    if (y < L.stripY - 4 || y >= L.stripY + STRIP_H) return -1;
    var i = iconAt(x, S.pStrip.length), j = iconAt(179 - x, S.rStrip.length);
    return i >= 0 ? i : j >= 0 ? -2 - j : -1;
  }
  // Which of n icons, counted from the edge: an icon is 12 px wide, 4 px in; its zone reaches halfway to the next, and to the edge.
  function iconAt(d, n) {
    if (!n || d < 0 || d >= 4 + n * L.pitch) return -1;
    return Math.max(0, Math.min(n - 1, Math.floor((d - 4 + ((L.pitch - 12) >> 1)) / L.pitch)));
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

  // The dark around the fire: one baked ring per step.
  var RINGS = [];
  function ring(n) {
    var c, t, x, y, d, r = LIGHT[n], B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
    if (RINGS[n] !== undefined) return RINGS[n];
    if (typeof document === 'undefined') return (RINGS[n] = null);
    c = document.createElement('canvas'); c.width = 180; c.height = 230; t = c.getContext('2d');
    t.fillStyle = K.hex(1);
    for (y = 0; y < 230; y++) for (x = 0; x < 180; x++) {
      d = Math.sqrt((x - 90) * (x - 90) + (y - 212) * (y - 212) * 1.2) - r;
      if (d > 0 && d / 46 * 16 > B[(y & 3) * 4 + (x & 3)]) t.fillRect(x, y, 1, 1);
    }
    return (RINGS[n] = c);
  }
  // What the last blow has paid, said here for the first time.
  function paidFor(run, gift) { var l = run.scars || [], c = l[l.length - 1]; return c ? R.Text.forge.paid(gift, R.Karma.met(c.room, c.way)) : ''; }
  function drawDark(g) {
    var n = DARK[S.n], c;
    if (S.duck > 0) n = S.duck > 1 ? 7 : Math.min(7, n + 1 + (Math.floor(S.clock * 14) & 1) * 2);
    c = n ? ring(n) : null;
    if (c) g.drawImage(c, 0, L.floorY - 224);
    if (c && L.floorY > 224) { g.fillStyle = K.hex(1); g.fillRect(0, 0, 180, L.floorY - 224); }
  }
  function drawSitters(g) {
    var x = S.rx, y = L.floorY, a;
    R.SceneCompany.draw(g, S.scars, y, S.clock);
    R.Art.sprite(g, 'bonfire_player', PX - 16, y - 32);
    if (S.seat === 'gone') return;
    if (S.seat === 'you') {                                  // it sits there, or stands, as you
      if (S.n < 6) { g.save(); g.translate(x + 16, y - 32); g.scale(-1, 1); R.Art.sprite(g, 'bonfire_player', 0, 0); g.restore(); return; }
      a = R.Art.anim('player', 'idle'); R.Art.fighter(g, 'player', 'idle', a ? R.Art.frameAt(a, S.clock * 1000 % a.total) : 0, x, y, S.standOpts); return;
    }
    if (S.n < 6 || S.seat === 'still') { R.Art.sprite(g, 'bonfire_rival', x - 16, y - 32); return; }
    a = R.Art.anim('rival', 'idle');                         // the last fire: it is on its feet
    R.Art.fighter(g, 'rival', 'idle', a ? R.Art.frameAt(a, S.clock * 1000 % a.total) : 0, x, y, S.standOpts);
  }

  // Its mask with every scar, and its name. News: the newest cut opens, then the letters turn from the old name to the new.
  function drawBecome(g) {
    var N = S.news, i, l, k, at, t, y, live, n = S.scars.length;
    if (!N) return;
    live = newsOn();
    if (!(S.doors || live)) return;
    t = N.t >= 9 || !N.fresh ? 99 : N.t;
    L.nameY = y = L.mask ? L.maskY + 13 : Math.max(L.top + 1, L.talkY - 37);
    if (L.mask) {
      g.save(); g.beginPath(); g.rect(114, L.maskY, 64, 57); g.clip();        // the face alone, not the ash it lies in
      R.SceneForge.mask(g, 114, L.maskY, S.scars, t === 99 ? null : t < 0 ? (n - 1) * 0.28 - 0.001 : (n - 1) * 0.28 + t * 0.7);
      g.restore();
    }
    if (N.head) R.Font.draw(g, N.head, 8, y, 8, K.LS);
    for (i = 0; i < N.was.length; i++) {
      l = N.was[i]; at = CUT_T + (l.big ? N.n + l.i : l.i) * LET;
      if (t < at) drawLetter(g, l, y, 13);
    }
    for (i = 0; i < N.now.length; i++) {
      l = N.now[i]; at = CUT_T + (l.big ? N.n + l.i : l.i) * LET; k = t - at;
      if (k < 0) continue;
      drawLetter(g, l, y, k < 0.06 ? 23 : k < 0.14 ? 22 : k < 0.24 ? 20 : t > N.len - 0.45 && t < N.len - 0.35 ? 23 : N.col);
    }
  }
  function drawLetter(g, l, y, col) { if (l.ch !== ' ') R.Font.draw(g, l.ch, l.x, y + (l.big ? 23 : 12), col, l.big ? S.big : K.LS); }
  // Afterwards the name stays over its head.
  function drawPlate(g) {
    if (!S.become || S.doors || newsOn() || S.typer.active || S.step === 0 || L.panelY + 44 > L.talkY - 12 || S.n > 5) return;
    R.Font.draw(g, S.become, 174, L.talkY - 10, 19, K.RS);
  }
  // Its words, over its head. At the last fire it stands, so they hang to its left.
  function drawTalk(g) {
    var v = S.typer.view(), n = S.typer.lines.length, h = n * 9 + 5, y = L.talkY - 4 - h, x, low;
    while (v.length < n) v.push('');                         // the bubble keeps its size while it types
    if (S.n === 6) y = L.floorY - 32 - h;
    low = S.rv.shown && !S.doors && y < L.panelY + 45;       // a short screen: under its pick, never over it
    if (low) y = Math.min(L.panelY + 45, L.floorY + 8 - h);
    if (y < L.top) y = L.top;
    if (S.n < 6) {
      R.UI.bubble(g, 4, y, 172, v, S.rx - 3, low ? null : 'down');
      if (low) return;
      g.fillStyle = K.hex(10); g.fillRect(S.rx - 6, y + h - 2, 4, 2);          // the tail grows out of the body
      return;
    }
    x = 4 + S.lastW;
    R.UI.bubble(g, 4, y, S.lastW, v, 0, null);
    g.fillStyle = K.hex(1); g.fillRect(x, y + 6, 2, 5); g.fillRect(x + 2, y + 7, 2, 3); g.fillRect(x + 4, y + 8, 1, 1);
    g.fillStyle = K.hex(10); g.fillRect(x - 1, y + 7, 2, 3); g.fillRect(x + 1, y + 8, 2, 1);
  }

  function drawPick(g) {
    var rv = S.rv, k, x, y, i;
    if (!rv.shown || S.doors || newsOn()) return;
    k = rv.rise;
    x = Math.round(62 + (120 - 62) * k); y = Math.round(L.floorY - 48 + (L.panelY - (L.floorY - 48)) * k);
    if (rv.text) {
      if (L.header) R.Font.draw(g, S.pickHead, 90, L.panelY - 10, 19, K.CS);
      R.UI.panel(g, 4, L.panelY, 114, 44, 'dark');
      R.Font.draw(g, L.header ? rv.info.name : S.pickHead, 9, L.panelY + 4, 19);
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
      info = S.pStrip[i]; x = 4 + i * L.pitch;
      if (S.view === info) { g.fillStyle = K.hex(5); g.fillRect(x - 1, y + 2, 14, 16); }
      K.icon(g, info, x, y + 3);
      g.fillStyle = K.hex(28); g.fillRect(x + 1, y + 16, 10, 1);
    }
    for (i = 0; i < nr; i++) {
      info = S.rStrip[i]; x = 164 - i * L.pitch;
      if (S.view === info) { g.fillStyle = K.hex(5); g.fillRect(x - 1, y + 2, 14, 16); }
      K.icon(g, info, x, y + 3);
      g.fillStyle = K.hex(i === nr - 1 && blink ? 23 : 18); g.fillRect(x + 1, y + 16, 10, 1);
    }
    if (np + nr <= 9) {
      R.Font.draw(g, 'YOU', 6 + np * L.pitch, y + 7, 6);
      R.Font.draw(g, 'IT', 174 - nr * L.pitch, y + 7, 6, K.RT);
    }
  }

  function drawCards(g) {
    var i, c, st = S.cst;
    if (S.pages) { R.ScenePages.table(g, S.pages, S.clock, 90, L.floorY - 16); return; }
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
    var i;
    if (S.pages) {
      if (S.pages.sel >= 0) R.ScenePages.detail(g, S.pages.list[S.pages.sel], L.detY, L.detH);
      else { R.UI.panel(g, 4, L.detY, 172, L.detH, 'dark'); if (S.step === 6) { drawHint(g, R.Text.pages.ask, R.Text.pages.hint); } }
      return;
    }
    R.UI.panel(g, 4, L.detY, 172, L.detH, 'dark');
    if (S.doors) { if (S.doors[0].shown && !S.push) drawDoorDetail(g); return; }
    if (S.view) { K.detail(g, 10, L.detY + 5, 160, S.view, S.note, S.noteCol, L.detH - 7); return; }
    if (S.step < 1) return;
    i = S.omen && !S.doors && L.detH >= 62;
    drawHint(g, S.pickOne, i ? S.hint.slice(0, 1).map(function (l) { return l.split('.')[0] + '.'; }) : S.hint);
    if (i) {         // what its words mean, for who does not trust a riddle
      R.Font.draw(g, R.Text.forge.omenHead(S.n === 6), 90, L.detY + L.detH - 21, 8, K.CS); R.Font.draw(g, S.omen, 90, L.detY + L.detH - 11, 19, K.CS);
    }
  }

  var scene = {
    enter: function () {
      E = R.Engine; G = R.Game; K = R.SceneKit;
      var run = G.run, o = run && run.offer, mem = (G.meta && G.meta.memory) || {}, i, skip, key, doors, become, now, n;
      if (!run || !o) { S = null; E.go('title'); return; }
      key = run.seed + ':' + (o.bonfire || run.duelN);
      skip = (memo.key === key && memo.step >= 1) || !!o.seen;
      doors = o.doors && o.doors.length === 2 ? o.doors.map(function (id, i) { return doorInfo(id, i, o); }) : null;
      // its name so far, from the second scar on; news when it is not the name of the last fire
      n = (run.scars || []).length; now = Math.max(1, Math.min(6, o.bonfire || run.duelN));
      become = n >= 2 ? R.Text.forge.name(R.Forge.of(run).key).toUpperCase() : null;
      S = {
        clock: 0, step: 0, tapped: false, key: key, offer: o, n: now, rx: SEAT[now], duck: 0, sparks: 0, push: null, pushT: 0,
        seat: R.SceneCompany.seat(run.scars, now),
        firstEver: (mem.runs | 0) <= 1 && (mem.deaths | 0) === 0 && (mem.wins | 0) === 0 && (o.bonfire || run.duelN) === 1,
        cards: [], sel: -1, view: null, kind: '', note: '', noteCol: 7,
        pressCard: -1, pressPick: false, pressStrip: -1, pressDoor: -1,
        rv: { info: null, desc: null, shown: false, text: false, rise: 0 },
        pStrip: [], rStrip: [],
        hp: run.pHp, hpMax: Math.max(1, run.pMaxHp), hpShown: skip ? run.pHp : Math.max(0, run.pHp - (o.healed || 0)), hpN: -1, hpStr: '',
        barOpts: { ticks: Math.max(1, run.pMaxHp) },
        nextA: '', nextB: '', 
        doors: doors, door: -1, rested: false, pages: o.pages ? { list: R.ScenePages.tiles(o.pages, R.Karma.mood(run.scars).lean), sel: -1, fly: 0, gone: false } : null, pressPage: -1, scars: R.SceneForge.blowsOf(run),
        become: become, news: newsOf(run.scars || []), big: { scale: 2, shadow: 1 }, lastW: 94,
        standOpts: { flip: true, mask: R.Save.data && R.Save.data.settings ? R.Save.data.settings.mask : null },
        banner: skip ? 9 : 0, restText: K.ui('rest', 'REST'),
        pickHead: K.ui('itChoosesFirst', 'IT CHOOSES FIRST'), pickOne: o.gift === 'card' ? R.Text.forge.oneMore : K.ui('pickOne', 'PICK ONE'),
        hint: K.wrap(paidFor(run, o.gift) || (o.gift === 'deny' ? R.Text.forge.tookNone : 'Tap a card to read it. Its pick is above.'), 160, 2),
        typer: K.typer(now === 6 ? 86 : 164, 3), fx: R.FX.create(160), floats: [], redOpts: { colors: HOT, speed: 1.6 },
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
      S.fx.ambient('ember', SPARKS[now] * 0.6, S.emberArea);
      K.music(now === 6 || S.seat === 'gone' ? 'drone' : 'bonfire', 1.2);          // no tune at the last one: wind, a bell, and its pulse
      if (R.Audio && PULSE[now]) R.Audio.heartbeat(PULSE[now]);
      E.co(function* () { yield* flow(skip); });
    },
    exit: function () { if (S && PULSE[S.n] && R.Audio) R.Audio.heartbeat(0); S = null; },
    resize: function () { if (S) layout(); },
    update: function (dt) {
      if (!S) return;
      var i, f;
      S.clock += dt;
      if (S.n >= 6 && !S.push && R.Art.place7idle) R.Art.place7idle(1);                   // the last fire: the altar is painted behind it
      if (S.n < 6 && !S.push) idlePaint();
      if (S.banner < 9) S.banner += dt;
      stepNews(dt);
      if (S.duck > 0 && S.duck < 9) S.duck -= dt;
      if (S.push) S.pushT += dt;
      S.sparks += SPARKS[S.n] * (S.n > 3 && S.duck < 9 ? 0.4 : 0) * dt;                 // redder sparks, later on
      while (S.sparks >= 1) { S.sparks--; S.fx.burst('ember', S.emberArea.x + G.crng.next() * 20, L.floorY - 10, 1, S.redOpts); }
      S.typer.update(dt);
      S.fx.update(dt);
      hpText();
      for (i = 0; i < S.floats.length; i++) { f = S.floats[i]; if (f.life > 0) { f.life -= dt; f.y -= 12 * dt; } }
      S.bOk.st.disabled = S.step === 6 ? S.pages.sel < 0 : S.step === 5 ? S.door < 0 : !(S.step === 1 && S.sel >= 0 && S.view === S.cards[S.sel].info);
      S.bOk.st.glow = !S.bOk.st.disabled;
      S.bDos.st.disabled = S.step !== 1;
    },
    draw: function (g) {
      if (!S) return;
      var i, f;
      S.bgOpts.floorY = L.floorY;
      R.Art.bg(g, 'bonfire', S.clock, S.bgOpts);
      drawDark(g);
      drawSitters(g);
      S.fx.draw(g);
      drawGround(g);
      drawBecome(g);
      drawPick(g);
      drawPlate(g);
      drawStrip(g);
      drawCards(g);
      drawDetail(g);
      S.bDos.draw(g); S.bOk.draw(g);
      for (i = 0; i < S.floats.length; i++) {
        f = S.floats[i];
        if (f.life > 0 && (f.life > 0.3 || (Math.floor(f.life * 30) & 1))) R.Font.draw(g, f.text, Math.round(f.x), Math.round(f.y), f.col, K.CS);
      }
      if (S.typer.active) drawTalk(g);
      if (S.push) drawPush(g);
      if (S.banner < 1.5 && (S.banner < 1.2 || (Math.floor(S.banner * 20) & 1))) {
        R.Font.draw(g, S.restText, 90, L.top + 8, 22, K.C2S);
      }
    },
    down: function (x, y) {
      if (!S) return false;
      if (S.step === 6) {
        if (K.press(S.btns, x, y)) return true;
        S.pressPage = pageAt(x, y); if (S.pressPage >= 0) K.sfx('tick');
        return S.pressPage >= 0;
      }
      if (S.step === 5) {
        if (K.press(S.btns, x, y)) return true;
        S.pressDoor = doorAt(x, y);
        if (S.pressDoor >= 0) K.sfx('tick');
        return S.pressDoor >= 0;
      }
      if (S.step !== 1) { S.tapped = true; return false; }
      if (K.press(S.btns, x, y)) return true;
      S.pressCard = cardAt(x, y);
      if (S.pressCard >= 0) { K.sfx('tick'); return true; }
      if (pickAt(x, y)) { S.pressPick = true; return true; }
      S.pressStrip = stripAt(x, y);
      return S.pressStrip !== -1;
    },
    up: function (x, y) {
      if (!S) return;
      var b = K.release(S.btns, x, y), c, s;
      if (S.step === 6) {
        if (b === S.bOk) burnIt();
        else if (S.pressPage >= 0 && pageAt(x, y) === S.pressPage) { S.pages.sel = S.pressPage; E.buzz(6); }
        S.pressPage = -1;
      } else if (S.step === 5) {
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
      if (S.step === 6) {
        var at = { S: 0, G: 1, F: 2 }[k];
        if (k === 'OK') burnIt(); else if (at < S.pages.list.length) { S.pages.sel = at; K.sfx('tick'); }
        return;
      }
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
    peek: function () { return S ? { step: S.step, pages: S.pages, doors: S.doors, door: S.door, cards: S.cards, pickY: L.panelY, strip: { y: L.stripY, h: STRIP_H, pitch: L.pitch, own: S.pStrip.length, its: S.rStrip.length }, view: S.view, news: S.news, talking: S.typer.active } : null; }
  };

  R.Scenes = R.Scenes || {};
  R.Scenes.bonfire = scene;
})(globalThis.RIVAL = globalThis.RIVAL || {});
