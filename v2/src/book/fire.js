// SHOW ME MY RIVAL 2.0 - R.Fire: the choice between two fights (scene 'bookfire'). It names the next room and its rule and
// offers three edges that suit different ways of fighting, and besides them MEND if a blow of yours is torn and BURN if he
// holds a page. You take one. Everything here lasts one fight, also a tear and a page if you leave them, so no pick is
// right by default. The rule is Book.take in book.rule.js, the numbers are R.Cfg.book, the measurements v2/tools/lab_fire.js.
//   R.Book.atFire(next)   shows it, then next(lines, { pick, mended }) with lines for the fire's card
(function (R) {
  'use strict';
  var Book = R.Book, T = Book.text, NAME = R.NAME, C = R.Cfg.book;
  function sfx(n, o) { try { R.Audio.sfx(n, o); } catch (e) { /* no sound is not a fault */ } }
  var EDGE = {
    lean: { label: 'LEAN', sub: 'YOU PICK: ONE +' + C.leanUp + ', ONE -' + C.leanDown },
    first: { label: 'OPEN HARD', sub: 'FIRST BLOW OF A HAND +' + C.first },
    tie: { label: 'HOLD THE TIE', sub: 'YOUR FIRST EVEN TIE WINS' },
    let: { label: 'LET GO LIGHTLY', sub: 'LETTING GO COSTS ' + C.let + ', NOT ' + R.Cfg.letCost },
    read: { label: 'READ HIM', sub: 'SEE HOW HE OPENS EACH HAND' },
    rest: { label: 'REST', sub: 'START ' + C.rest + ' HEALTH UP' }
  };
  // Which three lie at the fire before which room: close to each other there, and best for different players.
  // Fight 7 may forbid letting go and may lie about his blows, so neither LET GO LIGHTLY nor READ HIM is offered before it.
  var OFFER = { bell: ['read', 'tie', 'rest'], kiln: ['lean', 'first', 'tie'], wake: ['read', 'let', 'lean'], feast: ['lean', 'tie', 'read'], moon: ['let', 'first', 'lean'], seven: ['lean', 'first', 'rest'] };
  R.Fire = { EDGE: EDGE, OFFER: OFFER,
    offer: function (id) { return (OFFER[id] || ['lean', 'read', 'rest']).slice(); },
    say: function (p) { return p.id === 'lean' ? 'LEAN: ' + NAME[p.up] + ' +' + C.leanUp + ', ' + NAME[p.down] + ' -' + C.leanDown : EDGE[p.id] ? EDGE[p.id].sub : ''; }
  };

  function inside(b, x, y) { return x >= b.x && x < b.x + b.w && y >= b.y && y < b.y + b.h; }
  var fire = {
    enter: function (a) {
      var E = R.Engine, run = R.Game.run, id = run && run.order ? run.order[run.fight] : null, def = id && R.Fights.get(id), s = def && def.sentence && R.Rule.sentences[def.sentence];
      fire.next = a.next; fire.pr = null; fire.armed = false; fire.upK = null; fire.room = id;
      fire.name = def ? def.name : 'FIGHT ' + ((run ? run.fight : 0) + 1); if (id === 'seven') fire.name = 'THE LAST FIGHT';
      fire.rule = id === 'seven' ? 'HOW YOU ENDED THE OTHER SIX DECIDES WHO HE IS.' : (s && s.text) || '';
      Book.pick(null);
      fire.set('top');
      E.after(0.4, function () { fire.armed = true; });
      try { R.Audio.music('bonfire', 1); } catch (e) { /* silent */ }
    },
    // A step is a list of buttons: { id, label, sub, c (edge colour) }.
    set: function (step) {
      var f = Book.fire(), tears = R.Game.run ? R.Game.run.tears : {}, list = [], i, y, n;
      fire.step = step; fire.banked = f.banked;
      if (step === 'top') {
        R.Fire.offer(fire.room).forEach(function (id) { list.push({ id: id, label: EDGE[id].label, sub: EDGE[id].sub }); });
        R.MOVES.forEach(function (k) { if (tears[k] > 0) list.push({ id: 'mend' + k, label: 'MEND', sub: 'YOUR ' + NAME[k] + ' IS WHOLE AGAIN', c: Book.COL[k] }); });
        f.pages.forEach(function (k) { list.push({ id: 'burn' + k, label: 'BURN HIS PAGE', sub: 'HIS ' + NAME[Book.answer(k)] + ' LOSES ITS +' + C.page, c: 11 }); });
        list.push({ id: 'none', label: 'TAKE NOTHING', small: true });
      } else {
        R.MOVES.forEach(function (k) { if (step === 'up' || k !== fire.upK) list.push({ id: k, label: 'YOUR ' + NAME[k], sub: step === 'up' ? 'HITS ' + C.leanUp + ' HARDER' : 'HITS ' + C.leanDown + ' LIGHTER', c: Book.COL[k] }); });
        list.push({ id: 'back', label: 'BACK' });
      }
      fire.head = step === 'top' ? (fire.room === 'seven' ? 'TAKE ONE. IT LASTS TO THE END.' : 'TAKE ONE. IT LASTS ONE FIGHT.') : step === 'up' ? 'WHICH HITS HARDER?' : 'AND WHICH LIGHTER?';
      y = 126; n = list.length; if (step === 'top') n--;     // TAKE NOTHING is a low bar under the cards
                                  // up to five cards fit whole; more (rare) are drawn lower
      var h = Math.min(30, Math.floor((R.Engine.H - y - (step === 'top' ? (f.banked > 0 ? 47 : 25) : 6)) / n) - 3);
      for (i = 0; i < list.length; i++) { list[i].x = 10; list[i].w = 160; list[i].y = y; list[i].h = list[i].small ? 16 : h; y += list[i].h + 3; }
      fire.b = list; fire.foot = y;
    },
    draw: function (g) {
      var E = R.Engine, D = R.D, t = E.time, f = Math.floor(t * 7) % 3, i, b, down, two;
      D.rect(g, 0, 0, E.W, E.H, 1);
      D.poly(g, [76, 50, 82, 22 - f * 2, 90, 8 + f * 3, 98, 24 - f, 104, 50], 20); D.poly(g, [82, 50, 86, 32 + f, 90, 22 - f * 2, 95, 34, 98, 50], 22);
      D.rect(g, 68, 50, 44, 3, 13);
      R.Fig.draw(g, { who: 'p', pose: 'kneel', x: 40, y: 53, s: 1, cols: { body: 3, inner: 4, dark: 1 }, noBlade: true });
      R.Fig.draw(g, { who: 'r', pose: 'kneel', x: 142, y: 53, s: 1, flip: true, t: Math.floor(t * 12) / 12, cols: { body: 2, inner: 2, mask: 10, scarf: 18, blade: 8, spent: 5 }, hand: R.Rule.makeHand(R.Cfg.hand), noBlade: false });
      R.Font.draw(g, 'NEXT: ' + fire.name, 90, 63, 23, { align: 'center' });
      D.para(g, fire.rule, 90, 73, 172, 10);
      R.Font.draw(g, fire.head, 90, 115, 23, { align: 'center' });
      for (i = 0; i < fire.b.length; i++) {
        b = fire.b[i]; down = fire.pr === b.id; two = b.sub && b.h >= 22;
        D.rect(g, b.x, b.y, b.w, b.h, down ? 10 : b.c || 4); D.rect(g, b.x + 1, b.y + 1, b.w - 2, b.h - 2, down ? 10 : 2);
        R.Font.draw(g, two || !b.sub ? b.label : b.sub, 90, b.y + (two ? Math.floor((b.h - 18) / 2) : (b.h - 7) >> 1), down ? 1 : 10, { align: 'center' });
        if (two) R.Font.draw(g, b.sub, 90, b.y + Math.floor((b.h - 18) / 2) + 11, down ? 1 : 8, { align: 'center' });
      }
      if (fire.banked > 0 && fire.step === 'top') {          // what the pages you won are for: said here, and nowhere in a fight
        var won = T.won(fire.banked);
        R.Font.draw(g, won[0], 90, fire.foot + 3, 23, { align: 'center' });
        R.Font.draw(g, won[1], 90, fire.foot + 14, 10, { align: 'center' });
      }
    },
    done: function (lines, what) { fire.armed = false; fire.next(lines, what); },
    pick: function (id) {
      var run = R.Game.run, k = id.slice(-1);
      if (!fire.armed) return;
      sfx(id === 'back' ? 'tick' : 'select');
      if (id === 'back') return fire.set(fire.step === 'down' ? 'up' : 'top');
      if (fire.step === 'up') { fire.upK = id; return fire.set('down'); }
      if (fire.step === 'down') { Book.pick({ id: 'lean', up: fire.upK, down: id }); return fire.done([R.Fire.say(Book.picked()) + '.'], { pick: 'lean', mended: null }); }
      if (id === 'none') return fire.done(['YOU TAKE NOTHING FROM THIS FIRE.'], { pick: null, mended: null });
      if (id === 'lean') return fire.set('up');
      if (id.slice(0, 4) === 'mend') { run.tears[k] = 0; R.Game.save(); sfx('seal'); return fire.done(['YOUR ' + NAME[k] + ' IS WHOLE AGAIN.'], { pick: 'mend', mended: k }); }
      if (id.slice(0, 4) === 'burn') { Book.burnAt(k); sfx('guard_break'); return fire.done(['HIS PAGE ON YOUR ' + NAME[k] + ' BURNS.'], { pick: 'burn', mended: null }); }
      Book.pick({ id: id });
      fire.done([EDGE[id].label + ': ' + EDGE[id].sub + '.'], { pick: id, mended: null });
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
