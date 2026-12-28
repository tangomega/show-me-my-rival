// SHOW ME MY RIVAL 2.0 - the five stages of the Hunt: their numbers and every word that explains them. R.HuntStages[0..4]
//   rule: options of R.Hunt.start; set: the choreography and place (R.Classic set); card: shown once before the stage under its name and a picture (R.HuntUI.PIC[id]): at most two short sentences
//   6 is a beating on the spot: the ground (hunt_brutal.js) is the first he gives you; after that every place has its own (hunt_ways_breaks4.js). It is played to its end
//   film: which beating he gives here when a hit is a heavy one (R.HuntShow.beat), film and pay both take the one of their list that has been on the screen least
(function (R) {
  'use strict';
  R.HuntStages = [
    { id: 'road', name: 'THE ROAD', set: 'h_road', rule: { swords: 2, hp: 11 }, film: [6, 0, 3, 1, 2], pay: { n: [2, 0, 1, 3], until: 7 }, music: 'hunt1',
      watch: ['HE DOES NOT LIE, AND HE DOES NOT STOP. TURN EVERY BLOW OF A RUSH, AND A SWORD COMES OUT.', 'ANSWER LATE AND YOU LOSE ROAD. NO ROAD LEFT, AND HE HAS YOU.'],
      card: ['HIT BY GUARD? THEN YOUR GUARD TURNS RED.', 'ONLY RED PULLS OUT A SWORD.'] },
    { id: 'city', name: 'THE CITY', set: 'h_city', rule: { swords: 3, hp: 16, road: 2, arm: 2, learn: true }, film: [3, 6, 1, 2, 0], pay: { n: [1, 0, 3, 2], until: 8 }, music: 'hunt2',
      watch: ['LONGER RUSHES. WATCH HIS HIPS WHILE YOU BACK AWAY.'],
      card: ['HIT HIM, AND HE GETS THAT BLOW IN RED: 2 HARDER.', 'THINK TOO LONG, AND YOUR RED FADES.'] },
    { id: 'hands', name: 'BARE HANDS', set: 'h_hands', rule: { swords: 2, hp: 18, grip: true, arm: 2, learn: true }, bare: true, film: [6, 4, 5], pay: { n: [6, 4, 5], until: 15, bare: true }, music: 'hunt3',
      watch: ['NO SWORD TO WATCH. ONLY HIS HIPS AND HIS FEET.'],
      card: ['RED THROWS HIM DOWN.', 'THEN ANY BLOW PULLS A SWORD.'] },
    { id: 'dark', name: 'THE DARK', set: 'h_dark', rule: { swords: 2, hp: 14, road: 2, arm: 2, dark: true, only: true, learn: true }, film: [2, 6, 1, 3, 0], pay: { n: [0, 3, 2, 1], until: 8 }, music: 'hunt4',
      watch: ['YOU CANNOT SEE HIM. HIS FOOT LANDS BEHIND HIM: STRIKE. UNDER HIM: GUARD. IN FRONT: FEINT.'],
      card: ['TWO OF HIS BLOWS ARE HIDDEN.', 'ONLY THE LAST ONE THAT HIT YOU IS RED.'] },
    { id: 'turn', name: 'THE HUNT TURNS', set: 'h_turn', rule: { swords: 6, both: 6, hold: 0.5, learn: true }, film: [], pay: null, music: 'hunt5',
      watch: ['NOW YOU HUNT HIM. TURN A BLOW AND HE GIVES GROUND. MISS ONE AND YOU LOSE FAR MORE.', 'HE GETS FASTER UNTIL ONE OF YOU HAS NONE.'],
      card: ['RED PUTS A SWORD IN. HIS TOO.', 'WHOEVER IS HIT GETS THAT BLOW IN RED.'] }
  ];
})(globalThis.RIVAL = globalThis.RIVAL || {});
