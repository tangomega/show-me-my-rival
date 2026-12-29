// SHOW ME MY RIVAL - the strings: the held blow of the Wager (SEVENTH_PACING.md). Pure rules: no screen, no clock, no dice but the caller's.
//
// In the seventh fight's sixth place, once a bet has been settled, the blow that settled it does not land. The hand above pulls both of you off
// the boards, and it hangs between you. Each of you hangs by four strings: a Strike, a Guard, a Feint, and one more:
// of what you have played most in this movement, and of what he has, or in every second run of one that the run has chosen.
// Everybody sees all of them.
//   A move is a string. What you play snaps, and so does what he plays: nothing comes twice, and what is left is known.
//   Every exchange makes the blow heavier (GROW). It hangs over whoever lost the last one that had a winner.
//   With one string each nobody chooses any more: they play themselves, and the one it hangs over falls, with all of it.
//   It falls at once when nothing the two of them can still play would change who is behind.
// Before that you may let go (B): ahead, he takes what hangs there now; behind, you take it; even, nobody takes anything.
//
// State: duel.altar.knot = { p, r: the strings left ('FGSS'), lead: 1 while it hangs over him, -1 while it hangs over you, pot, n: exchanges so far, by: who hit first, first: with what, path } while it is open;
// duel.altar.knots: how many this movement has had. Plain data, saved with the duel.
(function (R) {
  'use strict';
  var BEATS = R.BEATS || { S: 'F', G: 'S', F: 'G' }, MOVES = ['S', 'G', 'F'];
  var T = {
    LEAST: 2,              // a blow that takes less is not worth a string
    LATE: 3,               // from this turn on any clean hit opens it, if no bet has been settled since the rule was shown
    LINKS: 3,              // exchanges with a choice in them; the fourth plays itself
    GROW: [2, 3, 4],       // what each of them adds to it
    GIVE: 1,               // the share that falls on you when you let go behind
    // how often his stance is true at each exchange, before what he knows of the player. Another order in every run: the odds are on the screen, and no run's answer is the next one's
    TRUE: [[0.6, 0.5, 0.45], [0.4, 0.65, 0.5], [0.5, 0.4, 0.65], [0.35, 0.5, 0.6]]
  };

  function of(duel) { return (duel && duel.altar && duel.altar.knot) || null; }
  function truth(k) { return T.TRUE[(k.v | 0) % T.TRUE.length][k.n]; }
  function sorted(s) { return s.split('').sort().join(''); }
  function kinds(s) { return MOVES.filter(function (m) { return s.indexOf(m) >= 0; }); }
  function count(s, m) { return s.split(m).length - 1; }
  function half(n) { return Math.ceil(n * T.GIVE); }
  // What a side has played most, the latest of them if several: its habit is the string it has twice
  function habit(moves, m) { var n = { S: 0, G: 0, F: 0 }, i, b = m; for (i = 0; i < moves.length; i++) n[moves[i]]++; for (i = moves.length - 1; i >= 0; i--) if (n[moves[i]] > n[b]) b = moves[i]; return b; }
  function won(pm, rm) { return pm === rm ? 0 : BEATS[pm] === rm ? 1 : -1; }
  // Over whom it hangs after this exchange: a clash changes nothing
  function swing(lead, pm, rm) { return won(pm, rm) || lead; }

  function can(duel, res) {
    var a = duel && duel.altar, w = res && res.winner;
    if (!a || a.soul || a.act !== 6 || a.knot || a.knots || duel.over || !w || res.stagger || res.beat !== null && res.beat !== undefined || R.Altar.owes(duel, null) || R.Altar.soon(duel)) return false;
    return (w === 'p' ? res.dmgR : res.dmgP) >= T.LEAST && !!(res.bet && res.bet.won || duel.turn >= T.LATE);
  }
  // This run's way, 0 to 3: from what the altar has of its own of every run (R.Altar.make: seed), and the exchanges it took to get here.
  function way(a) { return Math.abs(a.seed | 0) % T.TRUE.length; }
  // Takes the blow back out of the health of the one it hit, and hangs it between them.
  function open(duel, res) {
    var a = duel.altar, w = res.winner, n = w === 'p' ? res.dmgR : res.dmgP;
    if (w === 'p') { duel.r.hp += n; duel.tally.lostR -= n; } else { duel.p.hp += n; duel.tally.lostP -= n; }
    a.knot = { p: sorted('SGF' + habit(duel.p.moves, res.pm)), r: sorted('SGF' + (way(a) & 1 ? MOVES[(a.seed >> 3) % 3] : habit(duel.r.moves, res.rm))), lead: w === 'p' ? 1 : -1, pot: n, n: 0, by: w, first: w === 'p' ? res.pm : res.rm, path: '', v: way(a) }; a.knots = (a.knots | 0) + 1;
    return a.knot;
  }

  // Who can still be behind at the end: [the least you may lead by, the most]
  function range(p, r, lead) {
    var lo = 9, hi = -9;
    if (!p) return [lead, lead];
    kinds(p).forEach(function (a) { kinds(r).forEach(function (b) { var q = range(p.replace(a, ''), r.replace(b, ''), swing(lead, a, b)); lo = Math.min(lo, q[0]); hi = Math.max(hi, q[1]); }); });
    return [lo, hi];
  }
  function decided(k) { if (k.p.length === 1) return false; var q = range(k.p, k.r, k.lead); return q[0] > 0 || q[1] < 0 || !q[0] && !q[1]; }

  // What a position is worth to the Rival, in health, when both play it as well as it can be played. Everything it needs hangs there for all to see.
  function worth(p, r, lead, pot, n, memo) {
    var k = p + r + lead, v, o, b;
    if (k in memo) return memo[k];
    if (!p || p.length > 1 && n && decided({ p: p, r: r, lead: lead })) return lead > 0 ? -pot : lead < 0 ? pot : 0;
    if (p.length === 1) v = worth('', '', swing(lead, p, r), pot, n + 1, memo);
    else {
      o = table(p, r, lead, pot, n, memo); v = R.Brain.equilibrium(o, kinds(r), kinds(p)).value; b = lead > 0 ? -pot : lead < 0 ? half(pot) : 0; v = Math.min(v, b);
    }
    return (memo[k] = v);
  }
  function table(p, r, lead, pot, n, memo) {
    var o = {}, i, j, a, b;
    for (i = 0; i < 3; i++) { a = MOVES[i]; o[a] = {}; for (j = 0; j < 3; j++) { b = MOVES[j]; o[a][b] = r.indexOf(a) >= 0 && p.indexOf(b) >= 0 ? worth(p.replace(b, ''), r.replace(a, ''), swing(lead, b, a), pot + T.GROW[n], n + 1, memo) : 0; } }
    return o;
  }
  // What he seals against: value to the Rival by [his move][the player's].
  function payoff(duel) { var k = of(duel); return table(k.p, k.r, k.lead, k.pot, k.n, {}); }
  function legal(duel, side) { return kinds(of(duel)[side]); }
  // One answer. q: as for brain.commit, without payoff, legal moves and honesty.
  function seal(duel, brain, q) {
    var c = {}, k, s;
    for (k in q) c[k] = q[k];
    c.payoff = payoff(duel); c.legalR = legal(duel, 'r'); c.legalP = legal(duel, 'p'); c.honestyBase = truth(of(duel));
    s = brain.commit(c); s.beat = null; s.shown = true;
    return s;
  }
  // Names this answer for everything that is counted by turns (the sign on his body).
  function key(duel) { return duel.turn + 'k' + of(duel).n; }

  // What the player can see: the strings, who is ahead, what hangs there and what letting go would do.
  function odds(duel) {
    var k = of(duel), o, i, m;
    if (!k) return null;
    o = { p: k.p, r: k.r, lead: k.lead, pot: k.pot, next: k.pot + T.GROW[k.n], left: T.LINKS - k.n, out: k.lead > 0 ? k.pot : k.lead < 0 ? half(k.pot) : 0, truth: truth(k), hp: duel.r.hp, php: duel.p.hp, n: {} };
    o.kills = k.lead > 0 && k.pot >= duel.r.hp && !R.Altar.stands(duel, null); o.outDead = k.lead < 0 && o.out >= duel.p.hp;
    for (i = 0; i < 3; i++) { m = MOVES[i]; o.n[m] = count(k.p, m); }
    if (o.left === 1) {                          // the last choice: what is left after it plays itself, so its end is known. end[yours][his]: > 0 he falls, < 0 you, 0 both
      o.end = {}; kinds(k.p).forEach(function (a) { o.end[a] = {}; kinds(k.r).forEach(function (b) { o.end[a][b] = swing(swing(k.lead, a, b), k.p.replace(a, ''), k.r.replace(b, '')); }); });
    }
    return o;
  }

  function fall(duel, side, n, gave) {
    var a = duel.altar, r;
    a.knot = null;
    if (side === 'x') {
      n = Math.ceil(n / 2); r = R.Combat.strike(duel, 'r', n, 'knot'); r.both = !duel.over; if (r.both) r.events = r.events.concat(R.Combat.strike(duel, 'p', n, 'knot').events);
      r.side = 'x'; r.n = n; r.gave = false; return r;
    }
    r = side && n > 0 ? R.Combat.strike(duel, side, n, 'knot') : { events: [] }; r.side = side; r.n = side ? n : 0; r.gave = !!gave;
    return r;
  }
  function out(duel) {
    var k = of(duel);
    if (!k) return null;
    return k.lead > 0 ? fall(duel, 'r', k.pot) : k.lead < 0 ? fall(duel, 'p', half(k.pot), true) : fall(duel, null, 0);
  }

  // One exchange. fall: { side: who falls, 'p', 'r', 'x' both (n each; both: false when he was dead before you landed), n, events }. Returns { pm, rm, winner, clash, lead, pot, n, last: null or { pm, rm, winner, clash, lead }: the strings that played themselves (null too when it was decided before that), done, fall, over }.
  function play(duel, pm, rm) {
    var k = of(duel), o = { pm: pm, rm: rm, winner: null, clash: pm === rm, was: k.lead, lead: k.lead, pot: k.pot, n: k.n, last: null, done: false, fall: null, over: null, turn: key(duel) }, w;
    if (duel.altar.bet) duel.altar.bet.on = pm;            // what you played last is what he bets on next
    w = won(pm, rm); o.winner = w > 0 ? 'p' : w < 0 ? 'r' : null;
    k.p = k.p.replace(pm, ''); k.r = k.r.replace(rm, ''); k.lead = w || k.lead; k.pot += T.GROW[k.n]; k.n++; k.path += o.winner || 'c'; o.lead = k.lead; o.pot = k.pot;
    if (decided(k)) { o.done = true; o.fall = fall(duel, k.lead > 0 ? 'r' : k.lead < 0 ? 'p' : 'x', k.pot); }
    else if (k.p.length === 1) {
      w = won(k.p, k.r); o.last = { pm: k.p, rm: k.r, winner: w > 0 ? 'p' : w < 0 ? 'r' : null, clash: !w, lead: w || k.lead }; w = o.last.lead;
      o.done = true; o.fall = fall(duel, w > 0 ? 'r' : w < 0 ? 'p' : 'x', k.pot);
    }
    o.over = duel.over;
    return o;
  }

  function sane(a) {
    var k = a.knot;
    return k === undefined || k === null || !!(typeof k === 'object' && a.act === 6 && k.n >= 0 && k.n < T.LINKS && k.n === Math.floor(k.n) && (k.v === undefined || T.TRUE[k.v]) && [k.p, k.r].every(function (s) { return typeof s === 'string' && s.length === 4 - k.n && /^[SGF]+$/.test(s); }) &&
      k.pot > 0 && k.pot === Math.floor(k.pot) && k.lead === Math.floor(k.lead) && Math.abs(k.lead) <= 4 && (k.by === 'p' || k.by === 'r') && MOVES.indexOf(k.first) >= 0 && typeof k.path === 'string' && k.path.length === k.n && /^[prc]*$/.test(k.path));
  }

  R.Knot7 = { TUNE: T, of: of, can: can, open: open, seal: seal, key: key, odds: odds, payoff: payoff, legal: legal, out: out, play: play, sane: sane };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
