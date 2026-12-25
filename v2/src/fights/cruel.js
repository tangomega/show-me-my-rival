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
  function tk() { var n = R.Engine.time || 0, d = n - (tk.last === undefined ? n : tk.last); tk.last = n; return d > 0.1 || d <= 0 ? 1 / 60 : d; }      // seconds since the frame before, on any screen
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
  // Which looks a stage has. A Cruel fight has three or four stages of its own: the last is always look 5 (it no longer
  // fits), the first turns from 1 into 2 at half its health, and what lies between is 3 and 4, in one stage or in two.
  function looksOf(step, last, own) { return last ? [5] : step <= 1 ? [1, 2] : own <= 3 ? [3, 4] : step === 2 ? [3] : [4]; }
  function ownStages() { var run = R.Game && R.Game.run, p = run && run.seven && R.Seven && R.Seven.of && R.Seven.of(run.seven.endings); return p ? p.stages.filter(function (s) { return s.kind !== 'slip'; }) : []; }
  function* quicken(gen, k) { for (var r = gen.next(); !r.done; r = gen.next()) yield typeof r.value === 'number' ? r.value * k : r.value; }

  function stage(o, rec, step, li) {
    var W = o.W, H = o.H, t = 0, floorY = Math.round(H * 0.84), big = 1 + 0.07 * ((step || 1) - 1), doors = Math.max(1, DOORS.length - ((step || 1) - 1)), grow = ((step || 1) - 1) * 3;      // each stage it stands closer, and a door has gone out
    var you = { who: 'p', pose: 'idle', x: 40, home: 40, cols: YOU, flash: 0 };
    var he = { pose: 'idle', x: W - 54, home: W - 54, flash: 0, lag: 0, up: 7, fx: {} }, look = (R.CruelLooks && R.CruelLooks[li || step || 1]) || {};
    var seq = null, seqT = 0, shake = 0, num = null, riv = { mode: 'cling', k: null, flash: 0 }, hang = null;
    var st = { W: W, H: H, you: you, he: he, floorY: floorY, far: 1, t: 0, riv: riv, step: step || 1, rec: rec, big: big, busy: false };
    function mv(phase, x) { if (look.move) look.move(st, phase, x); }      // a look may change where and how it moves (he.x, he.pose, he.fx)
    function key(tm, fn) { seq.push({ t: tm, fn: fn, done: false }); }
    function play(x) {
      var w = Math.max(1, x.weight || 1), heavy = Math.min(1, (w - 1) / 10), wind = 0.34 + heavy * 0.5, hold = 0.16 + heavy * 0.3;
      var yw = x.won === 'you', hw = x.won === 'he', mid = W / 2, cues = [], tHit = wind + 0.09, tEnd = tHit + hold + 0.46;
      seq = []; seqT = 0;
      key(0, function () { you.pose = WIND[x.you]; he.pose = WIND[x.he]; you.x = you.home - (yw ? 4 : 1); he.x = he.home + (hw ? 5 : 2); st.busy = true; mv('wind', x); });
      key(wind, function () { you.pose = HIT[x.you]; he.pose = HIT[x.he]; you.x = mid - 26; he.x = mid + 22; he.lag = 8; mv('strike', x); });
      key(tHit, function () {
        if (yw) { he.pose = 'recoil'; he.flash = 0.09; he.x = mid + 28 + heavy * 8; he.lag = -8; shake = 2 + heavy * 5; }
        else if (hw) { you.pose = 'recoil'; you.flash = x.hangs ? 0 : 0.09; you.x = mid - 30 - heavy * 10; shake = 2 + heavy * 5; }
        else { shake = 2; }
        mv('hit', x);
        if (x.shown) num = { n: x.shown, x: yw ? he.x - 6 : you.x, y: floorY - (yw ? 96 : 62), t: 0.9, c: yw ? 23 : 19 };
      });
      key(tHit + hold, function () { if (yw) he.pose = 'stagger'; else if (hw) you.pose = 'stagger'; mv('after', x); });
      key(tEnd - 0.12, function () { you.pose = 'ready'; he.pose = 'ready'; you.x = you.home; he.x = he.home; mv('home', x); });
      key(tEnd, function () { you.pose = 'idle'; he.pose = 'idle'; seq = null; st.busy = false; mv('rest', x); });
      cues.push({ t: 0, name: 'windup' }, { t: tHit, name: 'hit' }, { t: tEnd - 0.12, name: 'land' });
      return { sec: tEnd, cues: cues };
    }
    function update(dt) {
      t += dt; st.t = t;
      if (shake > 0) shake = Math.max(0, shake - dt * 22);
      if (you.flash > 0) you.flash -= dt; if (he.flash > 0) he.flash -= dt; if (riv.flash > 0) riv.flash -= dt;
      he.lag *= Math.max(0, 1 - dt * 5);
      if (num) { num.t -= dt; if (num.t <= 0) num = null; }
      if (look.update) look.update(st, dt);
      if (!seq) return;
      seqT += dt;
      for (var i = 0; seq && i < seq.length; i++) if (!seq[i].done && seqT >= seq[i].t) { seq[i].done = true; seq[i].fn(); }
    }
    function draw(g, x, y) {
      var D = R.D, sx = shake > 0 ? Math.round((Math.floor(t / 0.04) % 2 ? 1 : -1) * shake) : 0, ts = Math.floor(t / STEP) * STEP, i;
      g.save(); g.beginPath(); g.rect(x, y, W, H); g.clip();
      D.rect(g, x, y, W, H, 1);
      if (look.back) look.back(g, x + sx, y, W, H, t, st);            // a look may draw its own dark
      else for (i = 0; i < doors; i++) D.rect(g, x + sx + DOORS[i][0], y + Math.round(H * DOORS[i][1]) - grow, DOORS[i][2] + grow, (DOORS[i][2] + grow) * 2 + 1, i === Math.min(3, doors - 1) ? 10 : 7);   // small white doors, far off
      if (!look.noFloor) { D.rect(g, x, y + floorY, W, 1, 4); D.rect(g, x, y + floorY + 1, W, H - floorY - 1, 2); }
      var yo = R.Fig.draw(g, { who: 'p', pose: you.pose, x: x + sx + you.x, y: y + floorY, s: 1, t: ts, cols: you.cols, flat: you.flash > 0 ? 23 : 0 });
      var it = { x: x + sx + he.x, y: y + floorY, flip: true, t: t, pose: he.pose, lag: -he.lag, up: he.up, s: big,
        to: { x: yo.chest.x + 2, y: hang ? yo.head.y - 16 : yo.chest.y }, flat: he.flash > 0 ? 23 : 0 };
      st.youAt = yo;
      if (!look.body || look.body(g, it, st, t) !== false) R.Under.draw(g, rec, it);      // a look may change the options, or draw it itself and return false
      if (!it.hand) { it.hand = { x: it.x - 20, y: it.y - 40 }; it.chest = { x: it.x, y: it.y - 60 }; it.head = { x: it.x, y: it.y - 90 }; }
      if (look.front) look.front(g, x + sx, y, W, H, t, st, it);
      // the Rival, a mask and a cape
      if (riv.mode === 'none') { /* not there */ }
      else if (riv.mode === 'dark') rival(g, x + W - 15, y + floorY - 3, x + W - 4, y + floorY, 0, 0);
      else if (riv.mode === 'front') rival(g, yo.head.x + 12, yo.head.y - 12, yo.head.x + 13, yo.head.y + 16, t, riv.flash > 0 ? 23 : 0);
      else if (riv.mode === 'hold' && !seq) {
        rival(g, it.hand.x + 3, it.hand.y - 7, it.hand.x + 16, Math.min(y + floorY, it.hand.y + 14), t, 0);
        if (riv.k) { D.icon(g, riv.k, it.hand.x - 2, it.hand.y - 24, 18); D.line(g, it.hand.x - 4, it.hand.y - 16, it.hand.x + 7, it.hand.y - 26, 18, 2); }
      } else rival(g, Math.min(x + W - 16, it.chest.x + 15), it.chest.y + 2, Math.min(x + W - 6, it.chest.x + 25), it.chest.y + 28, t, 0);      // on its back, never before its chest: there it reads as a wound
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
      setLook: function (l) { look = l || {}; he.fx = {}; },
      flashRival: function () { riv.flash = 0.12; }, shake: function (n) { shake = n; }
    };
  }

  // His last stage: would this side's next blow of the kind it landed last end it, on the turn that comes?
  function ends(F, side) {
    var k = F.room.row && F.room.row[side]; if (!k || R.Rule.legal(F, side).indexOf(k) < 0) return null;
    return R.Rule.weight(F, side, R.Rule.slotOf(F, side, k)) + F.pot >= 3 ? k : null;
  }
  // The threat, said loudly: the kind each has landed last, and what the same again would do. It beats while it is live.
  function rows(g, sc) {
    var D = R.D, F = sc.F, q = F.room && F.room.row, r = sc.rect, on = Math.floor(R.Engine.time * 3) % 2;
    if (!q || F.over || !sc.picking) return;
    function tag(k, right, t, c) {
      var x = right ? r.x + r.w - 14 : r.x + 4, y = right ? r.y + 3 : r.y + sc.stage.st.floorY + 3, w = t.length * 5;
      D.rect(g, right ? x - w - 4 : x - 2, y - 2, w + 18, 14, 1); D.icon(g, k, x, y, c); R.Font.draw(g, t, right ? x - 3 : x + 13, y + 2, c, { align: right ? 'right' : 'left' });
    }
    if (q.r) { var e = ends(F, 'r'); tag(q.r, true, e ? 'AGAIN: YOU FALL' : R.Cruel.pinOf(F) === q.r ? 'HELD BACK' : 'NOT THIS TURN', e ? (on ? 19 : 10) : 7); }
    if (q.p) { var m = ends(F, 'p'); tag(q.p, false, m ? 'AGAIN: IT FALLS' : 'NOT THIS TURN', m ? (on ? 23 : 10) : 7); }
  }

  // what the Rival does on the turn that comes: holds a kind back, only hangs on, or lies dark
  function setRival(sc) {
    var F = sc.F, pin = R.Cruel.pinOf(F), on = F.room.turns[F.r.thrown % 6];
    if (sc.stage.rival) sc.stage.rival(!on ? 'dark' : pin ? 'hold' : 'cling', pin);
    try { R.Audio.sour((6 - R.Cruel.left(F)) * 1.5 + (on ? 0 : 1)); } catch (e) { /* no music is not a fault */ }      // the room sinks with every turn he has lost
    var live = 0, i; for (i = 0; i < F.p.slots.length; i++) if (!F.p.slots[i].spent) live++;
    if (F.room.row) sc.stage.st.threat = !!ends(F, 'r');              // its head hangs in over you for as long as its next blow could end you
    if (ends(F, 'r')) return 'ITS NEXT ' + WORD[F.room.row.r] + ' ENDS YOU';
    if (live === 1) return 'YOUR LAST BLOW MUST BE THROWN';          // where any other fight would let you drop your last blow
    var wy = R.Cruel.why(F);
    return pin ? 'THE MASK HOLDS BACK ITS ' + WORD[pin] : wy === 'dark' ? 'TURN ' + ROMAN[F.r.thrown % 6] + ' IS DARK: THE MASK IS DOWN' : wy === 'tired' ? 'THE MASK IS TOO TIRED THIS TURN' : 'TOO FEW BLOWS LEFT TO HOLD ONE';
  }

  // The offer. Returns after R.Cruel.answer.
  function* offer(sc, res) {
    var E = R.Engine, F = sc.F, o = res.offer, seen = R.Save.data.seen, S = { hold: 0, fresh: false, t: 0 }, give = null;
    sc.stage.pose('he', HIT[o.k] || 'hitS'); sc.stage.pose('you', 'stagger'); sc.stage.hang(o.dmg); sc.stage.rival('front');
    sfx('seal', { pitch: 0.6 }); sc.line = null;
    if (!seen.cruelOffer) {
      seen.cruelOffer = true; yield 0.5;
      sc.cardLines = ['HE CAN CARRY THAT', 'THE PALE ONE HIT YOU WHILE THE MASK HELD IT. THE WOUND WAITS.', 'TAP: YOU TAKE THE WOUND.', 'HOLD: THE MASK TAKES IT. THE PALE ONE HEALS BY HALF AS MUCH, PAST FULL IF NEED BE, AND THAT TURN OF SIX STAYS DARK: THERE THE MASK IS DOWN AND THE BLOW IS HEAVIER.', 'WIN A STAGE WITHOUT HOLDING AND ONE DARK TURN COMES BACK.'];
      sc.cardOpt = { head: true, tap: true }; yield 0.25; sc.taps = 0; yield function () { return sc.taps > 0; }; sc.taps = 0; sc.cardLines = null;
    }
    sc.cover = function (g) {
      var D = R.D, r = sc.rect;
      D.rect(g, r.x, r.y + r.h - 47, r.w, 47, 1);
      R.Font.draw(g, 'HE CAN CARRY THAT', E.W >> 1, r.y + r.h - 44, 10, { align: 'center' });
      R.Font.draw(g, 'TAP: I TAKE THE ' + o.dmg + (o.lethal ? ' AND FALL' : ''), E.W >> 1, r.y + r.h - 32, o.lethal ? 19 : 10, { align: 'center' });
      R.Font.draw(g, 'HOLD: HE TAKES IT. IT HEALS ' + Math.ceil(o.dmg * F.room.feed), E.W >> 1, r.y + r.h - 21, 18, { align: 'center' });
      D.rect(g, 40, r.y + r.h - 11, 100, 3, 3); D.rect(g, 40, r.y + r.h - 11, Math.round(100 * Math.min(1, S.hold / HOLD)), 3, 18);
    };
    sc.taps = 0;
    while (give === null) {
      yield 0; var d = tk(); S.t += d;
      if (sc.held) { if (S.fresh) { S.hold += d; if (S.hold >= HOLD) give = true; } }
      else { if (S.fresh && S.t > 0.25 && sc.taps > 0) give = false; S.fresh = true; S.hold = 0; sc.taps = 0; }
    }
    sc.cover = null; sc.taps = 0; sc.stage.hang(0);
    var a = R.Cruel.answer(F, give);
    try { R.Bus.emit('cruel.answer', { gave: give, dmg: a.dmg, turn: a.turn, left: a.left, lethal: o.lethal }); } catch (e) { /* nobody listens */ }
    if (give) {
      sc.stage.flashRival(); sc.stage.shake(4); sfx('guard_break', { vol: 1, pitch: 0.7 - (6 - a.left) * 0.06 }); sfx('hit', { vol: 0.9, pitch: 0.5 }); E.hitStop(0.12); if (E.buzz) E.buzz([40]);
      sc.view = F; sc.lag.r = F.r.hp; sc.say('THE MASK TOOK ' + a.dmg + '. IT HEALS ' + a.fed); yield 1.3;
      sc.stage.rival('dark'); sc.stage.pose('you', 'ready'); sc.stage.pose('he', 'ready'); sfx('seal', { pitch: 0.4 }); sc.say('TURN ' + ROMAN[a.turn] + ' IS DARK NOW'); yield 1.2;
    } else {
      sc.stage.pose('you', a.over ? 'down' : 'recoil'); sc.stage.shake(3 + Math.min(4, a.dmg / 3)); sfx('hit', { vol: 1.1, pitch: 0.7 }); if (a.dmg >= 9) sfx('deathblow', { vol: 0.8 }); E.hitStop(0.1); if (E.buzz) E.buzz([60]);
      sc.view = F; sc.say('YOU TOOK THE ' + a.dmg + ' YOURSELF'); yield 0.9;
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

  // Its finishing blow: nobody holds it now, and it gives you your own six endings back, one for each fight, in
  // order, while you get smaller. The empty cape crawls toward you the whole time. The last one is played: hold, and
  // he covers you and you do not see it. In full once (about 25 seconds), afterwards only the last one.
  function* finisher(sc) {
    var E = R.Engine, seen = R.Save.data.seen, quick = !!seen.cruelEnd, rec = sc.rec, W = E.W, H = E.H, i;
    var B = { z: 1, pose: 'idle', flip: true, you: 'down', cape: W + 20, flash: 0, lab: null, n: 0, lift: 0, hold: 0, ask: false, end: null, jolt: 0, t0: E.time || 0 };
    sc.hud = false; try { R.Audio.sour(10); } catch (e) { /* silent */ }
    sc.cover = function (g) {
      var D = R.D, fy = Math.round(H * 0.62), z = B.z, cx = W / 2, t = (E.time || 0);
      D.rect(g, 0, 0, W, H, 1);
      if (B.end === 'red') { D.rect(g, 0, 0, W, H, 18); D.poly(g, [cx - 6, H * 0.4 - 8, cx + 4, H * 0.4 - 8, cx + 4, H * 0.4 + 3, cx - 1, H * 0.4 + 10, cx - 6, H * 0.4 + 3], 10); return; }
      if (B.end === 'white') { D.rect(g, 0, 0, W, H, 23); return; }
      if (B.end === 'black') return;
      D.rect(g, 0, fy, W, 1, 4);
      var yx = cx - 34 * z, ix = cx + 26 * z, jy = B.jolt > 0 ? -Math.round(B.jolt * 6 * z) : 0;
      R.Fig.draw(g, { who: 'p', pose: B.you, x: yx, y: fy + jy - B.lift * 30 * z, s: z, t: 0, cols: YOU, noBlade: true, flat: B.flash > 0 ? 23 : 0 });
      R.Under.draw(g, rec, { x: ix, y: fy, s: z, flip: B.flip, t: t, pose: B.pose, to: { x: yx + 4 * z, y: fy - 6 * z - B.lift * 30 * z } });
      rival(g, Math.min(W + 30, B.cape), fy - 5, Math.min(W + 40, B.cape + 14), fy, t, 0);
      if (B.lab) { R.Font.draw(g, B.lab[0], cx, H * 0.72, 7, { align: 'center' }); R.Font.draw(g, B.lab[1], cx, H * 0.72 + 12, 10, { align: 'center', scale: 2 }); }
      if (B.n) R.Font.draw(g, String(B.n), cx, 22, 4, { align: 'center', scale: 6 });
      if (B.ask) { R.Font.draw(g, 'HOLD: THE MASK COVERS YOU', cx, H * 0.86, 18, { align: 'center' }); D.rect(g, 40, H * 0.86 + 12, 100, 3, 3); D.rect(g, 40, H * 0.86 + 12, Math.round(100 * Math.min(1, B.hold / 1.2)), 3, 18); }
    };
    function* tick(sec) { var w = 0; while (w < sec) { yield 0; var d = tk(); w += d; if (B.flash > 0) B.flash -= d; if (B.jolt > 0) B.jolt = Math.max(0, B.jolt - d * 3); B.cape -= d * 5.5; } }
    function land(i2) { B.flash = 0.08; B.jolt = 1; B.n = i2 + 1; sfx('hit', { vol: 1.1, pitch: 0.62 - i2 * 0.04 }); sfx('deathblow', { vol: 0.5 + i2 * 0.1, pitch: 0.7 }); E.shake(3 + i2, 0.25); E.hitStop(0.08); if (E.buzz) E.buzz([30 + i2 * 10]); B.cape += 9; }
    yield* tick(quick ? 0.4 : 1.0);
    for (i = 0; i < 6 && !quick; i++) {
      var k = rec.endings[i];
      B.lab = ['FIGHT ' + ROMAN[i], 'YOU ' + END[k]]; sfx('type');
      if (k === 'F') {                                                 // a betrayal: it turns its back on you, and the arm comes anyway
        B.flip = false; B.pose = 'ready'; yield* tick(0.8); B.pose = 'windF'; yield* tick(0.4); B.flip = true; B.pose = 'hitF'; land(i); yield* tick(0.6);
      } else if (k === 'G') {                                          // a mercy: it lifts you to your feet, and lets go
        B.pose = 'hitG'; B.you = 'stagger'; while (B.lift < 1) { B.lift += tk() * 1.8; yield 0; } yield* tick(0.8); B.pose = 'idle'; B.lift = 0; B.you = 'down'; land(i); yield* tick(0.7);
      } else {                                                         // a kill: slowly up, and down
        B.pose = 'windS'; yield* tick(0.9 - i * 0.08); B.pose = 'hitS'; land(i); yield* tick(0.6);
      }
      B.pose = 'idle'; B.z = 1 - (i + 1) * 0.085; yield* tick(0.3);
    }
    // the last one
    B.lab = null; B.pose = 'windS'; B.ask = true; B.cape = Math.min(B.cape, W / 2 + 10); sfx('seal', { pitch: 0.5 });
    var w = 0; sc.taps = 0;
    while (w < 7 && B.hold < 1.2) { yield 0; var d2 = tk(); w += d2; if (sc.held) B.hold += d2; else B.hold = Math.max(0, B.hold - d2 * 2); B.cape -= d2 * (sc.held ? 70 : 6); }
    B.ask = false;
    if (B.hold >= 1.2) { B.end = 'red'; sfx('guard_break', { vol: 1, pitch: 0.4 }); sfx('hit', { vol: 0.5, pitch: 0.4 }); E.shake(2, 0.3); yield 1.6; }
    else { B.pose = 'hitS'; B.end = 'white'; sfx('deathblow', { vol: 1.2 }); sfx('hit', { vol: 1.3, pitch: 0.45 }); E.hitStop(0.2); E.shake(7, 0.5); if (E.buzz) E.buzz([90]); yield 0.25; }
    B.end = 'black'; yield 1.1;
    seen.cruelEnd = true;
    sc.cover = null; sc.hud = true;
  }

  // It turns into another look, before your eyes. In full once, then shorter.
  function* turnInto(sc, n) {
    var nx = R.CruelLooks && R.CruelLooks[n], seen = R.Save.data.seen, was = seen['cruelLook' + n];
    if (!nx || !nx.become) return;
    sc.stage.setLook(nx); sc.stage.st.he.up = 7; sc.lookNow = n; seen['cruelLook' + n] = true;
    sc.line = null; sc.hud = false;                                    // nothing else is in the picture while it changes
    yield* quicken(nx.become(sc, sc.stage.st), was ? 0.4 : 1);
    sc.hud = true;
  }

  // A stage is won, and it is not over: it folds back down, joint by joint, and the mask climbs on.
  function* folds(sc) {
    var he = sc.stage.st.he, E = R.Engine, i;
    sc.stage.rival('none'); sc.say('IT FOLDS. IT IS NOT DONE'); yield 0.5;
    for (i = 6; i >= 2; i--) { var w = 0, from = he.up; while (w < 1) { yield 0; w += tk() * 6; he.up = from - Math.min(1, w) * (from - i); } he.up = i; sfx('guard_break', { vol: 0.5, pitch: 0.5 + i * 0.12 }); E.shake(1, 0.08); yield 0.12; }
    var own = ownStages(), here = sc.def.st && sc.def.st.stage, at = -1;
    for (i = 0; i < own.length; i++) if (here && own[i].n === here.n) at = i;
    if (at >= 0 && own[at + 1]) yield* turnInto(sc, looksOf(own[at + 1].step, at + 2 === own.length, own.length)[0]);       // it becomes what it is in the next stage, before your eyes
    sc.stage.rival('cling'); sfx('seal', { pitch: 0.5 }); yield 0.9;
  }

  // his six turns, top left of the place: red while he has it, hollow when dark, a line under the one that comes
  function turns(g, sc) {
    var D = R.D, F = sc.view && sc.view.room && sc.view.room.turns ? sc.view : sc.F, run = R.Game && R.Game.run, kept = run && run.seven && run.seven.form && run.seven.form.turns;
    var here = !!(F.room && F.room.turns), t = here ? F.room.turns : kept, now = here ? F.r.thrown % 6 : -1, x = 5, y = sc.rect.y + 4, i;
    if (!t) return;                                                    // in a slip his six turns wait, as they were
    for (i = 0; i < 6; i++) {
      var px = x + i * 8;
      if (t[i]) D.poly(g, [px, y, px + 5, y, px + 5, y + 5, px + 3, y + 8, px, y + 5], 18); else { D.rect(g, px, y, 5, 1, 5); D.rect(g, px, y, 1, 6, 5); D.rect(g, px + 4, y, 1, 6, 5); D.rect(g, px + 1, y + 6, 3, 1, 5); }
      if (i === now && sc.picking) D.rect(g, px, y + 10, 5, 1, 10);
    }
  }

  R.Fights.add({
    id: 'cruel', name: 'THE CRUEL', form: 'cruel', sentence: 'cruel', row: 7, hpR: 16, sloppy: 0, depth: 3, music: 'cruel', fallbackMusic: 'boss', bookY: 16,
    room: { heavy: 3, bare: 3 },
    place: { bg: [1, 1, 2], accent: 18 },
    enter: function (sc) {
      if (!mine(sc)) return;
      sc.rec = recordOf();
      var stp = sc.def.st && sc.def.st.stage ? sc.def.st.stage.step || 1 : 1, run = R.Game.run, fs = run && run.seven && run.seven.form;
      var own = ownStages(); sc.looks = looksOf(stp, !!(sc.def.st && sc.def.ends), own.length || 4); sc.lookNow = sc.looks[0];
      sc.stage = stage({ W: sc.rect.w, H: sc.rect.h }, sc.rec, stp, sc.lookNow);
      sc.line = setRival(sc);
      if (fs && fs.back > (fs.told || 0) && sc.F.turn === 0) { fs.told = fs.back; sc.line = 'ONE TURN OF THE MASK IS BACK'; }
    },
    intro: function* (sc) { if (mine(sc)) { yield* unmask(sc); sc.line = setRival(sc); } },
    update: function (sc) { if (mine(sc) && sc.picking && !sc.F.room.open) sc.F.room.ask = 1; },      // the real exchange waits for the player's answer
    on: function* (sc, res) {
      if (!mine(sc)) return;
      if (res.twice) { sc.say(res.won === 'p' ? 'THE SAME BLOW TWICE. IT FALLS' : 'THE SAME BLOW TWICE. YOU FALL'); sfx('guard_break', { vol: 0.9, pitch: 0.4 }); R.Engine.shake(4, 0.3); yield 1; }
      if (res.offer && sc.F.room.open) yield* offer(sc, res);
      if (sc.F.over && sc.F.over.winner === 'p' && sc.def.ends === false) yield* folds(sc);
      if (!sc.F.over && sc.looks[1] && sc.lookNow === sc.looks[0] && sc.F.r.hp <= sc.F.r.max / 2) { sc.stage.rival('none'); yield 0.3; yield* turnInto(sc, sc.looks[1]); }      // half its health is gone: it changes inside the stage
      if (!sc.F.over) { var l = setRival(sc); if (!sc.line || res.offer) sc.say(l); else { yield 0.5; sc.say(l); } }
    },
    draw: function (g, sc) { if (sc.hud && (mine(sc) || (sc.def && sc.def.form === 'cruel'))) { turns(g, sc); if (mine(sc)) rows(g, sc); } },
    lost: function* (sc) { if (!mine(sc)) return; sc.stage.rival('dark'); sc.say('THE MASK IS DOWN. IT COMES'); yield 0.9; yield* finisher(sc); }
  });
  R.CruelLooks = R.CruelLooks || {};      // number (1..5) -> look; looksOf says which stage has which, see v2/src/fights/CRUEL_LOOKS.md
  R.CruelScreen = { stage: stage, rival: rival, tk: tk };
})(globalThis.RIVAL = globalThis.RIVAL || {});
