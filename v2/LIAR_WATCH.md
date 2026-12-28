# The Liar, read from his body

**What makes it great.** The other fights try to beat your hands. This one attacks what you have learned: you win by finding out which part of a man to believe, while he keeps changing it.

**How it plays.** In every blow his hips, his foot and his sword each announce a different attack. Only one tells the truth, and the truth is always red: his scarf is tied to it. You answer the red one. A right answer soon after the true part has spoken cuts deeper. His blows come in runs of two to four, then he stands off.

| | room | what the red does | what is new for you |
|---|---|---|---|
| I | Morning | he begins as he always was, and his hips are true. Then the red slides off them while you watch, and his hips lie. A shell game: it slides once, twice, three times before a blow, and at last he hides it when he begins | everything you learned in six rooms is wrong |
| II | The cloth | hidden. It stays until you have cut him twice, then it moves, and you may glimpse where to | remember |
| III | The windows | hidden. One step with every blow: hips, foot, sword. Half-way he turns the way round | keep count |
| IV | The strings | any part, any order, red only when that part speaks | be quick |
| V | The theatre | in the middle of the blow he hands it to another part | do not press too soon |
| VI | Your button | his body is honest, your hands lie: he turns your three buttons face down and swaps them while he strikes. From half-way his body lies again as well | follow two things |
| VII | Nothing | only the thread is left of him, and now you lie: show one blow, see in his hips what he believes, throw another | be the better liar |

**The gun.** He offers you his hand, you press anything at all, and he shoots you. Later, when the red falls to the ground, nothing he says is true. Whatever you press, he shoots. Press nothing.

**The foot** has three shapes of its own: in the air (STRIKE), wide and flat with dust (GUARD), slid far forward with a furrow (FEINT).

**The end.** The mask comes off, the red draws you with one stroke for each of your six endings, and you choose what happens to the drawing: CUT IT DOWN, PUT IT ON, TURN YOUR BACK.

**The next run.** `R.LiarGame.join(rng, after, { of: { deed, word } })` carries who he once was into the scene (`sc.of`); `after` gets `{ falls, end }`. Nothing reads `of` yet.

**Files.** `src/liarwatch/liar_watch.rule.js` rule, `_body.js` his body and the red, `_ui.js` screen, `_fight.js` what comes after what (its head lists what can be replaced), `liar_watch_z_*.js` scenes, `_z_main.js` the run through the rooms. The rooms and most phrases are those of `src/rooms/liar_*.js`. Only in the `--watch` build.

**See it.** `node v2/tools/build_night.js --watch --out /tmp/w.html`, then `/tmp/w.html?liar=1..7`, or `node v2/tools/liar/film.js page=/tmp/w.html out=/tmp/l room=3 secs=30 skill=0.8`. `node v2/tools/liar/bots.js` plays the rule.
