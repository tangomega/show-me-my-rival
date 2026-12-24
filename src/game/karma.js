// SHOW ME MY RIVAL — karma (R.Karma): what the endings of fights 1 to 6 say about the player, and what each of them
// makes of the Rival. Design: KARMA.md. Every ending has a character: a Strike is ruthless (S), a Guard honorable (G), a
// Feint disturbing (F), and to turn your back is neutral (B). Three things come of it:
//   the next fight    it comes back changed by the last ending (R.Forge.arm, R.Boons.byId.grudge_*)
//   two whole stages  the ending of fight 2 is the second stage of the seventh fight, that of fight 5 its third
//   the recital       its last stage begins with all six endings, played back in the order you gave them
// An ending is met when the fight was won by its room's own way: the stage it calls is fiercer, and in the recital it is shown.
// Pure: plain JSON in, plain JSON out, no dice, no DOM, no Date.
(function (R) {
  'use strict';

  var KINDS = ['S', 'G', 'F', 'B'], FIGHTS = 6;
  var STAGE = { S: 5, G: 6, F: 7, B: 2 };          // the movement of the seventh fight (R.Run.MOVEMENTS) each character calls
  var TWICE = 3;                                   // and the one that comes third when both endings were the same: the Thief
  var CALLS = { 2: 2, 5: 3 };                      // which fight calls which stage
  var TUNE = {
    GIFT: 2,                                       // max HP for a challenge met
    LIES: 0.22,                                    // F: how much more it lies in the next fight
    HOLDS: 3,                                      // G: how many of your first hits in the next fight do 1 less
    RIGHT: 2, HP: 4, PERFECT: 4,                   // the recital: damage of a right answer, health it adds, strain when all are right
    TOLL_X: 3, STAKE: 2, LATE: 2, HEAVY: 2, GRAB: 1       // a fiercer stage, by the number of R.Altar.TUNE it replaces
  };

  function isKind(k) { return KINDS.indexOf(k) >= 0; }

  // The challenge of a room is its own way of being won (R.Trials.byId[id].ways[0]).
  function met(room, way) { var t = R.Trials && R.Trials.byId[room]; return !!t && !!way && t.ways[0] === way; }
  function metNow(run) { var t = run && run.duel && run.duel.trial; return !!t && met(t.id, t.way); }

  function scarOf(scars, n) { for (var i = 0; Array.isArray(scars) && i < scars.length; i++) if (scars[i] && scars[i].n === n && isKind(scars[i].blow)) return scars[i]; return null; }
  function entry(c) { return { n: c.n, blow: c.blow, room: c.room || null, met: met(c.room, c.way) }; }

  // What stage k (2 or 3) is, as far as the endings say: the movement id, or null while its fight has not been won.
  function stage(scars, k) {
    var a = scarOf(scars, 2), b = scarOf(scars, 5);
    if (k === 2) return a ? STAGE[a.blow] : null;
    return !b ? null : a && a.blow === b.blow ? TWICE : STAGE[b.blow];
  }
  function form(scars) { var a = stage(scars, 2), b = stage(scars, 3); return a && b ? [1, a, b, 4] : null; }
  // The ending that called stage k: { n, blow, room, met, twice }, or null.
  function cause(scars, k) {
    var c = scarOf(scars, k === 2 ? 2 : k === 3 ? 5 : 0), o;
    if (!c) return null;
    o = entry(c); o.twice = k === 3 && stage(scars, 3) === TWICE;
    return o;
  }
  // The six endings in order, or null for a run that does not have them all.
  function recital(scars) {
    var out = [], n, c;
    for (n = 1; n <= FIGHTS; n++) { c = scarOf(scars, n); if (!c) return null; out.push(entry(c)); }
    return out;
  }

  R.Karma = { KINDS: KINDS, STAGE: STAGE, TWICE: TWICE, CALLS: CALLS, TUNE: TUNE, met: met, metNow: metNow, stage: stage, form: form, cause: cause, recital: recital };

  if (typeof module !== 'undefined' && module.exports) module.exports = R;
})(globalThis.RIVAL = globalThis.RIVAL || {});
