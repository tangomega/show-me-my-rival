// SHOW ME MY RIVAL 2.0 - the words of the night for a Rival who shows his blows and lies (night_read.rule.js): what a deed is worth, the dangers that have to do with it, and what stands in the journal in place of the words of the counted fights.
(function (R) {
  'use strict';
  var X = R.NightReadText = {};
  X.PAY = { break: '+5 HEALTH. HE LEARNS TO LIE IN OTHER PLACES.', letup: 'HE HEALS. WITH A NEW HAND HE IS TRUE TO YOU.', betray: 'HE COMES HURT. FOR ONE ROOM THERE IS NO TELLING WHEN HE LIES.' };
  X.MET = { break: 'YOU BROKE HIM: MORE HEALTH FOR YOU. BUT WHAT YOU KNEW OF HIS LIES IS WORTH NOTHING NOW.', letup: 'YOU LET HIM UP: WITH A NEW HAND HE NO LONGER LIES TO YOU.', betray: 'YOU BETRAYED HIM: HE COMES HURT, AND IN HERE THERE IS NO TELLING WHEN HE LIES.' };
  // rooms left out of the path: the fewer that stay are the ones worth coming back to
  X.SHUT = ['ice', 'hoist', 'cloister', 'bones', 'sleeper', 'draught', 'organ', 'fever'];
  // Called once, before the first path is built
  X.words = function () {
    var T = R.Path.TWISTS, W = R.Profile.WORDS; X.SHUT.forEach(function (k) { R.Path.shut[k] = true; });
    T.wary = { short: ['HE LIES MORE'], says: 'HE LIES MORE OFTEN IN HERE', wary: true }; T.blind = { short: ['NO CLOSER LOOK'], says: 'YOU BEGIN WITHOUT A CLOSER LOOK', blind: true }; delete T.luck;      // a tie is his anyway
    T.slow.short = ['YOU GET A COIN']; T.slow.says = 'YOU GET A COIN: ONCE, IF BOTH THROW THE SAME, YOURS LANDS'; R.Path.THINGS.coin.says = ['SAVES 1', 'SAVES 2']; R.Path.THINGS.coin.does = ['ONCE, IF BOTH THROW THE SAME, YOURS LANDS', 'TWICE, IF BOTH THROW THE SAME, YOURS LANDS'];
    W.ada = [['IMPRINTED', 'SEEN THROUGH TWICE, HE CHANGES'], ['CORRECTIVE', 'SEEN THROUGH ONCE, HE CHANGES'], ['BAITING', 'SEEN THROUGH ONCE, HE CHANGES']]; W.mem = W.mem.map(function (w) { return [w[0], 'NO EFFECT ON HIS LIES']; }); W.lie = [['EXTENDED', 'HIS LIES HAVE A PATTERN'], ['REVOKED', 'HIS LIES HAVE NO PATTERN']];
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
