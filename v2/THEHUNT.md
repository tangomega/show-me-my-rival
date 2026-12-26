# The Hunt (fight 7 when every ending was a Strike), final version

Page: `node v2/tools/build_hunt.js` writes `v2/hunt.html` (`?stage=1..5`, `?seed=`, `?fps`). Rule: `v2/src/thehunt/hunt.rule.js` (its head explains it). Words and numbers: `hunt_stages.js`. Order of things: `hunt_fight.js`. Pictures: exchanges through `R.Classic.add(set, cell, ...)` (head of `v2/src/beats/classic.js`, sets `h_road h_city h_hands h_dark h_turn`), everything else through `R.HuntMoves` (`hunt_moves.js`). A set without phrases of its own plays the first game's.

Look at it: `node v2/tools/film_thehunt.js out=/tmp/a.png stage=3 quick=1 play=SF,GG every=3 to=9` (head of the file lists every key). Bots: `node v2/tools/lab_thehunt.js 500 '{"swords":2,"hp":10}'`.

Any new file in `v2/src/thehunt/` goes into the page by itself, after `hunt_moves.js` and before `hunt_fight.js`.

## The five stages

He carries swords in his back; pull them out and the stage is won. A white blow that lands stops him (his next hit takes 1, or you get 1 health back if it takes 1 already). A kind that has hit you is red, and only a red kind pulls a sword. His first hit takes 2 and every hit in a row takes 1 more, up to 6.

| Stage | Swords | Your health | What is new |
|---|---|---|---|
| The road | 2 | 11 | red |
| The city | 3 | 13 | you can run twice (his hits do not start again); he learns your habits; waiting makes him hit harder |
| Bare hands | 2 | 15 | no swords: a red throw puts him down, the next landed blow pulls |
| The dark | 2 | 13 | you see only part of his hand |
| The hunt turns | 6 in each other | none | red counts for both; six swords in one body end it; a tie lands both; waiting turns red against you |

Bots, 200 fights a line (random buttons / counts and throws the counter / plans ahead, wins in 100): road 51, 66, 70; city 19, 52, 62; bare hands 26, 48, 53; dark 19, 50, 56; last stage 20, 40, 44 (exact play 82). Falling repeats the stage, not the hunt.

Not done: the final drawing (waits for the look to be picked), joining it into fight 7 of the whole game, a test on a phone, anybody hearing the sound.
