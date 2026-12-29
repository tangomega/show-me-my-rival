// SHOW ME MY RIVAL - the same second again: the held blow of the Late Mirror (SEVENTH_PACING.md). Pure rules: no screen, no clock, no dice but the caller's.
//
// In the seventh fight's seventh place a clean hit does not arrive. The second it was struck in begins again, and again, and whatever you did in it is
// done again beside you: your moves step out of the glass, and stay.
//   Every exchange your new move meets his, and so does every move of yours that is still standing there.
//   One that beats his adds ECHO to what is on its way. One that he beats is broken, and does not come back. One that ties goes on standing.
//   Your own move counts for more, both ways (WIN, LOSE), and as much as his only lets it grow (TIE); unless he beat it, it is one of them from then on.
//   After LINKS exchanges it arrives: on him if it stands in your favour, else on you. As soon as it is as much as he has left it arrives at once.
// Before that you may let it come (B): he takes it, or you do, as it stands.
//
// State: duel.altar.echo = { list: your moves that stand there ('SG', the oldest first), val: what is on its way (> 0 to him, < 0 to you), n: exchanges so far,
// by: who struck first, first: with what, path } while it is open; duel.altar.echoes: how many this movement has had. Plain data, saved with the duel.
(function (R) {
  'use strict';
  var BEATS = R.BEATS || { S: 'F', G: 'S', F: 'G' }, MOVES = ['S', 'G', 'F'];
  var T = {
    LEAST: 2,              // a blow that takes less is not worth the second
    LATE: 2,               // not before this turn: the place shows its own rule first
    LINKS: 3,              // how often the second comes again
    WIN: [2, 2, 3],        // your own move wins that exchange
    LOSE: [4, 5, 6],       // or loses it
    TIE: 1,                // nobody wins it: what is on its way grows, wherever it goes
    ECHO: 2,               // every older one that wins it
    TRUE: [0.6, 0.5, 0.45] // how often his stance is true at each exchange, before what he knows of the player
  };

  function of(duel) { return (duel && duel.altar && duel.altar.echo) || null; }
  function won(pm, rm) { return pm === rm ? 0 : BEATS[pm] === rm ? 1 : -1; }
  function can(duel, res) {
    var a = duel && duel.altar, w = res && res.winner;
    if (!a || a.soul || a.act !== 7 || a.echo || a.echoes || duel.over || !w || res.stagger || res.beat !== null && res.beat !== undefined || duel.turn < T.LATE || R.Altar.owes(duel, null) || R.Altar.soon(duel)) return false;
    return (w === 'p' ? res.dmgR : res.dmgP) >= T.LEAST;
  }
  // Takes the blow back out of the health of the one it hit: it is only on its way.
  function open(duel, res) {
    var a = duel.altar, w = res.winner, n = w === 'p' ? res.dmgR : res.dmgP;
    if (w === 'p') { duel.r.hp += n; duel.tally.lostR -= n; } else { duel.p.hp += n; duel.tally.lostP -= n; }
    a.echo = { list: res.pm, val: w === 'p' ? n : -n, n: 0, by: w, first: w === 'p' ? res.pm : res.rm, path: '' }; a.echoes = (a.echoes | 0) + 1;
    return a.echo;
  }
  // What his move does to those that stand there: { add, list: who is left, broke: those he breaks, hits: how many beat it }
  function meet(list, rm) {
    var i, w, o = { add: 0, list: '', broke: '', hits: 0 };
    for (i = 0; i < list.length; i++) { w = won(list.charAt(i), rm); if (w < 0) o.broke += list.charAt(i); else o.list += list.charAt(i); if (w > 0) { o.add += T.ECHO; o.hits++; } }
    return o;
  }
  function next(list, val, n, pm, rm) {
    var o = meet(list, rm), w = won(pm, rm);
    return { val: val + o.add + (w > 0 ? T.WIN[n] : w < 0 ? -T.LOSE[n] : val > 0 ? T.TIE : val < 0 ? -T.TIE : 0), list: w < 0 ? o.list : o.list + pm, broke: o.broke, hits: o.hits };
  }
  // What a position is worth to the Rival, in health, when both play it as well as it can be played
  function worth(list, val, n, hp, memo) {
    var k, v;
    if (val >= hp || n >= T.LINKS) return -val;
    k = list.split('').sort().join('') + val + '/' + n; if (k in memo) return memo[k];
    v = R.Brain.equilibrium(table(list, val, n, hp, memo), MOVES, MOVES).value; return (memo[k] = Math.min(v, -val));
  }
  function table(list, val, n, hp, memo) {
    var o = {}; MOVES.forEach(function (r) { o[r] = {}; MOVES.forEach(function (p) { var q = next(list, val, n, p, r); o[r][p] = worth(q.list, q.val, n + 1, hp, memo); }); }); return o;
  }
  function payoff(duel) { var k = of(duel); return table(k.list, k.val, k.n, duel.r.hp, {}); }
  function seal(duel, brain, q) {
    var c = {}, k, s;
    for (k in q) c[k] = q[k];
    c.payoff = payoff(duel); c.legalR = MOVES.slice(); c.legalP = MOVES.slice(); c.honestyBase = T.TRUE[of(duel).n];
    s = brain.commit(c); s.beat = null; s.shown = true;
    return s;
  }
  // Names this answer for everything that is counted by turns (the sign on his body).
  function key(duel) { return duel.turn + 'e' + of(duel).n; }

  // What the player can see: who stands there, what is on its way, and what each of his moves would do to them.
  function odds(duel) {
    var k = of(duel), o;
    if (!k) return null;
    o = { list: k.list, val: k.val, lead: k.val, out: Math.abs(k.val), win: T.WIN[k.n], lose: T.LOSE[k.n], left: T.LINKS - k.n, truth: T.TRUE[k.n], hp: duel.r.hp, php: duel.p.hp, by: {} };
    o.outDead = -k.val >= duel.p.hp; MOVES.forEach(function (r) { o.by[r] = meet(k.list, r); });
    return o;
  }
  function fall(duel, val) {
    var side = val > 0 ? 'r' : val < 0 ? 'p' : null, n = Math.abs(val), r;
    duel.altar.echo = null;
    r = side ? R.Combat.strike(duel, side, n, 'echo') : { events: [] }; r.side = side; r.n = n;
    return r;
  }
  function out(duel) { var k = of(duel); return k ? fall(duel, k.val) : null; }

  // One exchange. Returns { pm, rm, winner, clash, was, val, before: who stood there, list, broke, hits, n, done, fall, over }.
  function play(duel, pm, rm) {
    var k = of(duel), w = won(pm, rm), q = next(k.list, k.val, k.n, pm, rm), o = { pm: pm, rm: rm, winner: w > 0 ? 'p' : w < 0 ? 'r' : null, clash: !w, was: k.val, val: q.val, before: k.list, list: q.list, broke: q.broke, hits: q.hits, n: k.n, done: false, fall: null, over: null, turn: key(duel) };
    k.list = q.list; k.val = q.val; k.n++; k.path += o.winner || 'c';
    if (k.n >= T.LINKS || k.val >= duel.r.hp) { o.done = true; o.fall = fall(duel, k.val); }
    o.over = duel.over;
    return o;
  }
  function sane(a) {
    var k = a.echo;
    return k === undefined || k === null || !!(typeof k === 'object' && a.act === 7 && k.n >= 0 && k.n < T.LINKS && k.n === Math.floor(k.n) && typeof k.list === 'string' && k.list.length <= k.n + 1 && /^[SGF]*$/.test(k.list) &&
      k.val === Math.floor(k.val) && Math.abs(k.val) < 60 && (k.by === 'p' || k.by === 'r') && MOVES.indexOf(k.first) >= 0 && typeof k.path === 'string' && k.path.length === k.n && /^[prc]*$/.test(k.path));
  }

  R.Echo7 = { TUNE: T, of: of, can: can, open: open, meet: meet, seal: seal, key: key, odds: odds, payoff: payoff, out: out, play: play, sane: sane };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
