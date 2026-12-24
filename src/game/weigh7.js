// SHOW ME MY RIVAL - the Scale and the Page (SEVENTH.md): two middle places of the seventh fight. Pure rules: no screen, no clock, no dice.
//
// THE SCALE (movement 11). You fight on a beam that is balanced on a needle. Strike weighs 2, Guard 1, Feint 0, and the heavier move sinks: after every exchange
// the beam moves by the difference. EDGE steps down, and you fall. duel.altar.tilt: -2 to 2, above 0 the Rival hangs lower.
//   The Rival falls: it loses FALL_R. You may STAND, and the beam is level, or LEAP AFTER IT: LEAP more, and you hang 2 low.
//   You fall: you lose FALL_P. You may LET GO, or DRAG IT DOWN: you lose DRAG_P, it loses DRAG_R.
//   No fall takes anybody's last health.
// THE PAGE (movement 12). The fight is a drawing, and it is still being drawn. A move hits for as many strokes as it has: they stand in for its base damage. Played, it is
// rubbed out to 1, and the other two grow by 1, up to MOST. duel.altar.ink: { p: { S, G, F }, r: { S, G, F } }.
//   You win with a move of MOST strokes: one of them lands at once, and you say where the others go. INTO IT: they cut as well. ONTO YOU: they draw you whole again.
// Whoever has nothing to decide is not asked.
//
// State: duel.altar.pick = { id: 11, who: 'p' | 'r' } or { id: 12, move } while you are being asked. It is set inside the exchange (Altar.after), and nothing else goes on before answer().
(function (R) {
  'use strict';
  var MOVES = ['S', 'G', 'F'], SCALE = 11, PAGE = 12;
  var T = {
    W: { S: 2, G: 1, F: 0 }, EDGE: 3, FALL_R: 4, FALL_P: 3, LEAP: 2, DRAG_P: 5, DRAG_R: 3,
    HARD: 1,                             // a fiercer Scale (R.Karma: its challenge was met): what your falls take more. On a fiercer Page its moves are only rubbed out to 1 + HARD
    START: 2, MOST: 3, DRAWN: 2,         // DRAWN: the health of ONTO YOU
    LAST: 7,                             // exchanges after which the Scale has been seen, fall or no fall
    SLIDE: 1,                            // what it leaves behind: whoever loses two exchanges running slides, and the next hit takes this much more (Altar.TUNE.LEFT)
    V_TILT: [0, 1.2, 2.1], V_INK: 0.3, V_PICK: 2      // what the Rival thinks of it, in health: a step of the beam, a stroke, what your answer is worth to you
  };

  function of(duel) { return (duel && duel.altar && duel.altar.pick) || null; }
  function start(act) {
    var i = function () { return { S: T.START, G: T.START, F: T.START }; };
    return { tilt: act === SCALE ? 0 : null, ink: act === PAGE ? { p: i(), r: i() } : null };
  }
  function tilts(a) { return !!a && typeof a.tilt === 'number'; }

  // ---------------------------------------------------------------- the Page, inside the exchange
  // Has this hit strokes that you may still send somewhere else? Not where you miss nothing.
  function splits(duel, w, pm) { var a = duel.altar; return !!a.ink && w === 'p' && a.ink.p[pm] === T.MOST && duel.p.hp < duel.p.maxHp && !a.all; }
  // The base damage of a hit there.
  function base(duel, w, pm, rm) { return splits(duel, w, pm) ? 1 : duel.altar.ink[w][w === 'p' ? pm : rm]; }

  // ---------------------------------------------------------------- after the exchange
  function falls(duel, n) { return n + (duel.altar.fierce ? T.HARD : 0); }
  function take(duel, side, n, by) {
    n = Math.min(n, duel[side].hp - 1);
    return n > 0 ? R.Combat.strike(duel, side, n, by).events : [];
  }
  function settle(a, to, ev) { if (a.tilt !== to) { ev.push({ t: 'tilt', from: a.tilt, to: to }); a.tilt = to; } }
  function after(duel, res) {
    var a = duel.altar, ev = res.events, to, was;
    if (tilts(a) && !duel.over) {
      was = a.tilt; to = was + T.W[res.rm] - T.W[res.pm];
      if (Math.abs(to) < T.EDGE) settle(a, to, ev);
      else {
        a.falls = (a.falls | 0) + 1; ev.push({ t: 'fell', who: to > 0 ? 'r' : 'p', dmg: to > 0 ? T.FALL_R : falls(duel, T.FALL_P), from: was });
        a.pick = { id: SCALE, who: to > 0 ? 'r' : 'p' };
        if (!asks(duel)) res.settled = answer(duel, false);
      }
    }
    if (a.ink && !duel.over) {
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
    var k = of(duel), r = duel.r.hp - 1, p = duel.p.hp - 1;
    if (!k || duel.over) return false;
    return k.id === PAGE ? duel.p.hp < duel.p.maxHp : k.who === 'r' ? r > T.FALL_R : p >= falls(duel, T.DRAG_P) && r > 0;
  }

  // PUBLIC. What each answer does, for the panel: { id, who | move, yes: { p, r: health lost, heal, tilt }, no: ... }
  function odds(duel) {
    var k = of(duel), r = duel.r.hp - 1, p = duel.p.hp - 1;
    if (!k) return null;
    if (k.id === PAGE) return { id: PAGE, move: k.move, yes: { p: 0, r: into(duel), heal: 0 }, no: { p: 0, r: 0, heal: Math.min(T.DRAWN, duel.p.maxHp - duel.p.hp) } };
    if (k.who === 'r') return { id: SCALE, who: 'r', yes: { p: 0, r: Math.min(r, T.FALL_R + T.LEAP), heal: 0, tilt: -2 }, no: { p: 0, r: Math.min(r, T.FALL_R), heal: 0, tilt: 0 } };
    return { id: SCALE, who: 'p', yes: { p: Math.min(p, falls(duel, T.DRAG_P)), r: Math.min(r, T.DRAG_R), heal: 0, tilt: 0 }, no: { p: Math.min(p, falls(duel, T.FALL_P)), r: 0, heal: 0, tilt: 0 } };
  }
  function into(duel) { return R.Altar.gate(duel) ? Math.max(0, Math.min(T.MOST - 1, duel.r.hp - Math.ceil(duel.r.maxHp / 3))) : T.MOST - 1; }

  // PUBLIC. yes: LEAP AFTER IT, DRAG IT DOWN, INTO IT. no: STAND, LET GO, ONTO YOU. Returns its events
  function answer(duel, yes) {
    var k = of(duel), a = duel.altar, ev = [], n;
    if (!k) return ev;
    a.pick = null;
    if (k.id === PAGE) {
      if (yes) return (n = into(duel)) > 0 ? R.Combat.strike(duel, 'r', n, 'ink').events : ev;
      n = Math.min(T.DRAWN, duel.p.maxHp - duel.p.hp);
      if (n > 0) { duel.p.hp += n; duel.tally.healP += n; ev.push({ t: 'heal', side: 'p', n: n, by: 'ink' }); }
      return ev;
    }
    if (k.who === 'r') { ev = take(duel, 'r', T.FALL_R + (yes ? T.LEAP : 0), 'fell'); settle(a, yes ? -2 : 0, ev); return ev; }
    ev = take(duel, 'p', falls(duel, yes ? T.DRAG_P : T.FALL_P), 'fell'); if (yes) ev = ev.concat(take(duel, 'r', T.DRAG_R, 'fell'));
    settle(a, 0, ev); return ev;
  }

  // PUBLIC. The answer as the scene and the sim give it: 'S' for yes (the one that cuts), 'G' for no. Returns { pm, id, who, events, over }
  function play(duel, pm) { var k = of(duel), o = { pm: pm, id: k.id, who: k.who || null, events: answer(duel, pm === 'S'), over: null }; o.over = duel.over; return o; }

  // Has the rule of the place happened (R.Altar.owes)? A fall, or a hit with every stroke.
  function shown(duel, res) { var a = duel.altar; return !!res && (tilts(a) ? Math.abs(a.tilt + T.W[res.rm] - T.W[res.pm]) >= T.EDGE : !!a.ink && !!res.winner && a.ink[res.winner][res.winner === 'p' ? res.pm : res.rm] === T.MOST); }

  // What the board is worth to the Rival after an exchange, in health (R.Combat.payoff).
  function value(duel) {
    var a = duel.altar, k = of(duel), v = 0;
    if (tilts(a) && !k) v -= (a.tilt < 0 ? -1 : 1) * T.V_TILT[Math.abs(a.tilt)];
    if (k) v += k.id === PAGE ? -T.V_PICK : k.who === 'r' ? -T.FALL_R - 0.5 : falls(duel, T.FALL_P);
    if (a.ink) MOVES.forEach(function (m) { v += T.V_INK * (a.ink.r[m] - a.ink.p[m]); });
    return v;
  }

  function sane(a) {
    var k = a.pick, st = function (o) { return !!o && MOVES.every(function (m) { return o[m] >= 1 && o[m] <= T.MOST && o[m] === Math.floor(o[m]); }); };
    if ((a.act === SCALE) !== tilts(a) || tilts(a) && !(Math.abs(a.tilt) < T.EDGE && a.tilt === Math.floor(a.tilt))) return false;
    if ((a.act === PAGE) !== !!a.ink || a.ink && !(st(a.ink.p) && st(a.ink.r))) return false;
    return !k || k.id === a.act && (k.id === SCALE ? k.who === 'p' || k.who === 'r' : k.id === PAGE && MOVES.indexOf(k.move) >= 0);
  }

  R.Weigh7 = { TUNE: T, SCALE: SCALE, PAGE: PAGE, of: of, start: start, base: base, splits: splits, after: after, asks: asks, odds: odds, answer: answer, play: play, shown: shown, value: value, sane: sane };
  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
