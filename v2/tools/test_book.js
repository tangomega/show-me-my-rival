// Unit tests of the book (v2/src/book/book.rule.js) against the rule sheet v3. Usage: node v2/tools/test_book.js
'use strict';
const R = require('./load.js')();
const Rule = R.Rule, Book = R.Book;
let fails = 0, n = 0;
function eq(a, b, msg) { n++; if (JSON.stringify(a) !== JSON.stringify(b)) { fails++; console.log('FAIL ' + msg + ': got ' + JSON.stringify(a) + ', want ' + JSON.stringify(b)); } }
const big = { tieSecond: 'health', /* these checks were written on the tie of sheet 5; the book does not depend on it */  hpP: 99, hpR: 99, tearAt: 0 };
const w = (F, side, k) => Rule.weight(F, side, Rule.slotOf(F, side, k));
const PG = R.Cfg.book.page;
const what = res => res.ev.filter(e => e.t === 'book').map(e => e.what + ':' + e.k);

// A fight without the book is the bare rule.
(function () {
  const A = Rule.newFight({ cfg: big }), B = Rule.newFight({ cfg: big });
  Book.open(B, []);
  const seq = [['S', 'G'], ['G', 'S'], ['F', 'F'], ['S', 'F'], ['G', 'G'], ['F', 'S']];
  for (const [p, r] of seq) { const a = Rule.resolve(A, p, r), b = Rule.resolve(B, p, r); eq([b.won, b.dmg], [a.won, a.dmg], 'no page, same exchange ' + p + r); }
  eq(A.book, undefined, 'a fight without F.book stays without');
})();
// Twice in a row writes; his answer hits 2 harder, both blows, also after his hand comes back.
(function () {
  const F = Rule.newFight({ cfg: big }); Book.open(F, []);
  let r = Rule.resolve(F, 'S', 'F'); eq(what(r), [], 'one landing writes nothing'); eq(F.book.row, 'S', 'the row is Strike');
  eq(Book.wouldWrite(F, 'S'), true, 'a second Strike would be written'); eq(Book.wouldWrite(F, 'G'), false, 'a Guard would not');
  const before = w(F, 'r', 'G');
  r = Rule.resolve(F, 'S', 'F'); eq(what(r), ['write:S'], 'the second in a row writes');
  eq(w(F, 'r', 'G'), before + 1 + PG, 'his Guard: one more blow thrown, and the page on top');
  eq(Book.pages(F).map(p => [p.k, p.a, p.st, p.bonus]), [['S', 'G', 'open', PG]], 'the page as facts');
  eq(w(F, 'r', 'S'), 3, 'his Strike is as it was');
  r = Rule.resolve(F, 'G', 'G');                        // even in kind and health? no: he has less health, he takes it
  eq([r.won, r.dmg], ['r', 3 + PG], 'his heavier Guard lands for more');
  eq(F.book.row, 'S', 'his hit leaves the row as it is');
  Rule.resolve(F, 'F', 'S'); Rule.resolve(F, 'F', 'S'); Rule.resolve(F, 'G', 'G');
  eq([Rule.live(F, 'r'), w(F, 'r', 'G')], [6, 1 + PG], 'a new hand: his Guards still carry the page');
})();
// A hit of his between two landings does not count, nor does an even tie: the page is written all the same.
(function () {
  let F = Rule.newFight({ cfg: big }); Book.open(F, []);
  Rule.resolve(F, 'S', 'F'); Rule.resolve(F, 'F', 'S'); let r = Rule.resolve(F, 'S', 'F'); eq(what(r), ['write:S'], 'Strike, his hit, Strike: a page');
  F = Rule.newFight({ cfg: big }); Book.open(F, []);
  Rule.resolve(F, 'S', 'F'); r = Rule.resolve(F, 'G', 'G'); eq(r.won, 'r', 'he has less health and takes that tie');
  F = Rule.newFight({ cfg: big }); Book.open(F, []);
  r = Rule.resolve(F, 'G', 'G'); eq(r.won, null, 'an even tie'); Rule.resolve(F, 'S', 'F'); F.p.hp = F.r.hp;
  r = Rule.resolve(F, 'G', 'G'); eq(r.won, null, 'another even tie'); r = Rule.resolve(F, 'S', 'F'); eq(what(r), ['write:S'], 'an even tie does not break the row');
  F = Rule.newFight({ cfg: big }); Book.open(F, []);
  Rule.resolve(F, 'S', 'F'); r = Rule.resolve(F, 'G', 'S'); eq([what(r), F.book.row], [[], 'G'], 'another kind lands: the row moves on');
})();
// A tie you take counts as landing.
(function () {
  const F = Rule.newFight({ cfg: big }); Book.open(F, []);
  F.p.hp = 50; Rule.resolve(F, 'S', 'S');             // less health: yours
  const r = Rule.resolve(F, 'S', 'F'); eq(what(r), ['write:S'], 'a tie won, then a win: written');
})();
// Beat the answer twice: cracked, then turned. His bonus goes, yours comes, and it is not written again in this fight.
(function () {
  const F = Rule.newFight({ cfg: big }); Book.open(F, ['S']);
  eq(Book.pages(F).map(p => p.from), ['held'], 'a page he brought'); eq(w(F, 'r', 'G'), 1 + PG, 'it counts from the first blow');
  let r = Rule.resolve(F, 'F', 'G'); eq(what(r), ['crack:S'], 'Feint beats his Guard: cracked'); eq(w(F, 'r', 'G'), 2 + PG, 'still heavier');
  r = Rule.resolve(F, 'F', 'G'); eq(what(r), ['turn:S', 'write:F'], 'again: turned, and Feint twice in a row is written in its place');
  eq(Rule.left(F, 'r', 'G'), 0, 'his Guards are spent'); const mine = w(F, 'p', 'S');
  eq(mine, 3 + 1, 'your Strike hits 1 harder');
  Rule.resolve(F, 'S', 'F'); r = Rule.resolve(F, 'S', 'F'); eq(what(r), [], 'a turned page is not written again');
  Rule.resolve(F, 'G', 'S'); Rule.resolve(F, 'G', 'S');
  eq(w(F, 'r', 'G'), 1, 'his Guard is plain again in the next hand'); eq(w(F, 'p', 'S'), 1 + 1, 'yours stays 1 harder');
  eq(Book.pages(F).filter(p => p.k === 'S').map(p => [p.st, p.bonus]), [['turned', 1]], 'the turned page as facts');
})();
// Looking ahead sees the page (peek carries F.book), and leaves the fight alone.
(function () {
  const F = Rule.newFight({ cfg: big }); Book.open(F, []);
  Rule.resolve(F, 'S', 'F'); const p = Rule.peek(F, 'S', 'F');
  eq([what(p), !!p.F.book.pages.S, F.book.pages.S], [['write:S'], true, null], 'peek writes on its copy only');
  const rng = R.RNG.create(5); const c = R.Mind.choose(F, rng, { depth: 2 }); eq(typeof c.k, 'string', 'the mind plays with the book in');
})();
// Through a run.
(function () {
  const B = Book.start(['S', 'S', 'X', 'G']); eq(B.held, ['S', 'G'], 'a carried book is cleaned');
  let F = Rule.newFight({ cfg: big }); Book.enter(B, F);
  Rule.resolve(F, 'F', 'G'); Rule.resolve(F, 'F', 'G');                 // turns the Strike page, and Feint landed twice in a row
  const out = Book.leave(B, F); eq([out.turned, out.wrote, B.held, B.banked, B.wrote], [['S'], ['F'], ['G', 'F'], 1, 1], 'after the fight: one banked, one new page, one still his');
  eq([Book.burn(B, 'G'), Book.burn(B, 'G'), B.held, B.burnt], [true, false, ['F'], 1], 'a page burns once');
  B.banked = 5; F = Rule.newFight({ cfg: { hpR: 30 } }); Book.enter(B, F);
  eq([Book.cash(B, F), F.r.hp, B.banked], [[3, 3, 3], 21, 0], 'fight 7: three sure hits of 3 at most, then spent');
  F = Rule.newFight({ cfg: { hpR: 5 } }); B.banked = 3; eq([Book.cash(B, F), F.r.hp, F.over], [[3, 1], 1, null], 'sure hits never put him down');
  B.held = ['S', 'G', 'F']; eq(Book.carry(B), ['G', 'F'], 'the two newest go into the next run');
  eq(Book.sane(null), { held: [], banked: 0, wrote: 0, turned: 0, burnt: 0 }, 'an empty book from nothing');
})();
// LEAN: one kind 2 harder, another 1 lighter, never below 1.
(function () {
  const F = Rule.newFight({ cfg: big }); Book.open(F, []); Book.lean(F, 'S', 'F');
  eq([w(F, 'p', 'S'), w(F, 'p', 'G'), w(F, 'p', 'F')], [3, 1, 1], 'lean at the first blow: Strike 3, Feint not below 1');
  Rule.resolve(F, 'G', 'S'); Rule.resolve(F, 'G', 'S');
  eq([w(F, 'p', 'S'), w(F, 'p', 'F')], [5, 2], 'two blows later: Strike 2 over, Feint 1 under');
  eq(PG, 1, 'his page weighs 1 (sheet v9)');
})();
// What is taken at the fire lasts one fight: in the weights, the tie, the price of letting go, the health.
(function () {
  const at = (id, cfg) => { const F = Rule.newFight({ cfg: Object.assign({}, big, cfg) }); Book.open(F, []); Book.take(F, { id: id }); return F; };
  let F = at('first'); eq([w(F, 'p', 'S'), w(F, 'r', 'S')], [3, 1], 'open hard: his first blow is as it was'); Rule.resolve(F, 'S', 'F'); eq(w(F, 'p', 'G'), 2, 'only the first blow of the hand');
  F = at('tie', { tieSecond: 'none' }); eq(Rule.tieWinner(F, 'S'), 'p', 'the even tie is yours');
  let r = Rule.resolve(F, 'S', 'S'); eq([r.won, r.why, r.dmg], ['p', 'edge', 1], 'and lands'); eq(Rule.tieWinner(F, 'G'), null, 'the second even tie is even again');
  F = at('tie'); Rule.resolve(F, 'S', 'F'); r = Rule.resolve(F, 'S', 'S'); eq([r.why, F.p.edge.tie], ['fewer', 1], 'a tie won by having fewer does not use it up');
  F = at('let'); eq([Rule.letPrice(F, 'p'), Rule.letPrice(F, 'r')], [R.Cfg.book.let, R.Cfg.letCost], 'letting go is cheap for you only');
  F = at('rest'); eq([F.p.hp, F.p.max, F.r.hp], [102, 102, 99], 'rest: 3 up');
  F = Rule.newFight({ cfg: big }); Book.open(F, []); Book.take(F, { id: 'rest' }, false); eq(F.p.hp, 99, 'rest comes once in fight 7');
  const B = Book.start(['S']); F = Rule.newFight({ cfg: big }); Book.enter(B, F);
  Book.leave(B, F, false); eq(B.held, ['S'], 'a lost try keeps his page'); Book.leave(B, F, true); eq(B.held, [], 'a won fight uses it up');
})();
console.log(fails ? 'test_book: FAILED ' + fails + ' of ' + n : 'test_book: ALL PASS - ' + n + ' checks');
process.exit(fails ? 1 : 0);
