// SHOW ME MY RIVAL 2.0 - the book on screen: its strip and button notes in a fight, its lines after a blow, and the
// notes of a pick from the fire (fire.js). The fight scene and the run call in here if R.Book is in the build:
//   yield* R.Book.begin(sc)        before the first exchange (pages he brings, sure hits of the last fight)
//   yield* R.Book.after(sc, res)   after every exchange (what he wrote, what cracked, what turned)
//   R.Book.drawFight(g, sc)        on top of the stage: the strip of pages, which moves only when a page is at stake
(function (R) {
  'use strict';
  var Book = R.Book, T = Book.text, NAME = R.NAME;
  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* no sound is not a fault */ } }
  function* card(sc, lines) { sc.cardLines = lines; sc.cardOpt = { head: true, tap: true }; yield 0.25; sc.taps = 0; yield function () { return sc.taps > 0; }; sc.taps = 0; sc.cardLines = null; sfx('select'); }
  function* two(sc, lines, sec) { sc.say(lines[0]); yield sec; if (lines[1]) { sc.say(lines[1]); yield sec; } }

  Book.begin = function* (sc) {
    var F = sc.F, B = F.book, ps, i;
    if (!B || F.turn > 0) return;
    if (B.pick) { sc.say(R.Fire.say(B.pick)); yield 1.2; }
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
    if (pg && pg.st === 'open' && !say) { sc.bookFlash = 1; sfx('type'); try { R.Engine.shake(2, 0.25); } catch (e2) { /* no engine */ } sc.say('HIS PAGE ON YOUR ' + NAME[R.BEATS[res.r.k]] + ': THAT HIT ' + R.Cfg.book.page + ' HARDER'); yield 0.8; }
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
      yield* card(sc, ['HE WRITES YOU DOWN', 'YOUR ' + NAME[wrote.k] + ' LANDED TWICE RUNNING. HIS ' + NAME[wrote.a] + ' NOW HITS ' + wrote.n + ' HARDER.', 'BEAT HIS ' + NAME[wrote.a] + ' TWICE AND THE PAGE IS YOURS.']);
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
    // READ HIM, taken at the fire: the first blow of each of his full hands. It is sealed before you choose, so this is a fact.
    if (F.p.edge && F.p.edge.read && F.r.thrown === 0 && typeof sc.sealed === 'number' && F.r.slots[sc.sealed]) {
      k = F.r.slots[sc.sealed].k;
      R.D.rect(g, 28, r.y + r.h - 34, 124, 18, 10); R.D.rect(g, 29, r.y + r.h - 33, 122, 16, 1);
      R.D.icon(g, k, 36, r.y + r.h - 29, 23); R.Font.draw(g, 'HE OPENS: ' + NAME[k], 96, r.y + r.h - 29, 23, { align: 'center' });
    }
    // No words on the buttons (test players did not use them), and nothing here for a page that is not written yet: a sign
    // that blinked in the empty place was taken for his next blow. A leaf that can crack this turn gets a white edge.
    var ps = Book.pages(F), blink = Math.floor(R.Engine.time * 4) & 1;
    for (i = 0; i < ps.length; i++) if (ps[i].st === 'open' && R.Rule.left(F, 'r', ps[i].a) > 0 && R.Rule.left(F, 'p', R.LOSES_TO[ps[i].a]) > 0 && blink) R.D.rect(g, x + i * 20, w + 12, 18, 1, 10);
  };

  // One page as a leaf in his words: what he saw, and what it does. Small sizes show the paper only.
  Book.leaf = function (g, k, x, y, w, h, words) {
    var D = R.D, a = Book.answer(k);
    D.rect(g, x, y, w, h, 1); D.rect(g, x + 1, y + 1, w - 2, h - 2, 11); D.rect(g, x + 1, y + h - 3, w - 2, 2, Book.COL[a]);
    if (!words) return;
    R.Font.draw(g, 'YOUR ' + NAME[k] + ', TWICE', x + (w >> 1), y + 4, Book.COL[k], { align: 'center' });
    R.Font.draw(g, 'MY ' + NAME[a] + ' HITS ' + R.Cfg.book.page + ' HARDER', x + (w >> 1), y + 15, 15, { align: 'center' });
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
