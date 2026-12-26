// SHOW ME MY RIVAL 2.0 - the five stages of the Hunt: their numbers and every word that explains them. R.HuntStages[0..4]
//   rule: options of R.Hunt.start; set: the choreography and place (R.Classic set); card: shown once before the stage, first line its name
//   film: which beating he gives here when a hit is a heavy one (R.HuntShow.beat), film and pay both take the one of their list that has been on the screen least
(function (R) {
  'use strict';
  R.HuntStages = [
    { id: 'road', name: 'THE ROAD', set: 'h_road', rule: { swords: 2, hp: 11 }, film: [0, 3, 1, 2], pay: { n: [2, 0, 1, 3], until: 7 }, music: 'hunt1',
      card: ['PULL THE SWORDS OUT OF HIS BACK.', 'HE HITS YOU WITH A KIND: THEN YOUR BLOW OF THAT KIND TURNS RED. ONLY RED HURTS HIM, ONCE. WHITE ONLY STOPS HIM: HIS NEXT HIT TAKES 1.'] },
    { id: 'city', name: 'THE CITY', set: 'h_city', rule: { swords: 3, hp: 13, road: 2, learn: true }, film: [3, 1, 2, 0], pay: { n: [1, 0, 3, 2], until: 8 }, music: 'hunt2',
      card: ['YOU CAN RUN, TWICE: HE HITS AIR, AND BOTH HOLD NEW HANDS.', 'BUT YOUR RED IS LOST. AND FROM NOW ON, IF HE STANDS WAITING, HE HITS HARDER.'] },
    { id: 'hands', name: 'BARE HANDS', set: 'h_hands', rule: { swords: 2, hp: 15, grip: true, learn: true }, bare: true, film: [4, 5], pay: { n: [4, 5], until: 15, bare: true }, music: 'hunt3',
      card: ['A RED BLOW ONLY THROWS HIM DOWN. LAND THE NEXT ONE, ANY KIND, AND THE SWORD COMES OUT.', 'IF YOU MISS, HE GETS UP, BUT THE FIRST ONE STAYS RED.'] },
    { id: 'dark', name: 'THE DARK', set: 'h_dark', rule: { swords: 2, hp: 13, road: 2, dark: true, only: true, learn: true }, film: [2, 1, 3, 0], pay: { n: [0, 3, 2, 1], until: 8 }, music: 'hunt4',
      card: ['ONLY THE LAST KIND THAT HIT YOU CAN HURT HIM.', 'TWO OF HIS SIX BLOWS YOU DO NOT SEE. HE MAY HOLD THREE OF ONE KIND.'] },
    { id: 'turn', name: 'THE HUNT TURNS', set: 'h_turn', rule: { swords: 6, both: 6, hold: 0.5, learn: true }, film: [], pay: null, music: 'hunt5',
      card: ['NOW THERE IS RED FOR BOTH. A RED BLOW THAT LANDS PUTS A SWORD IN. THEN IT IS RED NO MORE.', 'WHOEVER IS HIT GETS THAT KIND IN RED. SIX SWORDS IN ONE BODY END IT. IF YOU WAIT, RED TURNS AGAINST YOU.'] }
  ];
})(globalThis.RIVAL = globalThis.RIVAL || {});
