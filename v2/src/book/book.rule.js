// SHOW ME MY RIVAL 2.0 - R.Book, the rule (pure): what he writes about you, and what it does (rule sheet v3, "The book").
//   He writes a page when two blows of yours that land on him one after the other are of one kind (what he lands in
//   between does not count). His answer to that kind then hits 1 harder (rule sheet v9; it was 2).
//   Beat that answer twice and the page is yours: that kind hits 1 harder for you until the fight ends, and the page
//   is banked for fight 7, where each banked page is one sure hit of 3 at the start, three at most.
//   At a fire you pick one of three: MEND a tear, BURN a page he holds (the next fight starts 2 health down), or
//   LEAN (one kind of yours hits 2 harder and another 1 lighter, until you lean another way at a later fire). The fire is book.scene.js.
// A page is a fact: it has no odds and nothing about it is hidden. Lab: project files dossier/book-2.0/RESULTS.md.
//
// In a fight the book lives in F.book (plain JSON), and its weights are slot bonuses, so R.Rule.weight shows them,
// R.Rule.peek carries them and the Rival's mind sees a page coming when it looks ahead. A fight without F.book is
// untouched. "Lands" means the exchange is yours, by beating his blow or by taking a tie. An even tie and a blow of his
// that lands both leave the row as it is: only another kind of yours landing changes it. (Lab, 2026-12-25: when his
// hits broke the row a careful player saw about two pages in six fights; this way it is four to five.)
//   F.book = { row: null|'S'|'G'|'F' (the kind of yours that landed last),
//              pages: { S|G|F: null | { st:'open'|'turned', cracks, from:'fight'|'held' } } }   // keyed by YOUR kind
// Through a run the book is one more plain object (kept by book.run.js in the save):
//   B = { held:[kinds he holds, oldest first], banked:n, wrote:n, turned:n, burnt:n }
(function (R) {
  'use strict';
  var Rule = R.Rule, MOVES = R.MOVES;
  R.Cfg.book = { page: 1, turned: 1, cracks: 2, burn: 2, sure: 3, sureMax: 3, carry: 2, leanUp: 2, leanDown: 1 };   // page was 2 until sheet v9
  function num(F, key) { var c = F && F.cfg && F.cfg.book; return c && typeof c[key] === 'number' ? c[key] : R.Cfg.book[key]; }
  function answer(k) { return R.LOSES_TO[k]; }                  // his kind that beats your k
  function add(F, side, kind, n) { var s = F[side].slots; for (var i = 0; i < s.length; i++) if (s[i].k === kind) s[i].bonus = (s[i].bonus || 0) + n; }

  function write(F, k, from, ev) {
    F.book.pages[k] = { st: 'open', cracks: 0, from: from };
    add(F, 'r', answer(k), num(F, 'page'));
    if (ev) ev.push({ t: 'book', what: 'write', k: k, a: answer(k), n: num(F, 'page') });
  }
  // Put the book into a fight that is about to begin. held: the kinds he already has a page on.
  function open(F, held) {
    F.book = { row: null, pages: { S: null, G: null, F: null } };
    for (var i = 0; held && i < held.length; i++) if (MOVES.indexOf(held[i]) >= 0 && !F.book.pages[held[i]]) write(F, held[i], 'held', null);
    return F.book;
  }
  // Pages that were turned earlier in the same fight 7: they are yours from the first blow of this stage on.
  function keep(F, kinds) {
    if (!F || !F.book || F.book.kept) return;
    F.book.kept = true;
    for (var i = 0; kinds && i < kinds.length; i++) {
      var k = kinds[i], pg = F.book.pages[k]; if (MOVES.indexOf(k) < 0 || pg && pg.st === 'turned') continue;
      if (pg) add(F, 'r', answer(k), -num(F, 'page'));
      F.book.pages[k] = { st: 'turned', cracks: num(F, 'cracks'), from: 'kept' }; add(F, 'p', k, num(F, 'turned'));
    }
  }
  // A room that asks for the same kind twice does not also punish it: its sentence says noPage.
  function writes(F) { var s = Rule.sentenceOf(F); return !(s && s.noPage) && !(F.room && F.room.book === 0); }
  // After every exchange (called from inside R.Rule.resolve and peek, see the wrap below).
  function step(F, res) {
    var B = F.book, k, pk, pg;
    if (!B || !res || !res.won) return;
    if (res.won === 'r') return;
    pk = R.BEATS[res.r.k]; pg = B.pages[pk];                    // was the blow he lost with the answer of a page?
    if (pg && pg.st === 'open') {
      pg.cracks++;
      if (pg.cracks >= num(F, 'cracks')) {
        pg.st = 'turned'; add(F, 'r', res.r.k, -num(F, 'page')); add(F, 'p', pk, num(F, 'turned'));
        res.ev.push({ t: 'book', what: 'turn', k: pk, a: res.r.k, n: num(F, 'turned') });
      } else res.ev.push({ t: 'book', what: 'crack', k: pk, a: res.r.k, n: pg.cracks });
    }
    k = res.p.k;
    if (B.row === k && !B.pages[k] && writes(F)) write(F, k, 'fight', res.ev);
    B.row = k;
  }
  // The book rides on the rule: one wrap, put on once. peek must go through the wrapped resolve.
  if (!Rule.bookWrap) {
    var base = Rule.resolve;
    Rule.bookWrap = true;
    Rule.resolve = function (F, pm, rm) { var res = base(F, pm, rm); if (res && F.book) step(F, res); return res; };
    Rule.peek = function (F, pm, rm) { var C = Rule.clone(F), res = Rule.resolve(C, pm, rm); res.F = C; return res; };
  }

  // What a page says, as facts for the screen: { k, a, st, cracks, need, bonus }.
  function pages(F) {
    var out = [], B = F && F.book, i, p;
    for (i = 0; B && i < 3; i++) { p = B.pages[MOVES[i]]; if (p) out.push({ k: MOVES[i], a: answer(MOVES[i]), st: p.st, cracks: p.cracks, need: num(F, 'cracks'), bonus: p.st === 'open' ? num(F, 'page') : num(F, 'turned'), from: p.from }); }
    return out;
  }
  // Would kind k, landing now, make him write? (For the button: a fact, since only winning is uncertain.)
  function wouldWrite(F, k) { var B = F && F.book; return !!B && B.row === k && !B.pages[k] && writes(F); }

  // ---- through a run ----
  function sane(B) {
    B = B && typeof B === 'object' ? B : {};
    var held = [], i, k;
    for (i = 0; Array.isArray(B.held) && i < B.held.length; i++) { k = B.held[i]; if (MOVES.indexOf(k) >= 0 && held.indexOf(k) < 0) held.push(k); }
    function n(x) { return typeof x === 'number' && x >= 0 && x < 1e6 ? Math.floor(x) : 0; }
    return { held: held, banked: n(B.banked), wrote: n(B.wrote), turned: n(B.turned), burnt: n(B.burnt) };
  }
  // A new run: he brings the pages he kept from the last one.
  function start(carry) { return sane({ held: carry }); }
  function enter(B, F) { return open(F, B.held); }
  // The fight is over, whoever won: what he wrote he keeps, what you turned is yours.
  function leave(B, F) {
    var P = F && F.book && F.book.pages, i, k, at, out = { wrote: [], turned: [] };
    for (i = 0; P && i < 3; i++) {
      k = MOVES[i]; at = B.held.indexOf(k);
      if (!P[k]) continue;
      if (P[k].from === 'kept') continue;                          // counted when it was turned
      if (P[k].st === 'turned') { if (at >= 0) B.held.splice(at, 1); B.banked++; B.turned++; out.turned.push(k); if (P[k].from === 'fight') B.wrote++; }
      else if (at < 0) { B.held.push(k); B.wrote++; out.wrote.push(k); }
    }
    return out;
  }
  function burn(B, k) { var at = B.held.indexOf(k); if (at < 0) return 0; B.held.splice(at, 1); B.burnt++; return R.Cfg.book.burn; }
  // Fight 7 begins: every banked page is one sure hit. Returns the hits (he is never put down by them) and spends them.
  function cash(B, F, ev) {
    var n = Math.min(B.banked, num(F, 'sureMax')), hits = [], i, d;
    for (i = 0; i < n; i++) { d = Math.min(num(F, 'sure'), F.r.hp - 1); if (d <= 0) break; Rule.hurt(F, 'r', d, ev || null, 'book'); hits.push(d); }
    B.banked = 0;
    return hits;
  }
  // LEAN, chosen at a fire: put into a fight that is about to begin. Never below 1: R.Rule.weight sees to that.
  function lean(F, up, down) { if (MOVES.indexOf(up) >= 0) add(F, 'p', up, num(F, 'leanUp')); if (MOVES.indexOf(down) >= 0 && down !== up) add(F, 'p', down, -num(F, 'leanDown')); }
  // The run is over: the pages that go with him into your next one (the newest).
  function carry(B) { return B.held.slice(-R.Cfg.book.carry); }

  R.Book = { answer: answer, open: open, keep: keep, step: step, pages: pages, wouldWrite: wouldWrite,
    start: start, enter: enter, leave: leave, lean: lean, burn: burn, cash: cash, carry: carry, sane: sane };
})(globalThis.RIVAL = globalThis.RIVAL || {});
