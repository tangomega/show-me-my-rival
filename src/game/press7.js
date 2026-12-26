// SHOW ME MY RIVAL - press on, or break off (SEVENTH_PACING.md). Pure rules: no screen, no clock, no dice but the caller's.
//
// In the seventh fight's Storm the player's first clean win after a string has been fought to its end stops the world with the blade still in the blow. What it did is
// HELD: it hangs over the Rival's health and has not fallen yet. Then the player chooses, as long as they like:
//   break off   everything held falls now, and the player's own posture is shed;
//   S, G or F   the blow goes on from the very pose it stopped in, against the answer he has already sealed:
//     win       more is held (GAIN), and the fight climbs to its next pose. The last one lets it all fall by itself;
//     clash     the grip slips (SLIP off what is held) and he seals another answer; when nothing is left he is free, and nobody is hit;
//     loss      he turns it round: half of what was held falls, and the player takes HIT.
// What falls on a Rival with too little health left to take it falls on his next movement instead (CARRY), so daring is
// never wasted.
//
// State: duel.altar.press = { n: links won so far, tries: answers sealed so far, held, path: the moves that landed } while it is open;
// duel.altar.pressed: how many scenes this movement has had, pressAt: the turn of the last one. Plain data, saved with the duel.
(function (R) {
  'use strict';
  var BEATS = R.BEATS || { S: 'F', G: 'S', F: 'G' }, MOVES = ['S', 'G', 'F'];
  var T = {
    GAIN: [4, 5, 6],       // what each link adds to what is held
    HIT: [3, 4, 5],        // what the player takes when he turns that link round
    TRUE: [0.65, 0.55, 0.45],   // how often his stance is true at each link, before what he knows of the player: the higher, the more he lies
    LEAST: 2,              // a blow that takes less than this is not held: nothing would hang on it
    SCENES: 2,             // in one movement; a scene that reached the last link is the only one
    KEEP: 0.5,             // share of what was held that still falls then
    SLIP: 1,               // what a clash costs of what is held, or two who copy each other would hang there for ever
    SHED: 3,               // strain the player sheds by breaking off
    CARRY: 1,              // share of what his health could not hold that his next movement starts without: holding enough to end him is no reason to stop
    CARRY_TOP: 1,          // the same after the last link has landed
    CARRY_MAX: 5           // never more than half of the shortest movement (11), so the button keeps its word
  };

  function of(duel) { return (duel && duel.altar && duel.altar.press) || null; }
  function last(p) { return p.n >= T.GAIN.length; }

  // May this exchange stop in the air? Two scenes in a movement at the most, and only once the rule of the place has happened (a.owed): it is the
  // peak of the storm, not its start. Never inside a string (its last blow may), never on a blow that ends him.
  function can(duel, res) {
    var a = duel && duel.altar;
    return !!(a && !a.soul && a.act === 2 && !a.press && (a.pressed | 0) < T.SCENES && !(duel.turn - a.pressAt < 3) && !R.Altar.owes(duel, null) && !R.Altar.soon(duel) && !(duel.r.status.guardBroken > 0) && !duel.over && res && res.winner === 'p' && res.dmgR >= T.LEAST && !res.stagger &&
              (res.beat === null || res.beat === undefined || res.beat === 2));
  }
  // Takes the blow back out of his health and holds it.
  function open(duel, res) {
    var n = res.dmgR, a = duel.altar;
    duel.r.hp += n; duel.tally.lostR -= n;
    a.press = { n: 0, tries: 0, held: n, path: res.pm };
    return a.press;
  }

  // What he seals against. Same shape as R.Combat.payoff: value to the Rival by [his move][the player's].
  function payoff(duel) {
    var p = of(duel), g = T.GAIN[p.n], l = T.HIT[p.n] + p.held * (1 - T.KEEP), o = {}, i, j, r, m;
    for (i = 0; i < 3; i++) { r = MOVES[i]; o[r] = {}; for (j = 0; j < 3; j++) { m = MOVES[j]; o[r][m] = m === r ? T.SLIP : BEATS[m] === r ? -g : l; } }
    return o;
  }
  // One answer. q: as for brain.commit, without payoff, legal moves and honesty. Up here he has all three moves again, whatever was broken or sealed below: else the answer to the other two could not lose.
  function seal(duel, brain, q) {
    var c = {}, k, s;
    for (k in q) c[k] = q[k];
    c.payoff = payoff(duel); c.legalR = MOVES.slice(); c.legalP = R.Combat.legal(duel, 'p'); c.honestyBase = T.TRUE[of(duel).n];
    s = brain.commit(c); s.beat = null; s.shown = true;
    return s;
  }
  // Names this answer for everything that is counted by turns (the sign on his body).
  function key(duel) { var p = of(duel); return duel.turn + 'p' + p.tries; }

  // What each choice would do, for the buttons.
  function odds(duel) {
    var p = of(duel), hp = duel.r.hp, held = R.Altar.stands(duel, null);      // he cannot fall before the rule of the place has happened: then nothing ends him here
    if (!p || last(p)) return null;
    return { gain: T.GAIN[p.n], total: p.held + T.GAIN[p.n], hit: T.HIT[p.n], keep: Math.floor(p.held * T.KEEP), tie: Math.max(0, p.held - T.SLIP), held: p.held, ends: !held && p.held >= hp, wins: !held && p.held + T.GAIN[p.n] >= hp, shed: Math.min(T.SHED, duel.altar.poise.p), truth: T.TRUE[p.n], carry: held ? 0 : carryOf(p.held - hp), carryWin: held ? 0 : carryOf(p.held + T.GAIN[p.n] - hp, p.n === T.GAIN.length - 1), hp: hp, dead: T.HIT[p.n] >= duel.p.hp };
  }
  function carryOf(over, top) { return over > 0 ? Math.min(T.CARRY_MAX, Math.floor(over * (top ? T.CARRY_TOP : T.CARRY))) : 0; }

  // Everything held falls. out = { n, events, over, carry }
  function fall(duel, n) {
    var a = duel.altar, over = n - duel.r.hp, top = last(a.press), r;
    a.pressed = top || a.press.n === T.GAIN.length - 1 ? T.SCENES : (a.pressed | 0) + 1; a.pressAt = duel.turn; a.press = null;
    r = R.Combat.strike(duel, 'r', n, 'press');
    r.n = n; r.carry = duel.over === 'p' ? carryOf(over, top) : 0;
    if (r.carry) a.carry = r.carry;
    return r;
  }
  function out(duel) {
    var a = duel.altar, p = of(duel), shed;
    if (!p) return null;
    shed = Math.min(T.SHED, a.poise.p); a.poise.p -= shed;
    p = fall(duel, p.held); p.shed = shed;
    return p;
  }

  // One link. Returns { pm, rm, winner, clash, held, gain, n: the link it was played from, done, fall: null or as out(), hit, events, over }.
  function play(duel, pm, rm) {
    var p = of(duel), n = p.n, o = { pm: pm, rm: rm, winner: pm === rm ? null : BEATS[pm] === rm ? 'p' : 'r', clash: pm === rm, held: p.held, gain: 0, n: n, done: false, fall: null, hit: 0, events: [], over: null, turn: key(duel) };
    if (o.clash) { p.tries++; p.held = Math.max(0, p.held - T.SLIP); o.held = p.held; if (!p.held) { o.done = true; o.fall = fall(duel, 0); } }
    else if (o.winner === 'p') {
      o.gain = T.GAIN[n]; p.held += o.gain; p.n++; p.tries++; p.path += pm; o.held = p.held;
      if (last(p)) { o.done = true; o.fall = fall(duel, p.held); }
    } else {
      o.done = true; o.fall = fall(duel, Math.floor(p.held * T.KEEP)); o.hit = 0;
      if (!duel.over) { o.hit = T.HIT[n]; o.events = R.Combat.strike(duel, 'p', o.hit, 'press').events; }      // a half that ends him ends him first
    }
    o.over = duel.over;
    return o;
  }

  // Health his next movement starts without (R.Run.startPhase). Never more than half of it.
  function carried(altar, hp) { return altar && altar.carry > 0 ? Math.min(altar.carry, Math.floor(hp / 2)) : 0; }

  function sane(a) {
    var p = a.press;
    return p === undefined || p === null || !!(typeof p === 'object' && p.n >= 0 && p.n < T.GAIN.length && p.n === Math.floor(p.n) && p.tries >= 0 && p.held > 0 && typeof p.path === 'string' && p.path.length === p.n + 1 && /^[SGF]+$/.test(p.path));
  }

  R.Press7 = { TUNE: T, of: of, can: can, open: open, seal: seal, key: key, odds: odds, payoff: payoff, out: out, play: play, carried: carried, sane: sane };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
