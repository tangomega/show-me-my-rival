# The Hunt (fight 7 when every ending was a Strike), final version

Page: `node v2/tools/build_hunt.js` writes `v2/hunt.html` (`?stage=1..5`, `?seed=`, `?fps`). Rule: `v2/src/thehunt/hunt.rule.js` (its head explains it). Words and numbers: `hunt_stages.js`. Order of things: `hunt_fight.js`. Pictures: exchanges through `R.Classic.add(set, cell, ...)` (head of `v2/src/beats/classic.js`, sets `h_road h_city h_hands h_dark h_turn`), everything else through `R.HuntMoves` (`hunt_moves.js`). A set without phrases of its own plays the first game's.

Look at it: `node v2/tools/film_thehunt.js out=/tmp/a.png stage=3 quick=1 play=SF,GG every=3 to=9` (head of the file lists every key). Bots: `node v2/tools/lab_thehunt.js 500 '{"swords":2,"hp":10}'`.

Any new file in `v2/src/thehunt/` goes into the page by itself, after `hunt_moves.js` and before `hunt_fight.js`.
