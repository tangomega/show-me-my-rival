// SHOW ME MY RIVAL - the Scale and the Page (SEVENTH.md): two middle places of the seventh fight. Pure rules: no screen, no clock, no dice.
//
// THE SCALE (movement 11). You fight on a beam that is balanced on a needle. Strike weighs 2, Guard 1, Feint 0, and the heavier move sinks: after every exchange
// the beam moves by the difference. EDGE steps down, and you fall. duel.altar.tilt: -2 to 2, above 0 the Rival hangs lower.
//   A tie: the heavier of the two, whoever hangs lower, slips one step more, but never off it. On a level beam a tie moves nothing.
//   The Rival falls: it loses FALL_R. You may STAND, and the beam is level, or LEAP AFTER IT: LEAP more, and you hang 2 low.
//   You fall: you lose FALL_P. You may LET GO, and the Rival has your weight on its side: it hangs GIVEN low. Or DRAG IT DOWN: DRAG_P more for you, and it loses DRAG_R.
//   Every fall of a fight, whoever falls, is DEEP deeper than the one before it, up to DEEPEST. A fall can end the Rival. It never takes your last health.
// THE PAGE (movement 12). The fight is a drawing, and it is still being drawn. Every stroke of a move cuts CUT, and nothing that either of you owns adds to it. Played, it is
// rubbed out to 1, and the other two grow by 1, up to MOST. duel.altar.ink: { p: { S, G, F }, r: { S, G, F } }.
//   You win with a move of MOST strokes: one of them lands at once, and you say where the others go. INTO IT: they cut as well. ONTO YOU: they close the last wound you
//   were given here, however deep it is (altar.wound).
// THE LAST STAGE (movement 4 of a mixed run) asks once, when he has been caught there (Altar.caught) and stands up again.
//   ONE MORE BLOW: whoever wins an exchange next has won the fight (altar.now), you or he. Ties go on.
//   BREATHE: you get REST_P health back, and he REST_R.
// Whoever has nothing to decide is not asked: a wound of less than a stroke, or strokes that end it.
//
// State: duel.altar.pick = { id: 11, who: 'p' | 'r' }, { id: 12, move } or { id: 4 } while you are being asked. It is set inside the exchange (Altar.after), and nothing else goes on before answer().
(function (R) {
  'use strict';
  var MOVES = ['S', 'G', 'F'], SCALE = 11, PAGE = 12, EDGE = 4;
  var T = {
    W: { S: 2, G: 1, F: 0 }, EDGE: 3, FALL_R: 4, FALL_P: 3, DEEP: 1, DEEPEST: 2, LEAP: 3, DRAG_P: 4, DRAG_R: 4, GIVEN: 1,
    HARD: 1,                             // a fiercer Scale (R.Karma: its challenge was met): what your falls take more. On a fiercer Page its moves are only rubbed out to 1 + HARD
    START: 2, MOST: 3, CUT: 2,              // CUT: what one stroke takes
    REST_P: 6, REST_R: 8, BLOCK: 2,      // the last question: what both get back if you breathe, and what the next hit on you loses
    LAST: 7,                             // exchanges after which the Scale has been seen, fall or no fall
    SLIDE: 1,                            // what it leaves behind: whoever loses two exchanges running slides, and the next hit takes this much more (Altar.TUNE.LEFT)
    V_TILT: [0, 1.2, 2.1], V_INK: 0.6, V_PICK: 4      // what the Rival thinks of it, in health: a step of the beam, a stroke, what your answer is worth to you
  };

  function of(duel) { return (duel && duel.altar && duel.altar.pick) || null; }
  function start(act) {
    var i = function () { return { S: T.START, G: T.START, F: T.START }; };
    return { tilt: act === SCALE ? 0 : null, ink: act === PAGE ? { p: i(), r: i() } : null };
  }
  function tilts(a) { return !!a && typeof a.tilt === 'number'; }

  // ---------------------------------------------------------------- the Page, inside the exchange
  // Has this hit strokes that you may still send somewhere else? Not where you miss nothing.
  function splits(duel, w, pm) { var a = duel.altar; return !!a.ink && w === 'p' && a.ink.p[pm] === T.MOST && a.wound > 0 && duel.p.hp < duel.p.maxHp && !a.all; }
  // How many strokes land now, and what they take
  function base(duel, w, pm, rm) { return splits(duel, w, pm) ? 1 : duel.altar.ink[w][w === 'p' ? pm : rm]; }
  function hits(duel, w, pm, rm, res) {
    var a = duel.altar, n = T.CUT * base(duel, w, pm, rm) + (R.Altar.five(a) === 'S' ? R.Karma.TUNE.FURY5 : 0) + (res.slid ? R.Altar.TUNE.LEFT.SLIDE : 0);
    return res.doubled ? n * R.Altar.tuned(duel, 'TOLL_X') : n;
  }

  // ---------------------------------------------------------------- after the exchange
  function deep(a) { return Math.min(T.DEEPEST, T.DEEP * Math.max(0, (a.falls | 0) - 1)); }       // a.falls: with the one that is being decided
  function falls(duel, n) { return n + deep(duel.altar) + (duel.altar.fierce ? T.HARD : 0); }
  function take(duel, side, n, by) {
    n = Math.min(n, duel[side].hp - (side === 'p' ? 1 : 0));
    return n > 0 ? R.Combat.strike(duel, side, n, by).events : [];
  }
  function settle(a, to, ev) { if (a.tilt !== to) { ev.push({ t: 'tilt', from: a.tilt, to: to }); a.tilt = to; } }
  function slips(a, res) { return res.clash && a.tilt && Math.abs(a.tilt) < T.EDGE - 1 ? (a.tilt > 0 ? 1 : -1) : 0; }
  function after(duel, res) {
    var a = duel.altar, ev = res.events, to, was;
    if (a.now && !duel.over && res.winner) {      // one more blow: this was it
      to = res.winner === 'p' ? 'r' : 'p'; was = duel[to].hp; duel[to].hp = 0; duel.tally[to === 'p' ? 'lostP' : 'lostR'] += was; res[to === 'p' ? 'dmgP' : 'dmgR'] += was; duel.over = res.over = res.winner;      // the scene has to know that this blow is the last one
      ev.push({ t: 'dmg', side: to, n: was, by: 'now' }, { t: 'ko', side: to });
    }
    if (a.places && !a.now && !duel.over && ev.some(function (e) { return e.t === 'brink'; })) { a.pick = { id: EDGE }; duel.p.status.guardBroken = duel.r.status.guardBroken = 0; }      // both stand up whole: a blow that cannot be lost is no question
    if (tilts(a) && !duel.over) {
      was = a.tilt; to = was + T.W[res.rm] - T.W[res.pm] + slips(a, res);
      if (Math.abs(to) < T.EDGE) settle(a, to, ev);
      else {
        a.falls = (a.falls | 0) + 1; ev.push({ t: 'fell', who: to > 0 ? 'r' : 'p', dmg: to > 0 ? T.FALL_R + deep(a) : falls(duel, T.FALL_P), from: was });
        a.pick = { id: SCALE, who: to > 0 ? 'r' : 'p' };
        if (!asks(duel)) res.settled = answer(duel, false);
      }
    }
    if (a.ink && !duel.over) {
      if (res.dmgP > 0) a.wound = res.dmgP;
      if (splits(duel, res.winner, res.pm) && !res.known) a.pick = { id: PAGE, move: res.pm };
      ['p', 'r'].forEach(function (s) { var m = s === 'p' ? res.pm : res.rm; MOVES.forEach(function (x) { a.ink[s][x] = x === m ? (s === 'r' && a.fierce ? 1 + T.HARD : 1) : Math.min(T.MOST, a.ink[s][x] + 1); }); });
      ev.push({ t: 'ink', p: copy(a.ink.p), r: copy(a.ink.r) });
      if (a.pick && !asks(duel)) res.settled = answer(duel, true);
    }
    if (res.settled) { res.settled.forEach(function (e) { ev.push(e); if (e.t === 'dmg') res[e.side === 'p' ? 'dmgP' : 'dmgR'] += e.n; }); }
  }
  function copy(o) { return { S: o.S, G: o.G, F: o.F }; }
  // Is there anything to decide?
  function asks(duel) {
    var k = of(duel), a = duel.altar;
    if (!k || duel.over) return false;
    return k.id === EDGE || (k.id === PAGE ? drawn(duel) >= T.CUT && duel.r.hp > into(duel) : k.who === 'r' ? duel.r.hp > T.FALL_R + deep(a) : duel.p.hp > falls(duel, T.FALL_P + T.DRAG_P));
  }

  function drawn(duel) { return Math.min(duel.altar.wound | 0, duel.p.maxHp - duel.p.hp); }

  // PUBLIC. What each answer does, for the panel: { id, who | move, yes: { p, r: health lost, heal, tilt }, no: ... }
  function odds(duel) {
    var k = of(duel), r = duel.r.hp, p = duel.p.hp - 1, n = deep(duel.altar);
    if (!k) return null;
    if (k.id === EDGE) return { id: EDGE, yes: { p: 0, r: 0, heal: 0 }, no: { p: 0, r: 0, heal: rests(duel, 'p'), block: T.BLOCK, back: rests(duel, 'r') } };
    if (k.id === PAGE) return { id: PAGE, move: k.move, yes: { p: 0, r: Math.min(r, into(duel)), heal: 0 }, no: { p: 0, r: 0, heal: drawn(duel) } };
    if (k.who === 'r') return { id: SCALE, who: 'r', yes: { p: 0, r: Math.min(r, T.FALL_R + n + T.LEAP), heal: 0, tilt: -2 }, no: { p: 0, r: Math.min(r, T.FALL_R + n), heal: 0, tilt: 0 } };
    return { id: SCALE, who: 'p', yes: { p: Math.min(p, falls(duel, T.FALL_P + T.DRAG_P)), r: Math.min(r, T.DRAG_R + n), heal: 0, tilt: 0 }, no: { p: Math.min(p, falls(duel, T.FALL_P)), r: 0, heal: 0, tilt: T.GIVEN } };
  }
  function rests(duel, side) { return Math.max(0, Math.min(side === 'p' ? T.REST_P : T.REST_R, duel[side].maxHp - duel[side].hp)); }
  function into(duel, ev) { return R.Altar.lands(duel, T.CUT * (T.MOST - 1), ev); }

  // PUBLIC. yes: LEAP AFTER IT, DRAG IT DOWN, INTO IT. no: STAND, LET GO, ONTO YOU. Returns its events
  function answer(duel, yes) {
    var k = of(duel), a = duel.altar, ev = [], n;
    if (!k) return ev;
    a.pick = null;
    if (k.id === EDGE) {
      if (yes) { a.now = 1; return ev; }
      var back = { p: rests(duel, 'p'), r: rests(duel, 'r') };
      ['p', 'r'].forEach(function (s) { n = back[s]; if (n > 0) { duel[s].hp += n; duel.tally[s === 'p' ? 'healP' : 'healR'] += n; ev.push({ t: 'heal', side: s, n: n, by: 'edge' }); } });
      duel.p.status.fortify = Math.max(duel.p.status.fortify, T.BLOCK); ev.push({ t: 'status', side: 'p', id: 'fortify', n: duel.p.status.fortify, op: 'add' });
      return ev;
    }
    if (k.id === PAGE) {
      if (yes) { n = into(duel, ev); return ev.concat(R.Combat.strike(duel, 'r', n, 'ink').events); }
      n = drawn(duel); a.wound = 0;
      if (n > 0) { duel.p.hp += n; duel.tally.healP += n; ev.push({ t: 'heal', side: 'p', n: n, by: 'ink' }); }
      return ev;
    }
    if (k.who === 'r') { ev = take(duel, 'r', T.FALL_R + deep(a) + (yes ? T.LEAP : 0), 'fell'); if (!duel.over) settle(a, yes ? -2 : 0, ev); return ev; }
    ev = take(duel, 'p', falls(duel, T.FALL_P + (yes ? T.DRAG_P : 0)), 'fell'); if (yes) ev = ev.concat(take(duel, 'r', T.DRAG_R + deep(a), 'fell'));
    if (!duel.over) settle(a, yes ? 0 : T.GIVEN, ev); return ev;
  }

  // PUBLIC. The answer as the scene and the sim give it: 'S' for yes (the one that cuts), 'G' for no. Returns { pm, id, who, events, over }
  function play(duel, pm) { var k = of(duel), o = { pm: pm, id: k.id, who: k.who || null, events: answer(duel, pm === 'S'), over: null }; o.over = duel.over; return o; }

  // Has the rule of the place happened (R.Altar.owes)? A fall, or a hit with every stroke.
  function shown(duel, res) { var a = duel.altar; return !!res && (tilts(a) ? Math.abs(a.tilt + T.W[res.rm] - T.W[res.pm] + slips(a, res)) >= T.EDGE : !!a.ink && !!res.winner && a.ink[res.winner][res.winner === 'p' ? res.pm : res.rm] === T.MOST); }

  // What the board is worth to the Rival after an exchange, in health (R.Combat.payoff).
  function value(duel) {
    var a = duel.altar, k = of(duel), v = 0;
    if (tilts(a) && !k) v -= (a.tilt < 0 ? -1 : 1) * T.V_TILT[Math.abs(a.tilt)];
    if (k && k.id !== EDGE) v += k.id === PAGE ? -T.V_PICK : k.who === 'r' ? -T.FALL_R - deep(a) - 0.5 : falls(duel, T.FALL_P);
    if (a.ink) MOVES.forEach(function (m) { v += T.V_INK * (a.ink.r[m] - a.ink.p[m]); });
    return v;
  }

  function sane(a) {
    var k = a.pick, st = function (o) { return !!o && MOVES.every(function (m) { return o[m] >= 1 && o[m] <= T.MOST && o[m] === Math.floor(o[m]); }); };
    if ((a.act === SCALE) !== tilts(a) || tilts(a) && !(Math.abs(a.tilt) < T.EDGE && a.tilt === Math.floor(a.tilt))) return false;
    if ((a.act === PAGE) !== !!a.ink || a.ink && !(st(a.ink.p) && st(a.ink.r))) return false;
    if (a.wound !== undefined && !(a.wound >= 0 && a.wound < 99) || a.falls !== undefined && !(a.falls >= 0)) return false;
    return !k || k.id === a.act && (k.id === SCALE ? k.who === 'p' || k.who === 'r' : k.id === EDGE ? !!a.places : k.id === PAGE && MOVES.indexOf(k.move) >= 0);
  }

  R.Weigh7 = { TUNE: T, SCALE: SCALE, PAGE: PAGE, EDGE: EDGE, of: of, start: start, base: base, hits: hits, splits: splits, after: after, asks: asks, odds: odds, answer: answer, play: play, shown: shown, value: value, sane: sane };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
