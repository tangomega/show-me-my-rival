// SHOW ME MY RIVAL 2.0 - the book on screen: its strip and button notes in a fight, its lines after a blow, and the
// burning of a page at a fire. The fight scene and the run call in here if R.Book is in the build:
//   yield* R.Book.begin(sc)        before the first exchange (pages he brings, sure hits of the last fight)
//   yield* R.Book.after(sc, res)   after every exchange (what he wrote, what cracked, what turned)
//   R.Book.drawFight(g, sc)        on top of the stage: the strip of pages, which moves only when a page is at stake
//   R.Book.atFire(next)            at a fire: the one pick of three (MEND, BURN, LEAN), then next(lines, what) with
//                                  lines for the fire's card and what = { pick:'mend'|'burn'|'lean', mended:kind|null }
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
    var say = Book.say(res), seen = R.Save.data.seen, i, e, wrote = null, turned = null, pg;
    if (sc.F.over || !sc.F.book) return;
    pg = res.won === 'r' ? sc.F.book.pages[R.BEATS[res.r.k]] : null;      // his blow that landed was the answer of a page: it is felt
    if (pg && pg.st === 'open' && !say) { sc.bookFlash = 1; sfx('type'); try { R.Engine.shake(2, 0.25); } catch (e2) { /* no engine */ } sc.say('HE READ THAT: ' + R.Cfg.book.page + ' HARDER'); yield 0.8; }
    if (!say) return;
    for (i = 0; i < res.ev.length; i++) { e = res.ev[i]; if (e.t === 'book' && e.what === 'write') wrote = e; if (e.t === 'book' && e.what === 'turn') turned = e; }
    sc.bookFlash = 1;                                                  // the fight scene has just shown Book.say(res)
    if (wrote) {                                                       // the page itself, in his words, then it goes to the strip
      sc.bookFly = { k: wrote.k, t: 0 }; sfx('type');
      yield function () { sc.bookFly.t += 1 / 60; return sc.bookFly.t >= 1.9 || (sc.bookFly.t > 0.5 && sc.tapped()); };
      sc.bookFly = null;
    }
    if (turned && wrote) { sfx('type'); yield* two(sc, T.write(wrote.k), 1.0); }   // both happened: the turn was shown, now what he wrote
    if (wrote && !seen.book) {
      seen.book = true;
      yield* card(sc, ['HE WRITES YOU DOWN', 'TWO BLOWS OF YOURS LANDED ONE AFTER THE OTHER AND BOTH WERE ' + NAME[wrote.k] + 'S. HE HAS A PAGE ON YOUR ' + NAME[wrote.k] + ' NOW: HIS ' + NAME[wrote.a] + ' HITS ' + wrote.n + ' HARDER.', 'BEAT HIS ' + NAME[wrote.a] + ' TWICE AND THE PAGE IS YOURS. A PAGE HE KEEPS COMES WITH HIM TO THE NEXT ' + (sc.def && sc.def.seven ? 'STAGE.' : 'FIGHT.')]);
    } else if (turned && !seen.bookTurn) {
      seen.bookTurn = true;
      yield* card(sc, ['THE PAGE IS YOURS', 'YOUR ' + NAME[turned.k] + ' HITS ' + turned.n + ' HARDER UNTIL THIS FIGHT ENDS.'].concat(sc.def && sc.def.seven ? [] : ['IN THE LAST FIGHT EVERY PAGE THAT IS YOURS IS ONE SURE HIT OF ' + R.Cfg.book.sure + ' BEFORE THE FIRST BLOW.']));
    }
  };
  // The strip of pages sits in the top right corner of the stage. It carries no words and moves only when a page is at stake.
  Book.drawFight = function (g, sc) {
    var F = sc.view, B = F && F.book, r = sc.rect, i, k, x, w;
    if (!B || !sc.hud) return;
    if (sc.bookFlash > 0) sc.bookFlash = Math.max(0, sc.bookFlash - 1 / 45);
    x = 122; w = r.y + (sc.def.bookY || 2);              // top right of the stage; a fight may move it down with def.bookY
    Book.draw(g, F, x, w + (sc.bookFlash > 0 && (Math.floor(sc.bookFlash * 12) & 1) ? 1 : 0));
    if (sc.bookFly) {                                    // 1.4 s in the middle, then half a second on its way to the strip
      var u = Math.max(0, (sc.bookFly.t - 1.4) / 0.5), W = Math.round(150 - 132 * u), H = Math.round(34 - 22 * u);
      Book.leaf(g, sc.bookFly.k, Math.round(15 + (x - 15) * u), Math.round(r.y + 60 + (w - r.y - 60) * u), W, H, u < 0.15);
    }
    if (!sc.picking || sc.cardLines) return;
    // No words on the buttons (test players did not use them). Only on a turn when a page can be won or lost does
    // the book move: a leaf that can crack this turn rocks, and the place of a page that can be written blinks.
    var ps = Book.pages(F), blink = Math.floor(R.Engine.time * 4) & 1, slot = ps.length;
    for (i = 0; i < ps.length; i++) if (ps[i].st === 'open' && R.Rule.left(F, 'r', ps[i].a) > 0 && R.Rule.left(F, 'p', R.LOSES_TO[ps[i].a]) > 0 && blink) R.D.rect(g, x + i * 20, w + 12, 18, 1, 10);
    for (i = 0; i < 3; i++) {
      k = R.MOVES[i];
      if (R.Rule.left(F, 'p', k) > 0 && Book.wouldWrite(F, k)) { if (blink) { R.D.rect(g, x + slot * 20, w, 18, 12, Book.COL[k]); R.D.rect(g, x + slot * 20 + 1, w + 1, 16, 10, 1); R.D.icon(g, k, x + slot * 20 + 5, w + 2, Book.COL[k]); } slot++; }
    }
  };

  // One page as a leaf in his words: what he saw, and what it does. Small sizes show the paper only.
  Book.leaf = function (g, k, x, y, w, h, words) {
    var D = R.D, a = Book.answer(k);
    D.rect(g, x, y, w, h, 1); D.rect(g, x + 1, y + 1, w - 2, h - 2, 11); D.rect(g, x + 1, y + h - 3, w - 2, 2, Book.COL[a]);
    if (!words) return;
    R.Font.draw(g, 'YOUR ' + NAME[k] + ', TWICE', x + (w >> 1), y + 4, Book.COL[k], { align: 'center' });
    R.Font.draw(g, 'MY ' + NAME[a] + ' HITS ' + R.Cfg.book.page + ' HARDER', x + (w >> 1), y + 15, 15, { align: 'center' });
  };

  // ---- the fire: one pick of three, each with its price on the button ----
  function inside(b, x, y) { return x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h; }
  var fire = {
    enter: function (a) {
      var E = R.Engine;
      fire.next = a.next; fire.pr = null; fire.armed = false; fire.upK = null;
      fire.set('top');
      E.after(0.4, function () { fire.armed = true; });
      try { R.Audio.music('bonfire', 1); } catch (e) { /* silent */ }
    },
    // A step is a list of buttons: { id, label, sub, c (edge colour) }. fire.off are shown but cannot be picked.
    set: function (step) {
      var f = Book.fire(), run = R.Game.run, tears = run ? run.tears : {}, torn = R.MOVES.filter(function (k) { return tears[k] > 0; }), C = R.Cfg.book, list = [], off = [], i, y;
      fire.step = step; fire.pages = f.pages; fire.banked = f.banked; fire.torn = torn;
      if (step === 'top') {
        (torn.length ? list : off).push({ id: 'mend', label: 'MEND', sub: torn.length ? (torn.length === 1 ? 'YOUR ' + NAME[torn[0]] : 'ONE TORN BLOW') + ' IS WHOLE AGAIN' : 'NOTHING OF YOURS IS TORN' });
        (f.pages.length ? list : off).push({ id: 'burn', label: 'BURN A PAGE', sub: f.pages.length ? 'START THE NEXT FIGHT ' + C.burn + ' DOWN' : 'HE HOLDS NO PAGE ON YOU' });
        var ln = Book.leaning();                           // a lean stands until it is aimed anew (sheet v12)
        list.push({ id: 'lean', label: ln ? 'LEAN ANOTHER WAY' : 'LEAN', sub: ln ? 'NOW: ' + NAME[ln.up] + ' +' + C.leanUp + ', ' + NAME[ln.down] + ' -' + C.leanDown : 'ONE KIND +' + C.leanUp + ', ANOTHER -' + C.leanDown });
        fire.head = 'PICK ONE'; fire.all = [{ id: 'mend' }, { id: 'burn' }, { id: 'lean' }].map(function (o) { for (var j = 0; j < list.length; j++) if (list[j].id === o.id) return list[j]; for (j = 0; j < off.length; j++) if (off[j].id === o.id) { off[j].off = true; return off[j]; } });
      } else {
        var ks = step === 'mend' ? torn : step === 'burn' ? f.pages : step === 'down' ? R.MOVES.filter(function (k) { return k !== fire.upK; }) : R.MOVES.slice();
        for (i = 0; i < ks.length; i++) list.push({ id: ks[i], label: (step === 'burn' ? 'HIS PAGE ON YOUR ' : 'YOUR ') + NAME[ks[i]],
          sub: step === 'mend' ? 'IT HITS AS IT DID' : step === 'burn' ? 'HIS ' + NAME[Book.answer(ks[i])] + ' LOSES ITS +' + C.page : step === 'up' ? 'HITS ' + C.leanUp + ' HARDER' : 'HITS ' + C.leanDown + ' LIGHTER', c: step === 'burn' ? Book.COL[Book.answer(ks[i])] : Book.COL[ks[i]] });
        list.push({ id: 'back', label: 'BACK', small: true });
        fire.head = step === 'mend' ? 'MEND WHICH?' : step === 'burn' ? 'BURN WHICH?' : step === 'up' ? 'WHICH HITS HARDER?' : 'AND WHICH LIGHTER?'; fire.all = list;
      }
      y = 76 + (step === 'top' ? Math.max(1, f.pages.length) * 32 : 0);
      for (i = 0; i < fire.all.length; i++) { var b = fire.all[i]; b.x = 14; b.w = 152; b.y = y; b.h = b.small ? 20 : 30; y += b.h + 4; }
      fire.b = list;
    },
    draw: function (g) {
      var E = R.Engine, D = R.D, t = E.time, f = Math.floor(t * 7) % 3, i, b, down, y;
      D.rect(g, 0, 0, E.W, E.H, 1);
      D.poly(g, [76, 50, 82, 22 - f * 2, 90, 8 + f * 3, 98, 24 - f, 104, 50], 20); D.poly(g, [82, 50, 86, 32 + f, 90, 22 - f * 2, 95, 34, 98, 50], 22);
      D.rect(g, 68, 50, 44, 3, 13);
      R.Fig.draw(g, { who: 'p', pose: 'kneel', x: 40, y: 53, s: 1, cols: { body: 3, inner: 4, dark: 1 }, noBlade: true });
      R.Fig.draw(g, { who: 'r', pose: 'kneel', x: 142, y: 53, s: 1, flip: true, t: Math.floor(t * 12) / 12, cols: { body: 2, inner: 2, mask: 10, scarf: 18, blade: 8, spent: 5 }, hand: R.Rule.makeHand(R.Cfg.hand), noBlade: false });
      R.Font.draw(g, fire.head, 90, 62, 23, { align: 'center' });
      if (fire.step === 'top') {
        y = 76;
        if (!fire.pages.length) R.Font.draw(g, 'HIS BOOK HAS NO PAGE ON YOU', 90, y + 8, 7, { align: 'center' });
        for (i = 0; i < fire.pages.length; i++) Book.leaf(g, fire.pages[i], 14, y + i * 32, 152, 30, true);
      }
      for (i = 0; i < fire.all.length; i++) {
        b = fire.all[i]; down = fire.pr === b.id && !b.off;
        D.rect(g, b.x, b.y, b.w, b.h, down ? 10 : b.off ? 3 : b.c || 4); D.rect(g, b.x + 1, b.y + 1, b.w - 2, b.h - 2, down ? 10 : 2);
        R.Font.draw(g, b.label, 90, b.y + (b.small ? 6 : 5), down ? 1 : b.off ? 5 : 10, { align: 'center' });
        if (b.sub) R.Font.draw(g, b.sub, 90, b.y + 17, down ? 1 : b.off ? 5 : 7, { align: 'center' });
      }
      if (fire.banked > 0 && fire.step === 'top') {          // what the pages you won are for: said here, and nowhere in a fight
        var won = T.won(fire.banked);
        R.Font.draw(g, won[0], 90, fire.all[2].y + 38, 23, { align: 'center' });
        R.Font.draw(g, won[1], 90, fire.all[2].y + 49, 10, { align: 'center' });
      }
    },
    done: function (lines, what) { fire.armed = false; fire.next(lines, what); },
    pick: function (id) {
      var st = fire.step, run = R.Game.run, C = R.Cfg.book;
      if (!fire.armed) return;
      sfx(id === 'back' ? 'tick' : 'select');
      if (id === 'back') return fire.set(st === 'down' ? 'up' : 'top');
      if (st === 'top') {
        if (id === 'mend' && fire.torn.length === 1) { st = 'mend'; id = fire.torn[0]; }
        else if (id === 'burn' && fire.pages.length === 1) { st = 'burn'; id = fire.pages[0]; }
        else return fire.set(id === 'lean' ? 'up' : id);
      }
      if (st === 'mend') { run.tears[id] = Math.max(0, run.tears[id] - 1); R.Game.save(); sfx('seal'); return fire.done(['THE FIRE MENDS YOUR TORN ' + NAME[id] + '.'], { pick: 'mend', mended: id }); }
      if (st === 'burn') { Book.burnAt(id); sfx('guard_break'); return fire.done(['HIS PAGE ON YOUR ' + NAME[id] + ' BURNS. YOU START THE NEXT FIGHT ' + C.burn + ' DOWN.'], { pick: 'burn', mended: null }); }
      if (st === 'up') { fire.upK = id; return fire.set('down'); }
      Book.leanOn(fire.upK, id);
      fire.done(['FROM NOW ON YOUR ' + NAME[fire.upK] + ' HITS ' + C.leanUp + ' HARDER AND YOUR ' + NAME[id] + ' ' + C.leanDown + ' LIGHTER.'], { pick: 'lean', mended: null });
    },
    hit: function (x, y) { for (var i = 0; i < fire.b.length; i++) if (inside(fire.b[i], x, y)) return fire.b[i].id; return null; },
    down: function (x, y) { fire.pr = fire.hit(x, y); },
    up: function (x, y) { var d = fire.pr; fire.pr = null; if (d && d === fire.hit(x, y)) fire.pick(d); },
    key: function () { fire.pick(fire.b[0].id); }
  };
  R.Scenes = R.Scenes || {};
  R.Scenes.bookfire = fire;
  Book.atFire = function (next) { R.Engine.go('bookfire', { next: next }); };
})(globalThis.RIVAL = globalThis.RIVAL || {});
