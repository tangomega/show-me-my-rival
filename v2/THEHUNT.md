# The Hunt (fight 7 when every ending was a Strike), final version

Page: `node v2/tools/build_hunt.js` writes `v2/hunt.html` (`?stage=1..5`, `?seed=`, `?fps`). Rule: `v2/src/thehunt/hunt.rule.js` (its head explains it). Words and numbers: `hunt_stages.js`. Order of things: `hunt_fight.js`. Pictures: exchanges through `R.Classic.add(set, cell, ...)` (head of `v2/src/beats/classic.js`, sets `h_road h_city h_hands h_dark h_turn`), everything else through `R.HuntMoves` (`hunt_moves.js`). A set without phrases of its own plays the first game's.

Look at it: `node v2/tools/film_thehunt.js out=/tmp/a.png stage=3 quick=1 play=SF,GG every=3 to=9` (head of the file lists every key). Bots: `node v2/tools/lab_thehunt.js 500 '{"swords":2,"hp":10}'`.

Any new file in `v2/src/thehunt/` goes into the page by itself, after `hunt_moves.js` and before `hunt_fight.js`.

## The five stages

He carries swords in his back; pull them out and the stage is won. A white blow that lands stops him (his next hit takes 1, or you get 1 health back if it takes 1 already). A kind that has hit you is red, and only a red kind pulls a sword. His first hit takes 2 and every hit in a row takes 1 more, up to 6.

| Stage | Swords | Your health | What is new |
|---|---|---|---|
| The road | 2 | 11 | red |
| The city | 3 | 16 | whoever is hit gets that blow in red: his red takes 2 more; think longer than about 10 seconds and a red blow of yours fades (if you hold none, he hits harder); you can run twice; he learns your habits |
| Bare hands | 2 | 18 | no swords: a red throw puts him down, the next landed blow pulls |
| The dark | 2 | 14 | two of his blows are hidden; only the last kind that hit you is red |
| The hunt turns | 6 in each other | none | red puts a sword in, for both; six swords in one body end it; a tie lands both |

Bots, 200 to 1000 fights a line (random buttons / counts and throws the counter / plans one turn ahead, wins in 100): road 51, 66, 70; city 12, 54, 52; bare hands 30, 48, 49; dark 12, 39, 42; last stage 20, 40, 44 (exact play 82). A habit of his that the screen names holds about three times in four. Falling repeats the stage, not the hunt.

## The look: soot and bone

`hunt_brush.js` switches on `R.Grit`'s ash look, the dry brush in `v2/show/gfx/lens7.js` and the palette. `hunt_places2.js` draws the road and the city, `hunt_places3.js` bare hands, the dark and the last field, `hunt_sheets.js` the painted sheets of the films (made a little per frame while you choose). Red is his scarf, blood and a blow that hurts; the pit of the bare hands is the one red place. Sun rays are never even, the broken sun is cut into slanted slabs. A picture that throws is left out and logged, the fight goes on.

Not done: joining it into fight 7 of the whole game, a test on a phone, anybody hearing the sound.
