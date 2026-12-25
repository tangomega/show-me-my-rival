// SHOW ME MY RIVAL 2.0 - the book on screen: its strip and button notes in a fight, its lines after a blow, and the
// burning of a page at a fire. The fight scene and the run call in here if R.Book is in the build:
//   yield* R.Book.begin(sc)        before the first exchange (pages he brings, sure hits of the last fight)
//   yield* R.Book.after(sc, res)   after every exchange (what he wrote, what cracked, what turned)
//   R.Book.drawFight(g, sc)        on top of the stage and the hand (the strip, and the notes on the buttons)
//   R.Book.atFire(next)            at a fire: next(lines) goes on, with what to add to the fire's card
(function (R) {
  'use strict';
  var Book = R.Book, T = Book.text, NAME = R.NAME;
  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* no sound is not a fault */ } }
  function* card(sc, lines) { sc.cardLines = lines; sc.cardOpt = { head: true, tap: true }; yield 0.25; sc.taps = 0; yield function () { return sc.taps > 0; }; sc.taps = 0; sc.cardLines = null; sfx('select'); }
  function* two(sc, lines, sec) { sc.say(lines[0]); yield sec; if (lines[1]) { sc.say(lines[1]); yield sec; } }

  Book.begin = function* (sc) {
    var F = sc.F, B = F.book, ps, i;
    if (!B || F.turn > 0) return;
    if (B.owed) { sc.say('THE PAGE YOU BURNT: ' + B.owed + ' DOWN'); yield 1.1; }
    if (B.cashed && B.cashed.length) { sfx('hit', { vol: 0.9 }); try { R.Engine.shake(2, 0.2); } catch (e) { /* no engine in a test */ } yield* two(sc, [T.cash(B.cashed.length), B.cashed.length + (B.cashed.length === 1 ? ' SURE HIT OF ' : ' SURE HITS OF ') + B.cashed[0]], 1.1); }
    ps = Book.pages(F);
    for (i = 0; i < ps.length; i++) if (ps[i].from === 'held') { sfx('seal', { vol: 0.5 }); yield* two(sc, T.held(ps[i].k), 1.0); }
    sc.say(null);
  };
  Book.after = function* (sc, res) {
    var say = Book.say(res), seen = R.Save.data.seen, i, e, wrote = null, turned = null;
    if (!say || sc.F.over) return;
    for (i = 0; i < res.ev.length; i++) { e = res.ev[i]; if (e.t === 'book' && e.what === 'write') wrote = e; if (e.t === 'book' && e.what === 'turn') turned = e; }
    sc.bookFlash = 1;                                                  // the fight scene has just shown Book.say(res)
    if (turned && wrote) { sfx('type'); yield* two(sc, T.write(wrote.k), 1.0); }   // both happened: the turn was shown, now what he wrote
    if (wrote && !seen.book) {
      seen.book = true;
      yield* card(sc, ['HE WRITES YOU DOWN', 'TWO BLOWS OF YOURS LANDED ONE AFTER THE OTHER AND BOTH WERE ' + NAME[wrote.k] + 'S. HE HAS A PAGE ON YOUR ' + NAME[wrote.k] + ' NOW: HIS ' + NAME[wrote.a] + ' HITS ' + wrote.n + ' HARDER.', 'BEAT HIS ' + NAME[wrote.a] + ' TWICE AND THE PAGE IS YOURS. A PAGE HE KEEPS COMES WITH HIM TO THE NEXT FIGHT.']);
    } else if (turned && !seen.bookTurn) {
      seen.bookTurn = true;
      yield* card(sc, ['THE PAGE IS YOURS', 'YOUR ' + NAME[turned.k] + ' HITS ' + turned.n + ' HARDER UNTIL THIS FIGHT ENDS.', 'IN THE LAST FIGHT EVERY PAGE THAT IS YOURS IS ONE SURE HIT OF ' + R.Cfg.book.sure + ' BEFORE THE FIRST BLOW.']);
    }
  };
  // The strip sits in the top left corner of the stage. A note stands on a button whose blow he would write, has
  // read or has lost: always a fact, never a guess.
  Book.drawFight = function (g, sc) {
    var F = sc.view, B = F && F.book, r = sc.rect, i, k, p, b, n, x, w, run = Book.run();
    if (!B || !sc.hud) return;
    if (sc.bookFlash > 0) sc.bookFlash = Math.max(0, sc.bookFlash - 1 / 45);
    x = 122; w = r.y + (sc.def.bookY || 2);              // top right of the stage; a fight may move it down with def.bookY
    Book.draw(g, F, x, w + (sc.bookFlash > 0 && (Math.floor(sc.bookFlash * 12) & 1) ? 1 : 0));
    if (run.banked > 0) R.Font.draw(g, 'YOURS: ' + run.banked, 176, w + 15, 10, { align: 'right' });
    if (!sc.picking || sc.cardLines) return;
    for (i = 0; i < 3; i++) {
      k = R.MOVES[i]; p = B.pages[k]; x = [30, 90, 150][i]; n = null;
      if (R.Rule.left(F, 'p', k) <= 0) continue;
      if (p && p.st === 'open') n = { s: 'HE READ IT', c: 7 };
      else if (p) n = { s: 'YOURS +' + R.Cfg.book.turned, c: 10 };
      else if (Book.wouldWrite(F, k)) n = { s: T.warn, c: 23 };
      b = R.BEATS[R.BEATS[k]];                           // this blow beats his answer to the page on b: a hit cracks it
      if (B.pages[b] && B.pages[b].st === 'open' && R.Rule.left(F, 'r', R.BEATS[k]) > 0) n = n && n.c === 23 ? n : { s: 'CRACKS IT', c: 10 };
      if (n) R.Font.draw(g, n.s, x, sc.handY + 68, sc.pressed === k ? 1 : n.c, { align: 'center' });
    }
  };

  // ---- the fire ----
  function inside(b, x, y) { return x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h; }
  function btn(g, b, label, down, c) { var D = R.D; D.rect(g, b.x, b.y, b.w, b.h, down ? 10 : c || 4); D.rect(g, b.x + 1, b.y + 1, b.w - 2, b.h - 2, down ? 10 : 2); R.Font.draw(g, label, b.x + (b.w >> 1), b.y + ((b.h - 7) >> 1), down ? 1 : 10, { align: 'center' }); }
  var fire = {
    enter: function (a) {
      var E = R.Engine, f = Book.fire(), i, y = 152;
      fire.next = a.next; fire.pages = f.pages; fire.cost = f.cost; fire.banked = f.banked; fire.b = []; fire.pr = null; fire.armed = false; fire.gone = null;
      for (i = 0; i < f.pages.length; i++) { fire.b.push({ id: f.pages[i], x: 14, y: y, w: 152, h: 30 }); y += 34; }
      fire.b.push({ id: 'keep', x: 30, y: E.H - 60, w: 120, h: 26 });
      E.after(0.4, function () { fire.armed = true; });
      try { R.Audio.music('bonfire', 1); } catch (e) { /* silent */ }
    },
    draw: function (g) {
      var E = R.Engine, D = R.D, t = E.time, f = Math.floor(t * 7) % 3, i, b, k;
      D.rect(g, 0, 0, E.W, E.H, 1);
      D.poly(g, [70, 84, 78, 44 - f * 2, 90, 24 + f * 3, 102, 46 - f, 110, 84], 20); D.poly(g, [79, 84, 84, 58 + f, 90, 44 - f * 2, 97, 60, 101, 84], 22);
      D.rect(g, 62, 84, 56, 3, 13);
      R.Fig.draw(g, { who: 'p', pose: 'kneel', x: 40, y: 87, s: 1, cols: { body: 3, inner: 4, dark: 1 }, noBlade: true });
      R.Fig.draw(g, { who: 'r', pose: 'kneel', x: 142, y: 87, s: 1, flip: true, t: Math.floor(t * 12) / 12, cols: { body: 2, inner: 2, mask: 10, scarf: 18, blade: 8, spent: 5 }, hand: R.Rule.makeHand(R.Cfg.hand), noBlade: false });
      R.Font.draw(g, 'HIS BOOK LIES OPEN', 90, 100, 23, { align: 'center' });
      D.para(g, 'BURN ONE PAGE AND YOU START THE NEXT FIGHT ' + fire.cost + ' HEALTH DOWN. KEEP IT AND HE BRINGS IT ALONG.', 90, 114, 164, 10);
      for (i = 0; i < fire.b.length; i++) {
        b = fire.b[i]; k = b.id;
        if (k === 'keep') { btn(g, b, fire.pages.length > 1 ? T.keep : 'KEEP IT', fire.pr === k); continue; }
        btn(g, b, '', fire.pr === k, Book.COL[Book.answer(k)]);
        R.Font.draw(g, 'BURN: YOUR ' + NAME[k], b.x + (b.w >> 1), b.y + 5, fire.pr === k ? 1 : 10, { align: 'center' });
        R.Font.draw(g, 'HIS ' + NAME[Book.answer(k)] + ' HITS ' + R.Cfg.book.page + ' HARDER', b.x + (b.w >> 1), b.y + 17, fire.pr === k ? 1 : 7, { align: 'center' });
      }
      if (fire.banked > 0) R.Font.draw(g, T.banked(fire.banked), 90, E.H - 74, 7, { align: 'center' });
    },
    pick: function (id) {
      if (!fire.armed) return;
      fire.armed = false; sfx(id === 'keep' ? 'select' : 'guard_break');
      var lines = [];
      if (id !== 'keep' && Book.burnAt(id)) lines.push('THE PAGE ON YOUR ' + NAME[id] + ' BURNS. YOU START ' + fire.cost + ' DOWN.');
      else lines.push(fire.pages.length === 1 ? 'HE KEEPS HIS PAGE ON YOUR ' + NAME[fire.pages[0]] + '.' : 'HE KEEPS HIS ' + fire.pages.length + ' PAGES.');
      fire.next(lines);
    },
    down: function (x, y) { fire.pr = null; for (var i = 0; i < fire.b.length; i++) if (inside(fire.b[i], x, y)) fire.pr = fire.b[i].id; },
    up: function (x, y) { var d = fire.pr, hit = null; fire.pr = null; for (var i = 0; i < fire.b.length; i++) if (inside(fire.b[i], x, y)) hit = fire.b[i].id; if (d && d === hit) fire.pick(d); },
    key: function (k) { var m = { s: 'S', g: 'G', f: 'F' }[k]; fire.pick(m && fire.pages.indexOf(m) >= 0 ? m : 'keep'); }
  };
  R.Scenes = R.Scenes || {};
  R.Scenes.bookfire = fire;
  // next(lines): lines to add to the fire's own card. With no page in his hands the fire goes straight on.
  Book.atFire = function (next) {
    var f = Book.fire();
    if (!f.pages.length) { next(f.banked > 0 ? [T.banked(f.banked) + '.'] : []); return; }
    R.Engine.go('bookfire', { next: next });
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
