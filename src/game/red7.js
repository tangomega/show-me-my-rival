// SHOW ME MY RIVAL - the row: what the ruthless are made of (KARMA.md, SEVENTH_PACING.md). Pure rules: no screen, no clock, no dice but the caller's.
//
// On the ruthless route the second hit in a row, his or yours, does not fall. It hangs in the air over the one it was meant for, and
// everything either of you does next is added to it. It belongs to whoever hit last, and it can change hands with every exchange:
//   you win    it grows, by more if it hung there already (PRESS), and it hangs over him. You get health back: here that is the only way to any;
//   he wins    it grows, and it hangs over you;
//   a clash    it grows by a little and stays where it is.
// While it hangs over him you may let it fall: he takes all of it. While it hangs over you, you may give way: half of it falls on you, and his row
// is broken. He never lets go. After the last exchange (LINKS) it falls by itself, all of it, on whoever is under it. When it is more than he has left it falls at once.
//
// State: duel.altar.red = { side: who holds it, pot, n: exchanges so far, path: who took each of them ('p', 'r', 'c'), from: the move it began with } while it is open;
// duel.altar.reds: how many this stage has had. Plain data, saved with the duel.
(function (R) {
  'use strict';
  var BEATS = R.BEATS || { S: 'F', G: 'S', F: 'G' }, MOVES = ['S', 'G', 'F'];
  var T = {
    STAGES: [2, 3, 5],     // of the route
    MANY: 2,               // how often it hangs in each; from the turn of stage 2 on every hit does, and in stage 5 only while the row is its rule (altar.part)
    LEAST: 2,              // a blow that takes less than this is not held: nothing would hang on it
    LINKS: 4,              // exchanges, and then it falls
    HIS: 2,                // his begins with this much more: he has done it before
    GROW: [2, 2, 3, 3],    // what a hit adds to it
    PRESS: 4,              // a hit of yours on what already hangs over him doubles it, but adds this much at most: the reason not to let go of it at once
    TIE: 1,                // what a clash adds to it
    GIVE: 0.5,             // the share of it that falls on you when you give way
    FEED: 0,               // health for each of your hits
    TRUE: [0.6, 0.6, 0.5, 0.4]      // how often his stance is true at each exchange; the screen says the same number
  };

  function of(duel) { return (duel && duel.altar && duel.altar.red) || null; }
  function half(n) { return Math.ceil(n * T.GIVE); }
  function grow(p, w) { var g = T.GROW[Math.min(p.n, T.GROW.length - 1)]; return w === 'p' && p.side === 'p' ? Math.max(g, Math.min(T.PRESS, p.pot)) : g; }

  function hangs5(a) { return a.part === 1 || !!a.half && a.part === 0; }
  function first(a) { return a.stage === 5 ? hangs5(a) : !!a.half && a.stage === 2; }      // after the turn of a stage a first hit hangs too: in stage 2 every one of them, elsewhere if there has been no row yet
  // Before the turn of a stage nothing that falls on him ends it (R.Altar.gated).
  function take(duel, n) { return R.Altar.gate(duel) ? R.Altar.gated(duel, n) : n; }
  // May this exchange stay in the air? By the size of the row it was hit with: R.Altar has put it into the events.
  function can(duel, res) {
    var a = duel && duel.altar, w = res && res.winner, i, e, row = 0;
    if (!a || a.soul !== 'S' || a.hunt || a.red || (a.reds | 0) >= T.MANY && !(a.stage === 2 && a.half) || a.stage === 5 && !hangs5(a) || T.STAGES.indexOf(a.stage) < 0 || duel.over || !w || res.stagger) return false;
    for (i = 0; i < res.events.length; i++) { e = res.events[i]; if (e.t === (w === 'p' ? 'fury' : 'rage')) row = e.n; }
    return (first(a) || row > R.Karma.TUNE.HEAT[a.stage]) && (w === 'p' ? res.dmgR : res.dmgP) >= (first(a) ? 1 : T.LEAST);
  }
  // Takes the blow back out of the health of the one it hit, and holds it over him.
  function open(duel, res) {
    var a = duel.altar, w = res.winner, n = w === 'p' ? res.dmgR : res.dmgP;
    if (w === 'r') {                                                // no breath is lost before it has fallen (fall)
      var gasp = 0; res.events = res.events.filter(function (e) { if (e.t !== 'dmg' || e.side !== 'p' || e.by !== 'breath') return true; gasp += e.n; return false; });
      if (gasp) { n -= gasp; res.dmgP -= gasp; duel.p.hp += gasp; duel.tally.lostP -= gasp; } else a.breath = Math.min(R.Altar.breaths(a), a.breath + 1);
    }
    if (w === 'p') { duel.r.hp += n; duel.tally.lostR -= n; } else { duel.p.hp += n; duel.tally.lostP -= n; }
    duel.p.status.guardBroken = duel.r.status.guardBroken = 0; MOVES.forEach(function (m) { duel.p.status.sealed[m] = duel.r.status.sealed[m] = 0; });      // both hands are on it: no move is free against it
    a.red = { side: w, pot: n + (w === 'r' ? T.HIS : 0), n: 0, path: '', from: w === 'p' ? res.pm : res.rm }; a.reds = (a.reds | 0) + 1;
    return a.red;
  }

  // What he seals against. Same shape as R.Combat.payoff: value to the Rival by [his move][the player's].
  function payoff(duel) {
    var p = of(duel), g = grow(p, 'r'), y = grow(p, 'p'), o = {}, i, j, r, m;
    for (i = 0; i < 3; i++) { r = MOVES[i]; o[r] = {}; for (j = 0; j < 3; j++) { m = MOVES[j]; o[r][m] = m === r ? (p.side === 'r' ? 1 : -1) * (p.pot + T.TIE) : BEATS[m] === r ? -(p.pot + y + T.FEED) : p.pot + g; } }
    return o;
  }
  // One answer. q: as for brain.commit, without payoff, legal moves and honesty.
  function seal(duel, brain, q) {
    var c = {}, k, s;
    for (k in q) c[k] = q[k];
    c.payoff = payoff(duel); c.legalR = R.Combat.legal(duel, 'r'); c.legalP = R.Combat.legal(duel, 'p'); c.honestyBase = T.TRUE[of(duel).n];
    s = brain.commit(c); s.beat = null; s.shown = true;
    k = c.legalR.filter(function (m) { return m !== s.move; }); s.tell = q.rng.next() < T.TRUE[of(duel).n] || !k.length ? s.move : k[q.rng.int(k.length)]; s.honest = s.tell === s.move;
    return s;
  }
  // Names this answer for everything that is counted by turns (the sign on his body).
  function key(duel) { return duel.turn + 'r' + of(duel).n; }

  // What each choice would do, for the buttons.
  function odds(duel) {
    var p = of(duel), g, w;
    if (!p) return null;
    g = p.pot + grow(p, 'r'); w = p.pot + grow(p, 'p');
    return { side: p.side, pot: p.pot, win: w, lose: g, tie: p.pot + T.TIE, last: p.n === T.LINKS - 1, left: T.LINKS - p.n, feed: Math.min(T.FEED, duel.p.maxHp - duel.p.hp), out: p.side === 'p' ? take(duel, p.pot) : half(p.pot),
      kills: take(duel, w) >= duel.r.hp, tieKills: p.side === 'p' && take(duel, p.pot + T.TIE) >= duel.r.hp, dead: g >= duel.p.hp, outDead: p.side === 'r' && half(p.pot) >= duel.p.hp, truth: T.TRUE[p.n], hp: duel.r.hp, php: duel.p.hp };
  }

  // It falls: n on side. The row goes on for whoever it belongs to, unless you gave way.
  function fall(duel, side, n, gave) {
    var a = duel.altar, H = R.Karma.TUNE.HEAT[a.stage], r;
    a.red = null; a.rowed = duel.p.results.length;      // what hit before the row says nothing about what comes after it (R.Altar.again)
    a.fury = side === 'r' ? Math.max(a.fury, Math.min(R.Karma.TUNE.FURY, 2)) : H; a.rage = side === 'p' && !gave ? R.Karma.TUNE.RAGE : H;
    if (side === 'p' && a.breath > 0) a.breath--;
    if (side === 'r') n = take(duel, n);
    r = R.Combat.strike(duel, side, n, 'row'); r.side = side; r.n = n; r.gave = !!gave;
    return r;
  }
  // The player lets go of it, or gives way under it.
  function out(duel) {
    var p = of(duel);
    if (!p) return null;
    return p.side === 'p' ? fall(duel, 'r', p.pot) : fall(duel, 'p', half(p.pot), true);
  }

  // One exchange. Returns { pm, rm, winner, clash, was: who held it, side, pot, gain, heal, n: the exchange it was, done, fall: null or as out(), over }.
  function play(duel, pm, rm) {
    var p = of(duel), o = { pm: pm, rm: rm, winner: pm === rm ? null : BEATS[pm] === rm ? 'p' : 'r', clash: pm === rm, was: p.side, side: p.side, pot: p.pot, gain: 0, heal: 0, n: p.n, done: false, fall: null, over: null, turn: key(duel) };
    o.gain = o.clash ? T.TIE : grow(p, o.winner); p.pot += o.gain; o.pot = p.pot;
    if (o.winner) { p.side = o.side = o.winner; }
    if (o.winner === 'p' && (o.heal = Math.max(0, Math.min(T.FEED, duel.p.maxHp - duel.p.hp))) > 0) duel.p.hp += o.heal;
    p.path += o.winner || 'c'; p.n++;
    if (p.n >= T.LINKS || p.side === 'p' && p.pot >= duel.r.hp) { o.done = true; o.fall = fall(duel, p.side === 'p' ? 'r' : 'p', p.pot); }
    o.over = duel.over;
    return o;
  }

  function sane(a) {
    var p = a.red;
    return p === undefined || p === null || !!(typeof p === 'object' && a.soul === 'S' && (p.side === 'p' || p.side === 'r') && p.n >= 0 && p.n < T.LINKS && p.n === Math.floor(p.n) && p.pot > 0 && p.pot === Math.floor(p.pot) && MOVES.indexOf(p.from) >= 0 && typeof p.path === 'string' && p.path.length === p.n && /^[prc]*$/.test(p.path));
  }

  R.Red7 = { TUNE: T, of: of, can: can, open: open, seal: seal, key: key, odds: odds, payoff: payoff, out: out, play: play, sane: sane };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
