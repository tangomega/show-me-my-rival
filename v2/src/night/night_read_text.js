// SHOW ME MY RIVAL 2.0 - the words of the night for a Rival who shows his blows and lies (night_read.rule.js): what a deed is worth, the dangers that have to do with it, and what stands in the journal in place of the words of the counted fights.
(function (R) {
  'use strict';
  var X = R.NightReadText = {};
  X.PAY = { break: '+5 HEALTH. HE LEARNS NEW LIES AND NEW SIGNS.', letup: 'HE HEALS. WITH A NEW HAND HE IS TRUE TO YOU.', betray: 'HE COMES HURT. FOR ONE ROOM HIS LIES HAVE NO PATTERN.' };
  X.MET = { break: 'YOU BROKE HIM: MORE HEALTH FOR YOU. BUT HE LIES AT OTHER MOMENTS NOW, AND HIS BODY HAS OTHER SIGNS.', letup: 'YOU LET HIM UP: WITH A NEW HAND HE NO LONGER LIES TO YOU.', betray: 'YOU BETRAYED HIM: HE COMES HURT, AND IN HERE THERE IS NO TELLING WHEN HE LIES.' };
  // rooms left out of the path: the fewer that stay are the ones worth coming back to
  X.SHUT = ['ice', 'hoist', 'cloister', 'bones', 'sleeper', 'draught', 'organ', 'fever'];
  // Called once, before the first path is built
  X.words = function () {
    var T = R.Path.TWISTS, W = R.Profile.WORDS; X.SHUT.forEach(function (k) { R.Path.shut[k] = true; });
    T.wary = { short: ['HE LIES MORE'], says: 'HE LIES MORE OFTEN IN HERE', wary: true }; T.blind = { short: ['NO CLOSER LOOK'], says: 'YOU BEGIN WITHOUT A CLOSER LOOK', blind: true }; delete T.luck;
    // a tie is no question here, so the coin is a spyglass: looks for you, or fewer of them when it is his
    T.slow.short = ['YOU GET 1 MORE LOOK']; T.slow.says = 'YOU BEGIN WITH 1 MORE CLOSER LOOK'; Object.assign(R.Path.THINGS.coin, { name: 'SPYGLASS', says: ['+1 LOOK', '+2 LOOKS'], his: ['-1 LOOK', '-2 LOOKS'], does: ['1 MORE CLOSER LOOK IN EVERY FIGHT', '2 MORE CLOSER LOOKS IN EVERY FIGHT'], bad: ['YOU HAVE 1 CLOSER LOOK LESS', 'YOU HAVE 2 CLOSER LOOKS LESS'] });
    W.ada = [['IMPRINTED', 'SEEN THROUGH TWICE, HE CHANGES'], ['CORRECTIVE', 'SEEN THROUGH ONCE, HE CHANGES'], ['BAITING', 'SEEN THROUGH ONCE, HE CHANGES']]; W.mem = W.mem.map(function (w) { return [w[0], 'NO EFFECT ON HIS LIES']; }); W.lie = [['EXTENDED', 'HIS LIES HAVE A PATTERN'], ['REVOKED', 'HIS LIES HAVE NO PATTERN']];
  };
})(globalThis.RIVAL = globalThis.RIVAL || {});
