// SHOW ME MY RIVAL - the house: the held moment of the Toll (SEVENTH_PACING.md). Pure rules: no screen, no clock, no dice but the caller's.
//
// In the seventh fight's fifth place, once the bell has fallen on one of you, the house that is its clapper comes down between you. It will come by PASSES times,
// and every time both of you put a shoulder to it. It is not a question of what beats what, and nobody can break it off. The question is how much.
//   Each of you has so much breath, and it has to last: whoever struck when the bell fell has FULL, the other one less.
//   A push takes one breath, two or three of them. One must be left for every pass still to come.
//   Every pass comes down harder than the one before it (HITS): whoever always pushes with all he can is out of breath when it counts.
//   Whoever pushed harder sends the house into the other: HIT. As hard as each other: it stays, and the next pass is worth as much more.
//   Into the last pass goes everything that is left, so nobody chooses there: whoever has saved more has it.
// Both see at any time what the other has left. The three buttons say how much: S one, G two, F three. He learns nothing from it about how you fight.
//
// State: duel.altar.heave = { p, r: breath left, n: passes so far, carry: what the ties have left on it, by: who struck when the bell fell, path } while it is open;
// duel.altar.heaves: how many this movement has had. Plain data, saved with the duel.
(function (R) {
  'use strict';
  var MOVES = ['S', 'G', 'F'], AMT = { S: 1, G: 2, F: 3 };
  var T = {
    PASSES: 4,
    FULL: 10, LESS: 9,     // breath
    HITS: [3, 3, 4, 5],    // what each pass does to the one it is sent into. Were they all alike, or the first the hardest, pushing with all you can would be as good as any plan
    HIT: 3,                // the pictures show one blow for each so much of it
    FORCED: 6,             // what a pass does at the most where you have only one push left to choose. Not the last one, into which everything goes
    MOST: 9,               // and it never does more than that, however long it has hung there
    END: 8,                // what it is worth to him to end it here, over the health: he plays harder for a pass that can kill
    TRUE: [0.6, 0.5, 0.45] // how often what he shows is true at each pass, before what he knows of the player
  };

  function of(duel) { return (duel && duel.altar && duel.altar.heave) || null; }
  function can(duel, res) {
    var a = duel && duel.altar;
    return !(!a || a.soul || a.act !== 5 || a.heave || a.heaves || duel.over || !res || !res.winner || res.known || !res.doubled || R.Altar.soon(duel) || res.stagger || res.beat !== null && res.beat !== undefined);
  }
  function open(duel, res) {
    var a = duel.altar, w = res.winner;
    a.heave = { p: w === 'p' ? T.FULL : T.LESS, r: w === 'r' ? T.FULL : T.LESS, n: 0, carry: 0, by: w, path: '' }; a.heaves = (a.heaves | 0) + 1;
    return a.heave;
  }
  function kinds(left, n) { return MOVES.filter(function (m) { return left - AMT[m] >= T.PASSES - 1 - n; }); }
  function hit(k, n, carry) { return Math.min(T.MOST, T.HITS[n] + carry); }
  function comes(k) { var h = hit(k, k.n, k.carry); return kinds(k.p, k.n).length < 2 ? Math.min(h, T.FORCED) : h; }      // this pass, as it is shown and as it lands
  function next(k, n, carry, a, b) { return a === b ? hit(k, n, carry) : 0; }

  // What a position is worth to the Rival, in health, when both spend their breath as well as it can be spent
  function worth(q, p, r, n, carry, hp, php, memo) {
    var k;
    if (n === T.PASSES - 1) return goes(q, p, r, n, carry, hp, php, null);
    k = [p, r, n, carry, hp, php].join('/'); if (k in memo) return memo[k];
    return (memo[k] = R.Brain.equilibrium(table(q, p, r, n, carry, hp, php, memo), kinds(r, n), kinds(p, n)).value);
  }
  // a and b into pass n, and what comes after it. hp: his health, php: yours
  function goes(q, a, b, n, carry, hp, php, on) {
    var h = hit(q, n, carry);
    if (a > b) return h >= hp ? -hp - T.END : -h + (on ? on(0, hp - h, php) : 0);
    if (a < b) return h >= php ? n === T.PASSES - 1 ? php - 1 : php + T.END : h + (on ? on(0, hp, php - h) : 0);
    return on ? on(h, hp, php) : 0;
  }
  function table(q, p, r, n, carry, hp, php, memo) {
    var o = {}, lp = kinds(p, n), lr = kinds(r, n);
    MOVES.forEach(function (x) { o[x] = {}; MOVES.forEach(function (y) {
      var a = AMT[y], b = AMT[x];
      o[x][y] = lr.indexOf(x) >= 0 && lp.indexOf(y) >= 0 ? goes(q, a, b, n, carry, hp, php, function (c, h, u) { return worth(q, p - a, r - b, n + 1, c, h, u, memo); }) : 0;
    }); });
    return o;
  }
  function payoff(duel) { var k = of(duel); return table(k, k.p, k.r, k.n, k.carry, duel.r.hp, duel.p.hp, {}); }
  function legal(duel, side) { var k = of(duel); return kinds(k[side], k.n); }
  // One answer. What the player likes to strike with says nothing about his breath, so he plays the numbers, not the player
  function seal(duel, brain, q) {
    var c = {}, k, s;
    for (k in q) c[k] = q[k];
    c.payoff = payoff(duel); c.legalR = legal(duel, 'r'); c.legalP = legal(duel, 'p'); c.exploit = 0; c.honestyBase = T.TRUE[of(duel).n];
    s = brain.commit(c); s.beat = null; s.shown = true;
    return s;
  }
  // Names this answer for everything that is counted by turns (the sign on his body).
  function key(duel) { return duel.turn + 'h' + of(duel).n; }

  // What the player can see: all of it but how hard he will push. after[m]: what is left with that push, and what that will be in the last pass if every pass before it takes one
  function odds(duel) {
    var k = of(duel);
    if (!k) return null;
    return { by: k.by, p: k.p, r: k.r, n: k.n, of: T.PASSES, left: T.PASSES - k.n, hit: comes(k), next: hit(k, k.n + 1, hit(k, k.n, k.carry)), truth: T.TRUE[k.n], hp: duel.r.hp, php: duel.p.hp, can: kinds(k.p, k.n), his: kinds(k.r, k.n) };
  }

  // The house goes by once. forced: you had nothing to choose here, and then it does not kill you. Returns { a, b: how hard each pushed, winner, n: what it did, carry, events }
  // last: the one with nothing left after it. Even there, it comes down between you: half of it for each, and it kills nobody.
  function pass(duel, k, a, b, forced, last) {
    var i = last ? T.PASSES - 1 : k.n, o = { a: a, b: b, winner: a > b ? 'p' : a < b ? 'r' : null, n: 0, was: k.carry, carry: 0, events: [] }, side, w = last ? hit(k, i, k.carry) : comes(k);
    k.p -= a; k.r -= b;
    if (o.winner) { side = o.winner === 'p' ? 'r' : 'p'; o.n = w; if (side === 'p' && forced) o.n = Math.min(o.n, duel.p.hp - 1); o.events = R.Combat.strike(duel, side, o.n, 'house').events; }
    else if (last) { side = Math.floor(hit(k, i, k.carry) / 2); o.both = { p: Math.min(side, duel.p.hp - 1), r: Math.min(side, duel.r.hp - 1) }; ['r', 'p'].forEach(function (s) { if (o.both[s] > 0) o.events = o.events.concat(R.Combat.strike(duel, s, o.both[s], 'house').events); }); }
    k.carry = o.carry = next(k, i, k.carry, a, b); k.path += o.winner || 'c'; o.p = k.p; o.r = k.r;
    return o;
  }
  // One push. Returns { pm, rm, i: which pass it was, one: that pass, last: the one that nobody chose, if it came to it, done, over, turn }
  function play(duel, pm, rm) {
    var k = of(duel), o = { pm: pm, rm: rm, i: k.n, turn: key(duel), one: null, last: null, done: false, over: null };
    o.one = pass(duel, k, AMT[pm], AMT[rm], kinds(k.p, k.n).length < 2); k.n++;
    if (!duel.over && k.n === T.PASSES - 1) { o.last = pass(duel, k, k.p, k.r, true, true); k.n++; }
    o.over = duel.over; o.done = !!duel.over || k.n >= T.PASSES;
    if (o.done) duel.altar.heave = null;
    return o;
  }

  function sane(a) {
    var k = a.heave;
    return k === undefined || k === null || !!(typeof k === 'object' && a.act === 5 && k.n >= 0 && k.n < T.PASSES - 1 && k.n === Math.floor(k.n) && (k.by === 'p' || k.by === 'r') && k.carry >= 0 && k.carry <= T.MOST && k.carry === Math.floor(k.carry) && (k.big === undefined || k.big >= 0 && k.big < T.PASSES && k.big === Math.floor(k.big)) &&
      ['p', 'r'].every(function (s) { return k[s] === Math.floor(k[s]) && k[s] >= T.PASSES - k.n && k[s] <= (k.by === s ? T.FULL : T.LESS) - k.n; }) && typeof k.path === 'string' && k.path.length === k.n && /^[prc]*$/.test(k.path));
  }

  R.Heave7 = { TUNE: T, AMT: AMT, of: of, can: can, open: open, seal: seal, key: key, odds: odds, payoff: payoff, legal: legal, play: play, sane: sane };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
