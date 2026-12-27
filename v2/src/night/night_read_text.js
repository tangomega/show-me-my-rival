// SHOW ME MY RIVAL 2.0 - the words of the night for a Rival who can be watched (night_read.rule.js): what a deed is worth, and the dangers that have to do with it.
(function (R) {
  'use strict';
  var X = R.NightReadText = {};
  X.PAY = { break: 'NEXT ROOM: 5 MORE HEALTH, BUT NO FILE ON HIM.', letup: 'HE COMES BACK WHOLE, AND DOES NOT LIE UNTIL HE IS HURT.', betray: 'HE COMES BACK HURT, AND LIES TWICE AS OFTEN.' };
  X.MET = { break: 'YOU BROKE HIM: 5 MORE HEALTH FOR YOU. HE HAS NO HABITS IN HERE, AND LIES IN A NEW WAY.', letup: 'YOU LET HIM UP: HE DOES NOT LIE UNTIL HE IS HURT.', betray: 'YOU BETRAYED HIM: HE COMES HURT, LIES TWICE AS OFTEN, AND EXPECTS YOU TO KNOW HIS HABITS.' };
  // Called once, before the first path is built
  X.words = function () { var T = R.Path.TWISTS; T.wary = { short: ['HE LIES MORE'], says: 'HE LIES MORE OFTEN IN HERE', wary: true }; T.quick = { short: ['HE IS QUICKER'], says: 'YOU HAVE LESS TIME WHEN YOU WATCH HIM', quick: 1.35 }; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
