# Show Me My Rival 2.0: how the modules talk

2.0 is a page of its own, `v2/index.html`, built by `node v2/tools/build.js`. The first game (`index.html`, `src/`, `tools/`) is not touched and nothing of 2.0 goes into it, so the old size limit does not apply. The 2.0 page has its own limit of 3,000,000 bytes and starts at about 100 KB.

Status of each part is marked **built** or **planned**. A planned part has its interface fixed here so that others can build against it.

## Ground rules

- Same global and same file shape as the first game: `(function (R) { ... })(globalThis.RIVAL = globalThis.RIVAL || {});`
- The page reuses these files of the first game unchanged: `src/core/rng.js` (`R.RNG`, `R.MOVES`, `R.BEATS`, `R.LOSES_TO`), `src/art/palette.js`, `pix.js`, `font.js`, `fx.js`, every file of `src/audio/` (audio.js first), `src/core/engine.js` (`R.Engine`, with `E.co`, `E.go`, `E.tween`, `E.after`, 180 pixels wide, `E.H` 320 to 400). Their contract is the old `INTERFACES.md`.
- New code lives under `v2/src/`. Build order: `core/` (save, config, bus, rule, mind, then others), every `fights/*.rule.js`, then `art/`, `audio/`, `beats/`, `karma/`, `book/`, `record/`, the rest of `fights/`, `scenes/`, each alphabetical, then `main.js`. A new file in one of these folders is picked up by the build without changing it.
- Pure modules (`core/config.js`, `bus.js`, `rule.js`, `mind.js`, every `fights/*.rule.js`) run under plain Node: no DOM, no clock, no `Math.random` (an `rng` is passed in). `v2/tools/load.js` loads them: `const R = require('./load.js')();`
- All fight state is plain JSON.
- Moves are `'S'`, `'G'`, `'F'`. Seats are `'p'` (the hood) and `'r'` (the Rival). Nothing in the rule or the mind assumes that a person sits in `p`.
- Nothing on the screen is a hint, an odd or a line that is only sometimes true.

## R.Cfg and R.Ladder: `v2/src/core/config.js` (built, pure)

Every number of the shared rule (rule sheet `2.0-rules/RULES.md`, version 2). A fight copies `R.Cfg` into `F.cfg` when it starts, and `newFight({cfg})` or a sentence's `setup` may override any number for that fight.

```
R.Cfg = { hand:['S','S','G','G','F','F'], base:1, ramp:1, lastBonus:3,     // 1,2,3,4,5 then 9
          tieStep:2, tieCap:6, tieFirst:'fewer', tieSecond:'health',
          mark:2, tearAt:9, tear:1, hpP:30, hpR:30 }
R.Ladder[1..7] = { hpR, sloppy }     // his health and the share of random blows, fights 1 to 7
R.RULES_VERSION = 2
```

## R.Rule: `v2/src/core/rule.js` (built, pure)

```
F = R.Rule.newFight({ id, sentence, cfg:{...}, p:{hp,max,marks:{S,G,F},tears:{S,G,F},hand,slots}, r:{...}, room:{...} })
F = { v, id, sentence:id|null, cfg, turn, pot (the tie bonus waiting), room:{...the sentence's own state},
      p:{ hp, max, slots:[{k, spent, bonus}], thrown, marks:{S,G,F}, tears:{S,G,F} }, r:{ same },
      over:null|{ winner:'p'|'r', finisher:'S'|'G'|'F', turn, by:'blow'|'room' }, last }

R.Rule.resolve(F, pm, rm) -> res      // pm, rm: a kind or a slot number. Changes F.
R.Rule.peek(F, pm, rm) -> res         // the same on a copy; res.F is the copy
R.Rule.legal(F, side) -> ['S','G','F'] kinds that side may throw now
R.Rule.weight(F, side, slot) -> n     // what that blow hits for now, without the tie bonus
R.Rule.slotOf(F, side, kind) -> slot  // the heaviest unspent blow of that kind (-1 if none)
R.Rule.live(F, side) -> n ; R.Rule.left(F, side, kind) -> n
R.Rule.tieWinner(F, kind) -> 'p'|'r'|null ; R.Rule.tieWhy(F, kind) -> 'fewer'|'health'|'even'
R.Rule.hurt(F, side, n, ev, why) ; R.Rule.heal(F, side, n, ev) ; R.Rule.tear(F, side, kind, ev) ; R.Rule.mend(F, side, kind?)
R.Rule.refill(F, side) ; R.Rule.clone(obj) ; R.Rule.other(side)

res = { turn, p:{k,slot,w}, r:{k,slot,w}, won:'p'|'r'|null, why:'beats'|'fewer'|'health'|'even'|<a sentence's word>,
        dmg, pot (bonus used), potNow, last:{p,r} (was it the last blow of that hand), torn:null|{side,k},
        ev:[...], over }
events in res.ev, in order: {t:'hurt',side,n,why} {t:'heal',side,n} {t:'pot',n} {t:'tear',side,k,n}
                            {t:'refill',side} {t:'ko',side} {t:'room', what, ...} (from a sentence)
```

Order inside `resolve`: who wins (ties by the two tie-breakers) → hook `before` → damage = the winner's weight + the tie bonus → hook `hit` → the loser is hurt, a hit of `tearAt` or more tears the kind the loser threw → both blows are spent → hook `after` → an empty hand comes back → the end is checked.

### A sentence: how a room or a stage of fight 7 hooks in

One sentence is one object of hooks, registered under an id. `F` stores only the id.

```
R.Rule.sentence('kiln', {
  text: 'HERE A BLOW YOU KEEP GETS HEAVIER TWICE AS FAST',   // shown once, in capitals, at most two lines of 28 letters
  setup(F)            // once: set F.room, change F.cfg
  weight(F, {side, slot, k, w}) -> n        // change what a blow weighs (shown on the buttons, so it must be a fact)
  legal(F, {side, kinds}) -> kinds          // narrow what may be thrown (never to nothing)
  letgo(F, {side, slot, k}) -> false        // forbid LET GO; asked for each blow he would drop (cfg.letAt blows or fewer left, price cfg.letCost)
  face(F, {k, w}) -> {n, word, foot} | null // what the button shows instead of the hit, if this blow does something else
  noPage: true                              // the book writes no page in this room
  tie(F, {k}) -> 'p'|'r'|'even'|undefined   // decide a tie yourself
  before(F, res)      // may change res.won and res.why
  hit(F, res)         // a blow lands: may change res.dmg (0 = no damage), set res.<anything>, push events
  after(F, res)       // both blows are spent: move F.room, call R.Rule.hurt / heal / tear, push {t:'room', what, ...}
  floor(F, {side, dmg}) -> n                // the lowest health this hit may leave (default 0)
  value(F, side) -> n                       // optional: what F.room is worth to `side`, about -0.3 to 0.3, for the mind
});
```
Keep a sentence's file pure and name it `v2/src/fights/<id>.rule.js`. Then `node v2/tools/lab.js sentence=<id>` plays bots on it at once, and the Rival's mind understands it without extra code, because it looks ahead with `R.Rule.peek`.

Built sentences: `kiln` (ramp doubled: 1, 3, 5, 7, 9, then 14) and `hunt.steps` (only the player's Strikes hurt; his other wins push the Rival back 1 step, 2 for a blow of 5 or more; every blow of the Rival that lands brings him a step closer; at no steps: a beating of `F.room.beat`, a tear, and the gap is `gapStart` again. `F.room = { gap, gapStart, gapMax, beat, heavy, caught, struck, bought }`).

## R.Mind: `v2/src/core/mind.js` (built, pure)

```
R.Mind.choose(F, rng, { side:'r', depth:3, skill:0..1 }) -> { k, slot, mix:{S,G,F}, thought }
```
Looks `depth` exchanges ahead with the real rule, solves each exchange as a game of mixes and plays the mix. `skill` is 1 minus "sloppy": the share of turns it thinks. It is asked before the other seat chooses and reads only `F`. It works from either seat, so a bot, a replay or a person can sit in either.

## R.Bus: `v2/src/core/bus.js` (built, pure)

`R.Bus.on(name, fn)`, `R.Bus.off(name, fn)`, `R.Bus.emit(name, data)`. A listener that throws is caught. The fight scene and the run send:

```
'run.start'   { run, rules:R.RULES_VERSION, t }
'fight.start' { run, fight (number in the run, from 1), room (id), form, stage, rise (how often the player got up here), F }
'exchange'    { run, fight, room, form, stage, rise, turn,
                p:{ k, slot, pos (blows thrown from this hand before, 0..5), left:[S,G,F] before the throw }, r:{ same },
                win:'p'|'r'|null, dmg, tie:0|1|2 (no tie, decided, even), hp:{p,r} after, ms (thinking time), res, F }
'fight.end'   { run, fight, room, form, stage, winner, finisher, ending (once karma has set it), turns }
'fire'        { run, after (fight number), healed, mended }
'run.end'     { run, won, endings:[...] }
```
The recorder, the book and karma listen here and keep their own state.

## The fight on screen (built in this branch unless marked planned)

### Layout, in game pixels (180 wide, `E.H` 320 to 400)

| Band | y | What |
| --- | --- | --- |
| His bar | 0 to 15 | his health, his six blows as six marks |
| The fight | 16 to `E.H - 105` | the stage picture: 180 wide, 200 to 280 high. One line of text on it at most. |
| Your bar | `E.H - 104` to `E.H - 93` | your health, the tie bonus |
| Your hand | `E.H - 92` to `E.H` | three buttons, each with its two blows, its weight and who takes a tie |

### R.Fights: `v2/src/fights/*.js`

```
R.Fights.add({
  id:'kiln', name:'THE KILN', sentence:'kiln',
  hpR, sloppy, depth,            // or row: 3 to read R.Ladder[3]
  cfg:{...}, room:{...},         // handed to newFight
  place:{...},                   // handed to the stage (see below)
  music:'kiln',
  intro: function* (sc) {},      // optional, before the first exchange
  draw: function (g, sc) {},     // optional, each frame over the stage picture (room state such as the road's steps)
  on: function* (sc, res) {},    // optional, after each exchange has been shown: play room events (a beating)
  outro: function* (sc, over) {} // optional, after the last blow, before the ending
  choose: function (F, rng, {depth, skill}) -> { slot },   // optional: his choice, instead of R.Mind.choose
  view: function (F) -> F',      // optional: the state the bars and buttons are drawn from (the liar's covered blade)
  done: function (over, ending, F) {},   // optional: called instead of R.Game.fightDone when the fight is over
  look: 'kiln',                  // the move library's place; without it the plain stage and `place` are used
});
E.go('fight', { fight:'kiln' })
```
`sc` is the fight scene: `sc.F`, `sc.def`, `sc.stage`, `sc.rect` (the fight band `{x,y,w,h}`), `sc.say(text, sec)`, `sc.tapped()` (true once per tap, for played scenes), `sc.held` (is a finger down), `sc.hud` (set false to hide bars and buttons during a long scene).

### The stage: who draws the fighters

The scene asks `R.Beats.stage(o)` if the move library is in the build, otherwise its own plain `R.Stage0.stage(o)`. Both have the interface the look thread proposed:

```
stage = R.Beats.stage({ W:180, H:200..280, pal, place })
stage.idle()
stage.play({ you:'S'|'G'|'F', he:'S'|'G'|'F', won:'you'|'he'|'none', weight:1..15, last:bool, chain:n }) -> { sec, cues:[{ t, name }] }
       // cue names the scene uses: 'windup', 'hit' (damage and sound land here), 'land'
stage.update(dt) ; stage.draw(g, x, y) ; stage.skip()
stage.pose(who, name)      // optional: 'down', 'kneel', 'rise' for endings and beatings; ignored if missing
```
`g` is the engine's 2D canvas context of the 180 × `E.H` buffer. Colours are palette numbers of `R.Pal`.

### Karma: the blow that puts him down is the ending: `v2/src/karma/karma.js` (built, karma thread)

When a fight ends with the Rival down, the scene calls, if present:
```
ending = yield* R.Karma.ending(sc, { blow:F.over.finisher, room:id, endings:[earlier 'S'|'G'|'F'] })
         // -> { blow, cost: null | { side:'p'|'r', hp:3 } }
R.Karma.draw(g, sc)                              // each frame after the scene's own picture; draws only while an ending plays
R.Karma.marks(endings) -> { S:n, G:n, F:n }      // marks on the player's hand for the next fight
R.Karma.colour(kind, n) -> palette number        // how a blow of that kind with n marks is drawn
R.Karma.lean(endings) -> 'S'|'G'|'F'|null        // the kind there is most of, the later one in a tie
R.Karma.drawMask(g, x, y, endings, t, k)         // his mask close, 40 x 50: the blank shield of R.Mask, no features: a crack per kill, a bite out of the rim per betrayal, a blue line on the chin per mercy
R.Karma.drawMaskMarks(g, x, y, endings)          // the same small on his body; (x, y) is the middle of the mask
```
- A Strike kills, a Guard spares, a Feint betrays. Nothing is picked. A mercy needs `sc.held` while he gets up (2.4 seconds, he sinks again at half that speed) and never ends without it.
- **Before the last blow** the scene calls `yield* R.Karma.brink(sc)` ahead of every pick. It sets `sc.brink = R.Karma.can(view)`: `{ S, G, F }`, which of your kinds could put him down in this exchange, worked out with `R.Rule.peek` from what the player may see, or null. `R.Hud.hand` then writes KILL, SPARE or BETRAY in place of the blow's name (`st.ends(kind)`), and the first time in a fight the picture closes to a slit for a moment. Holding a thumb on such a button shows his mask with the mark it would leave. `def.ends === false` switches all of it off.
- **He remembers**: `yield* R.Karma.recall(sc, run.endings)` before the first exchange of fights 2 to 6: one line in his voice, which names the blow of his that got heavier (rule sheet 5, `R.Game.hisOf`) from the second ending of a kind on. The fire and the last card of a run have their own line per ending (`R.Karma.TEXT.fire`, `TEXT.last[form][blow]`).
- **The act**: a kill is struck on a man on his knees (`stage.reel`, `stage.show`), a betrayal lets him stand up and then plays your Feint, a mercy raises him. Poses go to `stage.pose('he', ...)`: the move library ignores `'r'`.
- What a mercy cost is `run.hpLess`, taken off the full health of the next room, because every room has its own.
- Between endings, `R.Karma.draw` puts his mask as a sign (22 x 25, `R.Karma.drawMaskSign(g, x, y, endings)`) at the right edge of the fight band, under the book's pages (`def.bookY`), with one crack per kill, a blue line per mercy and a bite out of the rim per betrayal. His body in the fight is too small to carry them. It is drawn only once the run has an ending, while `sc.hud` is true and the fight is not over.
- At the start of a fight the scene calls `R.Karma.dress(sc.stage, run.endings)`. On a stage with `wound` (the move library) every kill so far is a cut through him and every betrayal a hole in his back; a mercy leaves his body alone. On a stage without `wound` it does nothing.
- While it plays, karma sets `sc.hud = false` and gives it back. It uses `sc.F`, `sc.rect`, `sc.handY`, `sc.handH`, `sc.held`, `sc.stage.pose('he', 'kneel'|'rise'|'down')` and `R.Engine.time` (or `sc.clock()` if the scene has one).
- `cost` is for the run to apply, because health is per fight: `{side:'p', hp:3}` after a mercy (during the hold `sc.F.p.hp` already drops by 3 for the eye, never below 1), `{side:'r', hp:3}` after a betrayal: he starts the next fight with 3 less.
- `'karma.ending' { blow, room, endings (with this one), cost }` goes over `R.Bus` at the moment the mark is made.
- `node v2/tools/test_karma.js` and `node v2/tools/film_karma.js` check and picture it without the scene.

Without `R.Karma` the scene shows one plain card and takes `blow` as the ending. The scene draws the six blows.

### The book: `v2/src/book/` (built; rule sheet v3, "The book")

He writes a page when two blows of yours that land one after the other are of one kind (what he lands in between does not count). His answer to that kind then hits 1 harder (sheet v9). Beat that answer twice and the page is yours: that kind hits 1 harder for you until the fight ends, and the page is banked for fight 7 (one sure hit of 3 each, three at most). At a fire you may burn a page he holds; that fire then heals 2 less. Two pages go with him into the next run.

`book.rule.js` is pure and is loaded by `load.js`. It wraps `R.Rule.resolve` and `R.Rule.peek` once; a fight without `F.book` is untouched. The page weights are slot bonuses, so `R.Rule.weight` already shows them on the buttons and on his blades, and the Rival's mind sees a page coming when it looks ahead. A sentence that moves a blow into the other hand should set that slot's `bonus` to 0.

```
F.book = { row:null|kind, pages:{ S|G|F: null | { st:'open'|'turned', cracks, from:'fight'|'held' } }, cashed?:[3,3] }
events in res.ev: {t:'book', what:'write'|'crack'|'turn', k (your kind), a (his answer), n}
R.Book.pages(F) -> [{ k, a, st, cracks, need, bonus, from }]      // facts for the screen
R.Book.wouldWrite(F, kind) -> bool      // this kind, landing now, would be written (for a mark on the button)
R.Book.say(res) -> [line, line] | null  // what the book did in this exchange, for the scene's one line of text
R.Book.draw(g, F, x, y) -> width        // the strip of pages, one leaf of 18 x 12 each
R.Book.fire() -> { pages:[kinds he holds], cost:2, banked:n }     // for the fire scene
R.Book.burnAt(kind) -> 2 | 0            // burns it; the fire scene heals that much less
R.Book.text                             // every word of the book
R.Cfg.book = { page:1, turned:1, cracks:2, burn:0, sure:3, sureMax:3, carry:2, leanUp:2, leanDown:1, first:2, tie:1, let:1, rest:3 }     // F.cfg.book may override in a fight
```
`book.run.js` does the rest by itself on `R.Bus`: `run.start` (he brings the carried pages), `fight.start` (puts `F.book` into `e.F`; in the first stage of fight 7 it cashes the banked pages and sets `e.F.book.cashed = [3, 3]` for the scene to play before the first exchange), `exchange` and `fight.end` (what he wrote he keeps, also when he won; what you turned is banked), `run.end`. It keeps `R.Save.data.book`. **The fight scene must send `fight.start` with the live `F` before the first exchange**, and `exchange` with the live `F`.

`book.scene.js` is the book on screen, called by the fight scene and the run if it is in the build: `yield* R.Book.begin(sc)` before the first exchange (a burnt page's cost, the sure hits, the pages he brings), `yield* R.Book.after(sc, res)` after an exchange (the first-time cards), `R.Book.drawFight(g, sc)` (the strip at x 122, `def.bookY` moves it down, and no words on the buttons: the strip moves only on a turn when a page can be written or cracked, a new page is shown as a large leaf in his words and then flies to the strip, and his heavier answer landing is felt in a shake), and `R.Book.atFire(next)` (`fire.js`), the scene `bookfire` at every fire. It names the next room and its rule and offers three edges for it (`R.Fire.OFFER`: LEAN, OPEN HARD, HOLD THE TIE, LET GO LIGHTLY, READ HIM, REST), and MEND or BURN HIS PAGE when there is something to mend or burn. The player takes one. Everything lasts one fight: the pick (`R.Save.data.book.pick`, put in by `Book.take`, in a fight `F.book.pick` and `F.p.edge = { first, tie, let, read }`), and also a tear and a page he brought, which heal or are used up by the next fight won. It then calls `next(lines, { pick, mended })`. The numbers are in `R.Cfg.book`; `node v2/tools/lab_fire.js rooms=kiln bots=counter,planner depth=2 look=2` measures each pick on a room's own rule.

Tools: `node v2/tools/test_book.js`, and `node v2/tools/lab_book.js n=400 fights=1,3,6,7` for bots with the book in.

### Audio

`R.Audio` of the first game, as it is: `R.Audio.sfx(name, {vol, pitch})`, `R.Audio.music(name|null, fadeSec)`. The fight scene calls `R.Audio.music(def.music)` and falls back to `'boss'` if that cue is unknown, `R.Audio.music(null)` before a last blow, and, if they exist, `R.Audio.prowl(0..3)` by distance and `R.Audio.pummel(bool)` around a beating in the hunt, and `R.Audio.accent()` to place a hit on the music's next accent. New audio files go to `src/audio/` (first game) or `v2/src/audio/`; both are in the 2.0 build.

#### The music of 2.0 (built, music thread)

`src/audio/` holds the first game's newer sound engine (`audio.js` with its kit `R.Audio._kit`, `fight.js`, `impact.js`, `hunt.js`, `hunt_music.js`), the same files as on the branches of the first game. No file may depend on the order in which the build loads them beyond "audio.js first".

| Cue | Fight | What plays |
|---|---|---|
| `kiln` `nave` `bell` `wake` `feast` `moon` | fights 1 to 6 | one motif on the room's instrument (anvil, organ pipe, bronze bell, one plucked string, struck glass, bowed string), 70 to 88 beats a minute. `R.Audio.intensity(x)` above 0.6 is the break: a second layer joins |
| `hunt1` .. `hunt5` | the hunt, by stage | recorded drums and guitar (see `v2/SAMPLES.md`), 120 to 130 beats a minute, stage 4 (bare hands) 84 |
| `duel` | the duel | a drum and low strings in a slow three |
| `liar` | the liar | a waltz |
| `cruel` | the Cruel | almost nothing: air and a tone |

```
R.Audio.accent(most, tight) -> seconds until the music's next strong beat, 0 if that is more than `most` (default 0.6) away or there is no beat.
                               tight: the next step of the music's grid instead. Delay the hit of a beat by this much.
R.Audio.prowl(0..3)         the hunt: 0 far (only kick and cymbal reach you) .. 3 at your back (no gap left)
R.Audio.pummel(on)          the hunt: true, he has you: the riff stops and each of his blows strikes the guitars. 2: silence under it. false: the riff returns
R.Audio.stagger()           the hunt: your blow landed, the guitars miss one beat
R.Audio.windup(on)          the duel: true, silence within 60 ms (the held breath before a blow). false: the music returns on the next beat
R.Audio.lie()               the liar: the next bar has two beats instead of three
R.Audio.sour(0..10)         the Cruel: how far out of tune the room is. One step for each turn he loses. It stays until set again, so call sour(0) when the fight starts
```
Every call is safe when its music is not playing. Tools: `node v2/tools/test_music.js` (all 14 cues in a browser without speakers), `node v2/tools/render_audio.js hunt`, `node v2/tools/render_rooms.js`, `node v2/tools/render_bosses.js all` (measure loudness on full speakers and on a phone, and write WAV files to `v2/tools/out/audio/`), `node v2/tools/make_samples.js` (cuts the recordings).

### The run: `v2/src/main.js`

```
R.Game.run = { n, fight (index), order:['kiln','hunt1'], endings:[], marks:{S,G,F}, tears:{S,G,F}, rises:n }
```
The first playable is: title → the Kiln → a fire → the first stage of the hunt → an end card. Health is 30 at the start of every fight (rule sheet v2). Marks and tears go from fight to fight.

## Tools

```
node v2/tools/build.js              // writes v2/index.html (built, not tracked in git: never commit it)
node v2/tools/test_rule.js          // the rule against the rule sheet
node v2/tools/test_book.js          // the book against the rule sheet
node v2/tools/lab.js sentence=kiln n=400 skill=0.4 hpR=22     // bots on the real rule code
node v2/tools/test_play.js          // plays the built page in a browser with real taps, to the end card
// ?fight=<id> in the page's address starts a run at that one fight; ?plain uses the plain stage
```
