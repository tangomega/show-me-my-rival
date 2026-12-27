// SHOW ME MY RIVAL 2.0 - the words of the night for a Rival who can be watched (night_read.rule.js): what a deed is worth, and the dangers that have to do with it.
(function (R) {
  'use strict';
  var X = R.NightReadText = {};
  X.PAY = { break: 'NEXT ROOM: 5 MORE HEALTH, BUT NO FILE ON HIM.', letup: 'HE COMES BACK WHOLE, AND DOES NOT LIE UNTIL HE IS HURT.', betray: 'HE COMES BACK HURT, AND LIES TWICE AS OFTEN.' };
  X.MET = { break: 'YOU BROKE HIM: 5 MORE HEALTH FOR YOU. HE HAS NO HABITS IN HERE, AND HIS BODY LIES IN A NEW WAY.', letup: 'YOU LET HIM UP. UNTIL HE IS HURT, HIS BODY DOES NOT LIE TO YOU.', betray: 'YOU BETRAYED HIM. HE COMES HURT. HIS BODY LIES TWICE AS OFTEN, AND WHERE YOUR FILE SAYS STRIKE, HE EXPECTS YOUR GUARD.' };
  // Called once, before the first path is built
  X.words = function () { var T = R.Path.TWISTS; T.wary = { short: ['HE LIES MORE IN HERE'], says: 'HIS BODY LIES MORE OFTEN IN HERE', wary: true }; T.quick = { short: ['HE IS QUICKER'], says: 'HIS BODY SHOWS A BLOW FOR A SHORTER TIME', quick: 1.35 }; };
})(globalThis.RIVAL = globalThis.RIVAL || {});
