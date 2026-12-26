// SHOW ME MY RIVAL 2.0 - the five stages of the Hunt: their numbers and every word that explains them. R.HuntStages[0..4]
//   rule: options of R.Hunt.start; set: the choreography and place (R.Classic set); card: shown once before the stage, first line its name
//   film: which beating he gives here when a hit is a heavy one (R.HuntShow.beat), pay: which one you give him when the stage is won
(function (R) {
  'use strict';
  R.HuntStages = [
    { id: 'road', name: 'THE ROAD', set: 'h_road', rule: { swords: 2, hp: 10 }, film: [0, 3], pay: { n: 0, until: 7 }, music: 'hunt1',
      card: ['PULL THE SWORDS OUT OF HIS BACK.', 'THE KIND OF BLOW THAT HITS YOU IS THE KIND THAT CAN HURT HIM. ONCE.'] },
    { id: 'city', name: 'THE CITY', set: 'h_city', rule: { swords: 3, hp: 12, road: 2 }, film: [3, 1], pay: { n: 1, until: 8 }, music: 'hunt2',
      card: ['YOU CAN RUN, TWICE: HE HITS AIR, AND BOTH HOLD NEW HANDS.', 'BUT WHAT HE OWED YOU IS LOST.'] },
    { id: 'hands', name: 'BARE HANDS', set: 'h_hands', rule: { swords: 2, hp: 14, grip: true }, bare: true, film: [4, 5], pay: { n: 4, until: 8, bare: true }, music: 'hunt3',
      card: ['A RED BLOW ONLY THROWS HIM DOWN. LAND THE NEXT ONE, ANY KIND, AND THE SWORD COMES OUT.', 'IF THAT ONE IS RED TOO, HE STAYS DOWN.'] },
    { id: 'dark', name: 'THE DARK', set: 'h_dark', rule: { swords: 2, hp: 12, road: 2, dark: true, only: true }, film: [2, 1], pay: { n: 2, until: 8 }, music: 'hunt4',
      card: ['ONLY THE LAST KIND THAT HIT YOU CAN HURT HIM.', 'TWO OF HIS SIX BLOWS YOU DO NOT SEE. HE MAY HOLD THREE OF ONE KIND.'] },
    { id: 'turn', name: 'THE HUNT TURNS', set: 'h_turn', rule: { swords: 4, both: 4, hold: 0.5 }, film: [], pay: null, music: 'hunt5',
      card: ['LANDING A BLOW ARMS HIM WITH THAT KIND. BEING HIT ARMS YOU.', 'AN ARMED BLOW PUTS A SWORD IN. FOUR IN ONE BODY, AND IT IS OVER.'] }
  ];
})(globalThis.RIVAL = globalThis.RIVAL || {});
