# The Hunt, read from his body

The Hunt for the build where the Rival is read from his body (`--watch`). Without `--watch` the old Hunt (THEHUNT.md) is played, and nothing here may change it.

**What it has to be.** Fight or flight, the fear of being hunted. No time. He is honest but relentless: he never lies, his blows run into each other, you read him while you back away, and in the dark you only have his foot landing. It must still feel like a duel, still be rock, paper, scissors, and his hips must be readable at every moment that counts. It is the hardest thing in the game and never unfair.

**The rule** `src/thehunt/hunt_watch.rule.js` (its head explains it): rushes, road, swords. **The scene** `hunt_watch_fight.js`: what comes after what, the top line. **The body** `src/watch/watch.rule.js`, `watch_body.js`, `watch_duel.js`: shared with the eight rooms, so times and poses there stay exactly as they are.

**Hooks.** `R.HuntFlow.<name>` in `hunt_watch_fight.js` are plain defaults; a file `src/thehunt/hunt_watch_z_<something>.js` is loaded after it by itself and replaces them. Every movement is `function* (S, sc, ...)`, yields seconds, calls `res.health()` at the moment of contact, and ends with both on the ground, him near you; the next wind-up blends out of whatever pose he is in.

**See it.** `node v2/tools/build_hunt.js --watch [--out f.html]`, then `node v2/tools/watch/hunt_film.js out=<dir> stage=1..5 secs=20 every=4 when=mix skill=1 [page=f.html]` and look at the sheets. `node v2/tools/watch/hunt_bots.js` plays the rule. In a browser: `?stage=3`.

**What a blow was.** `src/watch/signs.js` throws one shape and one sound at every contact, here and in the rooms: cut, shield, hook; yours white, his red, the beaten one breaks. No full page may come within `R.Sign.SEEN` seconds of it. `node v2/tools/watch/signs_look.js <out> hunt1,nave [blind=1]` lays all nine meetings side by side; with `blind=1` without buttons, to be read by someone who doesn't know the answers (key.txt).

**Rhythm.** He seldom guards (`kind`) and every rush has a wave (`WAVES`). In the rooms it is the tide in `night_watch.rule.js`: lull, surge, open. `node v2/tools/watch/rhythm.js [fights] [rooms] [level]` prints how often he throws what, and the pauses.
