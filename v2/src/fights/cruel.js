// SHOW ME MY RIVAL 2.0 - the Cruel on the screen. Rule: cruel.rule.js ("He can carry that"). The body: art/under.js.
// A black place with small white doors far off. What was under the mask stands twice your height, built from the
// run's record. Your Rival is a mask and a red cape with nobody in them: on a turn he still has he hangs on its
// arm and holds one kind of blow back (the kind is shown beside him); on a dark turn he lies on the ground.
// Played, not watched:
//   the unmasking (once in full, then short): each of its six joints stands up on your tap, in the order of your six endings;
//   the offer: its blow hangs over you. Tap: you take the wound. Hold: he takes it, and that turn of his goes dark.
// Alone for tests and films: ?fight=cruel   In fight 7 its stages borrow this fight (R.Seven.form 'cruel', field fight).
(function (R) {
  'use strict';
  var STEP = 1 / 12, HOLD = 0.9, WORD = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' }, END = { S: 'KILLED', G: 'SPARED', F: 'BETRAYED' }, ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];
  var YOU = { body: 11, inner: 12, blade: 23, dark: 1 }, WIND = { S: 'windS', G: 'windG', F: 'windF' }, HIT = { S: 'hitS', G: 'hitG', F: 'hitF' };
  var DOORS = [[14, 0.52, 3], [41, 0.5, 2], [66, 0.53, 2], [97, 0.5, 3], [126, 0.52, 2], [158, 0.51, 3]];
  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* silent */ } }
  function mine(sc) { return !!(sc && sc.F && sc.F.sentence === 'cruel'); }
  function recordOf() { return R.Under.record(R.Unmask.endings()); }

  // The mask and the cape, nobody in them. (x, y) is where the mask is; the cape hangs from it toward (tx, ty).
  function rival(g, x, y, tx, ty, t, flat) {
    var D = R.D, w = Math.sin(Math.floor(t / STEP) * STEP * 3) * 2, red = flat || 18, dx = tx - x, dy = ty - y;
    D.poly(g, [x - 2, y + 2, x + 5, y + 3, x + dx * 0.5 + 6 + w, y + dy * 0.5 + 3, tx + 7 + w, ty, tx - 6 - w, ty, x + dx * 0.5 - 5, y + dy * 0.5], red);
    D.poly(g, [x - 4, y - 5, x + 2, y - 5, x + 2, y + 2, x - 1, y + 6, x - 4, y + 2], flat || 10);
    if (!flat) D.rect(g, x - 3, y - 2, 2, 1, 1);
  }

  // The stage: the interface of R.Stage0.stage, with the thing in the Rival's place.
  function stage(o, rec) {
    var W = o.W, H = o.H, t = 0, floorY = Math.round(H * 0.84);
    var you = { who: 'p', pose: 'idle', x: 40, home: 40, cols: YOU, flash: 0 };
    var he = { pose: 'idle', x: W - 54, home: W - 54, flash: 0, lag: 0, up: 7 };
    var seq = null, seqT = 0, shake = 0, num = null, riv = { mode: 'cling', k: null, flash: 0 }, hang = null;
    var st = { W: W, H: H, you: you, he: he, floorY: floorY, far: 1, t: 0, riv: riv };
    function key(tm, fn) { seq.push({ t: tm, fn: fn, done: false }); }
    function play(x) {
      var w = Math.max(1, x.weight || 1), heavy = Math.min(1, (w - 1) / 10), wind = 0.34 + heavy * 0.5, hold = 0.16 + heavy * 0.3;
      var yw = x.won === 'you', hw = x.won === 'he', mid = W / 2, cues = [], tHit = wind + 0.09, tEnd = tHit + hold + 0.46;
      seq = []; seqT = 0;
      key(0, function () { you.pose = WIND[x.you]; he.pose = WIND[x.he]; you.x = you.home - (yw ? 4 : 1); he.x = he.home + (hw ? 5 : 2); });
      key(wind, function () { you.pose = HIT[x.you]; he.pose = HIT[x.he]; you.x = mid - 26; he.x = mid + 22; he.lag = 8; });
      key(tHit, function () {
        if (yw) { he.pose = 'recoil'; he.flash = 0.09; he.x = mid + 28 + heavy * 8; he.lag = -8; shake = 2 + heavy * 5; }
        else if (hw) { you.pose = 'recoil'; you.flash = x.hangs ? 0 : 0.09; you.x = mid - 30 - heavy * 10; shake = 2 + heavy * 5; }
        else { shake = 2; }
        if (x.shown) num = { n: x.shown, x: yw ? he.x - 6 : you.x, y: floorY - (yw ? 96 : 62), t: 0.9, c: yw ? 23 : 19 };
      });
      key(tHit + hold, function () { if (yw) he.pose = 'stagger'; else if (hw) you.pose = 'stagger'; });
      key(tEnd - 0.12, function () { you.pose = 'ready'; he.pose = 'ready'; you.x = you.home; he.x = he.home; });
      key(tEnd, function () { you.pose = 'idle'; he.pose = 'idle'; seq = null; });
      cues.push({ t: 0, name: 'windup' }, { t: tHit, name: 'hit' }, { t: tEnd - 0.12, name: 'land' });
      return { sec: tEnd, cues: cues };
    }
    function update(dt) {
      t += dt; st.t = t;
      if (shake > 0) shake = Math.max(0, shake - dt * 22);
      if (you.flash > 0) you.flash -= dt; if (he.flash > 0) he.flash -= dt; if (riv.flash > 0) riv.flash -= dt;
      he.lag *= Math.max(0, 1 - dt * 5);
      if (num) { num.t -= dt; if (num.t <= 0) num = null; }
      if (!seq) return;
      seqT += dt;
      for (var i = 0; seq && i < seq.length; i++) if (!seq[i].done && seqT >= seq[i].t) { seq[i].done = true; seq[i].fn(); }
    }
    function draw(g, x, y) {
      var D = R.D, sx = shake > 0 ? Math.round((Math.floor(t / 0.04) % 2 ? 1 : -1) * shake) : 0, ts = Math.floor(t / STEP) * STEP, i;
      g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip();
      D.rect(g, x, y, W, H, 1);
      for (i = 0; i < DOORS.length; i++) D.rect(g, x + sx + DOORS[i][0], y + Math.round(H * DOORS[i][1]), DOORS[i][2], DOORS[i][2] * 2 + 1, i === 3 ? 10 : 7);   // small white doors, far off
      D.rect(g, x, y + floorY, W, 1, 4); D.rect(g, x, y + floorY + 1, W, H - floorY - 1, 2);
      var yo = R.Fig.draw(g, { who: 'p', pose: you.pose, x: x + sx + you.x, y: y + floorY, s: 1, t: ts, cols: you.cols, flat: you.flash > 0 ? 23 : 0 });
      var it = R.Under.draw(g, rec, { x: x + sx + he.x, y: y + floorY, flip: true, t: t, pose: he.pose, lag: -he.lag, up: he.up,
        to: { x: yo.chest.x + 2, y: hang ? yo.head.y - 16 : yo.chest.y }, flat: he.flash > 0 ? 23 : 0 });
      // the Rival, a mask and a cape
      if (riv.mode === 'none') { /* not there */ }
      else if (riv.mode === 'dark') rival(g, x + W - 15, y + floorY - 3, x + W - 4, y + floorY, 0, 0);
      else if (riv.mode === 'front') rival(g, yo.head.x + 12, yo.head.y - 12, yo.head.x + 13, yo.head.y + 16, t, riv.flash > 0 ? 23 : 0);
      else if (riv.mode === 'hold' && !seq) {
        rival(g, it.hand.x + 3, it.hand.y - 7, it.hand.x + 16, Math.min(y + floorY, it.hand.y + 14), t, 0);
        if (riv.k) { D.icon(g, riv.k, it.hand.x - 2, it.hand.y - 24, 18); D.line(g, it.hand.x - 4, it.hand.y - 16, it.hand.x + 7, it.hand.y - 26, 18, 2); }
      } else rival(g, it.chest.x + 6, it.chest.y + 4, it.chest.x + 14, it.chest.y + 30, t, 0);
      if (hang) {                                                     // the wound that waits
        R.Font.draw(g, String(hang.n), yo.head.x + 2, yo.head.y - 44, 19, { align: 'center', scale: 3 });
      }
      if (num) R.Font.draw(g, String(num.n), x + Math.round(num.x), y + Math.round(num.y - (0.9 - num.t) * 14), num.c, { align: 'center', scale: 3 });
      g.restore();
      st.youAt = yo; st.itAt = it;
    }
    return {
      st: st, play: play, update: update, draw: draw,
      idle: function () { seq = null; you.pose = 'idle'; he.pose = 'idle'; you.x = you.home; he.x = he.home; },
      skip: function () { if (seq) { for (var i = 0; i < seq.length; i++) if (!seq[i].done) { seq[i].done = true; seq[i].fn(); } } },
      pose: function (who, name) { (who === 'r' || who === 'he' ? he : you).pose = name; },
      setHand: function () {}, setFar: function () {},
      busy: function () { return !!seq; },
      rival: function (mode, k) { riv.mode = mode; riv.k = k || null; },
      hang: function (n) { hang = n ? { n: n } : null; },
      flashRival: function () { riv.flash = 0.12; }, shake: function (n) { shake = n; }
    };
  }

  // what the Rival does on the turn that comes: holds a kind back, only hangs on, or lies dark
  function setRival(sc) {
    var F = sc.F, pin = R.Cruel.pinOf(F), on = F.room.turns[F.r.thrown % 6];
    if (sc.stage.rival) sc.stage.rival(!on ? 'dark' : pin ? 'hold' : 'cling', pin);
    return !on ? 'THIS TURN IS DARK. NOBODY HOLDS IT' : pin ? 'HE HOLDS BACK ITS ' + WORD[pin] : 'HE CANNOT HOLD IT THIS TURN';
  }

  // The offer. Returns after R.Cruel.answer.
  function* offer(sc, res) {
    var E = R.Engine, F = sc.F, o = res.offer, seen = R.Save.data.seen, S = { hold: 0, fresh: false, t: 0 }, give = null;
    sc.stage.pose('he', HIT[o.k] || 'hitS'); sc.stage.pose('you', 'stagger'); sc.stage.hang(o.dmg); sc.stage.rival('front');
    sfx('seal', { pitch: 0.6 }); sc.line = null;
    if (!seen.cruelOffer) {
      seen.cruelOffer = true; yield 0.5;
      sc.cardLines = ['HE CAN CARRY THAT', 'ITS BLOW LANDED ON A TURN HE HELD IT. THE WOUND WAITS.', 'TAP AND YOU TAKE IT. HOLD AND HE TAKES IT WHOLE: THEN THAT TURN OF HIS IS DARK UNTIL THIS FIGHT IS OVER.'];
      sc.cardOpt = { head: true, tap: true }; yield 0.25; sc.taps = 0; yield function () { return sc.taps > 0; }; sc.taps = 0; sc.cardLines = null;
    }
    sc.cover = function (g) {
      var D = R.D, r = sc.rect, y = r.y + 20;
      R.Font.draw(g, 'HE CAN CARRY THAT', E.W >> 1, y, 10, { align: 'center' });
      R.Font.draw(g, o.lethal ? 'THIS ONE ENDS YOU' : 'IT IS ' + o.dmg, E.W >> 1, y + 11, 19, { align: 'center' });
      R.Font.draw(g, 'TAP: IT IS MINE', E.W >> 1, r.y + r.h - 32, 10, { align: 'center' });
      R.Font.draw(g, 'HOLD: GIVE IT TO HIM', E.W >> 1, r.y + r.h - 21, 18, { align: 'center' });
      D.rect(g, 40, r.y + r.h - 11, 100, 3, 3); D.rect(g, 40, r.y + r.h - 11, Math.round(100 * Math.min(1, S.hold / HOLD)), 3, 18);
    };
    sc.taps = 0;
    while (give === null) {
      yield 0; S.t += 1 / 60;
      if (sc.held) { if (S.fresh) { S.hold += 1 / 60; if (S.hold >= HOLD) give = true; } }
      else { if (S.fresh && S.t > 0.25 && sc.taps > 0) give = false; S.fresh = true; S.hold = 0; sc.taps = 0; }
    }
    sc.cover = null; sc.taps = 0; sc.stage.hang(0);
    var a = R.Cruel.answer(F, give);
    try { R.Bus.emit('cruel.answer', { gave: give, dmg: a.dmg, turn: a.turn, left: a.left, lethal: o.lethal }); } catch (e) { /* nobody listens */ }
    if (give) {
      sc.stage.flashRival(); sc.stage.shake(4); sfx('guard_break', { vol: 1, pitch: 0.7 - (6 - a.left) * 0.06 }); sfx('hit', { vol: 0.9, pitch: 0.5 }); E.hitStop(0.12); if (E.buzz) E.buzz([40]);
      sc.say('HE CARRIED ' + a.dmg + '. HIS TURN ' + ROMAN[a.turn] + ' IS DARK'); yield 0.5;
      sc.stage.rival('dark'); sc.stage.pose('you', 'ready'); sc.stage.pose('he', 'ready'); yield 1.1;
    } else {
      sc.stage.pose('you', a.over ? 'down' : 'recoil'); sc.stage.shake(3 + Math.min(4, a.dmg / 3)); sfx('hit', { vol: 1.1, pitch: 0.7 }); if (a.dmg >= 9) sfx('deathblow', { vol: 0.8 }); E.hitStop(0.1); if (E.buzz) E.buzz([60]);
      sc.view = F; sc.say('YOU TOOK IT: ' + a.dmg); yield 0.9;
      if (!a.over) { sc.stage.pose('you', 'ready'); sc.stage.pose('he', 'ready'); }
    }
    sc.stage.idle && !F.over && sc.stage.idle();
  }

  // The unmasking is the shared one (R.Unmask). The Cruel's own last beat: it throws your first blow and the empty
  // cape catches the arm.
  function* unmask(sc) {
    var E = R.Engine;
    sc.stage.rival('none');
    yield* R.Unmask.play(sc, { record: sc.rec, x: sc.stage.st.he.home, youX: sc.stage.st.you.home, after: function* (s2, U) {
      U.pose = WIND[U.rec.open]; yield 0.45; U.pose = HIT[U.rec.open]; sfx('whoosh_s', { pitch: 0.6 }); yield 0.12;
      U.draw = function (g, V) { rival(g, s2.rect.x + V.youX + 22, s2.rect.y + V.floorY - 40, s2.rect.x + V.youX + 30, s2.rect.y + V.floorY - 14, V.t, 0); };
      sfx('clang', { vol: 1 }); E.hitStop(0.1); E.shake(3, 0.2); yield U.quick ? 0.4 : 1.0;
    } });
    sc.stage.idle();
  }

  // his six turns, top left of the place: red while he has it, hollow when dark, a line under the one that comes
  function turns(g, sc) {
    var D = R.D, F = sc.view && sc.view.room && sc.view.room.turns ? sc.view : sc.F, t = F.room.turns, now = F.r.thrown % 6, x = 5, y = sc.rect.y + 4, i;
    for (i = 0; i < 6; i++) {
      var px = x + i * 8;
      if (t[i]) D.poly(g, [px, y, px + 5, y, px + 5, y + 5, px + 3, y + 8, px, y + 5], 18); else { D.rect(g, px, y, 5, 1, 5); D.rect(g, px, y, 1, 6, 5); D.rect(g, px + 4, y, 1, 6, 5); D.rect(g, px + 1, y + 6, 3, 1, 5); }
      if (i === now && sc.picking) D.rect(g, px, y + 10, 5, 1, 10);
    }
  }

  R.Fights.add({
    id: 'cruel', name: 'THE CRUEL', form: 'cruel', sentence: 'cruel', row: 7, hpR: 14, sloppy: 0, depth: 3, music: 'boss', bookY: 16,
    room: { heavy: 4, bare: 3 },
    place: { bg: [1, 1, 2], accent: 18 },
    enter: function (sc) {
      if (!mine(sc)) return;
      sc.rec = recordOf();
      sc.stage = stage({ W: sc.rect.w, H: sc.rect.h }, sc.rec);
      sc.line = setRival(sc);
    },
    intro: function* (sc) { if (mine(sc)) { yield* unmask(sc); sc.line = setRival(sc); } },
    update: function (sc) { if (mine(sc) && sc.picking && !sc.F.room.open) sc.F.room.ask = 1; },      // the real exchange waits for the player's answer
    on: function* (sc, res) {
      if (!mine(sc)) return;
      if (res.offer && sc.F.room.open) yield* offer(sc, res);
      if (!sc.F.over) { var l = setRival(sc); if (!sc.line || res.offer) sc.say(l); else { yield 0.5; sc.say(l); } }
    },
    draw: function (g, sc) { if (mine(sc) && sc.hud) turns(g, sc); },
    lost: function* (sc) { if (!mine(sc)) return; sc.stage.rival('dark'); sc.stage.pose('he', 'hitS'); sc.say('NOBODY HELD IT'); yield 1.4; }
  });
  R.CruelScreen = { stage: stage, rival: rival };
})(globalThis.RIVAL = globalThis.RIVAL || {});
