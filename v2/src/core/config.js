// SHOW ME MY RIVAL 2.0 - every number of the shared rule in one place (rule sheet: 2.0-rules/RULES.md, version 2).
// A fight copies these into its own state (F.cfg), so a room or a test may override any of them for one fight.
(function (R) {
  'use strict';
  // R.MOVES, R.BEATS (key beats value) and R.LOSES_TO come from src/core/rng.js, as in the first game.
  R.NAME = { S: 'STRIKE', G: 'GUARD', F: 'FEINT' };
  R.RULES_VERSION = 13;

  R.Cfg = {
    hand: ['S', 'S', 'G', 'G', 'F', 'F'],  // the six blows, in the order they are shown
    base: 1,          // weight of the first blow of a hand
    ramp: 1,          // added for every blow already thrown from this hand
    lastBonus: 3,     // added to the last blow of a hand (1,2,3,4,5 then 9)
    tieStep: 2,       // an even tie adds this to the next blow that lands
    tieCap: 6,        // ... up to this
    tieFirst: 'fewer',   // first tie-breaker: fewer blows of that kind left wins ('fewer' | 'none')
    tieSecond: 'none', // second: less health wins ('health' | 'none')
    letGo: true, letAt: 2, letCost: 3, letHis: -1,   // rule sheet 13, LET GO: with letAt blows or fewer left you may drop them for a fresh hand; it costs letCost health, never below 1; letHis: how often he may in a fight, -1 = no limit
    mark: 1,          // each mark of a kind adds this to both blows of that kind
    tearAt: 9,        // a hit of this size or more tears the kind the loser threw (0 = off)
    tear: 1,          // each tear makes both blows of that kind hit this much less, never below 1
    hpP: 30, hpR: 30  // health is per fight
  };
  // The Rival's health and how often he throws a random blow instead of his best mix, fights 1 to 7 (rule sheet 5).
  R.Ladder = [null,
    { hpR: 18, sloppy: 0.6 }, { hpR: 22, sloppy: 0.6 }, { hpR: 26, sloppy: 0.6 },
    { hpR: 26, sloppy: 0.3 }, { hpR: 30, sloppy: 0.3 }, { hpR: 34, sloppy: 0.3 }, { hpR: 30, sloppy: 0 }];
})(globalThis.RIVAL = globalThis.RIVAL || {});
