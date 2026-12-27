// SHOW ME MY RIVAL 2.0 - R.Book through a run: it listens on R.Bus, keeps the book in the save (data.book) and gives
// the scenes its facts and its words. The rule itself is book.rule.js. Nothing here draws by itself except
// R.Book.draw, which a scene may call for the strip of pages.
// The screens of the book are book.scene.js. (This file is book.run.js so that the build, which is alphabetical,
// puts it after book.rule.js.)
//   data.book = { run: B (see book.rule.js), carry:[kinds for the next run], ever:{ wrote, turned, burnt, runs },
//                 owed: health a burnt page still costs at the next fight, lean: { up, down } | null, the standing lean, sure: sure hits of this run's last fight }
(function (R) {
  'use strict';
  var Book = R.Book, NAME = R.NAME, S;
  function data() {
    var d = R.Save.data, b = d.book;
    if (!b || typeof b !== 'object') b = d.book = {};
    b.run = Book.sane(b.run); b.carry = Book.sane({ held: b.carry }).held;
    if (!b.ever || typeof b.ever !== 'object') b.ever = {};
    ['wrote', 'turned', 'burnt', 'runs'].forEach(function (k) { if (typeof b.ever[k] !== 'number') b.ever[k] = 0; });
    if (typeof b.owed !== 'number' || !(b.owed >= 0)) b.owed = 0;
    if (typeof b.sure !== 'number' || !(b.sure >= 0)) b.sure = 0;
    if (!b.lean || typeof b.lean !== 'object' || R.MOVES.indexOf(b.lean.up) < 0 || R.MOVES.indexOf(b.lean.down) < 0 || b.lean.up === b.lean.down) b.lean = null;
    return b;
  }
  function save() { R.Save.commit(); }

  // ---- the words (capitals, at most 28 letters a line: the scene's one line of text) ----
  var T = Book.text = {
    write: function (k) { return ['HE WRITES: ' + NAME[k] + ', TWICE', 'HIS ' + NAME[Book.answer(k)] + ' HITS ' + R.Cfg.book.page + ' HARDER']; },
    crack: function (k) { return ['THE PAGE ON ' + NAME[k] + ' CRACKS', 'ONCE MORE AND IT IS YOURS']; },
    turn: function (k) { return ['THE PAGE IS YOURS', 'YOUR ' + NAME[k] + ' HITS 1 HARDER']; },
    held: function (k) { return ['HE HAS READ YOUR ' + NAME[k], 'HIS ' + NAME[Book.answer(k)] + ' HITS ' + R.Cfg.book.page + ' HARDER']; },
    warn: 'HE WRITES',                                // on a button whose blow would be written if it lands
    fire: ['BURN A PAGE?', 'YOU START THE NEXT FIGHT 2 DOWN'], keep: 'KEEP THEM', burn: 'BURN IT', none: 'HE HOLDS NO PAGE ON YOU',
    won: function (n) {                                // pages you turned, and what each is for; only sureMax of them count
      var h = Math.min(n, R.Cfg.book.sureMax);
      return ['YOU WON ' + n + (n === 1 ? ' PAGE FROM HIM' : ' PAGES FROM HIM'), 'IN FIGHT 7 HE STARTS ' + h * R.Cfg.book.sure + ' DOWN'];
    },
    cash: function (n) { return n === 1 ? 'ONE PAGE: HE BELIEVED IT' : n + ' PAGES: HE BELIEVED THEM'; },
    carry: function (n) { return n === 1 ? 'HE TAKES 1 PAGE ALONG' : 'HE TAKES ' + n + ' PAGES ALONG'; }
  };
  // The two lines for what the book did in an exchange, or null. A scene shows them after the blow.
  Book.say = function (res) {
    for (var i = 0; res && res.ev && i < res.ev.length; i++) if (res.ev[i].t === 'book') {
      var e = res.ev[i], turned = null;
      for (var j = 0; j < res.ev.length; j++) if (res.ev[j].t === 'book' && res.ev[j].what === 'turn') turned = res.ev[j];
      e = turned || e;                                   // the turn is the news if two things happened
      return T[e.what](e.k);
    }
    return null;
  };

  // ---- the run ----
  Book.run = function () { return data().run; };
  // What the fire shows: the pages he holds, and what burning one costs. burnAt(k) burns it and returns the cost.
  Book.fire = function () { var b = data().run; return { pages: b.held.slice(), cost: R.Cfg.book.burn, banked: b.banked }; };
  Book.leanOn = function (up, down) { var d = data(); d.lean = up ? { up: up, down: down } : null; save(); };
  Book.leaning = function () { return data().lean; };
  Book.burnAt = function (k) { var d = data(), c = Book.burn(d.run, k); if (c) { d.ever.burnt++; d.owed += c; save(); } return c; };

  var B = R.Bus;
  B.on('run.start', function () { var d = data(); d.run = Book.start(d.carry); d.carry = []; d.owed = 0; d.sure = 0; d.lean = null; d.ever.runs++; save(); });
  // e.F is the fight that is about to begin. In the first stage of fight 7 the banked pages are cashed:
  // e.F.book.cashed = [3, 3] tells the scene what to play before the first exchange.
  B.on('fight.start', function (e) {
    if (!e || !e.F) return;
    var d = data(), last = e.fight === 7 || !!e.form;
    var df = R.Fights && R.Fights.get(e.room); if (df && df.book === false) return;      // a fight without the book
    if (e.F.book) return;                               // a fight taken up again from the save has its book already
    Book.enter(d.run, e.F);
    if (d.lean) { Book.lean(e.F, d.lean.up, d.lean.down); e.F.book.lean = { up: d.lean.up, down: d.lean.down }; }     // stands until it is aimed anew at a fire
    if (d.owed > 0) { e.F.book.owed = Math.min(d.owed, e.F.p.hp - 1); e.F.p.hp -= e.F.book.owed; }     // a burnt page: until this fight is won
    if (last && (!e.stage || e.stage === 1)) {          // the sure hits come again each time this stage begins again
      if (d.run.banked > 0) { e.F.book.cashed = Book.cash(d.run, e.F, null); d.sure = e.F.book.cashed.length; }
      else if (d.sure > 0) e.F.book.cashed = Book.cash({ banked: d.sure }, e.F, null);
    }
    save();
  });
  B.on('fight.end', function (e) {
    if (!e) return;
    var d = data(), F = e.F || Book.last, out;
    if (!F || !F.book || F.book.left) return;
    out = Book.leave(d.run, F); F.book.left = true;
    if (e.winner === 'p') d.owed = 0;
    d.ever.wrote += out.wrote.length; d.ever.turned += out.turned.length; save();
  });
  // The fight.end event carries no F, so the newest one is remembered from the exchanges.
  B.on('exchange', function (e) { if (e && e.F) Book.last = e.F; });
  B.on('fight.start', function (e) { if (e && e.F) Book.last = e.F; });
  B.on('run.end', function () { var d = data(); d.carry = Book.carry(d.run); save(); });

  // ---- the strip of pages: one leaf for each page, 18 wide and 12 high, from x to the right ----
  // An open page is parchment with your kind's letter, his answer's colour as its edge and a notch for each crack.
  // A turned page lies on your side: dark, with a light letter.
  var COL = { S: 18, G: 27, F: 30 }, PAPER = 11, INK = 15, MINE = 4, LIGHT = 10;      // palette: blood red, cold teal, feint violet
  Book.COL = COL;
  Book.draw = function (g, F, x, y) {
    var ps = Book.pages(F), i, p, hex = R.Pal.hex, X;
    for (i = 0; i < ps.length; i++) {
      p = ps[i]; X = x + i * 20;
      g.fillStyle = hex[1]; g.fillRect(X, y, 18, 12);
      g.fillStyle = hex[p.st === 'open' ? PAPER : MINE]; g.fillRect(X + 1, y + 1, 16, 10);
      g.fillStyle = hex[COL[p.st === 'open' ? p.a : p.k]]; g.fillRect(X + 1, y + 9, 16, 2);
      if (R.Font) R.Font.draw(g, NAME[p.k].charAt(0) + (p.st === 'open' ? '' : '+' + p.bonus), X + 2, y + 1, p.st === 'open' ? COL[p.k] : LIGHT);
      if (p.st === 'open') { g.fillStyle = hex[INK]; for (var c = 0; c < p.cracks; c++) { g.fillRect(X + 11 + c * 3, y + 1, 1, 3); g.fillRect(X + 12 + c * 3, y + 4, 1, 3); } }
    }
    return ps.length * 20;
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
