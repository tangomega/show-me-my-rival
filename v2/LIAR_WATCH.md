# The Liar, read from his body (concept, not decided)

**What makes it great.** The other fights try to beat your hands. This one attacks what you have learned: you win by finding out which part of a man to believe, while he keeps changing it.

**How it plays.** In every blow his hips, his foot and his sword each announce a different attack. Only one tells the truth, and the truth is always red: his scarf, now a thread, is tied to it. You answer the red one. Later he hides the thread, moves it, and hands it on in the middle of a blow. A right answer soon after the true part has spoken cuts deeper. After every blow it is shown which part was true.

**The gun.** The fight opens with his cheat: whatever you press, he shoots you. Later, when the red falls to the ground, nothing he says is true and his left hand is in his coat. Whatever you press, he shoots. The only answer is to press nothing.

| | room | what the red does |
|---|---|---|
| I | Morning | tied to the true part for all to see |
| II | The cloth | hidden. It stays until you have cut him twice, then it moves, and you may glimpse where to |
| III | The windows | hidden. It takes one step with every blow: hips, foot, sword. You keep count |
| IV | The strings | any part, any order, and it turns red only when that part speaks |
| V | The theatre | in the middle of the blow he hands it to another part |
| VI | Your button | he has taken the words off your buttons. On each a word and a sign disagree, and the red one is true |
| VII | Nothing | only the thread is left of him, and now you lie: show one blow, watch whether he believes it, throw another |

**Biggest moments.** The shot at the start. The first time you beat the gun by not touching the screen. The last room, when he falls for your lie; then the mask comes off and the red thread draws you.

**What it says about the player.** You got here by betraying him six times. He fights the way you did, and the only way to finish him is to be the better liar.

**Tested.** `src/liarwatch/liar_watch.rule.js` with simulated players (`tools/liar/bots.js`): ordinary hands win 73 to 100 of 100 tries, by room; always trusting one part wins none. `tools/liar/body_test*.js` puts three stories on his real body. A fresh Claude read all 12 still pictures right (hips, foot, sword, which is red), but was unsure of the foot in 5. Not tested: at speed, or by a person.

**Weak points.** While the red is in plain sight, it is only "find the red thing"; the fight begins in the second room. The foot is the weakest sign: pulled back, it looks like the sash at the hips. Hips down is weak, too. The sixth room could feel like a word puzzle. And there is a lot to take in within two seconds.

**Mixed players.** Lies and mercy: he shows you the true part of his own accord, for as long as you do not take the deep cut; greed makes him lie. Lies and ruthlessness: a lie is no longer harmless; once you have answered the true part, one of the two false ones becomes true as well and comes at once.
