// SHOW ME MY RIVAL 2.0 - the duel on the screen (the form of fight 7 for a player who mostly spared him).
// The rule is duel.rule.js. The picture is duel_stage.js: the scene's stage is replaced by the duel's own when the
// fight is entered (def.enter), so the hand-over, the ladder of weight and the falls are drawn with the fighters.
// Here: what is played after each exchange, the fall at half health with the held thumb, the texts and the cards.
// Without the move library's bodies (R.Beats.body) the plain stage stays and a blow crosses as an icon.
//   Fights 'duel1' .. 'duel7' are the steps R.Seven borrows from; ?fight=duel1 opens one alone.
// The held thumb: nothing starts until you touch. While you hold, he gets up and your health runs into him. Lift,
// and your blade starts to come down; touch again before it lands and the rise goes on. Only the blade arriving is the cut.
(function (R) {
  'use strict';
  var NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, HOT = 23, INK = 10;
  var RISE = 2.2, SWING = 1.3;                      // seconds to get him up; seconds the cut takes to arrive
  var fly = null, thumbS = null;                    // what def.draw shows over the fight
  var lastT = 0;
  function step() { var t = R.Engine.time || 0, d = t - lastT; lastT = t; return d > 0 && d < 0.1 ? d : 1 / 60; }      // seconds since the last frame, by the engine's clock
  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* no sound is not a fault */ } }
  function seen() { var s = R.Save.data.seen; return s; }
  function mine(sc) { return sc.stage && sc.stage.after ? sc.stage : null; }      // the duel's own stage
  // Lets the stage play for `sec`. A scene that was seen before ends at a tap.
  function* run(sc, sec, key) {
    var s = seen(), t0 = R.Engine.time, can = !!s[key], n = 0; sc.taps = 0;
    while (sc.stage.busy() && n++ < 1200) { yield 0; if (can && sc.tapped()) { sc.stage.skip(); break; } }
    s[key] = true; return R.Engine.time - t0;
  }

  // A blow crosses the picture from one hand to the other. to: 'p' | 'r' (who takes it). back: it goes home.
  function* cross(sc, k, to, back) {
    var r = sc.rect, a = { x: 30 + 'SGF'.indexOf(k) * 59, y: r.y + r.h - 6 }, b = { x: 150, y: r.y + 4 };
    fly = { k: k, t: 0, from: to === 'r' ? a : b, to: to === 'r' ? b : a, c: back ? INK : HOT };
    sfx('whoosh_f', { vol: 0.5, pitch: to === 'r' ? 1.2 : 0.8 });
    step(); while (fly.t < 1) { yield 0; fly.t += step() / 0.42; }
    sfx(back ? 'tick' : 'seal', { vol: 0.6 }); fly = null;
  }

  // He is down: the player decides with the thumb. Returns true if he was let up.
  function* thumbYou(sc) {
    var E = R.Engine, F = sc.F, T = thumbS = { who: 'r', rise: 0, swing: 0, touched: false, paid: 0 }, pay = Math.min(F.room.pay, F.p.hp - 1), hp0 = F.p.hp, hr0 = F.r.hp;
    if (!mine(sc) && sc.stage.pose) sc.stage.pose('he', 'kneel');
    sc.line = null; sc.taps = 0; sfx('guard_break', { vol: 0.7 });
    yield 0.5;
    for (;;) {
      yield 0;
      var dt = step();
      if (sc.held) { T.touched = true; T.swing = Math.max(0, T.swing - dt * 3); if (T.swing === 0) T.rise += dt / RISE; }
      else if (T.touched) T.swing += dt / SWING;
      T.paid = Math.min(pay, Math.floor(T.rise * (pay + 0.999)));
      sc.view = R.Rule.clone(F); sc.view.p.hp = hp0 - T.paid; sc.view.r.hp = hr0 + T.paid;      // the bars show the paying as it happens
      if (T.rise >= 1 || T.swing >= 1) break;
    }
    var held = T.rise >= 1, out;
    if (held) { if (sc.stage.pose) sc.stage.pose('he', 'rise'); sfx('seal'); out = R.Duel.thumb(F, true, null); sc.say(out.paid ? 'YOU PAID ' + out.paid + ' TO GET HIM UP' : 'YOU HAVE 1 LEFT, AND STILL GET HIM UP'); }
    else { sfx('hit', { vol: 1, pitch: 0.6 }); E.shake(4, 0.3); if (E.hitStop) E.hitStop(0.12); out = R.Duel.thumb(F, false, null); if (mine(sc)) sc.stage.cutHim(); else if (sc.stage.pose) sc.stage.pose('he', 'rise'); sc.say('YOU CUT HIM: ' + out.cut + '. HIS NEXT HIT PAYS IT BACK');
      var run = R.Game && R.Game.run; if (run) run.duelCuts = (run.duelCuts || 0) + 1; }
    thumbS = null; sc.view = F; sc.lag.p = F.p.hp; sc.lag.r = F.r.hp; sc.taps = 0;
    yield 1.4;
    return held;
  }
  // You are down. He holds, unless you cut him in this stage: then you get up alone.
  function* thumbHe(sc) {
    var F = sc.F, alone = F.room.cuts.p > 0, T = thumbS = { who: 'p', rise: 0, swing: 0, touched: true, paid: 0, alone: alone }, pay = alone ? 0 : Math.min(F.room.pay, F.r.hp - 1), hp0 = F.p.hp, hr0 = F.r.hp;
    if (!mine(sc) && sc.stage.pose) sc.stage.pose('you', 'down');
    sc.line = null; sfx('guard_break', { vol: 0.7 });
    yield 0.6;
    step(); while (T.rise < 1) { yield 0; T.rise += step() / (alone ? RISE * 1.5 : RISE); T.paid = Math.min(pay, Math.floor(T.rise * (pay + 0.999)));
      sc.view = R.Rule.clone(F); sc.view.p.hp = hp0 + T.paid; sc.view.r.hp = hr0 - T.paid; }
    if (mine(sc) && sc.stage.raised) { thumbS = null; sc.stage.raised(alone); } else if (sc.stage.pose) sc.stage.pose('you', 'rise');
    var out = R.Duel.thumb(F, true, null);
    sc.say(alone ? 'YOU GET UP ALONE' : out.paid ? 'HE PAID ' + out.paid + ' TO GET YOU UP' : 'HE HAS 1 LEFT, AND STILL GETS YOU UP'); if (!alone) sfx('seal');
    thumbS = null; sc.view = F; sc.lag.p = F.p.hp; sc.lag.r = F.r.hp; sc.taps = 0;
    yield 1.4;
  }

  // The small buttons of the duel, over the bottom of the picture while you pick: LET GO, and which of two blows of
  // one kind you throw. And the three boxes of the choosing stage.
  var pickS = null, heLet = false;
  // In the soot and bone stage the small buttons lie under the feet of the two, not over them, and while the hand is away everything else goes to the foot of the page.
  function soot(sc) { return !!(sc.stage && sc.stage.soot); }
  function boxes(sc) {
    var r = sc.rect, y = soot(sc) ? R.Engine.H - 132 - (sc.line && R.Font.wrap(sc.line, R.Engine.W - 8).length > 1 ? 11 : 0) : r.y + r.h - 40, F = sc.F, D = R.Duel, out = {}, h = D.held(F, 'p'), i, dbl = false;
    if (h && !h.spent) for (i = 0; i < F.p.slots.length; i++) if (!F.p.slots[i].spent && !F.p.slots[i].from && F.p.slots[i].k === h.k) dbl = true;
    if (D.canLet(F, 'p')) out.let = { x: 4, y: y, w: 62, h: 14 };
    if (dbl) out.own = { x: 70, y: y, w: 106, h: 14, k: h.k };
    return out;
  }
  function pickBoxes(sc) { var r = sc.rect, ks = pickS ? pickS.ks : [], w = 50, x0 = (r.w - ks.length * (w + 4) + 4) >> 1, out = []; for (var i = 0; i < ks.length; i++) out.push({ k: ks[i], x: x0 + i * (w + 4), y: soot(sc) ? R.Engine.H - 56 : r.y + r.h - 62, w: w, h: 30 }); return out; }
  function inBox(b, x, y) { return b && x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h; }
  function tap(sc, x, y) {
    var F = sc.F, D = R.Duel, b, i;
    if (deedS) { if (!deedS.done) { b = deedBoxes(); for (i = 0; i < 3; i++) if (inBox(b[i], x, y)) { deedS.id = b[i].id; sfx('select'); } return true; } return false; }
    if (pickS) { b = pickBoxes(sc); for (i = 0; i < b.length; i++) if (inBox(b[i], x, y)) { pickS.k = b[i].k; sfx('select'); } return true; }
    if (!sc.picking || sc.choice !== null) return false;
    b = boxes(sc);
    if (inBox(b.let, x, y)) { var h0 = F.p.hp; D.letGo(F, 'p'); sc.view = F; if (mine(sc) && sc.stage.letGo) sc.stage.letGo('p'); sfx('seal', { vol: 0.6 }); sc.lag.p = F.p.hp; sc.say('LET GO: -' + (h0 - F.p.hp) + '. A FRESH HAND'); return true; }
    if (inBox(b.own, x, y)) { D.ownFirst(F, 'p', !F.room.own.p); sc.view = F; sfx('tick'); return true; }
    return false;
  }
  function before(sc, pk, sealed) {
    var F = sc.F, Rule = R.Rule, u = R.Duel.unseal(F, null), st = mine(sc), rs, ps, bl = null; heLet = !!(u && u.let);
    rs = u && u.slot >= 0 ? u.slot : sealed.slot; ps = typeof pk === 'number' ? pk : Rule.slotOf(F, 'p', pk);
    // a blunted blow: what it would have weighed without the held blade (the stage draws the difference)
    if (F.room.blunt && st) { bl = {}; [['p', ps], ['r', rs]].forEach(function (a) { var sl = F[a[0]].slots[a[1]], w, on; if (!sl || sl.from) return; w = Rule.weight(F, a[0], a[1]); if (w !== 1) return; on = F.room.blunt; F.room.blunt = 0; var raw = Rule.weight(F, a[0], a[1]); F.room.blunt = on; if (raw > 1) bl[a[0]] = raw; }); }
    if (st) { st.heLet = heLet; st.blunted = bl; }
    return u && u.slot >= 0 ? { p: pk, r: u.slot } : null;
  }
  // The choosing stage: the one who was hit takes the blow he likes. Returns after F holds the choice.
  function* choosing(sc, res) {
    var F = sc.F, D = R.Duel, p = F.room.picked, s = seen(), st = mine(sc), ks, k, i;
    if (!p || F.over) return;
    ks = D.pickable(F);
    if (ks.length < 2) return;                              // nothing to choose: the plain hand-over
    if (!s.duelChoose) { s.duelChoose = true; sc.cardLines = [p.by === 'r' ? 'HE CHOOSES' : 'YOU CHOOSE', 'THE ONE WHO WAS HIT TAKES THE BLOW HE LIKES FROM THE OTHER HAND: TO THROW IT, OR SO THAT THE OTHER HAS IT NO MORE.', 'NEVER THE LAST OF A KIND.']; sc.cardOpt = { head: true, tap: true }; sc.taps = 0; yield 0.25; yield function () { return sc.taps > 0; }; sc.taps = 0; sc.cardLines = null; }
    sc.line = null; if (p.by === 'r' && ks.length > 1) sc.say('HE CHOOSES ONE OF YOUR BLOWS');      // no caption of the exchange before
    if (st && st.choose) yield* run(sc, st.choose(p.by, ks, p.k), 'duelC' + p.by);      // the one who was hit goes to the other's blades
    if (p.by === 'r') k = D.mindPick(F, 2) || p.k;
    else if (ks.length < 2) k = p.k;
    else {
      pickS = { ks: ks, k: null }; sc.line = null; sc.view = F;
      sc.taps = 0; yield function () { return pickS.k !== null || sc.taps > 0; };      // a key keeps the blow that hit
      k = pickS.k || p.k; pickS = null; D.repick(F, k); sc.taps = 0;
    }
    for (i = 0; i < res.ev.length; i++) if (res.ev[i].t === 'room' && res.ev[i].what === 'yours') res.ev[i].k = k;
    sc.view = F;
    if (st && st.chosen) { sc.say((p.by === 'r' ? (ks.length > 1 ? 'HE CHOOSES YOUR ' : 'HE TAKES YOUR ') : (ks.length > 1 ? 'YOU CHOOSE HIS ' : 'YOU TAKE HIS ')) + NAME[k] + (ks.length > 1 ? ': +' + F.room.lent : ', THE ONLY PAIR')); yield* run(sc, st.chosen(p.by, k), 'duelD' + p.by); res.chosenShown = true; }      // he draws it; st.after must not hand it over again
  }

  function* on(sc, res) {
    var i, e, s = seen(), F = sc.F, st = mine(sc), sec = 0, t, sz;
    heLet = false;
    if (st) {
      sz = st.size || 0;
      yield* run(sc, st.left(), 'duelA' + sz);                 // what the weight did
    }
    yield* choosing(sc, res);
    if (st) {
      sec = st.after(res);                                     // the blade changes hands, the winner settles standing
    }
    for (i = 0; i < res.ev.length; i++) {
      e = res.ev[i]; if (e.t !== 'room') continue;
      if (e.what === 'home') { if (!st) yield* cross(sc, e.k, e.to, true); }
      else if (e.what === 'repaid') { sc.say(e.by === 'r' ? 'HE HAS GIVEN YOUR CUT BACK: ' + e.n : 'YOU HAVE GIVEN HIS CUT BACK: ' + e.n); yield 0.9; }
      else if (e.what === 'yours' && F.over) { /* the fight is over: nobody takes anything */ }
      else if (e.what === 'yours') {
        if (!st) yield* cross(sc, e.k, e.to, false);
        if (res.chosenShown && !F.room.down && sec) { yield* run(sc, sec, 'duelB' + sz); sec = 0; } else {
        sc.say(e.to === 'r' ? 'HE TAKES YOUR ' + NAME[e.k] + ': +' + F.room.lent : 'YOU TAKE HIS ' + NAME[e.k] + ': +' + F.room.lent);
        t = st ? yield* run(sc, sec, 'duelB' + sz) : 0; sec = 0;
        if (t < 0.9) yield 0.9 - t; }
        if (!s.duelYours && !F.over) { s.duelYours = true; sc.cardLines = ['WHAT HITS YOU IS YOURS', 'THE BLOW THAT LANDED IS HELD BY THE ONE IT HIT, 2 HEAVIER. HE THROWS IT ONCE AND IT GOES HOME.', 'UNTIL THEN THE HAND IT CAME FROM IS ONE BLOW SHORT. EACH HOLDS ONE AT A TIME: A NEW ONE SENDS THE OLD ONE HOME.']; sc.cardOpt = { head: true, tap: true }; sc.taps = 0; yield 0.25; yield function () { return sc.taps > 0; }; sc.taps = 0; sc.cardLines = null; }
      }
      else if (e.what === 'fall' && !F.over) {
        if (st) { if (sec) yield* run(sc, sec, 'duelB' + sz); sec = 0; sc.line = null; yield* run(sc, st.fall(e.side), 'duelF' + e.side); }
        if (e.side === 'r') {
          if (!s.duelThumb) { s.duelThumb = true; sc.cardLines = ['HE IS DOWN', 'AT HALF HEALTH EACH OF YOU FALLS, ONCE.', 'HOLD YOUR THUMB ON THE SCREEN AND HE GETS UP. IT COSTS YOU ' + F.room.pay + ' HEALTH, AND HE GETS IT.', 'LIFT IT AND YOUR BLADE COMES DOWN: ' + F.room.cut + '. HIS NEXT HIT GIVES IT BACK, AND HE WILL NOT GET YOU UP. TOUCH AGAIN BEFORE IT LANDS TO TAKE IT BACK.']; sc.cardOpt = { head: true, tap: true }; sc.taps = 0; yield 0.25; yield function () { return sc.taps > 0; }; sc.taps = 0; sc.cardLines = null; sc.held = false; }
          yield* thumbYou(sc);
        } else {
          if (!s.duelDown) { s.duelDown = true; sc.cardLines = ['YOU ARE DOWN', 'AT HALF HEALTH EACH OF YOU FALLS, ONCE.', 'HE GETS YOU UP AND PAYS ' + F.room.pay + ' OF HIS HEALTH FOR IT, UNLESS YOU HAVE CUT HIM.']; sc.cardOpt = { head: true, tap: true }; sc.taps = 0; yield 0.25; yield function () { return sc.taps > 0; }; sc.taps = 0; sc.cardLines = null; }
          yield* thumbHe(sc);
        }
      }
    }
    if (st && sec) yield* run(sc, sec, 'duelB' + sz);
    // the last stage: the first time each holds a blade of the other, both blunted, the picture stops for it
    if (st && st.standoff && F.room.blunt && F.room.choose && !F.over && !F.room.down && !sc.duelStood && R.Duel.held(F, 'p') && R.Duel.held(F, 'r')) { sc.duelStood = true; sc.line = null; yield* run(sc, st.standoff(), 'duelS'); }
    // before the first press where a last blow may be let go, not after it
    if (!s.duelLet && !F.over && !F.room.down && (R.Duel.canLet(F, 'p') || R.Duel.canLet(F, 'r'))) { s.duelLet = true; sc.cardLines = ['LET GO', 'WITH ONE OR TWO BLOWS OF YOUR OWN LEFT YOU MAY DROP THEM FOR A FRESH HAND AND THROW A KIND YOU DID NOT HAVE. IT COSTS ' + R.Duel.LETCOST + ' HEALTH.', 'SO MAY HE.']; sc.cardOpt = { head: true, tap: true }; sc.taps = 0; yield 0.25; yield function () { return sc.taps > 0; }; sc.taps = 0; sc.cardLines = null; }
  }

  // Coming in, once: he is already there.
  function* intro(sc) { var st = mine(sc); if (st && st.enter) { sc.hud = false; yield* run(sc, st.enter(), 'duelI'); sc.hud = true; } }

  // The end of a stage, drawn by the duel's stage (THE ENDINGS there). Won: he honours it, another act each hour, and
  // the light goes on to the next (the last: about 10 s, and he kneels). Lost: he stands watch over you, then his hand.
  // The bars go away for it. Seen once, a tap ends it. The fight 7 frame calls a base fight's outro only in its last
  // stage, so both are also R.Duel.won(sc, over) and R.Duel.lost(sc, over).
  function* ending(sc, which) {
    var st = mine(sc), hud = sc.hud; if (!st || !st[which]) return;
    sc.line = null; sc.hud = false;
    yield* run(sc, st[which](), which === 'won' ? 'duelW' + (sc.def.stage || String(sc.def.id).replace(/\D/g, '')) : 'duelL');
    sc.hud = hud;
  }
  // The last stage: he has knelt by his own choice, and the mask comes off (the unmasking all forms of fight 7 share).
  function* outro(sc, over) {
    yield* ending(sc, 'won');
    if (sc.def.unmask && soot(sc)) { yield* deed(sc); return; }
    if (sc.def.ends !== false || sc.def.unmask) { if (R.Unmask && R.Unmask.play) { var hud = sc.hud; sc.hud = false; yield* R.Unmask.play(sc, sc.def.unmask ? { pose: 'kneel', record: R.Under.record(['G', 'G', 'G', 'G', 'G', 'G']) } : { pose: 'kneel' }); sc.hud = hud; } }
  }
  // The day played alone ends with him on his knees and what you do with him: the three deeds of the look (src/rooms/duel_deeds.js).
  // Inside fight 7 the frame has its own end (the unmasking, then karma).
  var deedS = null, DEEDS = [['break', 'BREAK HIM'], ['letup', 'LET HIM UP'], ['betray', 'BETRAY HIM']];
  function deedBoxes() { var y = R.Engine.H - 44; return DEEDS.map(function (d, i) { return { id: d[0], s: d[1], x: 2 + i * 59, y: y, w: 58, h: 24 }; }); }
  function* deed(sc) {
    var st = mine(sc), room = R.Fort.rooms.duel, hud = sc.hud, t; sc.hud = false;
    yield* run(sc, st.kneel(), 'duelK'); deedS = { id: null }; sc.taps = 0; yield function () { return deedS.id; }; t = room.text[deedS.id]; st.deed(deedS.id); deedS = { id: deedS.id, done: true, s: null };
    yield 0.1; while (st.busy()) yield 0; deedS.s = t.after[0]; sc.taps = 0; yield 1; yield function () { return sc.taps > 0; }; sc.taps = 0; deedS = null; sc.cover = null; sc.hud = hud;
  }
  // in soot and bone: a scrap of torn paper that can be tapped, and a line of words on one dry stroke
  function scrap(g, b, id, dark) { R.Soot.paper(g, b.x, b.y, b.w, b.h, id, { kind: dark ? 3 : 0, deep: 2 }); }
  function words(g, s, x, y, c, id) { var w = Math.min(180, R.Font.width(s) + 27 >> 3 << 3); R.Soot.stroke(g, Math.round(x - w / 2), y - 3, w, 13, 0, 0, id || 3, false, true); R.Font.draw(g, s, x, y, c === undefined ? R.Soot.BONE : c, { align: 'center' }); }
  function drawDeed(g) {
    var D = R.D, E = R.Engine, b, i, l; if (!deedS) return;
    if (deedS.done) { if (deedS.s) { l = R.Font.wrap(deedS.s, E.W - 24); for (i = 0; i < l.length; i++) words(g, l[i], 90, E.H - 21 - (l.length - i) * 11, R.Soot.WHITE, 3 + i); } return; }
    b = deedBoxes(); R.Soot.slab(g, b[0].y - 8, 60, true);
    for (i = 0; i < 3; i++) { scrap(g, b[i], 51 + i); R.Font.draw(g, b[i].s, b[i].x + 29, b[i].y + 9, R.Soot.INK, { align: 'center' }); }
  }
  R.Duel.deeds = function () { return deedS && !deedS.done ? deedBoxes() : null; };      // for tests
  R.Duel.asks = function (sc) { return deedS ? null : pickS ? { pick: pickBoxes(sc) } : thumbS && thumbS.who === 'r' ? { thumb: true } : sc.picking && sc.choice === null ? boxes(sc) : null; };      // what can be touched now, for tests and the seat
  function* lost(sc, over) { yield* ending(sc, 'lost'); }
  R.Duel.won = outro; R.Duel.lost = lost;

  function draw(g, sc) {
    if (deedS) { drawDeed(g); return; }
    var D = R.D, r = sc.rect, E = R.Engine, T = thumbS, cx = r.x + (r.w >> 1), i;
    if (fly) {
      var u = fly.t < 0 ? 0 : fly.t > 1 ? 1 : fly.t, e = u * u * (3 - 2 * u), x = fly.from.x + (fly.to.x - fly.from.x) * e, y = fly.from.y + (fly.to.y - fly.from.y) * e - Math.sin(u * Math.PI) * 30;
      x = Math.round(x / 2) * 2; y = Math.round(y / 2) * 2;                // it moves on the picture's own grid
      D.icon(g, fly.k, x - 8, y - 8, 1, 3); D.icon(g, fly.k, x - 7, y - 7, fly.c, 2);
    }
    if (pickS && soot(sc)) {
      var ps = pickBoxes(sc), Z = R.Soot; Z.slab(g, ps[0].y - 20, 90, true); R.Font.draw(g, 'TAKE WHICH OF HIS BLOWS?', cx, ps[0].y - 12, Z.WHITE, { align: 'center' });
      for (i = 0; i < ps.length; i++) { scrap(g, ps[i], 55 + i); Z.sign(g, ps[i].k, ps[i].x + 18, ps[i].y + 4, 14, Z.INK); R.Font.draw(g, NAME[ps[i].k], ps[i].x + (ps[i].w >> 1), ps[i].y + 20, Z.INK, { align: 'center' }); }
    } else if (pickS) {
      var pb = pickBoxes(sc);
      D.rect(g, 0, pb[0].y - 17, r.w, 13, 1);
      R.Font.draw(g, 'TAKE WHICH OF HIS BLOWS?', cx, pb[0].y - 11, HOT, { align: 'center' });
      for (i = 0; i < pb.length; i++) { D.rect(g, pb[i].x, pb[i].y, pb[i].w, pb[i].h, INK); D.rect(g, pb[i].x + 1, pb[i].y + 1, pb[i].w - 2, pb[i].h - 2, 1); D.icon(g, pb[i].k, pb[i].x + 19, pb[i].y + 4, INK, 2); R.Font.draw(g, NAME[pb[i].k], pb[i].x + (pb[i].w >> 1), pb[i].y + 19, INK, { align: 'center' }); }
    }
    if (sc.picking && !sc.cardLines && sc.choice === null && !T) {
      var bx2 = boxes(sc), F2 = sc.F;
      if (soot(sc)) {
        if (sc.wideK > 0.1) return;      // the hand is still on its way up
        if (bx2.let) { scrap(g, bx2.let, 58, true); R.Font.draw(g, 'LET GO: -' + Math.min(R.Duel.LETCOST, F2.p.hp - 1), bx2.let.x + (bx2.let.w >> 1), bx2.let.y + 4, R.Soot.WHITE, { align: 'center' }); }
        if (bx2.own) { scrap(g, bx2.own, 59, true); R.Font.draw(g, NAME[bx2.own.k] + ': ' + (F2.room.own.p ? 'YOUR OWN' : 'HIS, HELD'), bx2.own.x + (bx2.own.w >> 1), bx2.own.y + 4, R.Soot.WHITE, { align: 'center' }); }
        if (R.Duel.canLet(F2, 'r')) words(g, 'HE CAN TAKE A NEW HAND', cx, r.y + 8, undefined, 4); return;
      }
      if (bx2.let) { D.rect(g, bx2.let.x, bx2.let.y, bx2.let.w, bx2.let.h, HOT); D.rect(g, bx2.let.x + 1, bx2.let.y + 1, bx2.let.w - 2, bx2.let.h - 2, 1); R.Font.draw(g, 'LET GO: -' + Math.min(R.Duel.LETCOST, F2.p.hp - 1), bx2.let.x + (bx2.let.w >> 1), bx2.let.y + 4, HOT, { align: 'center' }); }
      if (bx2.own) { D.rect(g, bx2.own.x, bx2.own.y, bx2.own.w, bx2.own.h, INK); D.rect(g, bx2.own.x + 1, bx2.own.y + 1, bx2.own.w - 2, bx2.own.h - 2, 1); R.Font.draw(g, NAME[bx2.own.k] + ': ' + (F2.room.own.p ? 'YOUR OWN' : 'HIS, HELD'), bx2.own.x + (bx2.own.w >> 1), bx2.own.y + 4, F2.room.own.p ? INK : HOT, { align: 'center' }); }
      if (R.Duel.canLet(F2, 'r')) { var hx = bx2.let && !soot(sc) ? 122 : cx, hy = soot(sc) ? r.y + 6 : r.y + r.h - 50; if (soot(sc)) D.rect(g, hx - 64, hy - 3, 128, 11, 1); R.Font.draw(g, 'HE CAN TAKE A NEW HAND', hx, hy, INK, { align: 'center' }); }
    }
    if (T && soot(sc)) {
      var ty = E.H - 46, S2 = R.Soot, a = T.who === 'r' && !T.touched, q = Math.round(116 * Math.min(1, T.rise));
      S2.slab(g, ty - 4, a ? 34 : 24, true); D.rect(g, cx - 58, ty + 1, 116, 3, S2.DEEP); for (i = 0; i < 6; i++) if (q > 0) D.rect(g, cx - 58, ty + i, Math.max(1, q - Math.floor(R.Grit.h(i, S2.beat(), 33) * 3)), 1, T.alone ? S2.GREY : S2.BONE);
      R.Font.draw(g, T.who !== 'r' ? (T.alone ? 'HE TURNS AWAY AND WAITS' : 'HE HOLDS. HE PAYS FOR YOU') : !T.touched ? 'HOLD: HE GETS UP. TAP: CUT HIM' : sc.held ? 'HE IS GETTING UP' : 'LIFTED: THE BLADE COMES DOWN', cx, ty + 10, S2.WHITE, { align: 'center' });
      if (a) R.Font.draw(g, 'HE WAITS AS LONG AS YOU LIKE', cx, ty + 20, S2.GREY, { align: 'center' });
    } else if (T) {
      var y0 = soot(sc) ? E.H - 50 : r.y + r.h - 34; if (soot(sc)) D.rect(g, 0, y0 - 4, r.w, T.who === 'r' && !T.touched ? 33 : 23, 1);
      D.rect(g, cx - 51, y0, 102, 7, INK); D.rect(g, cx - 50, y0 + 1, 100, 5, 1);
      D.rect(g, cx - 50, y0 + 1, Math.round(100 * Math.min(1, T.rise)), 5, T.alone ? 7 : INK);
      if (T.who === 'r') {
        // your blade above him: it comes down while the thumb is off
        var by = r.y + 20 + Math.round(T.swing * (r.h * 0.45)), bx = r.x + r.w - 52;
        if (!mine(sc) && T.touched && T.swing > 0) { D.rect(g, bx, by - 26, 2, 26, HOT); D.rect(g, bx - 3, by - 28, 8, 2, HOT); }
        R.Font.draw(g, !T.touched ? 'HOLD: HE GETS UP. TAP: CUT HIM' : sc.held ? 'HE IS GETTING UP' : 'LIFTED: THE BLADE COMES DOWN', cx, y0 + 11, T.touched && !sc.held ? HOT : INK, { align: 'center' });
        if (!T.touched) R.Font.draw(g, 'HE WAITS AS LONG AS YOU LIKE', cx, y0 + 21, 7, { align: 'center' });
      } else R.Font.draw(g, T.alone ? 'HE TURNS AWAY AND WAITS' : 'HE HOLDS. HE PAYS FOR YOU', cx, y0 + 11, INK, { align: 'center' });
    }
  }

  // The plain place, used when a step is opened alone: a cold morning field and one sword as tall as the sky
  // planted behind both (the arena the places of fight 7 draw in full).
  var PLACE = {
    bg: [9, 27, 25], accent: 22, floor: 0.8,
    back: function (g, x, y, W, H) {
      var D = R.D, fy = y + Math.round(H * 0.8), cx = x + (W >> 1);
      D.rect(g, cx - 4, y, 8, fy - y, 26); D.rect(g, cx - 1, y, 2, fy - y, 9);          // the blade
      D.rect(g, cx - 22, y + Math.round(H * 0.22), 44, 4, 22);                          // its guard, the only gold
      D.poly(g, [cx - 9, fy, cx, fy - 7, cx + 9, fy], 26);
    }
  };

  R.Duel.picking = function (sc) { return pickS ? pickBoxes(sc) : null; };      // for tests: the boxes of the choosing
  R.Duel.buttons = function (sc) { return sc.picking && !sc.cardLines ? boxes(sc) : {}; };
  function over(g, sc) {
    var F = sc.F, b = F.room && F.room.ban && F.room.ban.p, i, x; if (!b || !sc.picking || sc.cardLines) return;
    for (i = 0; i < 3; i++) if (b.indexOf('SGF'[i]) >= 0) { x = [2, 61, 121][i]; R.D.rect(g, x + 1, sc.handY + 1, i === 1 ? 56 : 55, sc.handH - 2, 1); R.Font.draw(g, 'YOU LET', x + 29, sc.handY + 30, 7, { align: 'center' }); R.Font.draw(g, 'IT GO', x + 29, sc.handY + 41, 7, { align: 'center' }); }
  }
  R.Duel.thumbing = function () { return thumbS ? thumbS.who : null; };      // for tests: who is down and being decided on
  // The scene has made its stage; the duel puts its own in its place. Every step is another hour of the morning.
  function enterAs(n, i) { return function (sc) { sc.duelStood = false; deedS = null; if (R.DuelSoot && R.DuelSoot.ready() && !R.DuelSoot.off) { sc.stage = R.DuelSoot.stage(sc, i); sc.stage.thumb = function () { return thumbS; }; return; } if (!R.DuelStage || !R.Beats || !R.Beats.body) return; sc.stage = R.DuelStage.stage({ W: sc.rect.w, H: sc.rect.h, sc: sc, step: n }); sc.stage.thumb = function () { return thumbS; }; }; }
  R.Bus.on('exchange', function (e) { var sc = R.Scenes && R.Scenes.fight, st = sc && sc.stage && sc.stage.after ? sc.stage : null; if (st && e.form === 'duel') st.res = e.res; });
  var i, def;
  // Played alone, the four stages follow one another: won goes on, lost begins the stage again. No book in a fair duel.
  function doneAt(n) { return function (over) {
    var E = R.Engine, last = n >= R.Duel.STEPS.length, won = over.winner === 'p';
    if (won && last) { E.go('title', null, 0.4); return; }
    E.go('fight', { fight: 'duel' + (won ? n + 1 : n) + 'p' }, 0.4);
  }; }
  for (i = 1; i <= R.Duel.STEPS.length; i++) {
    def = R.Duel.STEPS[i - 1];
    // 'duel3': what fight 7 borrows (its arena is the place). 'duel3p': the same step alone, in the plain place.
    R.Fights.add({ id: 'duel' + i, name: 'THE DUEL', sentence: 'duel', form: 'duel', cfg: { letGo: false }, hpR: def.hpR, sloppy: 0, depth: 3, room: def.room, music: 'duel', fallbackMusic: 'boss', on: on, draw: draw, over: over, tap: tap, before: before, choose: R.Duel.choose, outro: outro, lost: lost, enter: enterAs(def.look || i, i), intro: i === 1 ? intro : null });
    R.Fights.add({ id: 'duel' + i + 'p', name: 'THE DUEL', sentence: 'duel', form: 'duel', cfg: { letGo: false }, hpR: def.hpR, sloppy: 0, depth: 3, room: def.room, music: 'duel', fallbackMusic: 'boss', on: on, draw: draw, over: over, tap: tap, before: before, choose: R.Duel.choose, outro: outro, lost: lost, place: PLACE, book: false, ends: false, unmask: i === R.Duel.STEPS.length, done: doneAt(i), enter: enterAs(def.look || i, i), intro: i === 1 ? intro : null });
  }
})(globalThis.RIVAL = globalThis.RIVAL || {});
